import { $, esc, flash, icon, labelFor, setMain } from '../common.mjs';
import { stages, scoreFor, PASS_SCORE } from '../course.mjs?v=4';

const apiLocations = [
  'https://tcewuejwkukwdvlelrmk.functions.supabase.co/restaurant-hall-teacher',
  'https://tcewuejwkukwdvlelrmk.supabase.co/functions/v1/restaurant-hall-teacher',
];
let teacherKey = '';
let teacherRows = [];
const statsFilter = { search: '', group: '' };
let statsCursor;
let statsMore = false;

const dateFormat = new Intl.DateTimeFormat('ru', { dateStyle: 'short', timeStyle: 'short' });

async function teacherRequest(action, options = {}) {
  for (const url of apiLocations) {
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: JSON.stringify({ ...options, action, key: teacherKey }),
        credentials: 'omit',
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (response.ok) return result;
      if (response.status < 500 && typeof result.error === 'string') {
        throw Object.assign(new Error(result.error), { status: response.status });
      }
    } catch (error) {
      if (error.status) throw error;
    }
  }
  throw new Error('Сервер статистики недоступен. Повторите запрос.');
}

async function stats(focus = false) {
  const result = await teacherRequest('read');
  teacherRows = result.rows;
  statsMore = result.more;
  statsCursor = teacherRows.at(-1);
  renderStats(focus);
}


const fold = value => value.toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/[‐‑‒–—−]/gu, '-');
const participantLabel = row => 'Участник №' + row.participant_number;
const statusFor = row => !row.finished_at ? 'В процессе' : row.score >= PASS_SCORE ? 'Зачёт' : 'Повторить';
const errorCount = row => row.stages.reduce((total, step) => total + step.errors, 0);

function filteredRows() {
  const query = fold(statsFilter.search.trim());
  const numberQuery = /^\d+$/u.test(query) ? String(Number(query)) : query.replace(/^№\s*/u, '');
  return teacherRows.filter(row => (!statsFilter.group || statsFilter.group === row.group_key)
    && (!query || String(row.participant_number).includes(numberQuery) || fold(row.student_group).includes(query)));
}

function groupParticipants(rows) {
  const map = new Map();
  for (const row of rows) {
    const person = JSON.stringify([row.group_key, row.participant_number]);
    if (!map.has(person)) map.set(person, []);
    map.get(person).push(row);
  }
  return [...map.values()];
}

function detailsFor(row) {
  return `<details class="attempt-detail"><summary><span>${dateFormat.format(new Date(row.started_at))}</span><strong>${row.score} / 100</strong><span class="attempt-status ${row.finished_at && row.score >= PASS_SCORE ? 'success' : ''}">${statusFor(row)}</span><span>${errorCount(row)} ош.</span></summary>
    <ul>${stages.map((stage, index) => {
      const item = row.stages[index];
      const labels = Object.entries(item?.marks || {}).sort((a, b) => b[1] - a[1]).map(([id, count]) =>
        `${esc(labelFor(stage.items ?? stage.options, id))} (${count})`);
      return `<li><div><span>${stage.title}</span><strong>${item?.passed ? scoreFor(item.errors) + ' / 10' : item ? 'В работе' : 'Не начат'}</strong></div>${labels.length ? `<p>Ошибочных проверок: ${item.errors}. Сложности: ${labels.join(', ')}.</p>` : ''}</li>`;
    }).join('')}</ul>
    </details>`;
}

function statsResults() {
  const rows = filteredRows();
  const groups = groupParticipants(rows);
  $('#stats-summary').innerHTML = `
    <div><strong>${groups.length}</strong><span>Участников</span></div>
    <div><strong>${rows.length}</strong><span>Попыток</span></div>
    <div><strong>${groups.filter(list => list.some(row => row.finished_at && row.score >= PASS_SCORE)).length}</strong><span>Получили зачёт</span></div>`;
  $('#people').innerHTML = groups.length ? groups.map(attempts => {
    const row = attempts[0];
    const finished = attempts.filter(item => item.finished_at);
    const best = finished.length ? Math.max(...finished.map(item => item.score)) : null;
    return `<details class="person"><summary><span><strong>${esc(participantLabel(row))}</strong><small>Группа ${esc(row.student_group)}</small></span><span>Попыток: ${attempts.length}</span><span>${best === null ? 'Без итога' : `Лучший: <strong>${best}</strong> / 100`}</span></summary><div class="person-attempts">${attempts.map(detailsFor).join('')}</div></details>`;
  }).join('') : '<p class="empty">По этим условиям пока нет попыток.</p>';
  $('#export').disabled = !rows.length;
}

