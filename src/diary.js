let events=[],limit=12,selected=-1,mode='meal',installPrompt;
const places=Object.fromEntries(all('#habitat option').map(x=>[x.value,x.textContent]));
const groupsForJournal={
 gecko:['air','shade','humidity','surface','uvi','weight'],
 fish:['water','ph','nh','nitrite','nitrate','gh','kh','changeL','count'],
 frog:['water','air','humidity','ph','nh','nitrite','nitrate','gh','kh','changeL','count'],
 crab:['air','humidity','water','ph','nh','nitrite','nitrate','gh','kh','changeL','count'],
 snail:['water','ph','nh','nitrite','nitrate','gh','kh','changeL','count','air','humidity'],
 shrimp:['water','ph','nh','nitrite','nitrate','gh','kh','changeL','count']
};
const labels={
 air:['Верх · воздух','°C',-50,100],shade:['Низ · воздух','°C',-50,100],humidity:['Влажность','%',0,100],surface:['Ветвь','°C',-50,150],uvi:['УФ-индекс','UVI',0,50],weight:['Масса','г',0.1,500],
 water:['Вода','°C',-10,100],ph:['pH','',0,14],nh:['NH₃ + NH₄⁺','мг/л'],nitrite:['NO₂⁻','мг/л'],nitrate:['NO₃⁻','мг/л'],gh:['GH','°dH'],kh:['KH','°dH'],changeL:['Подмена','л'],count:['Замечено','особей']
};
const tasks={clean:'Уборка',drink:'Вода заменена',mist:'Опрыскивание',poop:'Стул',shed:'Линька',filter:'Фильтр проверен',mold:'Плесень или гниль'};
const marks=env=>env==='gecko'?['drink','clean','mist','poop','shed','mold']:['clean','filter','shed'];
const getEnv=()=>by('habitat').value;
const keys=()=>groupsForJournal[getEnv()];
const results=['Ещё не проверено','Съедено всё','Съедена часть','Отказ','Не удалось оценить'];
const foods=['Полнорационная смесь','Сверчки','Другое'];
const units=['г','мл','шт.','порц.','кап.'];
const options=arr=>arr.map(x=>'<option>'+esc(x)+'</option>').join('');
const envName=()=>places[getEnv()];
const localStamp=()=>{let t=new Date();return iso(now())+'T'+nn(t.getHours())+':'+nn(t.getMinutes())};
const stamp=r=>r.date+'T'+r.time;
const human=r=>(r.date===iso(now())?'Сегодня':dateRu(r.date))+' · '+r.time;
function validEvent(r){
 if(!r||!Object.hasOwn(places,r.env)||!validDate(r.date)||typeof r.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)||typeof r.note!=='string'||r.note.length>800)return false;
 if(r.kind==='meal')return foods.includes(r.food)&&typeof r.detail==='string'&&r.detail.length<=80&&units.includes(r.unit)&&results.includes(r.result)&&typeof r.qty==='string'&&(r.qty===''||(+r.qty>0&&Number.isFinite(+r.qty)))&&typeof r.removed==='boolean';
 if(r.kind!=='obs'||!Array.isArray(r.actions)||!r.actions.every(k=>marks(r.env).includes(k))||!r.values||Array.isArray(r.values)||typeof r.values!=='object')return false;
 return Object.entries(r.values).every(([k,v])=>groupsForJournal[r.env].includes(k)&&Number.isFinite(v)&&v>=(labels[k][2]??0)&&v<=(labels[k][3]??1000000));
}
function mealLabel(r){return (r.food==='Другое'?r.detail:r.food+(r.detail?' · '+r.detail:''))+(r.qty?' · '+fmt(+r.qty)+' '+r.unit:'')}
function describe(r){
 if(r.kind==='meal')return [mealLabel(r),r.result,r.removed?'Остатки убраны':''].filter(Boolean).join(' · ');
 return [...Object.entries(r.values).map(([k,v])=>labels[k][0]+' '+fmt(v)+' '+labels[k][1]),...r.actions.map(k=>tasks[k])].join(' · ')||'Наблюдение'
}
function diaryRows(){return [['Место','Дата','Время','Тип','Содержание','Заметка'],...events.map(r=>[places[r.env],r.date,r.time,r.kind==='meal'?'Кормление':'Замер',describe(r),r.note])]}
function feedback(r){
 if(r.kind!=='obs')return '';
 const v=r.values;
 if(r.env!=='gecko')return v.nh>0||v.nitrite>0?'В заселённом аквариуме обнаружены аммиак/аммоний или нитрит. Срочно проверьте фильтр и аэрацию, повторите тест и проведите частичную подмену подходящей водой.':'';
 let tips=[];
 if([v.air,v.shade].some(x=>x>=30||x<=18))tips.push('Опасная температура воздуха. Немедленно проверьте независимым прибором и обеспечьте безопасное резервное жильё.');
 else if(v.air>=28||v.shade>24||v.surface>29)tips.push('Проверьте прогрев и наличие прохладного укрытия.');
 if(v.uvi>1)tips.push('UVI выше максимума выбранной схемы. Проверьте лампу и тень.');
 if(r.actions.includes('mold'))tips.push('Удалите очаг, осмотрите слив и корни. При гнили или повторном росте нужен проверенный резерв.');
 return tips.join(' ')
}
const q=by('quick');
const control=k=>q.elements.namedItem(k);
function editEvent(kind,index=-1,copy=false){
 mode=kind;selected=copy?-1:index;
 let x=events[index],meal=mode==='meal';
 q.reset();by('warning').textContent='';
 by('forwhom').textContent=envName();by('caption').textContent=(selected>=0?'Изменить · ':'')+(meal?'Кормление':'Замер и уход');
 control('date').max=iso(now());control('date').value=selected>=0?x.date:iso(now());control('time').value=selected>=0?x.time:localStamp().slice(-5);
 control('note').value=selected>=0?x.note:'';
 if(meal){
  by('formbody').innerHTML=(getEnv()==='gecko'?'<label>Тип корма<select name="food">'+options(foods)+'</select></label>':'<input type="hidden" name="food" value="Другое">')+'<label>Название корма<input name="detail" maxlength="80" placeholder="Марка, вид или состав"></label><div class="grid"><label>Предложено<input type="number" step="any" min="0.001" name="qty" placeholder="Количество"></label><label>Единицы<select name="unit">'+options(units)+'</select></label></div><label>Результат<select name="result">'+options(results)+'</select></label><label class="check"><input type="checkbox" name="removed">Остатки убраны</label>';
  if(x){for(let k of ['food','detail','qty','unit'])control(k).value=x[k];if(!copy){control('result').value=x.result;control('removed').checked=x.removed}}
  control('food').onchange=()=>{if(control('food').value==='Сверчки')control('unit').value='шт.'};
 }else{
  by('formbody').innerHTML='<p class="fine">Заполните только измеренные значения или отметьте уход. Пустое поле не считается нулём.</p><div class="grid">'+keys().map(k=>{let [name,unit,min=0,max=1000000]=labels[k];return '<label>'+name+(unit?', '+unit:'')+'<input type="number" name="'+k+'" min="'+min+'" max="'+max+'" step="'+(k==='count'?1:'any')+'" value="'+(x?.values[k]??'')+'"></label>'}).join('')+'</div><div class="grid">'+marks(getEnv()).map(k=>'<label class="check"><input name="actions" type="checkbox" value="'+k+'" '+(x?.actions.includes(k)?'checked':'')+'>'+tasks[k]+'</label>').join('')+'</div>';
 }
 by('entry').showModal();by('entry').scrollTop=0;by('dismiss').focus()
}
by('meal').onclick=()=>editEvent('meal');by('obs').onclick=()=>editEvent('obs');
by('cancel').onclick=by('dismiss').onclick=()=>by('entry').close();
q.onsubmit=e=>{
 e.preventDefault();let data=new FormData(q);
 const get=k=>String(data.get(k)??'').trim();
 let r={date:get('date'),time:get('time'),kind:mode,env:getEnv(),note:get('note')};
 const err=t=>by('warning').textContent=t;
 if(stamp(r)>localStamp())return err('Дата или время в будущем. Укажите фактическое время наблюдения.');
 if(mode==='meal'){
  Object.assign(r,{food:get('food'),detail:get('detail'),qty:get('qty'),unit:get('unit'),result:get('result'),removed:data.has('removed')});
  if(r.food==='Другое'&&!r.detail)return err('Укажите название корма.');
  if(r.unit==='шт.'&&r.qty&&!Number.isInteger(+r.qty))return err('В штуках укажите целое количество.');
 }else{
  r.values=Object.fromEntries(keys().filter(k=>get(k)!=='').map(k=>[k,Number(get(k))]));r.actions=data.getAll('actions');
  if(!Object.keys(r.values).length&&!r.actions.length&&!r.note)return err('Добавьте измерение, действие или заметку.');
 }
 if(!validEvent(r))return err('Проверьте введённые данные.');
 if(selected>=0)events[selected]=r;else events.unshift(r);
 by('entry').close();by('kind').value='';by('ondate').value='';limit=12;
 if(mode==='obs'&&Object.keys(r.values).length)by('measure').value=Object.keys(r.values)[0];
 save();dashboard();msg(by('persist').hidden?'Запись сохранена':'Запись в памяти. Скачайте резервную копию.')
};
function relevant(){return events.map((r,i)=>({r,i})).filter(x=>x.r.env===getEnv()).sort((a,b)=>stamp(b.r).localeCompare(stamp(a.r)))}
function drawGraph(rows){
 let k=by('measure').value,p=+by('period').value,start=now()-(p-1)*day;
 let pts=rows.filter(r=>r.kind==='obs'&&r.values[k]!==undefined&&Date.parse(r.date)>=start).reverse().map(r=>[Date.parse(r.date)+(+r.time.slice(0,2)*60 + +r.time.slice(-2))*60000,r.values[k],human(r)]);
 let target=by('graph');
 if(!pts.length){target.innerHTML='<p class="fine">За выбранный период нет быстрых замеров. Добавьте значение кнопкой «＋ Замер». Пустые дни останутся пустыми.</p>';return}
 let vs=pts.map(t=>t[1]),lo=Math.min(...vs),hi=Math.max(...vs),diff=hi-lo||1;
 let w=Math.max(270,target.clientWidth||620),base=120;
 const X=t=>54+(w-68)*(t-start)/(p*day),Y=v=>hi===lo?69:base-98*(v-lo)/diff;
 let lines=pts.map(([t,v],i)=>((i&&t-pts[i-1][0]<=day*1.5)?'L':'M')+X(t)+' '+Y(v)).join(' ');
 let label=labels[k][0]+' · '+pts.length+' зам. · мин. '+fmt(lo)+' · макс. '+fmt(hi)+' '+labels[k][1];
 target.innerHTML='<svg role="img" aria-label="'+esc(label)+'" viewBox="0 0 '+w+' 155"><g fill="#4a6257" font-size="12">'+[...new Set([lo,hi])].map(v=>'<text x="0" y="'+(Y(v)+4)+'">'+fmt(v)+'</text><path d="M51 '+Y(v)+' H'+(w-4)+'" stroke="#d1d8ce" stroke-dasharray="4 4"/>').join('')+'<text x="54" y="146">'+dateRu(iso(start)).slice(0,5)+'</text><text x="'+(w-4)+'" text-anchor="end" y="146">Сегодня</text></g><path d="'+lines+'" fill="none" stroke="#286348" stroke-width="2.5"/>'+pts.map(([t,v,l])=>'<circle cx="'+X(t)+'" cy="'+Y(v)+'" r="4" fill="#ad4e28" stroke="white"><title>'+l+' · '+fmt(v)+'</title></circle>').join('')+'</svg><div class="fine">'+label+'</div>'
}
function dashboard(){
 let env=getEnv(),gecko=env==='gecko',items=relevant(),rows=items.map(x=>x.r),meals=items.filter(x=>x.r.kind==='meal'),last=meals[0]?.r;
 by('today').textContent=new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'});
 by('petname').textContent=gecko?'Геккон-гаргулья · 45 × 45 × 90 см':envName();
 $('.drawing').hidden=!gecko;
 by('advice').innerHTML=gecko?'':'<div class="notice">Отдельное жильё. Не подселяйте эту группу к гаргулье. Дневник не проверяет пригодность условий для конкретного вида. <a href="#other">Условия содержания →</a></div>';
 by('geckoLinks').hidden=!gecko;
 let mix=meals.find(x=>x.r.food===foods[0])?.r;
 let hint=mix&&gecko?'Смесь по схеме через вечер · '+dateRu(iso(Date.parse(mix.date)+day*2)):'';
 if(gecko&&mix&&Date.parse(mix.date)+day*2<now())hint='Проверьте график смеси · без двойной порции';
 let card=(title,val,sub)=>'<div class="card"><span class="label">'+title+'</span><div class="big">'+esc(val)+'</div><small>'+esc(sub)+'</small></div>';
 let metrics=gecko?['air','humidity']:['water','ph'];
 by('cards').innerHTML=card('Последнее кормление',last?(last.food==='Другое'?last.detail:last.food):'Нет записей',last?[human(last),last.result,hint].filter(Boolean).join(' · '):'Отметьте порцию и аппетит')+metrics.map(k=>{let r=rows.find(x=>x.values?.[k]!==undefined&&x.kind==='obs');return card(labels[k][0],r?fmt(r.values[k])+' '+labels[k][1]:'—',r?human(r):'Пока без замеров')}).join('');
 let warn=rows.filter(r=>r.date===iso(now())&&feedback(r));
 by('alarms').innerHTML=(warn.length?'<aside><b>Сегодня в '+warn[0].time+'</b> '+feedback(warn[0])+' <a href="'+(gecko?'#help':'#other')+'">Что делать →</a></aside>':'')+(gecko&&meals.slice(0,2).filter(x=>x.r.result==='Отказ').length===2?'<aside>Два отказа подряд. Проверьте условия и свяжитесь с врачом по рептилиям.</aside>':'');
 by('again').hidden=!last;by('again').onclick=()=>editEvent('meal',meals[0].i,true);
 drawGraph(rows);
 let filtered=items.filter(({r})=>(!by('kind').value||r.kind===by('kind').value)&&(!by('ondate').value||r.date===by('ondate').value));
 by('more').hidden=filtered.length<=limit;
 by('timeline').innerHTML=filtered.slice(0,limit).map(({r,i})=>'<article class="rec"><div class="row spread"><div class="row"><span class="chip '+(r.kind==='meal'?'food':'')+'">'+(r.kind==='meal'?'Кормление':'Замер и уход')+'</span><time>'+human(r)+'</time></div><div class="noPrint"><button data-edit="'+i+'">Изменить</button><button class="danger" data-del="'+i+'">Удалить</button></div></div><b>'+esc(describe(r))+'</b>'+(r.note?'<p>'+esc(r.note)+'</p>':'')+(feedback(r)?'<p class="danger">'+feedback(r)+'</p>':'')+'</article>').join('')||'<div class="empty">По этому выбору записей нет.</div>'
}
by('timeline').onclick=e=>{
 let {edit,del}=e.target.dataset;
 if(edit!==undefined)editEvent(events[+edit].kind,+edit);
 if(del!==undefined&&confirm('Удалить запись за '+human(events[+del])+'?')){events.splice(+del,1);save();dashboard()}
};
function setHabitat(){
 by('measure').innerHTML=keys().map(k=>'<option value="'+k+'">'+labels[k][0]+' '+labels[k][1]+'</option>').join('');
 by('kind').value='';by('ondate').value='';limit=12;dashboard()
}
by('habitat').onchange=setHabitat;
for(let id of ['period','measure','kind','ondate'])by(id).onchange=()=>{limit=12;dashboard()};
by('more').onclick=()=>{limit+=12;dashboard()};
by('clearDate').onclick=()=>{by('ondate').value='';dashboard()};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
by('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null}else{by('setup').open=true;by('setup').scrollIntoView()}};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)by('install').hidden=true;
by('offline').textContent='Офлайн-копия ещё не подтверждена. Откройте приложение с сайта по HTTPS.';
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>by('offline').textContent='Офлайн-копия приложения готова на этом устройстве.').catch(()=>by('offline').textContent='Не удалось сохранить приложение для работы без сети. Проверьте подключение и разрешения.');
}
