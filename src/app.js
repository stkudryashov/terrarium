'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],by=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[k]));
const pages=all('main section'),title=p=>p.dataset.nav,nn=n=>String(n).padStart(2,'0');
pages.forEach((p,i)=>{
 by('links').insertAdjacentHTML('beforeend','<a href="#'+p.id+'"><span>'+nn(i+1)+'</span>'+title(p)+'</a>');
 if(i>1)p.insertAdjacentHTML('afterbegin','<span class="label">'+nn(i+1)+' &nbsp; / &nbsp; '+title(p)+'</span>');
 let prev=pages[i-1],next=pages[i+1]||pages[0];
 p.insertAdjacentHTML('beforeend','<div class="next"><a href="#'+(prev?.id||'start')+'">'+(prev?'← '+title(prev):'К началу ↑')+'</a><a class="primary" href="#'+next.id+'">'+title(next)+' →</a></div>');
});
function menu(v){$('nav').classList.toggle('show',v);by('menu').setAttribute('aria-expanded',v)}
by('menu').onclick=()=>menu(!$('nav').classList.contains('show'));
function route(){
 let dest=by(location.hash.slice(1)),p=dest?.closest('section')||pages[0];
 pages.forEach(x=>x.classList.toggle('on',x===p));
 all('#links a').forEach(x=>x.hash==='#'+p.id?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));
 let tab=['home','log','help'].includes(p.id)?p.id:'start';all('#dock a').forEach(x=>x.classList.toggle('here',x.hash==='#'+tab));if(p.id==='home')dashboard();
 menu(false);document.title=title(p)+' · Геккон-гаргулья';
 if(dest&&p.contains(dest)&&dest!==p)dest.scrollIntoView();else window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{let a=e.target.closest('a');if(a?.getAttribute('href')?.startsWith('#')&&a.hash===location.hash){e.preventDefault();route()}if(!e.target.closest('nav,#menu'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
all('a[href^="https"]').forEach(a=>{a.target='_blank';a.rel='noopener noreferrer'});
const spots=[
[34,11,'Свет и тепло','Светильники подвешены снаружи. Проверьте нагрев сетки, температуру ветви и максимальный UVI. Оставьте тень.','climate'],
[52,31,'Ветви','Прочные горизонтальные опоры и диагонали соединяют ярусы. Проверьте их после намокания.','build'],
[24,41,'Укрытия','Минимум два на разной высоте. Одно полностью затенено. Сохраните путь внутрь без прыжка.','build'],
[78,44,'Корм и вода','Устойчивая полка у подходящей ветви. Две отдельные съёмные миски, пролитый корм сразу убирайте.','care'],
[31,68,'Зелень и опад','Два молодых куста, слой чистых листьев и влажное убежище. В грунте работают ногохвостки и белые мокрицы.','flora'],
[72,88,'Слив','В переднем углу оставьте доступ до дна через закрываемую трубку. Вода не должна касаться грунта.','size']];
let focus=0;
function point(i){focus=(i+spots.length)%spots.length;let [,,t,s,id]=spots[focus];by('focusTitle').textContent=nn(focus+1)+'  ·  '+t;by('focusText').textContent=s;by('focusLink').href='#'+id;by('focusLink').textContent=title(by(id))+' →';all('.pin').forEach((b,j)=>b.setAttribute('aria-pressed',j===focus))}
spots.forEach(([x,y,t,s],i)=>{let b=document.createElement('button');b.className='pin';b.style.cssText='left:'+x+'%;top:'+y+'%';b.textContent=i+1;b.setAttribute('aria-label',t);b.onclick=()=>point(i);$('.plate').append(b);by('printKey').insertAdjacentHTML('beforeend','<div><b>'+(i+1)+'. '+t+'.</b> '+s+'</div>')});
point(0);by('next').onclick=()=>point(focus+1);by('prev').onclick=()=>point(focus-1);
const groups=[
['Корпус и контроль','Вертикальный террариум с замком|Тумба под полный вес, свободные нижний приток и верхняя сетка, водостойкий поддон.','Два цифровых термометра с памятью и гигрометр|Датчики сверху и снизу, влажность посередине. Удобнее регистратор с тревогой. Отдельно комнатный термометр.','ИК-термометр и контактный щуп|Ветка и сетка соответственно. Измеритель индекса UVI можно арендовать.','Белый LED, линейный UVB, подвесы и таймеры|По таблице конкретного светильника, с регулировкой высоты. Защита электрической линии и запас розеток.','При необходимости дневная лампа и диммирующий термостат|Защищённый от воды наружный патрон, крепление, независимая сигнализация перегрева.'],
['Дно и интерьер','Керамзит и готовый биосубстрат|quant','Мелкая пропускающая воду сетка для террариумов|Больше дна примерно на 4 см по каждой стороне с подгибом.','Трубка с заглушкой, тонкий шланг и большой шприц без иглы|Для доступа до дна и откачки. Отдельная ёмкость под слив.','4–5 ветвей, 2 укрытия, плоская пробка и крепления|Древесина для террариумов без химии, смолы и плесени. Листовое прикрытие верхнего яруса.','Чистый дубовый опад, ручной распылитель и лейка с носиком|Для 45 × 45 см рыхлый слой 2 см занимает примерно 4 л. Оставьте запас для пополнения.'],
['Живые организмы','Пилея Кадье и маранта беложильчатая|По одному молодому растению без пестицидов. Подтвердите названия и историю обработок.','Ногохвостки Folsomia candida|Одна стартовая культура. Уточните у поставщика размер на площадь дна.','Карликовые белые мокрицы Trichorhina tomentosa|Одна стартовая культура. Без смесей и подселения других видов.'],
['Кормление и резерв','Полка, две съёмные миски и запасные, мягкие щипцы|Неглубокая вода и корм отдельно. При необходимости контейнер для кладки.','Полнорационная смесь, кормовые сверчки, корм для них и кальций|Добавки только в согласованной схеме.','Весы 0,1 г, переноска и отдельное резервное жильё|С рабочим климатом и укрытиями. Бумага, отдельные таз, губки, инструменты и тара под удалённый материал.']];
const tests=['Внутренние размеры перепроверены. Обсуждены пригодность корпуса и потребности конкретного геккона. Есть горизонтальные пути и свободный объём.','Замки и сетка целы, щелей и опасных петель нет. Ветви и полка выдержали нагрузку после намокания. Есть два укрытия и тень.','Вода уходит сквозь грунт, трубка закрывается и позволяет откачку. Приток и выход открыты. Нет запаха гнили, застоя воды и растущей плесени.','Освещение, аварийное отключение нагрева при его наличии, таймеры и тревога проверены. Перегрева сетки и других доступных поверхностей нет.','Измерен UVI в ближайших точках, максимум 0,7–1,0 и есть укрытие с нулевым показанием. Световой день 12 часов.','Растения укоренились и не гниют. Подтверждена активность обеих колоний. Нет подозрительных вредителей.','Проверены суточные кривые, прохладная зона сохраняется, есть план на жару и отключение электричества.','Доступны чистая вода, привычный корм, клиника, переноска и отдельное проверенное жильё. При необходимости есть место для кладки.','Здоровье проверено, карантин нового геккона завершён по согласованию с врачом. Наблюдаемых признаков болезни нет.'];
let n=0;
function check(s,id){let [t,desc]=s.split('|');return '<label class="check"><input data-store type="checkbox" id="'+id+'"><span>'+t+(desc?desc==='quant'?'<small id="quant"></small>':'<small>'+desc+'</small>':'')+'</span></label>'}
by('shop').innerHTML=groups.map(([t,...list])=>'<h4>'+t+'</h4>'+list.map(x=>check(x,'item'+n++)).join('')).join('');
by('checks').innerHTML=tests.map((x,i)=>check(x,'test'+i)).join('');
const cases=all('#cases details');
by('trouble').innerHTML=cases.map((x,i)=>'<option value="'+i+'">'+x.querySelector('summary').textContent+'</option>').join('');
by('trouble').onchange=e=>cases.forEach((x,i)=>x.open=i===+e.target.value);
let timer;
function msg(t){by('feedback').textContent=t;clearTimeout(timer);timer=setTimeout(()=>by('feedback').textContent='',3700)}
let daily=[],weekly=[];
@@diary.js
const ver='gecko45-v1',fields=all('[data-store]'),day=86400000;
function iso(ms){return new Date(ms).toISOString().slice(0,10)}
function now(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())}
function fmt(v){return v.toLocaleString('ru-RU',{maximumFractionDigits:2})}
const dateRu=s=>s.split('-').reverse().join('.');
function pack(){return {ver,daily,weekly,events,inputs:Object.fromEntries(fields.map(x=>[x.id,x.type==='checkbox'?x.checked:x.value]))}}
function save(){try{localStorage.setItem(ver,JSON.stringify(pack()));by('persist').hidden=true;by('storage').textContent='Сохранено в браузере'}catch{by('persist').hidden=false;by('persist').textContent=by('storage').textContent='Нет автосохранения. Скачайте JSON.'}}
const levels=['Не смотрел(а)','0','1–5','6–20','Больше 20','Скопление'];
const tempKeys=['top','cool','branch','low','high','dry','wet','max'];
function validDate(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&iso(Date.parse(v))===v}
function isRec(r){return validDate(r.date)&&typeof r.note==='string'&&r.note.length<=500}
function validDay(r){return isRec(r)&&tempKeys.every(k=>Number.isFinite(r[k]))&&r.low<=r.high&&r.max>=Math.max(r.high,r.top,r.cool)&&[r.dry,r.wet].every(v=>v>=0&&v<=100)&&typeof r.ok==='boolean'}
function validWeek(r){return isRec(r)&&levels.includes(r.spring)&&levels.includes(r.iso)&&(r.mass===''||Number.isFinite(r.mass)&&r.mass>0&&r.mass<=500)}
function unpack(o){
 if(o.ver!==ver||!Array.isArray(o.daily)||!Array.isArray(o.weekly)||!o.daily.every(validDay)||!o.weekly.every(validWeek)||new Set(o.daily.map(r=>r.date)).size!==o.daily.length||!fields.every(f=>typeof o.inputs[f.id]===(f.type==='checkbox'?'boolean':'string')))throw Error();
 if(o.events!==undefined&&(!Array.isArray(o.events)||!o.events.every(validEvent)))throw Error();
 events=o.events||[];daily=o.daily;weekly=o.weekly;fields.forEach(f=>{f[f.type==='checkbox'?'checked':'value']=o.inputs[f.id]});
}
try{let raw=localStorage.getItem(ver);if(raw)unpack(JSON.parse(raw));by('storage').textContent='Локальное сохранение'}catch{by('storage').textContent='Проверьте резервную копию'}
function dims(){
 by('trayinfo').hidden=!by('tray').checked;
 let nodes=['w','d','h','dr','gr','rim'].map(by);
 let [w,d,h,dr,gr,r]=nodes.map(a=>a.valueAsNumber),total=dr+gr+2,area=w*d/1000;
 let valid=nodes.slice(0,5).every(a=>a.value&&a.validity.valid)&&h>total;
 let rim=nodes[5].value&&nodes[5].validity.valid&&r<h;
 let ok=valid&&rim&&r>=total+2;
 by('fit').className=ok?'notice':'danger';
 by('fit').textContent=!valid?'Проверьте размеры. В расчёте дренаж 6,5–10 см, почва 6,5–15 см, над опадом нужен свободный объём.':(rim?(ok?'Слои помещаются. ':'Слои не помещаются с запасом. '):'Уточните высоту бортика. ')+'Нужно от '+fmt(total+2)+' см до отверстия с учётом зазора 2 см. Проверяется только дно.'+(by('tray').checked?' Проверьте зазоры, устойчивость, возможность извлечения и свободный приток вокруг контейнера.':'');
 $('.stack').style.display=valid?'flex':'none';
 by('air').textContent='До потолка над опадом · '+fmt(h-total)+' см';by('leaves').textContent='Опад · 2 см · ≈ '+fmt(area*2)+' л';
 for(let [k,t,v] of [['soil','Грунт',gr],['clay','Керамзит',dr]]){by(k).textContent=t+' · '+fmt(v)+' см · '+fmt(area*v)+' л';by(k).style.height=v*8+'px'}
 by('quant').textContent=by('buy').textContent=valid?'С запасом для покупки — керамзит '+Math.ceil(area*dr*1.1)+' л, биосубстрат '+Math.ceil(area*gr*1.1)+' л. Площадь дна '+fmt(area/10)+' м².':'Уточните размеры в калькуляторе.';
 return !!ok
}
function issues(r){
 let a=[];
 if(r.max>=30||r.low<=18)a.push('срочно проверьте температуру');
 for(let [k,min,max,t] of [['top',25,27,'верх'],['cool',22,24,'низ'],['branch',28,29,'ветвь'],['low',20,25,'ночной мин.'],['high',20,25,'ночной макс.'],['dry',50,65,'дневная влажность'],['wet',75,90,'вечерняя влажность']])if(r[k]<min||r[k]>max)a.push(t);
 if(r.max>=28)a.push('пик нагрева');if(!r.ok)a.push('проверка сырости');return a
}
function ready(){
 let fit=dims(),done=all('#checks input:checked').length;
 by('amount').textContent=done+' / '+tests.length;by('progress').max=tests.length;by('progress').value=done;
 let b=Date.parse(by('began').value),c=Date.parse(by('change').value),today=now(),a=[];
 if(!fit)a.push('Проверьте высоту бортика и расчёт слоёв.');
 if(!Number.isFinite(b)||b>today)a.push('Укажите дату запуска без геккона.');else if(today-b<42*day)a.push('Шесть недель пройдут '+dateRu(iso(b+42*day))+'.');
 if(c>today)a.push('Проверьте дату перенастройки.');
 let streak=0;for(let i=1;i<=7;i++){let t=today-day*i,r=daily.find(d=>d.date===iso(t));if(!r||issues(r).length||t<b||t<=c)break;streak++}
 if(streak<7)a.push('Полных суток в целевых пределах подряд до вчерашнего дня — '+streak+' из 7.');
 if(done<tests.length)a.push('Осталось ручных проверок — '+(tests.length-done)+'.');
 by('status').className=a.length?'':'notice';by('status').innerHTML=a.length?'<strong>До заселения остаются задачи</strong><ul>'+a.map(x=>'<li>'+x+'</li>').join('')+'</ul>':'Проверки по записям выполнены. Осмотрите систему ещё раз и подтвердите здоровье геккона перед переселением.';
}
fields.forEach(f=>f.addEventListener('input',()=>{
 if(f.id==='tray'){for(let id of ['w','d','rim'])by(id).value='';by('test0').checked=false;by('test2').checked=false}
 if(['w','d','h','rim','dr','gr'].includes(f.id)){by('test0').checked=false;by('test2').checked=false}
 save();ready()}));
function defaults(){
 let t=now();for(let x of [by('began'),by('change'),$('#weekly [name=date]')])x.max=iso(t);
 let d=$('#daily [name=date]');d.defaultValue=d.max=iso(t-day);$('#weekly [name=date]').defaultValue=iso(t)
}
defaults();all('#weekly select').forEach(e=>e.innerHTML=levels.map(v=>'<option>'+v+'</option>').join(''));
const headers=['Дата','Верх','Низ','Ветка','Ночь ↓','Ночь ↑','До %','После %','Пик °C','Осмотр','Заметка','Проверить'],heads=['Дата','Ногохвостки','Мокрицы','Вес, г','Заметка'];
const vals=(r,isD)=>isD?[dateRu(r.date),...tempKeys.map(k=>r[k]),r.ok?'Да':'Нет',r.note,issues(r).join(', ')||'В пределах']:[dateRu(r.date),r.spring,r.iso,r.mass,r.note];
function table(rows,isD){
 let h=isD?headers:heads;
 rows.sort((a,b)=>b.date.localeCompare(a.date));
 return rows.length?'<table><thead><tr>'+[...h,''].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr>'+vals(r,isD).map((v,j)=>'<td class="'+(j>=(isD?10:4)?'notes ':'')+(isD&&j===11&&issues(r).length?'danger':'')+'">'+esc(v)+'</td>').join('')+'<td><button type="button" class="erase" data-index="'+i+'" data-type="'+(isD?1:0)+'">Удалить</button></td></tr>').join('')+'</tbody></table>':'<p class="fine noPrint">Записей пока нет.</p>'
}
function compare(){
 const parts=['spring','iso'].map((k,j)=>{
 let seen=new Set(),records=weekly.filter(r=>r[k]!==levels[0]&&!seen.has(r.date)&&seen.add(r.date)).slice(0,6).reverse();
 if(!records.length)return '';
 let rows=records.map(r=>'<div class="ob"><span>'+dateRu(r.date)+'</span><div><i style="width:'+((levels.indexOf(r[k])-1)*25)+'%"></i></div><b>'+r[k]+'</b></div>').join('');
 let tail=records.slice(-2).map(r=>r[k]);
 let warn=tail.length===2&&tail.every(x=>x==='0')?'Два пустых осмотра. Проверьте другие укрытия.':tail.at(-1)==='Скопление'?'Проверьте корм, влажность и дренаж.':'';
 return '<div class="card"><h3>'+['Ногохвостки','Мокрицы'][j]+'</h3>'+rows+'<small>'+warn+'</small></div>';
 });
 by('history').innerHTML=parts.join('')?'<div class="grid">'+parts.join('')+'</div><p class="fine">Последние шесть дат для каждого вида. Длина полоски обозначает категорию наблюдения, а не число животных. За день показано последнее наблюдение. <a href="#population">Как реагировать →</a></p>':'';
}
function render(){by('loglist').innerHTML=table(daily,true);by('colonies').innerHTML=table(weekly,false);compare();ready()}
document.addEventListener('click',e=>{if(e.target.matches('.erase')&&confirm('Удалить эту запись из журнала?')){let {index,type}=e.target.dataset;(type==='1'?daily:weekly).splice(+index,1);render();save()}});
by('daily').onsubmit=e=>{
 e.preventDefault();let r=Object.fromEntries(new FormData(e.target));tempKeys.forEach(k=>r[k]=Number(r[k]));r.ok=!!r.ok;
 if(!validDay(r)||Date.parse(r.date)>=now()){by('dayresult').textContent='Проверьте дату, ночной диапазон и пик. Пик воздуха за сутки не может быть ниже любого замера воздуха.';return}
 let i=daily.findIndex(x=>x.date===r.date);if(i!==-1&&!confirm('Заменить существующие замеры за эту дату?'))return;
 if(i!==-1)daily.splice(i,1);daily.push(r);save();render();e.target.reset();
 let a=issues(r);by('dayresult').textContent=dateRu(r.date)+(a.length?' · Проверьте — '+a.join(', ')+'. См. раздел «Климат и свет».':' · В пределах проекта. Проверьте остальные условия.');
};
by('weekly').onsubmit=e=>{
 e.preventDefault();let r=Object.fromEntries(new FormData(e.target));if(r.mass)r.mass=+r.mass;
 if(!validWeek(r)||Date.parse(r.date)>now()||(!r.mass&&!r.note.trim()&&[r.spring,r.iso].every(x=>x===levels[0]))){by('weekresult').textContent='Добавьте хотя бы одно наблюдение за прошедший день или сегодня.';return}
 weekly.unshift(r);save();render();e.target.reset();
 let a=[];for(let k of ['spring','iso']){let past=weekly.filter(x=>x.date<r.date&&x[k]!==levels[0])[0],name=k==='spring'?'Ногохвостки':'Мокрицы';if(r[k]===levels[5])a.push(name+' — проверьте избыток еды и сырость.');if(past&&past[k]==='0'&&r[k]==='0')a.push(name+' — два пустых осмотра, проверьте другие укрытия и условия.')}
 by('weekresult').textContent='Запись добавлена. '+a.join(' ')
};
function download(content,file,type){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
by('backupBtn').onclick=()=>download(JSON.stringify(pack()),'terrarium-'+iso(now())+'.json','application/json');
by('csv').onclick=()=>{const line=row=>row.map(v=>'"'+String(v).replace(/^([\s]*[=+@-])/,"'$1").replaceAll('"','""')+'"').join(';');download('\uFEFF'+[headers,...daily.map(r=>vals(r,true)),[],heads,...weekly.map(r=>vals(r,false)),[],...diaryRows()].map(line).join('\r\n'),'journal.csv','text/csv;charset=utf-8')};
by('load').onclick=()=>by('upload').click();
by('upload').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>20000000)throw Error();let o=JSON.parse(await f.text());if(confirm('Заменить записи, размеры и все отметки данными из копии?')){unpack(o);save();render();setHabitat();msg('Копия загружена')}}catch{msg('Не удалось прочитать копию. Выберите JSON этого гайда.')}e.target.value=''};
by('blanks').innerHTML=['День / верх / низ / ветка / ночь min–max / пик / влажность до и после / просыхание','Дата / ногохвостки / мокрицы / масса / еда, линька, помёт и действия'].map(h=>'<div class="keep"><h4>'+h+'</h4><table>'+('<tr>'+('<td style="height:9mm;width:12%"></td>'.repeat(8))+'</tr>').repeat(7)+'</table></div>').join('');
let closed=[];window.addEventListener('beforeprint',()=>{closed=all('details:not([open])');closed.forEach(x=>x.open=true)});window.addEventListener('afterprint',()=>closed.forEach(x=>x.open=false));by('print').onclick=()=>window.print();
window.addEventListener('focus',()=>{defaults();ready();dashboard()});setHabitat();render();route();
new ResizeObserver(()=>{if(by('home').classList.contains('on'))drawGraph(relevant().map(x=>x.r))}).observe(by('graph').parentElement);
window.addEventListener('storage',e=>{if(e.key!==ver||!e.newValue)return;try{by('entry').close();unpack(JSON.parse(e.newValue));render();dashboard();msg('Дневник обновлён в другой вкладке.')}catch{msg('Проверьте резервную копию.')}});
