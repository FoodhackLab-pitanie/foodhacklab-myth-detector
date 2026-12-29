'use strict';
const {bank,plans,practice}=DUTY;
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const app=$('#app'), dialog=$('#dialog');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/ё/g,'е').trim().replace(/^[«"“]+|[.,!?»"”]+$/g,'').trim().replace(/\s+/g,' ');
const shuffle=arr=>{const copy=arr.slice();for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]]}return copy};
const paths={
  key:'<circle cx="16.4" cy="7.6" r="5.3"/><path d="m12.6 11.4-10.2 10.2m1.7-1.7L7 22.7m.3-6 2.7 2.7"/><circle cx="17.7" cy="6.3" r=".7"/>',
  hotel:'<path d="M2 22h20M5 22V7h14v15M8 7V3h8v4m-6 15v-5h4v5M8 10v1m4-1v1m4-1v1m-8 2v1m4-1v1m4-1v1"/>',
  sun:'<path d="M2 17h20M3 21q2-1.4 4 0t4 0 4 0 4 0h2M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2M1 13h2m18 0h2"/>',
  food:'<path d="M4 2v6a3 3 0 0 0 6 0V2M7 2v20M20 2c-4 2-5 7-5 12h5m0-12v20"/>',
  help:'<circle cx="12" cy="12" r="9.6"/><path d="M9 9a3 3 0 1 1 4.6 2.5c-.9.5-1.6 1-1.6 2.4m0 3v.2"/>',
  sound:'<path d="M11 3 5 8H2v8h3l6 5zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  mute:'<path d="M11 3 5 8H2v8h3l6 5zM16 10l5 5m-5 0 5-5"/>',
  next:'<path d="M3 12h18m-7-7 7 7-7 7"/>',check:'<path d="m4 12 5 5L20 6"/>',close:'<path d="m6 6 12 12m0-12L6 18"/>',
  time:'<circle cx="12" cy="12" r="9.1"/><path d="M12 6v6l4 2"/>',
  map:'<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15"/>',
  list:'<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1" fill="currentColor"/><path d="M9 11h6m-6 5h6"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  hash:'<path d="M5 9h15M4 15h15M10 3 7 21M17 3l-3 18"/>',
  save:'<path d="M12 2v13m5-5-5 5-5-5M3 15v5h18v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  exit:'<path d="M11 4H4v16h7M9 12h13m-5-5 5 5-5 5"/>',
  pin:'<path d="M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  star:'<path d="m12 2 2.9 6.5 7.1.9-5.2 4.9 1.3 7-6.1-3.5-6.1 3.5 1.3-7L2 9.4l7.1-.9Z"/>'
};
const icon=(name,size=21)=>`<svg aria-hidden="true" focusable="false" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
const brand=`<div class="brand"><svg viewBox="0 0 64 54" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M26 42 4 26Q0 17 10 16q0-9 10-9 3-7 12-4 9-3 12 4 10 0 10 9 10 1 6 10L38 42Z"/><path d="M32 42V3M20 7l10 35M10 16l18 26M44 7 34 42m20-26L36 42M25 41q-4 7 1 9l6-2 6 2q5-2 1-9"/></svg><div>Ривьера<span aria-hidden="true">${icon('star',10).repeat(5)}</span></div></div>`;
const sites=[
  {name:'Гранд-отель',ico:'hotel',who:'Алина',role:'Администратор отеля',intro:'В отеле начинается большой заезд. Помогите Алине подготовить команду службы приёма и размещения.',win:'Стойка готова к заезду. Алина передала вам ключ от главного корпуса.'},
  {name:'Туркомплекс',ico:'sun',who:'Михаил',role:'Координатор экскурсий',intro:'На причале открывается сезон прогулок. Вместе с Михаилом подготовьте сотрудников экскурсионного бюро.',win:'Михаил собрал команду у причала и вручил вам ключ от экскурсионного бюро.'},
  {name:'Ресторан',ico:'food',who:'Вера',role:'Метрдотель',intro:'В ресторане при отеле готовятся к банкету. Вере нужна помощь с работой смены и подготовкой официантов.',win:'Вера встречает гостей на террасе. Ключ от ресторана теперь у вас.'}
];
const labels=['ПК-1.1','ПК-1.2','УК-6.1','УК-6.2'];
const themes=['Подбор и адаптация','Управление работой служб','Самоконтроль и развитие','Обучение и карьера'];
let run=null, current=0, sound=false, audioCtx, roster=[];
const storage=new URLSearchParams(location.search).has('demo')?'riviera:demo:2':'riviera:shift:2';
const save=()=>{try{if(run)sessionStorage.setItem(storage,JSON.stringify(run));else sessionStorage.removeItem(storage)}catch{}};
function sfx(hit){
  if(!sound)return;
  try{
    audioCtx??=new (window.AudioContext||window.webkitAudioContext)();audioCtx.resume();
    const t=audioCtx.currentTime,osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
    osc.type='sine';osc.frequency.setValueAtTime(hit?1175:245,t);osc.frequency.exponentialRampToValueAtTime(hit?1160:150,t+.08);
    gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(.09,t+.012);gain.gain.exponentialRampToValueAtTime(.0001,t+(hit ? .55 : .14));
    osc.connect(gain).connect(audioCtx.destination);osc.start(t);osc.stop(t+.65);
  }catch{}
}
function header(center=''){
  return `<header>${brand}${center}<nav><button class="round" id="sound" data-action="sound" aria-label="${sound?'Выключить':'Включить'} звуки" aria-pressed="${sound}">${icon(sound?'sound':'mute',20)}</button><button class="ghost help" data-action="help" aria-label="Как играть">${icon('help',19)}<span>Как играть</span></button>${run?`<button class="round" data-action="leave" aria-label="Выйти из смены" title="Выйти из смены">${icon('exit',19)}</button>`:''}</nav></header>`;
}
const idLabel=()=>`№ ${run.n} · ${run.letter}`;
const bySite=i=>run.records.filter(r=>r.site===i);
const score=rows=>rows.filter(r=>r.ok).length;
const keys=()=>sites.filter((s,i)=>bySite(i).length===4).length;
const countInfo=()=>`<div class="countInfo"><span>${icon('user',17)}${idLabel()}</span><span>${icon('key',18)}${keys()} / 3</span><span>${icon('star',17)}${score(run.records)} / 12</span></div>`;
function page(cls,html){
  document.body.className=cls;
  app.innerHTML=html;
  app.focus({preventScroll:true});scrollTo(0,0);
}
function modal(title,html,kind=''){
  dialog.className=kind;
  dialog.innerHTML=`<button data-action="close" class="dismiss" aria-label="Закрыть">${icon('close')}</button><h2 id="modalTitle">${title}</h2>${html}`;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
function help(){
  modal('Как играть',`<p>Вы управляете персоналом курорта «Ривьера». В каждой из трёх служб примите четыре решения. Затем решите одну ситуационную задачу своими словами.</p>
  <ol><li>Введите номер по списку и первую букву фамилии. Номеру соответствует один из пяти вариантов.</li><li>Нажмите на метку, чтобы выбрать первую локацию, или начните с гранд-отеля. После четырёх решений вы получите ключ. За четыре верных ответа служба вручит золотой ключ, за три — серебряный, за остальные результаты — бронзовый.</li><li>За полностью верный ответ начисляется один балл. Если в задании несколько ответов, пар или частей, верными должны быть все. В заданиях на термин можно открыть подсказку. После проверки изменить ответ нельзя.</li><li>В финале напишите два-три предложения. Подсказка поможет построить ответ. Преподаватель оценит его отдельно по двум критериям. Максимум за тест — 12 баллов, за решение ситуации — 2.</li><li>Передайте преподавателю весь скопированный итог или файл отчёта. Повторная смена откроет следующий вариант.</li></ol>
  <p>Лимита времени нет. Прогресс сохраняется при обновлении страницы в этой вкладке, если браузер разрешает хранение данных. Результаты автоматически никуда не отправляются.</p>
  <p class="fine">БТ 43.03.03 ГД Б1ВФ6 · Управление персоналом гостиничной индустрии. Профиль «Гостинично-ресторанная деятельность». Компетенции ПК-1 и УК-6.</p><button class="primary" data-action="close">Понятно ${icon('check')}</button>`);
}
function pins(){
 return `<div class="backdrop" aria-hidden="true"></div><div class="markers" aria-label="Карта курорта">${sites.map((s,i)=>{
  const done=run&&bySite(i).length===4;
  return `<button class="pin p${i} ${done?'done':''}" data-action="spot" data-site="${i}" aria-label="${s.name}${done?', ключ получен':', посмотреть локацию'}" ${done?'disabled':''}>
  <span class="tag">${icon(done?'check':s.ico,21)}${s.name}</span><span class="stem"></span><span class="target"></span></button>`
 }).join('')}</div>`;
}
function home(){
  run=null;current=0;save();
  page('welcome',`${header()}${pins()}<section class="intro">
    <div class="eyebrow">Управление персоналом</div>
    <h1>Большая <i>смена</i></h1>
    <p class="brief">Вы — управляющий курортом «Ривьера». Соберите три ключа от служб курорта и опишите своё решение в финальной ситуации.</p>
    <div class="stats"><span>${icon('pin',17)}3 локации</span><span>${icon('help',17)}12 вопросов</span><span>${icon('list',17)}1 задача</span></div>
    <form id="login" autocomplete="off" novalidate>
      <div class="fields">
      <label>Номер по списку<span>${icon('hash',19)}<input name="num" id="num" maxlength="5" inputmode="numeric" placeholder="Например, 12" required></span></label>
      <label>Первая буква фамилии<span>${icon('user',19)}<input name="letter" id="letter" maxlength="1" placeholder="Например, А" required spellcheck="false"></span></label>
      </div>
      <div class="formError" role="alert"></div>
      <button type="submit" class="primary launch">${icon('key',24)}<span>Начать смену</span>${icon('next',23)}</button>
    </form>
    <div id="startpoint" aria-live="polite"></div>
    </section>
    <footer><span>43.03.03 <b>·</b> Гостиничное дело</span><span class="explore">${icon('map',17)} Выберите на карте, где начать смену</span></footer>`);
  $('#login').onsubmit=e=>{
    e.preventDefault();
    const n=$('#num').value.trim(),letter=$('#letter').value.trim().toUpperCase(),err=$('.formError');
    if(!/^\d{1,5}$/.test(n)||!Number(n)){err.textContent='Укажите целый номер по списку от 1 до 99 999.';$('#num').focus();return}
    if(!/^[А-ЯЁA-Z]$/.test(letter)){err.textContent='Укажите одну букву фамилии.';$('#letter').focus();return}
    begin(Number(n),letter,(Number(n)-1)%5,current);
  };
}
function preview(i){
 const s=sites[i];
 modal(s.name,`<div class="preview"><img src="assets/team-${i}.webp" alt=""><div><strong>${s.who}</strong><br><small>${s.role}</small><p>${s.intro}</p></div></div>
 <button data-action="go" data-site="${i}" class="primary">${run?'Перейти к заданиям':'Начать здесь'} ${icon('next')}</button>`);
}
function begin(n,letter,v,site){
 run={n,letter,v,site,records:[],phase:'play',started:Date.now()};
 play();
}
function move(i){
 if(run){if(bySite(i).length===4)return;run.site=i;run.phase='play';play();return}
 current=i;
 all('.pin').forEach((b,k)=>b.classList.toggle('selected',k===i));
 $('#startpoint').textContent='Первая локация — '+sites[i].name.toLowerCase();
 if(!$('#num').value)$('#num').focus();else if(!$('#letter').value)$('#letter').focus();else $('.launch').focus();
}
function keyLevel(i){
 const n=score(bySite(i));return n===4?'Золотой':n===3?'Серебряный':'Бронзовый';
}
function collected(){
 return '<div class="collection">'+sites.map((s,i)=>`<div class="award"><span class="tier${score(bySite(i))}">${icon('key',23)}</span><div><strong>${s.name}</strong><small>${keyLevel(i)} ключ · ${score(bySite(i))} из 4</small></div></div>`).join('')+'</div>';
}
function mapScreen(){
 run.phase='map';save();
 const day=run.records.at(-1).site, count=score(bySite(day));
 page('welcome interlude',`${header(countInfo())}${pins()}<section class="intro">
 <div class="eyebrow">Получено ключей · ${keys()} из 3</div>
 <div class="keyRing">${sites.map((s,i)=>`<span class="${bySite(i).length===4?'got tier'+score(bySite(i)):''}">${icon('key',30)}</span>`).join('')}</div>
 <h2>${sites[day].name}</h2>
 <p class="brief">${sites[day].win}</p><p class="earned">${keyLevel(day)} ключ · ${count} из 4 верных решений</p>
 <h3>Куда отправимся дальше?</h3><div class="dest">${sites.map((s,i)=>bySite(i).length===4?'':`<button class="ghost" data-action="go" data-site="${i}">${icon(s.ico)} ${s.name} ${icon('next',17)}</button>`).join('')}</div>
 </section>`);
}
function taskHtml(t,j,compound){
 const prefix='q'+j;
 const hint={one:'Один ответ',multi:'Выберите несколько ответов',pairs:'Выберите вариант для каждой строки',word:'Впишите термин',number:'Введите целое число'}[t.kind];
 let body;
 if(t.kind==='one'||t.kind==='multi'){
   body=shuffle([...t.ok,...t.other]).map(v=>`<label class="option"><input type="${t.kind==='one'?'radio':'checkbox'}" name="${prefix}" value="${esc(v)}"><span class="tick">${icon('check',15)}</span><span>${v}</span></label>`).join('');
 }else if(t.kind==='pairs'){
   const options=shuffle(t.pairs.map(p=>p[1])).map(v=>`<option>${esc(v)}</option>`).join('');
   body=t.pairs.map(([left],i)=>`<label class="pair"><span>${left}</span><b>=</b><span class="pickbox"><span aria-hidden="true">Выберите…</span><select name="${prefix}p${i}"><option value="">Выберите…</option>${options}</select></span></label>`).join('');
 }else{
   body=`<div class="entry"><input type="text" name="${prefix}" aria-label="${esc(t.ask)}" maxlength="${t.kind==='number'?5:90}" placeholder="${t.kind==='number'?'0':'Название термина'}" ${t.kind==='number'?'inputmode="numeric"':''} autocomplete="off" spellcheck="false"><b>${t.unit||''}</b></div>`;
 }
 return `<fieldset><legend>${compound?(j+1)+'. ':''}${t.ask}</legend><div class="hint">${hint}</div>${body}${t.hint?`<details class="clue"><summary>${icon('help',18)}Подсказка</summary><p>${t.hint}</p></details>`:''}</fieldset>`;
}
function marked(t,answers){
 if(t.kind==='number')return /^\d+$/.test(answers[0])&&Number(answers[0])===Number(t.ok[0]);
 if(t.kind==='word')return t.ok.some(o=>norm(o)===norm(answers[0]));
 if(t.kind==='pairs')return t.pairs.every((p,i)=>p[1]===answers[i]);
 return answers.length===t.ok.length&&t.ok.every(v=>answers.includes(v));
}
function collect(q){
 const f=new FormData($('#answers'));
 return q.tasks.map((t,j)=>t.kind==='pairs'?t.pairs.map((p,i)=>f.get('q'+j+'p'+i)):f.getAll('q'+j).map(v=>v.trim()));
}
function validate(q){
 const answers=collect(q);
 const ready=answers.every((a,i)=>a.length&&a.every(v=>v.length)&&(q.tasks[i].kind!=='number'||/^\d+$/.test(a[0])));
 $('#check').disabled=!ready;
 return ready;
}
function play(){
 save();
 const i=run.site, s=sites[i], idx=bySite(i).length-(run.phase==='reveal'?1:0);
 const q=bank[plans[run.v][i][idx]],shown=run.phase==='reveal',record=run.records.at(-1);
 page('inside',`${header(countInfo())}
 <section class="desk">
 <aside style="--person:url(assets/team-${i}.webp)">
 <div class="loc">${icon(s.ico,18)} ${s.name}</div>
 <div class="staff"><div class="who">${s.who} <small>${s.role}</small></div><p>«${q.situation}»</p></div>
 </aside>
 <article class="paper"><div class="track"><strong>${s.name} · ${idx+1} из 4</strong><span>Задание ${run.records.length+(shown?0:1)} из 12</span></div>
 <div class="progress">${Array.from({length:12},(_,k)=>`<i class="${k<run.records.length?(run.records[k].ok?'right':'wrong'):k===run.records.length&&!shown?'now':''}"></i>`).join('')}</div>
 <h2>${q.title}</h2>
 ${shown?feedback(q,record):`<form id="answers" ${q.tasks.length>1?'class="compound"':''} autocomplete="off">
 ${q.tasks.map((t,j)=>taskHtml(t,j,q.tasks.length>1)).join('')}
 <button class="primary" id="check" type="submit" disabled>Принять решение ${icon('next')}</button></form>`}
 </article></section>`);
 if(shown)return;
 const form=$('#answers');
 form.oninput=form.onchange=e=>{
  if(e.target.tagName==='SELECT'){
   const s=e.target;
   s.previousElementSibling.textContent=s.value||'Выберите…';
   s.parentElement.classList.toggle('chosen',!!s.value);
  }
  validate(q);
 };
 form.onsubmit=e=>{
  e.preventDefault();
  if(run.phase!=='play'||!validate(q))return;
  const answers=collect(q),ok=q.tasks.every((t,j)=>marked(t,answers[j]));
  run.records.push({id:q.id,site:i,answers,ok});run.phase='reveal';sfx(ok);play();
 };
}
function answerDetails(q,r){
 return q.tasks.map((t,j)=>{
   const a=r.answers[j],ok=marked(t,a);
   if(t.kind==='pairs')return `<div class="solutions">${t.pairs.map(([left,right],k)=>`<p class="${a[k]===right?'pass':'fail'}">${icon(a[k]===right?'check':'close',16)}<span>${left} = <strong>${right}</strong>${a[k]===right?'':'<small>Ваш ответ — '+esc(a[k])+'</small>'}</span></p>`).join('')}</div>`;
   return `<div class="solution ${ok?'pass':'fail'}">${icon(ok?'check':'close',18)}<div>${q.tasks.length>1?'<small>'+t.ask+'</small>':''}${!ok?'<small>Ваш ответ — '+esc(a.join(' · '))+'</small>':''}<strong>${(t.kind==='word'?[t.ok[0]]:t.ok).join(' · ')} ${t.unit||''}</strong></div></div>`;
 }).join('');
}
function feedback(q,r){
 const end=run.records.length===12,key=bySite(run.site).length===4;
 return `<div class="outcome ${r.ok?'yes':'no'}">${icon(r.ok?'check':'close',23)}${r.ok?'Верное решение · +1 балл':'Есть ошибка · 0 баллов'}</div>
 <div class="hint">Правильный ответ</div>${answerDetails(q,r)}<p class="why">${q.why}</p>
 <button class="primary" data-action="next">${end?'Перейти к итоговой задаче':key?'Получить ключ':'Следующая ситуация'} ${icon(key?'key':'next')}</button>`;
}
function next(){
 if(!run||run.phase!=='reveal')return;
 if(run.records.length===12)return writeCase();
 if(bySite(run.site).length===4)return mapScreen();
 run.phase='play';play();
}
function totals(){
 return labels.map((l,i)=>score(run.records.filter(r=>bank[r.id].indicator===i)));
}
function writeCase(){
 const q=practice[run.v],s=sites[q.site];
 run.phase='practice';
 run.draft=run.draft||'';
 save();
 page('inside',`${header(countInfo())}
 <section class="desk practical">
 <aside style="--person:url(assets/team-${q.site}.webp)">
 <div class="loc">${icon(s.ico,18)} ${s.name}</div>
 <div class="staff"><div class="who">${s.who} <small>${s.role}</small></div><p>«${q.situation}»</p></div>
 </aside>
 <article class="paper">
 <div class="track"><strong>${s.name}</strong><span>Итоговая задача</span></div>
 <h2>${q.title}</h2>
 <form id="written">
 <label for="decision" class="ask">${q.ask}</label>
 <div class="guide">Напишите решение своими словами. Достаточно двух-трёх предложений.</div>
 <details class="clue"><summary>${icon('help',18)}Подсказка</summary><p>${q.hint}</p></details>
 <textarea id="decision" name="decision" maxlength="900" rows="5" placeholder="Моё решение…" aria-describedby="manual" required>${esc(run.draft)}</textarea>
 <div class="noteRow"><small id="manual">Преподаватель проверит ответ отдельно от теста.</small><small id="nchars"></small></div>
 <div role="alert" id="writtenError"></div>
 <button type="submit" class="primary">Завершить смену ${icon('check')}</button>
 </form></article></section>`);
 const field=$('#decision');
 const edit=()=>{
  run.draft=field.value;
  $('#nchars').textContent=field.value.length+' / 900';
  $('#writtenError').textContent='';
  save();
 };
 field.oninput=edit;
 edit();
 $('#written').onsubmit=e=>{
  e.preventDefault();
  if(run.phase!=='practice')return;
  const answer=field.value.trim();
  if(!/[а-яёa-z]/i.test(answer)||answer.split(/\s+/).length<2){
   $('#writtenError').textContent='Опишите своё решение. Укажите, что вы сделаете и почему.';
   field.focus();return;
  }
  run.decision=answer;
  delete run.draft;
  run.finished=Date.now();
  results();
 };
}
function practiceOutcome(){
 const q=practice[run.v];
 return `<details class="debrief"><summary>${icon('list',19)}<span>Ваше решение · ${q.title}</span></summary>
 <p>${q.situation}</p><p><strong>${q.ask}</strong></p>
 <p class="quote">${esc(run.decision)}</p>
 <h4>Один из возможных вариантов</h4><p>${q.example}</p>
 <h4>Критерии проверки</h4><ul>${q.criteria.map(c=>'<li>'+c+'</li>').join('')}</ul>
 <p class="fine">${q.source}</p></details>`;
}
function copyText(){
 const stamp=new Date(run.finished).toISOString();
 const summary='Ривьера · № '+run.n+' '+run.letter+' · Вариант '+(run.v+1)+' · '+score(run.records)+'/12 · '+totals().map((n,i)=>labels[i]+' '+n+'/3').join(' · ')+' · '+stamp;
 return [summary,'Задача · '+practice[run.v].title,'Решение · '+run.decision.replace(/\s+/g,' ')].join('\n');
}
function report(){
 const q=practice[run.v];
 return [copyText(),'','Большая смена. Управление персоналом гостиничной индустрии, 43.03.03',
 'Завершено '+new Date(run.finished).toLocaleString('ru-RU'),
 'Тестовые задания',
 ...run.records.map(r=>sites[r.site].name+' — '+bank[r.id].title+' — '+(r.ok?'1 балл':'0 баллов')),
 '','Ситуационная задача. Проверяется преподавателем отдельно.',
 q.situation,q.ask,'Критерии проверки',...q.criteria.map((s,i)=>(i+1)+'. '+s),q.source].join('\n');
}
function download(filename,data,mime){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:mime+';charset=utf-8'}));a.download=filename;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
async function copyReport(){
 const value=copyText();
 try{await navigator.clipboard.writeText(value);$('#copied').textContent='Скопированы все три строки. Передайте их преподавателю.'}
 catch{modal('Итог смены','<p>Скопируйте весь текст для преподавателя, включая решение задачи.</p><textarea readonly rows="5">'+esc(value)+'</textarea>');$('dialog textarea').select()}
}
function results(){
 run.phase='end';save();const total=score(run.records);
 const missed=run.records.filter(r=>!r.ok);
 page('inside',`${header()}<section class="sheet">
 <div class="summary"><div class="medal"><strong>${total}</strong>из 12</div><div><div class="mini">Курорт «Ривьера» · ${idLabel()} · Вариант ${run.v+1}</div>
 <h2>Смена завершена</h2><div class="resultStats">${icon('key',20)} ${Math.round(total/12*100)}% верных ответов в тесте</div></div></div>
 ${collected()}<div class="breakdown">${totals().map((n,i)=>`<div><small>${labels[i]}</small><b>${n} / 3</b><span>${themes[i]}</span><div class="bar"><div style="width:${100*n/3}%"></div></div></div>`).join('')}</div>
 <p>${missed.length?'Разбор ошибок доступен в журнале смены.':'Все ответы в тесте верны.'} Ситуационную задачу преподаватель проверит отдельно и выставит от 0 до 2 баллов.</p>
 ${practiceOutcome()}
 <p class="sendNote">Передайте преподавателю файл отчёта или скопируйте итог целиком. В него входит и письменный ответ.</p>
 <div class="actions"><button class="primary" data-action="download">${icon('save')}Сохранить отчёт</button><button class="secondary" data-action="copy">${icon('copy')}Скопировать итог</button></div>
 <small id="copied" aria-live="polite"></small>
 <h3>Журнал смены</h3><p class="fine">Откройте вопрос, чтобы увидеть ответ и источник. БТ — база тестовых заданий, ОМ — оценочные материалы дисциплины.</p>
 ${run.records.map((r,k)=>{const q=bank[r.id];return `<details><summary class="${r.ok?'pass':'fail'}">${icon(r.ok?'check':'close',18)}<span>${k+1}. ${q.title}</span><small>${labels[q.indicator]}</small></summary><p>${q.situation}</p>${q.tasks.length===1?'<p>'+q.tasks[0].ask+'</p>':''}${answerDetails(q,r)}<p>${q.why}</p><p class="fine">Источник — ${q.source}</p></details>`}).join('')}
 <div class="actions"><button class="secondary" data-action="leave">Другой участник</button><button class="primary" data-action="repeat">Следующая смена ${icon('next')}</button></div></section>`);
}
function confirmLeave(repeat){
 modal(repeat?'Следующая смена':'Выйти из смены?',`<p>${run.phase==='end'?'Сохраните отчёт перед выходом. При переходе текущий итог закроется.':'На этом устройстве текущий прогресс будет сброшен.'}</p><div class="actions"><button data-action="close" class="secondary">Остаться</button><button class="primary" data-action="${repeat?'repeatYes':'leaveYes'}">${repeat?'Начать':'Выйти'}</button></div>`);
}
function teacher(){
 page('inside',`<header>${brand}<a class="ghost" href="./">К игре ${icon('next',17)}</a></header>
 <section class="sheet teacher"><div class="mini">43.03.03 · Гостиничное дело</div><h2>Ведомость группы</h2>
 <a class="classlink" href="classroom.html" target="_blank" rel="noopener">Показать QR-код группе ${icon('next',17)}</a>
 <p>Попросите студентов нажать «Скопировать итог» и прислать текст целиком или передать вам файл отчёта. Вставьте итоги вместе или выберите сразу несколько файлов. В каждой строке нажмите «Проверить», чтобы прочитать письменное решение и отметить выполненные критерии.</p>
 <textarea id="importText" rows="4" aria-label="Итоги студентов" placeholder="Вставьте сюда итоги вместе с письменными ответами"></textarea>
 <div class="actions"><button class="primary" data-action="add">Добавить итоги</button>
 <label class="secondary">Выбрать отчёты<input class="upload" id="upload" type="file" accept=".txt,text/plain" multiple></label></div>
 <p id="status" role="status"></p><div id="table"></div>
 <p class="fine">Тест — до 12 баллов, по 3 за каждый индикатор. Ситуационная задача — отдельно до 2 баллов. Для отчётов без решения появится отметка «Нет текста». Данные хранятся только в памяти этой страницы. Скачайте ведомость до перезагрузки или закрытия вкладки. Игра не проверяет личность участника и подлинность присланного отчёта.</p></section>`);
 $('#upload').onchange=async e=>{
  let content='',bad=0;
  for(const file of e.target.files){
   try{if(file.size>100000)throw Error();const raw=await file.text();if(!raw.includes('Ривьера · №'))bad++;else content+='\n'+raw}catch{bad++}
  }
  addRows(content,bad);e.target.value='';
 };
 drawRoster();
}
function addRows(input,bad=0){
 // Первая строка совпадает с форматом первой версии. Решение привязано к варианту и времени попытки.
 const regex=/Ривьера · № ([1-9]\d{0,4}) ([А-ЯЁA-Z]) · Вариант ([1-5]) · (\d{1,2})\/12 · ПК-1\.1 ([0-3])\/3 · ПК-1\.2 ([0-3])\/3 · УК-6\.1 ([0-3])\/3 · УК-6\.2 ([0-3])\/3 · (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)/;
 let added=0,duplicates=0,updated=0;
 const blocks=input.replace(/\r\n?/g,'\n').split(/\n(?=[^\n]*?Ривьера · № )/);
 for(const block of blocks){
  if(!block.includes('Ривьера · №'))continue;
  const m=regex.exec(block);
  if(!m||+m[4]!==m.slice(5,9).reduce((s,k)=>s+Number(k),0)||!Number.isFinite(Date.parse(m[9]))){bad++;continue}
  const q=practice[+m[3]-1];
  const note=block.slice(m.index+m[0].length).trimStart();
  const match=note.match(/^Задача · ([^\n]+)\nРешение · ([^\n]+)/);
  const answer=match?.[2].trim()||'';
  if(note.startsWith('Задача ·')&&(!match||match[1].trim()!==q.title||answer.length>900)){bad++;continue}
  const old=roster.find(r=>r[0]===m[0]);
  if(old){
   if(answer&&!old.answer){old.answer=answer;updated++}
   else if(answer&&old.answer!==answer)bad++;
   else duplicates++;
   continue;
  }
  const row=Array.from(m);row.answer=answer;row.review=null;
  roster.push(row);added++;
 }
 $('#status').textContent=added||duplicates||updated||bad?`Добавлено — ${added}. Дополнено — ${updated}. Повторов — ${duplicates}. Некорректных отчётов — ${bad}.`:'Не найдено итогов. Скопируйте текст из игры целиком.';
 if((added||updated)&&!bad)$('#importText').value='';
 roster.sort((a,b)=>Number(a[1])-Number(b[1])||a[9].localeCompare(b[9]));drawRoster();
}
const heading=['№','Буква','Вариант','Тест из 12','Процент',...labels,'Завершено'];
const values=r=>[...r.slice(1,5),Math.round(Number(r[4])*100/12)+'%',...r.slice(5,9),new Date(r[9]).toLocaleString('ru-RU')];
const grade=r=>r.review?r.review.filter(Boolean).length:null;
function review(i){
 const r=roster[i];
 if(!r?.answer)return;
 const q=practice[+r[3]-1];
 modal('Проверка решения',`
 <p class="mini">№ ${r[1]} · ${r[2]} · Вариант ${r[3]}</p>
 <h3>${q.title}</h3><p>${q.situation}</p><p><strong>${q.ask}</strong></p>
 <div class="hint">Ответ студента</div><p class="quote">${esc(r.answer)}</p>
 <details class="clue"><summary>Пример решения</summary><p>${q.example}</p><p class="fine">${q.source}</p></details>
 <p>Отметьте выполненные критерии. Каждый даёт один балл. Допустимы другие обоснованные решения.</p>
 <form id="rubric">${q.criteria.map((c,k)=>`<label class="option"><input type="checkbox" name="c${k}" ${r.review?.[k]?'checked':''}><span class="tick">${icon('check',15)}</span><span>${c}</span></label>`).join('')}
 <button class="primary" type="submit">Сохранить оценку ${icon('check')}</button></form>`,'grading');
 $('#rubric').onsubmit=e=>{
  e.preventDefault();
  r.review=q.criteria.map((_,k)=>e.target.elements['c'+k].checked);
  dialog.close();drawRoster();
  $('#status').textContent='Задача участника № '+r[1]+' '+r[2]+' проверена. Результат — '+grade(r)+' из 2.';
 };
}
function drawRoster(){
 $('#table').innerHTML=roster.length?`<h3>Попыток в ведомости — ${roster.length}</h3>
 <div class="gridScroll"><table><thead><tr>${[...heading.slice(0,4),'Задача из 2',...heading.slice(4)].map(v=>'<th>'+v+'</th>').join('')}<th></th></tr></thead><tbody>
 ${roster.map((r,i)=>{
  const cells=values(r).map(v=>'<td>'+esc(v)+'</td>');
  const task=r.answer?`<button class="inspect" data-action="review" data-site="${i}">${r.review?grade(r)+' / 2 · Изменить':'Проверить'}</button>`:'Нет текста';
  cells.splice(4,0,'<td>'+task+'</td>');
  return `<tr>${cells.join('')}<td><button class="remove" data-action="remove" data-site="${i}" aria-label="Удалить строку ${i+1}">${icon('close',17)}</button></td></tr>`;
 }).join('')}
 </tbody></table></div><button data-action="csv" class="primary">${icon('save')}Скачать ведомость CSV</button>`:'';
}
function csvData(){
 const cell=v=>{
  let text=String(v);
  if(/^[\s\u0000-\u001f]*[=+@\-]/.test(text))text="'"+text;
  return '"'+text.replace(/"/g,'""')+'"';
 };
 const rows=roster.map(r=>{
  const q=practice[+r[3]-1];
  return [...values(r),r.answer?q.title:'',r.answer,grade(r)??(r.answer?'Не проверено':'Нет текста'),...q.criteria.flatMap((c,i)=>[r.answer?c:'',r.review?Number(r.review[i]):''])];
 });
 return [[...heading,'Ситуационная задача','Ответ студента','Задача из 2','Критерий 1','Балл 1','Критерий 2','Балл 2'],...rows].map(row=>row.map(cell).join(';')).join('\r\n');
}
const actions={
 sound:()=>{sound=!sound;const btn=$('#sound');btn.setAttribute('aria-pressed',String(sound));btn.setAttribute('aria-label',(sound?'Выключить':'Включить')+' звуки');btn.innerHTML=icon(sound?'sound':'mute',20);sfx(true)},
 help,close:()=>dialog.close(),spot:preview,go:i=>{dialog.close();move(i)},next,leave:()=>confirmLeave(false),repeat:()=>confirmLeave(true),
 leaveYes:()=>{dialog.close();home()},repeatYes:()=>{dialog.close();begin(run.n,run.letter,(run.v+1)%5,0)},
 download:()=>download('Riviera-'+run.n+'-'+run.letter+'-v'+(run.v+1)+'.txt',report(),'text/plain'),
 copy:copyReport,review,add:()=>addRows($('#importText').value),remove:i=>{roster.splice(i,1);drawRoster()},
 csv:()=>download('Riviera.csv',csvData(),'text/csv')
};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 actions[b.dataset.action]?.(Number(b.dataset.site));
});
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}});
function restore(){
 if(new URLSearchParams(location.search).has('teacher'))return teacher();
 try{
  run=JSON.parse(sessionStorage.getItem(storage));
  if(run&&Number.isInteger(run.n)&&run.n>0&&run.n<=99999&&/^[А-ЯЁA-Z]$/.test(run.letter)&&plans[run.v]&&Array.isArray(run.records)){
   if(run.phase==='practice')return writeCase();
   if(run.phase==='end')return results();
   if(run.phase==='map')return mapScreen();
   if(['play','reveal'].includes(run.phase))return play();
  }
 }catch{}
 home();
}
restore();
