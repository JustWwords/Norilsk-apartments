const $=s=>document.querySelector(s),main=$('main'),side=$('aside'),dlg=$('dialog')
const paths={search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 5h4v4H8zM13 15h4v4h-4z',add:'M12 5v14M5 12h14',check:'M4 13l5 5L20 6',close:'M5 5l14 14M19 5L5 19',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',reset:'M4 11a8 8 0 1 1 2 7M4 4v7h7',left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.5',compare:'M3 5h7v14H3zM14 5h7v14h-7z',house:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',chart:'M4 4v16h17M8 15v-4m5 4V5m5 10V8',book:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',calc:'M5 2h14v20H5zM8 6h8v3H8zM9 13h1m4 0h1m-6 4h1m4 0h1'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>',fmt=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:2}),rub=n=>fmt(Math.round(n)||0)+' ₽',esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),line=(a,b)=>'<div class="split line"><span>'+a+'</span><b>'+b+'</b></div>',opt=(a,v)=>a.map(x=>'<option '+(x==v?'selected':'')+'>'+x+'</option>').join('')
const D=['Центральный','Талнах','Оганер','Кайеркан'],routes=['pick','compare','estimate','market','method'],names=['Подбор','Сравнение','Оценка','Рынок','Методика'],defaults={budget:5000000,ds:D.slice(0,2),rooms:[2],min:45,target:60,first:true,last:true,pref:D[0],lo:2,hi:5,w:[50,30,20],q:80}
const fresh=()=>JSON.parse(JSON.stringify(defaults))
let f=fresh(),selected=[],tab=0,page=0,search='',list=[],route,all=[],pass=[],front=[],marketRoom='Все',invalid=false
data.forEach((r,i)=>r.id=i)
try{selected=JSON.parse(localStorage.getItem('nor2-sel')||'[]').map(x=>data.find(r=>r.external_id===x)?.id).filter(x=>x!=null);f={...f,...JSON.parse(localStorage.getItem('nor2-f')||'{}')}}catch{}
function save(){try{localStorage.setItem('nor2-sel',JSON.stringify(selected.map(i=>data[i].external_id)));localStorage.setItem('nor2-f',JSON.stringify(f))}catch{}}
function nav(){$('nav').innerHTML=names.map((n,i)=>'<button class="'+(route==i?'on':'')+'" onclick="go('+i+')">'+icon(['house','compare','calc','chart','book'][i])+n+(i==1&&selected.length?' · '+selected.length:'')+'</button>').join('')}
function go(i){location.hash=routes[i];if(dlg.open)dlg.close()}
const field=(k,label,v,min=0,step='any')=>'<label>'+label+'<input type="number" required min="'+min+'" step="'+step+'" name="'+k+'" value="'+v+'"></label>'
const check=(k,t,b)=>'<label class="check"><input type="checkbox" name="'+k+'" '+(b?'checked':'')+'>'+t+'</label>'
const range=(k,t,v)=>'<label><span class="split">'+t+'<output>'+v+'</output></span><input type="range" min="0" max="100" name="'+k+'" value="'+v+'"></label>'
function filters(){
side.innerHTML='<div class="split filterTop"><h2>Параметры</h2><button class="link" onclick="resetAll()">'+icon('reset')+'Сбросить</button><button class="mobile icon" aria-label="Закрыть" onclick="closeSide()">'+icon('close')+'</button></div><form id="filters">'+field('budget','Бюджет до, ₽',f.budget,1,1)+'<span class="label">Районы</span><div class="grid checks">'+D.map((x,i)=>check('d'+i,x,f.ds.includes(x))).join('')+'</div><span class="label">Комнаты</span><div class="toggle">'+['Ст.','1','2','3','4','5'].map((x,i)=>'<button type="button" aria-pressed="'+f.rooms.includes(i)+'" class="'+(f.rooms.includes(i)?'on':'')+'" onclick="room('+i+',this)">'+x+'</button>').join('')+'</div><div class="grid">'+field('min','От, м²',f.min,1)+field('target','Желаемые м²',f.target,1)+'</div>'+extra()+check('first','Исключить первый этаж',f.first)+check('last','Исключить последний этаж',f.last)+'<hr><h2>Пожелания</h2>'+range('q','Минимальный балл',f.q)+'<label>Предпочтительный район<select name="pref">'+opt(D,f.pref)+'</select></label><div class="grid">'+field('lo','Этаж от',f.lo,1,1)+field('hi','Этаж до',f.hi,1,1)+'</div><details><summary>Веса критериев</summary>'+['Площадь','Район','Этаж'].map((x,i)=>range('w'+i,x,f.w[i])).join('')+'<small>Веса автоматически приводятся к сумме 100%.</small>'+'</details></form><button class="primary mobile filterApply" onclick="closeSide()">Показать результаты</button>'
$('#filters').onsubmit=e=>e.preventDefault()
$('#filters').oninput=e=>{let el=e.target,k=el.name;if(k[0]=='d')f.ds=D.filter((x,i)=>$('#filters').elements['d'+i].checked);else if(/^w[0-2]$/.test(k))f.w[+k[1]]=+el.value;else f[k]=el.type=='checkbox'?el.checked:el.tagName=='SELECT'?el.value:+el.value;if(el.type=='range')el.previousElementSibling.querySelector('output').value=el.value;refresh()}
}
function closeSide(){side.classList.remove('open');window.scrollTo(0,0)}
function room(i,el){f.rooms=f.rooms.includes(i)?f.rooms.filter(x=>x!=i):[...f.rooms,i];el.classList.toggle('on');el.setAttribute('aria-pressed',f.rooms.includes(i));refresh()}
function resetAll(){f=fresh();tab=0;search='';filters();tools();refresh()}
const sum=a=>a.reduce((x,y)=>x+y,0)
function compute(){
 invalid=f.target<=f.min||!sum(f.w)||f.lo>f.hi||!f.rooms.length||!f.ds.length||f.budget<1||f.min<1||f.lo<1||![f.lo,f.hi,f.budget].every(Number.isInteger)
 all=[];pass=[];front=[]
 if(invalid)return
 for(let r of data){
 r.parts=[Math.max(0,Math.min(1,(r.area-f.min)/(f.target-f.min))),+(r.district==f.pref),Math.max(0,1-Math.max(f.lo-r.floor,r.floor-f.hi,0)/4)].map((x,i)=>x*f.w[i]*100/sum(f.w))
 r.q=+sum(r.parts).toFixed(8)
 if(matchExtra(r)&&r.price<=f.budget&&f.ds.includes(r.district)&&f.rooms.includes(r.rooms)&&r.area>=f.min&&(!f.first||r.floor>1)&&(!f.last||r.floor<r.floors))all.push(r)
 }
 all.sort((a,b)=>a.price-b.price||b.q-a.q||a.external_id-b.external_id);pass=all.filter(r=>r.q>=f.q)
 let best=-1,last=-1;for(let r of all)if(r.q>best||r.q==best&&r.price==last){front.push(r);best=r.q;last=r.price}
}
function refresh(){page=0;compute();if(!invalid)save();pick()}
function tools(){$('.tools').innerHTML=(route==0?'<button class="mobile" onclick="side.classList.add(\'open\')">'+icon('filter')+'Фильтры</button><div class="row">'+icon('search')+'<input aria-label="Поиск по адресу" placeholder="Поиск по адресу" type="search" value="'+esc(search)+'" oninput="search=this.value;page=0;pick()"></div><span class="sep"></span>':'')+'<span class="date">Авито · 10–18 ноября 2026</span><span class="push"></span><button onclick="go(4)" title="Методика" aria-label="Методика">'+icon('info')+'<span class="hidephone">Как считаем</span></button>'+(route<2?'<button id="export" onclick="download()" aria-label="Скачать CSV">'+icon('download')+'<span class="hidephone">Скачать CSV</span></button>':'')}
function addBtn(r){let on=selected.includes(r.id),t=on?'Убрать из сравнения':'Добавить к сравнению';return '<button class="icon '+(on?'picked':'')+'" title="'+t+'" aria-label="'+t+' '+esc(r.address)+'" onclick="toggle('+r.id+')">'+icon(on?'check':'add')+'</button>'}
function toggle(i){if(selected.includes(i))selected=selected.filter(j=>j!=i);else if(selected.length<4)selected.push(i);else{alert('Можно сравнить до четырёх квартир. Уберите один вариант на странице сравнения.');return}save();nav();route==1?compare():pick();if(dlg.open)detail(i)}
const score=r=>'<span class="score"><i class="ring" style="--v:'+r.q+'%"></i>'+fmt(r.q)+'</span>'
const address=r=>'<button class="addr" onclick="detail('+r.id+')">'+esc(r.address)+'</button>'
const source=r=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(r.url)+'">'+(r.source=='avito'?'Авито':'ЦИАН')+'</a>'
function pick(){
 let base=invalid?[]:[pass,[...all].sort((a,b)=>b.q-a.q||a.price-b.price),front][tab]
 list=base.filter(r=>norm(r.address).includes(norm(search)))
 $('#export').disabled=!list.length
 let n=list.length,r=list[0],start=page*12
 main.innerHTML='<h1>Подбор квартир</h1><p class="sub">'+(invalid?'Проверьте параметры запроса':all.length+' из '+fmt(data.length)+' объявлений проходят фильтры · '+pass.length+' набирают от '+f.q+' баллов')+'</p><div class="tabs">'+['Минимальная цена','По баллам','Парето'].map((x,i)=>'<button class="'+(tab==i?'on':'')+'" onclick="tab='+i+';page=0;pick()">'+x+'</button>').join('')+'</div>'+
 (invalid?'<p class="tip">Выберите район и комнатность. Укажите положительный бюджет, желаемую площадь больше минимальной, корректный диапазон этажей и хотя бы один ненулевой вес.</p>':!n?'<h2>Нет подходящих квартир</h2><p>'+(search?'Очистите поиск по адресу.':all.length?'Лучший доступный балл — '+fmt(Math.max(...all.map(x=>x.q)))+'. Снизьте порог.':'Попробуйте расширить список районов или увеличить бюджет.')+'</p><button class="link" onclick="resetAll()">Вернуть исходные условия</button>':
 '<div class="tip">'+icon('info')+['Минимум при пороге '+f.q+' баллов — <b>'+rub(r.price)+'</b>. До лимита остаётся '+rub(f.budget-r.price)+'.','Сначала лучшее совпадение с пожеланиями. При равных баллах дешевле — выше. Порог отключён.','Здесь нельзя улучшить балл без доплаты или снизить цену без потери баллов. Порог отключён.'][tab]+'</div><div class="tablewrap"><table class="results"><thead><tr><th>Адрес</th><th>Квартира</th><th>Цена</th><th class="optional">Оценка модели</th><th>Баллы</th><th title="Сравнить">'+icon('compare')+'</th></tr></thead><tbody>'+list.slice(start,start+12).map((r,i)=>'<tr class="'+(!i&&!page?'top':'')+'"><td>'+address(r)+'<small>'+r.district+' · '+source(r)+'</small></td><td>'+(r.rooms?r.rooms+'-комн.':'Студия')+' · '+fmt(r.area)+' м²<small>'+r.floor+' из '+r.floors+' эт.</small></td><td class="money">'+rub(r.price)+'<small style="font-weight:400">'+rub(r.price/r.area)+'/м²</small></td><td class="optional">'+rub(r.estimated_price)+'</td><td>'+score(r)+'</td><td>'+addBtn(r)+'</td></tr>').join('')+'</tbody></table></div><div class="split pager"><span>'+ (start+1)+'–'+Math.min(start+12,n)+' из '+n+'</span><div><button aria-label="Назад" '+(!page?'disabled':'')+' onclick="page--;pick();scrollTo(0,0)">'+icon('left')+'</button><button aria-label="Далее" '+(start+12>=n?'disabled':'')+' onclick="page++;pick();scrollTo(0,0)">'+icon('right')+'</button></div></div>')+'<p class="source">Срез за 10–18.11.2026 · Средняя абсолютная ошибка оценки — 622 тыс. ₽. Проверьте актуальность и условия продажи.</p>'
}
function detail(i){let r=data[i];dlg.innerHTML='<div class="split"><h2 style="margin:0">'+esc(r.address)+'</h2><button class="icon" aria-label="Закрыть" onclick="dlg.close()">'+icon('close')+'</button></div><p class="sub">'+r.district+' · '+(r.rooms?r.rooms+'-комн.':'Студия')+' · '+fmt(r.area)+' м² · '+r.floor+'/'+r.floors+' эт.</p><div class="big">'+rub(r.price)+'</div>'+line('Оценка модели',rub(r.estimated_price))+line('Цена минус оценка',rub(r.price-r.estimated_price))+line('Соответствие',fmt(r.q)+' / 100')+['Площадь','Район','Этаж'].map((x,i)=>line(x,fmt(r.parts[i])+' из '+fmt(100*f.w[i]/sum(f.w)))).join('')+'<p class="sub">'+esc([r.material,r.year,r.renovation,'Окна — '+r.windows,r.bathroom,r.balcony,r.kitchen_area?r.kitchen_area+' м² кухня':''].filter(Boolean).join(' · '))+'</p><p class="sub">'+'Средняя ошибка — 622 тыс. ₽. Уточните условия у продавца.</p><hr><div class="split">'+source(r)+'<button class="link" onclick="fromListing('+i+')">Оценить</button><button class="primary"  onclick="toggle('+i+')">'+(selected.includes(i)?'Убрать из сравнения':'Сравнить')+'</button></div>';if(!dlg.open)dlg.showModal()}
function compare(){
 list=selected.map(i=>data[i]);$('#export').disabled=!list.length
 let min=Math.min(...list.map(r=>r.price))
 let rows=[['Адрес',address],['Район',r=>r.district],['Цена',r=>rub(r.price)],['Доплата к минимуму',r=>rub(r.price-min)],['Комнат',r=>r.rooms||'Студия'],['Площадь',r=>fmt(r.area)+' м²'],['Этаж',r=>r.floor+' из '+r.floors],['Ремонт',r=>r.renovation],['Окна',r=>r.windows],['Кухня, м²',r=>r.kitchen_area||'—'],['Материал',r=>r.material],['Санузел',bathOf],['Оценка модели',r=>rub(r.estimated_price)],['Баллы',score],...['За площадь','За район','За этаж'].map((k,i)=>[k,r=>fmt(r.parts[i])]),['Проходит отбор',r=>pass.includes(r)?'Да':'Нет'],['Источник',source],['',r=>'<button class="link" onclick="toggle('+r.id+')">Убрать</button>']]
 main.innerHTML='<div class="split"><h1>Сравнение</h1><button class="link" onclick="go(0)">К подбору</button></div><p class="sub">Выбрано '+list.length+' из 4. Добавляйте квартиры кнопкой «+» в подборе.</p>'+(list.length?'<div class="tablewrap"><table class="comp">'+rows.map(([t,fn])=>'<tr><th>'+t+'</th>'+list.map(r=>'<td>'+fn(r)+'</td>').join('')+'</tr>').join('')+'</table></div>':'<button style="margin-top:24px" class="primary" onclick="go(0)">Выбрать квартиры</button>')
}
function download(){
 const csv=[['Адрес','Район','Комнат','м²','Этаж','Этажность','Ремонт','Окна','Кухня','Материал','Санузел','Цена','Прогноз','Балл','Ссылка'],...list.map(r=>[r.address,r.district,r.rooms,r.area,r.floor,r.floors,r.renovation,r.windows,r.kitchen_area,r.material,r.bathroom,r.price,r.estimated_price,fmt(r.q),r.url])].map(a=>a.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(';')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.download='norilsk.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
const streets=Object.keys(M.streets).sort((a,b)=>a.localeCompare(b,'ru')),addresses=[...new Set(data.map(r=>r.address))].sort((a,b)=>a.localeCompare(b,'ru',{numeric:true}))
const repairs=['косметический','требует ремонта','евро','дизайнерский'],materials=['нет данных','панельный','кирпичный','прочий'],views=[...new Set(data.map(r=>r.windows))].sort(),baths=['раздельный','совмещенный','другое / неизвестно']
const choose=(k,t,items,v)=>'<label>'+t+'<select name="'+k+'">'+opt(items,v)+'</select></label>'
function extra(){return '<details><summary>Улица, ремонт и вид из окон</summary>'+[['street','Улица',streets],['repair','Ремонт',repairs],['view','Окна',['во двор','на улицу','на солнечную сторону','нет данных']],['wall','Материал дома',materials],['bath','Санузел',baths]].map(([k,t,x])=>choose(k,t,['Любой вариант',...x],f[k])).join('')+field('kit','Кухня от, м²',f.kit||0,0)+'</details>'}
function matchExtra(r){return [['street',r.street],['repair',r.renovation],['view',r.windows],['wall',r.material],['bath',bathOf(r)]].every(([k,v])=>!f[k]||f[k]=='Любой вариант'||(k=='view'?v.includes(f[k]):v==f[k]))&&(!f.kit||r.kitchen_area>=f.kit)}
function bathOf(r){return baths.includes(r.bathroom)?r.bathroom:baths[2]}
function norm(s){return s.toLowerCase().replaceAll('ё','е').replace(/(^|[\s,])(норильск|улица|ул|проспект|пр-т|проезд|пр|наб|набережная|пл|площадь|дом|д)(?=[\s.,]|$)/g,' ').replace(/[.,\s]/g,'')}
let prefill
function fromListing(i){prefill=data[i];go(2)}
function predict(v,street){
 let b=M.b,cat=(k,x)=>b[k+':'+x]||0
 let parts={'Базовая цена':b.const,'Площадь':b.area*(v.area-50),'Кухня':b.kitchen*((v.kitchen||M.kitchen)-8),'Этажность':b.height*(v.floors-5),'Этаж':b.first*(v.floor==1)+b.last*(+v.floor==+v.floors),'Комнаты':cat('rooms',Math.min(4,+v.rooms||0)),'Район':cat('district',v.district),'Улица':M.streets[street]?.adjustment||0,'Ремонт':cat('renovation',v.repair),'Материал':cat('material',v.wall),'Санузел':cat('bath',v.bath),'Окна':cat('windows',v.view)}
 let m=sum(Object.values(parts));return {parts,m,p:m*v.area}
}
function estimate(){
 const r=prefill||{address:'',district:'Центральный',rooms:2,area:50,kitchen_area:8,floor:3,floors:5,renovation:repairs[0],windows:'нет данных',material:'нет данных',price:''}
 prefill=null
 main.innerHTML='<h1>Оценка квартиры</h1><p class="sub">Норильск · цены предложений за ноябрь 2026 года</p><div class="formgrid"><form id="calc"><label>Улица и номер дома<input name="addr" autocomplete="off" placeholder="Например, Ленинский пр-т, 22" value="'+esc(r.address)+'"></label><div id="suggest"></div><small id="hint"></small>'+choose('district','Район',D,r.district)+'<div class="grid">'+field('area','Площадь, м²',r.area,1)+field('kitchen','Кухня, м²',r.kitchen_area,1)+choose('rooms','Комнаты',['Студия',1,2,3,4,5],r.rooms||'Студия')+choose('repair','Ремонт',repairs,r.renovation)+field('floor','Этаж',r.floor,1,1)+field('floors','Этажей в доме',r.floors,1,1)+choose('wall','Материал дома',materials,r.material)+choose('bath','Санузел',baths,bathOf(r))+'</div>'+choose('view','Вид из окон',views,r.windows)+field('asking','Цена продавца, ₽ (необязательно)',r.price,1)+'</form><div id="calcOut" aria-live="polite"></div></div><p class="tip">Средняя абсолютная ошибка — 622 тыс. ₽. В карточках прогноз рассчитан без обучения на этом доме. Калькулятор использует всю выборку. Для пустого поля кухни берём медиану 8 м².</p>'
 let form=$('#calc'),el=form.elements,street='',prior=''
 el.asking.required=el.kitchen.required=false
 form.onsubmit=e=>e.preventDefault()
 function update(auto){
 let raw=el.addr.value.trim(),s=norm(raw)
 let addr=addresses.find(x=>s&&norm(x)==s),rows=addr?data.filter(x=>x.address==addr):[]
 street=rows[0]?.street||streets.find(x=>s&&norm(x)==s)||streets.filter(x=>s.startsWith(norm(x))&&/^\d+[а-я0-9/]*$/.test(s.slice(norm(x).length))).sort((a,b)=>b.length-a.length)[0]||''
 let meta=M.streets[street],hint=$('#hint')
 if(auto&&prior&&prior!==addr){el.wall.value='нет данных';el.floors.value=''}
 prior=addr
 el.district.disabled=!!meta
 if(meta)el.district.value=meta.district
 hint.textContent=meta?meta.district+' · '+meta.n+' объявл. на улице. '+(addr?'':'Характеристики дома укажите вручную.'):(raw?'Улица не распознана. ':'')+'Выберите район для расчёта без уличной поправки.'
 if(addr){
 let h=rows[0]
 if(auto){el.wall.value=h.material;el.floors.value=h.floors_total_conflict?'':h.floors}
 hint.textContent+='Дом найден. '+(h.floors_total_conflict?'Этажность расходится, укажите её вручную. ':'')+(h.material=='нет данных'?'Материал не подтверждён. ':'')+(h.year?'Год постройки по объявлениям — '+h.year+'.':'')
 }
 let v=Object.fromEntries(new FormData(form));v.district=el.district.value
 let out=$('#calcOut')
 if(!form.checkValidity()||+v.floor>+v.floors||+v.kitchen>=+v.area){out.innerHTML='<p class="tip">Проверьте площадь кухни, этаж и этажность. Кухня должна быть меньше квартиры, а этаж не выше числа этажей.</p>';return}
 let {parts,m,p}=predict(v,street)
 out.innerHTML='<h2>Расчётная стоимость</h2>'+(m<=0?'Модель неприменима к этому сочетанию параметров.':'<div class="big">'+rub(p)+'</div>'+line('За 1 м²',rub(m))+(v.asking?line('Цена минус прогноз',rub(v.asking-p)):'')+'<h3>Вклад в цену метра</h3>'+Object.entries(parts).map(([k,y])=>line(k,rub(y))).join('')+(v.area<16.2||v.area>220||v.floors>14||v.kitchen>30?'<small>Параметры выходят за пределы выборки.</small>':''))
 }
 form.oninput=e=>{
 let hit=e.target==el.addr
 $('#suggest').innerHTML=''
 if(hit){
 let q=norm(el.addr.value)
 if(q&&!addresses.some(x=>norm(x)==q))for(let x of [...streets,...addresses].filter(x=>norm(x).includes(q)).slice(0,6)){
 let btn=document.createElement('button');btn.type='button';btn.className='link';btn.textContent=x;btn.onclick=()=>{el.addr.value=x;$('#suggest').innerHTML='';update(true)};$('#suggest').append(btn)}
 }
 update(hit)
 }
 el.addr.onkeydown=e=>{if(e.key=='Escape'||e.key=='Enter')$('#suggest').innerHTML=''}
 update(false)
}
function market(){
 let a=data.filter(r=>marketRoom=='Все'||r.rooms==marketRoom||marketRoom=='Студии'&&!r.rooms)
 const med=t=>{let b=t.map(r=>r.price/r.area).sort((a,b)=>a-b);return (b[Math.floor(b.length/2)]+b[Math.floor((b.length-1)/2)])/2}
 let groups=D.map(n=>[n,a.filter(r=>r.district==n)]).filter(x=>x[1].length)
 let max=Math.max(...groups.map(x=>med(x[1]))),bins=Array(12).fill(0)
 a.forEach(r=>bins[Math.floor(r.price/r.area/20000)]++)
 main.innerHTML='<div class="split"><h1>Рынок жилья</h1><select aria-label="Комнатность" style="width:115px" onchange="marketRoom=this.value;market()">'+opt(['Все','Студии',1,2,3,4,5],marketRoom)+'</select></div><p class="sub">Норильск · 10–18 ноября 2026 · Объявлений в срезе — '+fmt(a.length)+'</p><h2>Медианная цена за м²</h2><div class="bars">'+groups.map(([n,t])=>'<span>'+n+'<small>'+t.length+' шт.</small></span><div class="bar" style="width:'+100*med(t)/max+'%"></div><b>'+rub(med(t))+'</b>').join('')+'</div><h2>Распределение цен за м²</h2><p class="sub">Число объявлений по интервалам в 20 тыс. ₽</p><div class="hist">'+bins.map((v,i)=>'<div title="'+i*20+'–'+(i+1)*20+' тыс. ₽" style="height:'+v*100/Math.max(...bins)+'%"><span>'+v+'</span></div>').join('')+'</div><div class="split sm">'+[0,40,80,120,160,200,240].map(x=>'<span>'+x+'</span>').join('')+'</div><p class="sub">тыс. ₽/м²</p><p class="tip">Медиана по выбранным объявлениям — '+rub(med(a))+'/м². Это цены предложения. В срезе возможны повторные публикации.</p>'
}
function method(){
 main.innerHTML='<div class="article"><h1>Методика исследования</h1><p>Авито · 10, 11 и 18 ноября 2026 года · Норильск</p><h2>От 2 294 объявлений к 2 159</h2><p>Исключены 38 торгов и долей, 12 неполных адресов, 7 аномальных записей и 78 вероятных повторов. Осталось 793 дома на 58 улицах. Декабрьская выборка не включена.</p><h2>Как выбираем</h2><p>Бюджет, районы, комнаты, этаж, площадь и дополнительные фильтры по улице, ремонту, кухне, санузлу, материалу и направлению окон задают допустимые варианты.</p><div class="formula">Q = 100 × (w₁u₁ + w₂u₂ + w₃u₃) / (w₁ + w₂ + w₃)</div><p>Площадь даёт от 0 на минимуме до 1 на целевой площади и выше. Предпочтительный район даёт 1, остальные — 0. Этаж в заданном интервале даёт 1, каждый этаж за пределами снимает 0,25 до нуля.</p><p>Главный критерий минимизирует цену при пороге Q. Взвешенная сумма максимизирует балл, при равенстве выбирается более дешёвый вариант. В Парето входят квартиры, которые нельзя улучшить по цене или баллу без потери по другому критерию.</p><h2>Влияние порога на минимум</h2><p>Текущие параметры без строки поиска</p>'+[0,60,70,80,85,90,100].map(q=>{let t=all.filter(r=>r.q>=q);return line(q+' баллов · '+t.length+' шт.',t.length?rub(t[0].price):'Нет вариантов')}).join('')+'<h2>Оценка стоимости</h2><div class="formula">Цена = площадь × (базовая цена метра + вклады признаков + поправка улицы)</div><p>Линейная регрессия учитывает район, площадь, этажность, крайние этажи, комнаты, кухню, ремонт, санузел, материал и направление окон. База — однокомнатная квартира 50 м² с кухней 8 м² на промежуточном этаже пятиэтажного панельного дома в центре, косметический ремонт, окна во двор, раздельный санузел.</p><p>Для улицы суммируем ошибки модели по её объявлениям и делим на их число плюс 15. Так влияние редких улиц уменьшается. Номер дома помогает уточнить этажность и материал. Для неизвестной улицы используем только район и характеристики квартиры.</p><h2>Проверка по домам</h2><p>В пяти группах домов базовая ошибка составила 770 493 ₽. С ремонтом, кухней, санузлом и материалом — 632 012 ₽. С направлением окон — 632 205 ₽. Направление само по себе не повысило точность. С уличной поправкой — 622 195 ₽. Итоговый R² на проверке цены метра — 0,558, средняя относительная ошибка полной цены — 16,14%.</p></div>'
}
function render(){
 route=Math.max(0,routes.indexOf(location.hash.slice(1)));if(invalid){f=fresh()}compute();nav();tools();side.classList.remove('open');side.hidden=!!route;$('.layout').classList.toggle('solo',!!route)
 if(!route)filters();[pick,compare,estimate,market,method][route]();window.scrollTo(0,0)
}
$('#print').innerHTML=icon('print')+'Печать'
window.onhashchange=render
document.addEventListener('keydown',e=>{if(e.key=='Escape')closeSide()})
render()
