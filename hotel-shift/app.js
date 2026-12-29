'use strict';
const {bank,plans}=DUTY;
const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const app=$('#app'), dialog=$('#dialog');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s).normalize('NFKC').toLowerCase().replace(/ё/g,'е').replace(/[.,!?]+$/,'').trim().replace(/\s+/g,' ');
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
const storage=new URLSearchParams(location.search).has('demo')?'riviera:demo:1':'riviera:shift:1';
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
  modal('Как играть',`<p>Вы управляете персоналом курорта «Ривьера». За смену нужно обойти три службы и помочь каждой принять четыре решения.</p>
  <ol><li>Введите номер по списку и первую букву фамилии. Номеру соответствует один из пяти вариантов.</li><li>Нажмите на метку, чтобы выбрать первую локацию, или начните с гранд-отеля. После четырёх решений вы получите ключ. За четыре верных ответа служба вручит золотой ключ, за три — серебряный, за остальные результаты — бронзовый.</li><li>За полностью верный ответ начисляется один балл. В заданиях с несколькими вариантами, парами и тремя частями должны быть верны все элементы. После проверки изменить ответ нельзя.</li><li>В конце покажите итог преподавателю или передайте сохранённый отчёт. Повторная смена откроет следующий вариант.</li></ol>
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
    <p class="brief">Вы — управляющий курортом «Ривьера». Помогите команде встретить гостей и соберите три ключа от служб курорта.</p>
    <div class="stats"><span>${icon('pin',17)}3 локации</span><span>${icon('list',17)}12 заданий</span><span>${icon('time',17)}8–10 минут</span></div>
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
 const hint={one:'Один ответ',multi:'Выберите несколько ответов',pairs:'Выберите вариант для каждой строки',word:'Короткий ответ',number:'Введите целое число'}[t.kind];
 let body;
 if(t.kind==='one'||t.kind==='multi'){
   body=shuffle([...t.ok,...t.other]).map(v=>`<label class="option"><input type="${t.kind==='one'?'radio':'checkbox'}" name="${prefix}" value="${esc(v)}"><span class="tick">${icon('check',15)}</span><span>${v}</span></label>`).join('');
 }else if(t.kind==='pairs'){
   const options=shuffle(t.pairs.map(p=>p[1])).map(v=>`<option>${esc(v)}</option>`).join('');
   body=t.pairs.map(([left],i)=>`<label class="pair"><span>${left}</span><b>=</b><span class="pickbox"><span aria-hidden="true">Выберите…</span><select name="${prefix}p${i}"><option value="">Выберите…</option>${options}</select></span></label>`).join('');
 }else{
   body=`<div class="entry"><input type="text" name="${prefix}" aria-label="${esc(t.ask)}" maxlength="${t.kind==='number'?5:90}" placeholder="${t.kind==='number'?'0':'Ваш ответ'}" ${t.kind==='number'?'inputmode="numeric"':''} autocomplete="off" spellcheck="false"><b>${t.unit||''}</b></div>`;
 }
 return `<fieldset><legend>${compound?(j+1)+'. ':''}${t.ask}</legend><div class="hint">${hint}</div>${body}</fieldset>`;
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
 <button class="primary" data-action="next">${end?'Завершить смену':key?'Получить ключ':'Следующая ситуация'} ${icon(key?'key':'next')}</button>`;
}
function next(){
 if(!run||run.phase!=='reveal')return;
 if(run.records.length===12){run.finished=Date.now();return results()}
 if(bySite(run.site).length===4)return mapScreen();
 run.phase='play';play();
}
function totals(){
 return labels.map((l,i)=>score(run.records.filter(r=>bank[r.id].indicator===i)));
}
function report(){
 const stamp=new Date(run.finished).toISOString();
 return ['Ривьера · № '+run.n+' '+run.letter+' · Вариант '+(run.v+1)+' · '+score(run.records)+'/12 · '+totals().map((n,i)=>labels[i]+' '+n+'/3').join(' · ')+' · '+stamp,
 'Большая смена. Управление персоналом гостиничной индустрии, 43.03.03',
 'Завершено '+new Date(run.finished).toLocaleString('ru-RU'),
 ...run.records.map(r=>sites[r.site].name+' — '+bank[r.id].title+' — '+(r.ok?'1 балл':'0 баллов'))].join('\n');
}
function download(filename,data,mime){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF',data],{type:mime+';charset=utf-8'}));a.download=filename;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
async function copyReport(){
 const value=report().split('\n')[0];
 try{await navigator.clipboard.writeText(value);$('#copied').textContent='Итог скопирован. Его можно передать преподавателю.'}
 catch{modal('Итог смены','<p>Скопируйте эту строку для преподавателя.</p><textarea readonly rows="5">'+esc(value)+'</textarea>');$('dialog textarea').select()}
}
function results(){
 run.phase='end';save();const total=score(run.records);
 const missed=run.records.filter(r=>!r.ok);
 page('inside',`${header()}<section class="sheet">
 <div class="summary"><div class="medal"><strong>${total}</strong>из 12</div><div><div class="mini">Курорт «Ривьера» · ${idLabel()} · Вариант ${run.v+1}</div>
 <h2>Смена завершена</h2><div class="resultStats">${icon('key',20)} ${Math.round(total/12*100)}% верных решений</div></div></div>
 ${collected()}<div class="breakdown">${totals().map((n,i)=>`<div><small>${labels[i]}</small><b>${n} / 3</b><span>${themes[i]}</span><div class="bar"><div style="width:${100*n/3}%"></div></div></div>`).join('')}</div>
 <p>${missed.length?'Разберите ошибки и передайте итог преподавателю.':'Все решения верны. Передайте итог преподавателю.'} Отчёт остаётся на вашем устройстве.</p>
 <div class="actions"><button class="primary" data-action="download">${icon('save')}Сохранить отчёт</button><button class="secondary" data-action="copy">${icon('copy')}Скопировать итог</button></div>
 <small id="copied" aria-live="polite"></small>
 <h3>Журнал смены</h3>
 ${run.records.map((r,k)=>{const q=bank[r.id];return `<details><summary class="${r.ok?'pass':'fail'}">${icon(r.ok?'check':'close',18)}<span>${k+1}. ${q.title}</span><small>${labels[q.indicator]}</small></summary><p>${q.situation}</p>${q.tasks.length===1?'<p>'+q.tasks[0].ask+'</p>':''}${answerDetails(q,r)}<p>${q.why}</p></details>`}).join('')}
 <div class="actions"><button class="secondary" data-action="leave">Другой участник</button><button class="primary" data-action="repeat">Следующая смена ${icon('next')}</button></div></section>`);
}
function confirmLeave(repeat){
 modal(repeat?'Следующая смена':'Выйти из смены?',`<p>${run.phase==='end'?'Сохраните отчёт перед выходом. При переходе текущий итог закроется.':'На этом устройстве текущий прогресс будет сброшен.'}</p><div class="actions"><button data-action="close" class="secondary">Остаться</button><button class="primary" data-action="${repeat?'repeatYes':'leaveYes'}">${repeat?'Начать':'Выйти'}</button></div>`);
}
function teacher(){
 page('inside',`<header>${brand}<a class="ghost" href="./">К игре ${icon('next',17)}</a></header>
 <section class="sheet teacher"><div class="mini">43.03.03 · Гостиничное дело</div><h2>Ведомость группы</h2>
 <a class="classlink" href="classroom.html" target="_blank" rel="noopener">Показать QR-код группе ${icon('next',17)}</a>
 <p>Попросите студентов передать вам итог через кнопку «Скопировать итог» или прислать сохранённый отчёт. Вставьте строки вместе или выберите несколько файлов сразу. Каждая попытка попадёт в отдельную строку.</p>
 <textarea rows="3" aria-label="Итоги студентов" placeholder="Вставьте сюда одну или несколько строк с итогами"></textarea>
 <div class="actions"><button class="primary" data-action="add">Добавить итоги</button>
 <label class="secondary">Выбрать отчёты<input class="upload" id="upload" type="file" accept=".txt,text/plain" multiple></label></div>
 <p id="status" role="status"></p><div id="table"></div>
 <p class="fine">Максимум — 12 баллов, по 3 за каждый индикатор. Данные хранятся только в памяти этой страницы. Скачайте ведомость до перезагрузки или закрытия вкладки. Игра не проверяет личность участника и подлинность присланного отчёта.</p></section>`);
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
 const regex=/Ривьера · № ([1-9]\d{0,4}) ([А-ЯЁA-Z]) · Вариант ([1-5]) · (\d{1,2})\/12 · ПК-1\.1 ([0-3])\/3 · ПК-1\.2 ([0-3])\/3 · УК-6\.1 ([0-3])\/3 · УК-6\.2 ([0-3])\/3 · (\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)/g;
 let added=0,duplicates=0;
 for(const m of input.matchAll(regex)){
  if(+m[4]!==m.slice(5,9).reduce((s,k)=>s+Number(k),0)||!Number.isFinite(Date.parse(m[9]))){bad++;continue}
  if(roster.some(r=>r[0]===m[0])){duplicates++;continue}
  roster.push(Array.from(m));added++;
 }
 bad+=Math.max(0,(input.match(/Ривьера · №/g)||[]).length-Array.from(input.matchAll(regex)).length);
 $('#status').textContent=added||duplicates||bad?`Добавлено — ${added}. Повторов — ${duplicates}. Некорректных отчётов — ${bad}.`:'Не найдено итогов. Скопируйте полную строку из игры.';
 if(added&&!bad)$('textarea').value='';
 roster.sort((a,b)=>Number(a[1])-Number(b[1])||a[9].localeCompare(b[9]));drawRoster();
}
const heading=['№','Буква','Вариант','Баллы','Процент',...labels,'Завершено'];
const values=r=>[...r.slice(1,5),Math.round(Number(r[4])*100/12)+'%',...r.slice(5,9),new Date(r[9]).toLocaleString('ru-RU')];
function drawRoster(){
 $('#table').innerHTML=roster.length?`<h3>Попыток в ведомости — ${roster.length}</h3>
 <div class="gridScroll"><table><thead><tr>${heading.map(v=>'<th>'+v+'</th>').join('')}<th></th></tr></thead><tbody>
 ${roster.map((r,i)=>`<tr>${values(r).map(v=>'<td>'+esc(v)+'</td>').join('')}<td><button class="remove" data-action="remove" data-site="${i}" aria-label="Удалить строку ${i+1}">${icon('close',17)}</button></td></tr>`).join('')}
 </tbody></table></div><button data-action="csv" class="primary">${icon('save')}Скачать ведомость CSV</button>`:'';
}
const actions={
 sound:()=>{sound=!sound;const btn=$('#sound');btn.setAttribute('aria-pressed',String(sound));btn.setAttribute('aria-label',(sound?'Выключить':'Включить')+' звуки');btn.innerHTML=icon(sound?'sound':'mute',20);sfx(true)},
 help,close:()=>dialog.close(),spot:preview,go:i=>{dialog.close();move(i)},next,leave:()=>confirmLeave(false),repeat:()=>confirmLeave(true),
 leaveYes:()=>{dialog.close();home()},repeatYes:()=>{dialog.close();begin(run.n,run.letter,(run.v+1)%5,0)},
 download:()=>download('Riviera-'+run.n+'-'+run.letter+'-v'+(run.v+1)+'.txt',report(),'text/plain'),
 copy:copyReport,add:()=>addRows($('textarea').value),remove:i=>{roster.splice(i,1);drawRoster()},
 csv:()=>download('Riviera.csv',[heading,...roster.map(values)].map(row=>row.join(';')).join('\r\n'),'text/csv')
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
   if(run.phase==='end')return results();
   if(run.phase==='map')return mapScreen();
   if(['play','reveal'].includes(run.phase))return play();
  }
 }catch{}
 home();
}
restore();
