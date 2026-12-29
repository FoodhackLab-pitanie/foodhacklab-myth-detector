import postgres from 'npm:postgres@3.4.8';

const sql = postgres(Deno.env.get('SUPABASE_DB_URL')!, {
  prepare: false, max: 1, fetch_types: false, idle_timeout: 20, connect_timeout: 10,
});
const origin = 'https://foodhacklab-pitanie.github.io';
const headers = {
  'Access-Control-Allow-Origin': origin,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Vary': 'Origin',
};
function reply(body: object, status = 200) {
  return Response.json(body, { status, headers });
}
async function authorized(key: unknown) {
  if (typeof key !== 'string' || !/^riv_[0-9a-f]{48}$/.test(key)) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
  const [row] = await sql`select 1 from hotel_shift.teacher_keys where key_hash = ${hash}`;
  return Boolean(row);
}
const integer = (x: number, low: number, high = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(x) && x >= low && x <= high;
const invalid = () => reply({ error: 'Неверный формат данных.' }, 400);

Deno.serve(async (request: Request) => {
  if (request.headers.get('Origin') !== origin) return reply({ error:'Запрос отклонён.' }, 403);
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  if (request.method !== 'POST') return reply({ error: 'Ожидается POST.' }, 405);
  let data;
  try {
    if (Number(request.headers.get('Content-Length')) > 8192) return invalid();
    const text = await request.text();
    if (text.length > 8192) return invalid();
    data = JSON.parse(text);
    if (!data || typeof data !== 'object') return invalid();
  } catch { return invalid(); }
  try {
    // Public write only. The same completed shift can be retried without adding an attempt.
    if (data.action === 'submit') {
      const { n, letter, variant, finished, flags, answer } = data;
      if (!integer(n, 1, 99999) || typeof letter !== 'string' || !/^[А-ЯЁA-Z]$/.test(letter) ||
          !integer(variant, 1, 5) || !integer(finished, Date.now()-7*86400000, Date.now()+86400000) ||
          typeof flags !== 'string' || !/^[01]{12}$/.test(flags) ||
          typeof answer !== 'string' || answer.length > 900 || answer.includes('\u0000') ||
          !/[а-яёa-z]/i.test(answer) || !/\S+\s+\S+/u.test(answer)) return invalid();
      const stamp = new Date(finished).toISOString();
      const [ok] = await sql`
        with accepted as (
          insert into hotel_shift.attempts(participant,initial,variant,finished_at,flags,answer)
          select ${n},${letter},${variant},${stamp}::timestamptz,${flags},${answer}
          where (select count(*) from hotel_shift.attempts
                 where participant=${n} and initial=${letter}
                   and received_at > now() - interval '10 minutes') < 10
          on conflict do nothing returning 1
        )
        select 1 from accepted union all
        select 1 from hotel_shift.attempts where participant=${n} and initial=${letter}
          and variant=${variant} and finished_at=${stamp}::timestamptz and flags=${flags} and answer=${answer}
        limit 1`;
      if (!ok) return reply({error:'Сохраните отчёт или повторите отправку позже.'}, 429);
      return reply({ ok:true });
    }
    if (!(await authorized(data.key))) return reply({ error:'Проверьте ключ преподавателя.' }, 401);
    if (data.action === 'read') {
      const after = data.after ?? 0;
      if (!integer(after,0)) return invalid();
      const rows = await sql`
        select id,participant as n,initial as letter,variant,finished_at as finished,flags,answer,review
        from hotel_shift.attempts where id > ${after} order by id limit 301`;
      return reply({ rows:rows.slice(0,300), more:rows.length > 300 });
    }
    if (data.action === 'review') {
      const {id, review, previous} = data;
      if (!integer(id,1) || !integer(review,0,3) || !(previous === null || integer(previous,0,3))) return invalid();
      const [updated] = await sql`
        update hotel_shift.attempts set review=${review}
        where id=${id} and (review is not distinct from ${previous}::smallint or review=${review})
        returning id`;
      return updated ? reply({ok:true}) : reply({error:'Оценка уже изменилась. Обновите ведомость.'},409);
    }
    return invalid();
  } catch {
    // Never log the key or student submissions.
    return reply({error:'Сервис временно недоступен.'},503);
  }
});