function renderStats(focus) {
  const groups = new Map(teacherRows.map(row => [row.group_key, row.student_group]));
  setMain(`<div class="stats-page">
      <div class="stats-title"><div><p class="section-kicker">Кабинет преподавателя</p><h1>Статистика смены</h1></div>
        <div class="stats-actions">
          <button class="secondary" id="import" type="button">Загрузить файл попытки</button>
          <input id="attempt-file" type="file" accept=".json,application/json" hidden>
          <button class="secondary" id="export" type="button">${icon('download')} Скачать CSV</button>
        </div></div>
      <div id="stats-summary" class="stats-metrics"></div>
      <section class="reports" aria-labelledby="reports-title">
        <div class="reports-heading"><h2 id="reports-title">Попытки участников</h2><button class="plain-button" id="refresh" type="button">${icon('restart')} Обновить</button></div>
        <div class="filters">
          <label>Поиск по номеру или группе<input id="find" type="search" placeholder="Начните вводить" value="${esc(statsFilter.search)}"></label>
          <label>Номер группы<select id="group-filter"><option value="">Все группы</option>${[...groups].sort((a, b) => a[1].localeCompare(b[1], 'ru', { numeric: true })).map(([id, label]) => `<option value="${esc(id)}"${statsFilter.group === id ? ' selected' : ''}>${esc(label)}</option>`).join('')}</select></label>
        </div>
        <p id="import-status" class="muted" role="status"></p><div id="people"></div><p id="error" class="form-error" role="alert"></p>
        ${statsMore ? '<button class="secondary" id="more" type="button">Загрузить более ранние попытки</button><p class="muted">Сводка и CSV включают загруженные попытки.</p>' : ''}
      </section>
    </div>`, focus);
  statsResults();
  $('#find').addEventListener('input', event => { statsFilter.search = event.target.value; statsResults(); });
  $('#group-filter').addEventListener('change', event => { statsFilter.group = event.target.value; statsResults(); });
  $('#refresh').addEventListener('click', async event => {
    const button = event.currentTarget;
    button.disabled = true;
    flash('');
    try { await stats(true); }
    catch (error) { flash(error.message); }
    finally { button.disabled = false; }
  });
  $('#export').addEventListener('click', exportCSV);
  $('#import').addEventListener('click', () => $('#attempt-file').click());
  $('#attempt-file').addEventListener('change', async event => {
    const file = event.target.files[0];
    if (!file) return;
    $('#import').disabled = true;
    flash('');
    flash('Загружаем попытку…', '#import-status');
    try {
      if (file.size > 160_000) throw new Error('Файл слишком большой.');
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data?.packets)) throw new Error('Выберите файл попытки из игры.');
      await teacherRequest('import', { packets: data.packets });
      await stats();
      flash('Попытка добавлена в статистику.', '#import-status');
    } catch (failure) {
      flash(failure.message || 'Не удалось загрузить файл.');
      flash('', '#import-status');
    } finally {
      event.target.value = '';
      if ($('#import')) $('#import').disabled = false;
    }
  });
  $('#more')?.addEventListener('click', async event => {
    event.target.disabled = true;
    try {
      const result = await teacherRequest('read', { before: statsCursor.updated_at, id: statsCursor.id });
      const ids = new Set(teacherRows.map(row => row.id));
      teacherRows.push(...result.rows.filter(row => !ids.has(row.id)));
      statsCursor = result.rows.at(-1) ?? statsCursor;
      statsMore = result.more;
      renderStats(false);
    } catch (failure) {
      event.target.disabled = false;
      flash(failure.message);
    }
  });
}

function exportCSV() {
  const header = ['Номер участника', 'Группа', 'Начало', 'Завершение', 'Баллы из 100', 'Статус', 'Ошибочных проверок', ...stages.flatMap(step => [step.title + ' · баллы', step.title + ' · ошибки'])];
  const rows = filteredRows().map(row => [row.participant_number, row.student_group,
    dateFormat.format(new Date(row.started_at)), row.finished_at ? dateFormat.format(new Date(row.finished_at)) : '',
    row.score, statusFor(row), errorCount(row), ...stages.flatMap((_, index) => {
      const item = row.stages[index];
      return [item?.passed ? scoreFor(item.errors) : '', item?.errors ?? ''];
    })]);
  const cell = value => {
    let str = String(value);
    if (/^\s*[=+@-]/u.test(str)) str = "'" + str;
    return '"' + str.replaceAll('"', '""') + '"';
  };
  const csv = '\uFEFF' + [header, ...rows].map(row => row.map(cell).join(';')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const download = Object.assign(document.createElement('a'), { href: url, download: 'restaurant-hall-results.csv' });
  download.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

$('#teacher-login').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const submit = $('button', form);
  const input = $('#teacher-key', form);
  teacherKey = input.value.trim();
  submit.disabled = true;
  input.disabled = true;
  flash('');
  try {
    if (!/^hall_[0-9a-f]{64}$/u.test(teacherKey)) throw new Error('Введите ключ преподавателя из файла.');
    await stats(true);
  } catch (error) {
    flash(error.message);
    teacherKey = '';
  } finally {
    input.value = '';
    input.disabled = false;
    submit.disabled = false;
  }
});
