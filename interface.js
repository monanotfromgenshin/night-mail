"use strict";
// The lettering, enamel book icon and brass envelope are drawn at their
// native pixel resolution. The book's text remains selectable by assistive tech.
function titleArt(){
 const logo=el('logo'),g=logo.getContext('2d');
 const letters='НОЧНАЯ ПОЧТА';
 const mask=layer(logo.width,logo.height),ctx=mask.getContext('2d');
 const {rect,line,disk}=pixels(g);
 let x=2;
 for(const l of letters){
   const bar=(a,y,w,h)=>ctx.fillRect(x+a,8+y,w,h);
   const serif=(a,b)=>{bar(a-1,0,6,2);bar(b-1,18,6,2)};
   const stem=a=>{bar(a,0,4,20);serif(a,a)};
   const arc=(a,y)=>{bar(a+2,y,9,3);bar(a,y+1,13,2);bar(a-1,y+2,15,2)};
   switch(l){
    case 'Н':stem(1);stem(12);bar(5,8,7,3);break;
    case 'О':
     arc(2,0);bar(0,4,4,12);bar(13,4,4,12);
     bar(1,16,15,2);bar(2,17,13,2);bar(4,17,9,3);
     bar(3,3,2,2);bar(12,3,2,2);bar(3,15,2,2);bar(12,15,2,2);break;
    case 'Ч':
     stem(12);bar(1,0,4,9);bar(0,0,6,2);
     bar(2,9,4,2);bar(4,10,9,2);bar(5,9,7,1);break;
    case 'А':
     bar(6,0,5,3);
     for(let j=0;j<6;j++){bar(5-j,2+3*j,4,3);bar(8+j,2+3*j,4,3)}
     bar(4,12,9,3);bar(0,18,6,2);bar(11,18,6,2);break;
    case 'Я':
     stem(12);bar(4,0,12,3);bar(2,1,4,3);bar(1,3,4,6);bar(2,8,5,3);bar(5,9,8,3);
     for(let j=0;j<7;j++)bar(7-j,11+j,5,2);
     bar(0,18,7,2);break;
    case 'П':stem(1);stem(12);bar(1,0,15,3);break;
    case 'Т':
     bar(0,0,17,3);bar(0,2,3,4);bar(14,2,3,4);bar(6,0,5,20);bar(4,18,9,2);break;
    default:x+=44;continue
   }
   x+=20
 }
 let data=ctx.getImageData(0,0,logo.width,logo.height).data;
 const on=(x,y)=>data[(y*logo.width+x)*4+3]>0;
 const shade=(dx,dy,color,w=1)=>{
   for(let j=8;j<28;j++)for(let i=0;i<logo.width;i++)if(on(i,j))rect(i+dx,j+dy,w,w,color)
 };
 shade(-1,4,'#0c1026',3);shade(-1,2,'#32182c',3);shade(-1,-1,'#352136',3);
 shade(0,4,'#80343a');shade(0,3,'#9b4140');shade(0,2,'#e17c46');shade(0,1,'#713247');
 for(let j=8;j<28;j++)for(let i=0;i<logo.width;i++)if(on(i,j)){
   let c=j<12?'#fff5ce':j<17?'#ffe9b0':j<22?'#ffdc90':j<25?'#ffce78':'#ffb762';
   if(!on(i+1,j))c=j<18?'#f5b572':'#e89250';
   if(!on(i,j+1))c='#ef9a52';
   if(!on(i,j-1))c='#fffde4';
   rect(i,j,1,1,c)
 }
 // A winged letter with a wax seal in the word space.
 g.save();g.translate(143,17);
 for(let s of [-1,1]){
   g.save();g.scale(s,1);
   for(let j=0;j<3;j++){
    const y=-6+j*4,w=11-2*j;
    rect(10,y,w,4,'#311831');rect(10,y,w,2,'#ffecaa');
    rect(10,y+2,w-1,1,'#de8848')
   }
   g.restore()
 }
 rect(-12,-7,25,20,ink);rect(-12,-8,25,18,'#ffb04f');rect(-11,-9,23,17,'#ffe7a0');
 rect(-11,-8,23,13,'#fff6ca');
 for(let s of [-1,1]){
  line(s*11,7,s*3,0,'#bf6045');line(s*11,-7,0,1,'#753444');line(s*10,-6,0,2,'#d78951');
  line(s*11,-8,0,0,'#ffce76')
 }
 disk(0,2,4,4,'#8e3039');disk(0,1,3,3,'#e24938');rect(-2,-1,3,1,'#ff9870');rect(0,1,1,1,'#ffcf74');
 for(let a of [-14,16]){
   line(-2,a,2,a,'#ffd582');line(0,a-2,0,a+2,'#fff1c1')
 }
 g.restore();
 for(let [x,y] of [[40,4],[93,36],[204,4],[183,36]]){
  line(x-1,y,x+1,y,'#ffe8b7');line(x,y-2,x,y+2,'#fff6da')
 }
 const icon=el('bookIcon').getContext('2d'),p=pixels(icon);
 p.bevel(2,4,26,19,ink,'#29414b','#877952');p.rect(4,5,22,15,'#af7344');
 for(const s of [-1,1]){
   icon.save();icon.translate(15,0);icon.scale(s,1);
   for(let j=0;j<11;j++){
     let a=j<2?2:j<4?1:j<9?0:1;
     p.rect(j,2+a,1,16,j<2?'#e1ae6d':'#fff0c1')
   }
   for(let j=0;j<3;j++)p.rect(3,7+j*3,5,1,'#aa7853');
   icon.restore()
 }
 p.rect(20,2,3,11,'#cc4539');p.rect(21,12,1,1,'#f8ce90')
}
const stationNames=['Mellow Jazz','Лоу-фай','Night Air','Радио выключено'];
const frequencies=['87.5 FM','98.6 FM','104.2 FM',''];
const choices={
 weather:['Погода','Сменяется','Ясно','Дождь','Туман','Сияние'],
 period:['Время суток','По часам','Ночь','Рассвет'],
 quality:['Детализация','Средняя','Высокая','Низкая'],
 bulb:['Подсветка','Янтарь','Мята','Сирень'],
 charm:['На панели','Кружка','Кораблик','Кактус']
};
const controlsHelp=[
 ['Ход и торможение','W','S'],['Поворот','A','D'],['Занос в повороте','Shift'],
 ['Обзор и борта','Мышь','Z','X'],['Письмо и фонарь','Пробел','L'],['Подать гудок','H'],
 ['Мотор и круиз','E','C'],['Автопилот','Q'],['Сменить волну','R'],['Звук и полный экран','M','F'],['Скрыть подсказки','V'],['Журнал','Esc','P']
];
const touchHelp=[
 ['Ход вперёд','Зажать ↑'],['Тормоз и задний ход','Зажать ↓'],
 ['Повернуть','←  →'],['Занос','Дважды и держать ← или →'],
 ['Осмотреться','Вести по воде'],['Вернуть взгляд','Отпустить палец'],
 ['Отправить письмо','Коснуться подсказки'],['Подать гудок','Центр руля'],
 ['Сменить волну','Приёмник'],['Разбудить кота','Коснуться кота'],
 ['Открыть журнал','Книга сверху'],['Автопилот','В журнале']
];
const portNotes=[
 'Когда по мосту идёт последняя электричка, в окнах дрожит свет.',
 'На плёсе пахнет хвоей. В окнах лесной почты свет горит до самого утра.',
 'За полосатыми створками река сужается. Держись середины канала.',
 'Луч маяка то и дело задевает воду. За каждым островом открывается новый огонь.',
 'Медные листья летят за кормой и долго кружатся в следе катера.',
 'У самого берега ивы касаются воды. Над кувшинками мигают светлячки.',
 'Под красными воротами плывут лепестки. В ветках вишен мерцают бумажные фонари.',
 'Между снежными склонами гул водопадов слышно раньше, чем видно сами каскады.',
 'В порту идёт ночная смена. Над водой медленно качаются крюки подъёмных кранов.',
 'Часы на башне сверяют с судовыми. У кофейни ещё горит розовая вывеска.',
 'За полосатыми шатрами медленно крутится колесо. Дождись первого залпа над рекой.',
 'Здесь гасят фонари пораньше. Над куполом обсерватории проходит полоса сияния.',
 'Камыш шуршит под ветром. На песчаных холмах мельницы машут парусами.',
 'Дневной свет попадает сюда через разрывы в своде. По ночам воду освещают кристаллы.'
];
function iconSVG(id,cls=''){
 return '<svg class="'+cls+'" aria-hidden="true"><use href="#i-'+id+'"/></svg>'
}
function distanceLabel(n){
 return (n/1000).toFixed(2).replace('.',',')+' км'
}
function paperGrain(){
 // Subtle non-repeating fibre grain, generated entirely offline.
 const paper=layer(247,237),g=paper.getContext('2d'),a=g.createImageData(247,237),r=rng(113);
 for(let i=0;i<a.data.length;i+=4){
  const n=r();a.data[i]=n>.55?255:105;a.data[i+1]=n>.55?255:61;a.data[i+2]=n>.55?238:14;a.data[i+3]=floor(r()**2*21)
 }
 g.putImageData(a,0,0);
 for(let i=0;i<165;i++){
   g.fillStyle=r()<.5?'#79481a0b':'#ffffff21';g.fillRect(r()*247,r()*237,r()*4,.8)
 }
 el('book').style.setProperty('--paper','url('+paper.toDataURL()+')')
}
class Journal{
 constructor(){
   this.page='view';this.selected=0;this.main=0;this.list=0;this.cards=new Map();
   this.menu=[...el('mainMenu').children];this.tabs=[...el('tabs').children];
 }
 bind(){
   titleArt();paperGrain();
   this.menu.forEach((b,i)=>{
    b.onpointerenter=()=>this.highlight(i);
    b.onfocus=()=>this.highlight(i)
   });
   el('options').onclick=()=>pause(true,'view');
   el('pickPort').onclick=()=>pause(true,'atlas');
   el('pause').onclick=()=>pause(true);
   el('resume').onclick=el('close').onclick=()=>pause(false);
   el('backdrop').onclick=e=>{if(e.target===el('backdrop'))pause(false)};
   el('mute').onclick=el('bookMute').onclick=mute;
   el('full').onclick=el('bookFull').onclick=fullscreenMode;
   el('pilot').onclick=()=>{pause(false);action('KeyQ')};
   el('home').onclick=()=>{moveTo(boat.z);notice('Катер на фарватере')};
   el('depart').onclick=()=>{
     moveTo(berth(this.selected,this.lap));showPlace(this.selected)
   };
   el('prevList').onclick=()=>this.choose(-1,7);
   el('nextList').onclick=()=>this.choose(1,7);
   el('prevStation').onclick=()=>setStation(mod(state.radio-1,4));
   el('nextStation').onclick=()=>setStation(mod(state.radio+1,4));
   for(const tab of this.tabs)tab.onclick=()=>this.show(tab.dataset.page);
   for(const [id,values] of Object.entries(choices)){
     let row=document.createElement('div');row.className='setting';
     row.innerHTML='<span>'+values[0]+'</span><div class="stepper"><button aria-label="'+values[0]+', назад">'+iconSVG('chevron','flip')+'</button><button class="choice" id="'+id+'"></button><button aria-label="'+values[0]+', дальше">'+iconSVG('chevron')+'</button></div>';
     el('visualOptions').append(row);
     const cycle=dir=>{
       state[id]=mod(state[id]+dir,values.length-1);
       this.choiceText(id);save();
       if(id==='quality')resize();
       if(id==='weather'||id==='period'){
        tickWeather(0,true);el('boardTime').textContent=clock.hour;
        this.cards.clear()
       }
       this.postcard()
     };
     row.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>cycle(i===0?-1:1));
     row.onkeydown=e=>{
       if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();cycle(e.code==='ArrowRight'?1:-1)}
     };
     this.choiceText(id)
   }
   for(const [id,title] of [['sway','Качка'],['volume','Общая громкость'],['music','Музыка'],['effects','Звуки рейса']]){
    let row=document.createElement('div');row.className='setting';
    row.innerHTML='<label for="'+id+'">'+title+'</label><div class="slider"><input type="range" min="0" max="100" step="1" id="'+id+'"><output for="'+id+'"></output></div>';
    el(id==='sway'?'visualOptions':'mixers').append(row);
    const input=el(id),sync=()=>{
      input.value=Math.round(state[id]*100);
      input.style.setProperty('--fill',input.value+'%');
      input.nextElementSibling.value=input.value+'%'
    };
    sync();
    input.oninput=()=>{
       state[id]=Number(input.value)/100;
       if(id!=='sway'){
         sound[id]=state[id];if(state.quiet)mute();if(!sound.on)sound.start()
       }
       sync();save()
    }
   }
   const mobile=matchMedia('(pointer:coarse)');
   const bindings=()=>{
    document.querySelector('[data-page="keys"]').textContent=mobile.matches?'Жесты':'Клавиши';
    el('bindings').replaceChildren();
    for(const [name,...keys] of mobile.matches?touchHelp:controlsHelp){
      let item=document.createElement('div');item.className='command';
      item.innerHTML='<span>'+name+'</span><div>'+keys.map(k=>'<kbd>'+k+'</kbd>').join('')+'</div>';
      el('bindings').append(item)
    }
   };
   bindings();mobile.addEventListener('change',bindings);
   this.radioText();this.speaker()
 }
 highlight(i){
   this.main=mod(i,this.menu.length);
   this.menu.forEach((el,k)=>el.classList.toggle('selected',k===this.main))
 }
 choiceText(id){
   const label=choices[id][state[id]+1];
   el(id).textContent=label;el(id).setAttribute('aria-label',choices[id][0]+', '+label)
 }
 radioText(){
   const i=state.radio;
   el('station').value=stationNames[i];el('frequency').textContent=frequencies[i];
   el('scale').querySelector('i').style.left=[13,52,80,7][i]+'%';
   el('scale').querySelector('i').hidden=i===3
 }
 speaker(){
   for(let b of [el('mute'),el('bookMute')]){
     b.innerHTML=iconSVG(state.quiet?'silent':'sound');
     b.setAttribute('aria-label',state.quiet?'Включить звук':'Выключить звук')
   }
 }
 open(page){
   this.lap=lapAt(boat.z);
   this.order=itinerary(this.lap);
   this.selected=zone(boat.z);
   this.list=floor(this.order.indexOf(this.selected)/7);
   this.focus=document.activeElement;
   el('deck').inert=true;el('backdrop').hidden=false;
   el('resume').querySelector('span').textContent=started?'Продолжить':'Назад';
   el('pilot').querySelector('span').textContent=boat.pilot?'Взять руль':'Автопилот';
   el('boardTime').textContent=clock.hour;
   el('boardKm').textContent=distanceLabel(boat.distance);
   el('boardMail').textContent=mail.size;
   const next=zone(boat.z+REGION);
   el('nextStop').querySelector('span').textContent=names[next];
   el('nextStop').querySelector('b').textContent=Math.ceil(REGION-progress(boat.z))+' м';
   el('nextStop').setAttribute('aria-label','Дальше '+names[next]);
   el('backdrop').scrollTop=0;this.show(page);
   el('book').focus({preventScroll:true})
 }
 close(){
   this.cards.clear();
   el('deck').inert=false;el('backdrop').hidden=true;
   if(!started&&this.focus&&this.focus!==document.body)this.focus.focus({preventScroll:true});
   else document.activeElement?.blur()
 }
 show(page){
   const atlas=page==='atlas';
   this.page=page;
   for(const tab of this.tabs){
     const visible=tab.dataset.page===page;
     tab.toggleAttribute('aria-current',visible);
     if(visible)tab.setAttribute('aria-current','page');
     el(tab.dataset.page).hidden=!visible
   }
   el('bookType').textContent=atlas?'Речной атлас':'Судовой журнал';
   el('helmActions').hidden=atlas||!started;
   el('leftTail').hidden=!el('helmActions').hidden;
   el('ledger').hidden=atlas;el('portNote').hidden=!atlas;
   el('depart').hidden=!atlas;el('resume').hidden=atlas;
   if(atlas)this.ports();
   if(page==='sound'&&!sound.on)sound.start();
   this.postcard()
 }
 ports(){
   el('listNumber').textContent=(this.list+1)+' / 2';
   el('ports').replaceChildren();
   this.order.slice(this.list*7,(this.list+1)*7).forEach((id,j)=>{
      const b=document.createElement('button');
      b.className='port';b.dataset.port=id;
      b.innerHTML='<b>'+String(this.list*7+j+1).padStart(2,'0')+'</b><i></i><span>'+names[id]+'</span>'+iconSVG('anchor');
      b.onclick=()=>{this.selected=id;this.postcard()};
      el('ports').append(b)
   })
 }
 choose(direction,n=1){
   const j=mod(this.order.indexOf(this.selected)+direction*n,this.order.length);
   this.selected=this.order[j];
   if(this.list!==floor(j/7)){this.list=floor(j/7);this.ports()}
   this.postcard()
 }
 postcard(){
   const atlas=this.page==='atlas',k=atlas?this.selected:zone(boat.z);
   el('logbook').textContent=names[k];
   if(atlas){
     const n=this.order.indexOf(k);
     el('portNote').querySelector('span').textContent='Причал № '+String(n+1).padStart(2,'0');
     el('portNote').querySelector('p').textContent=portNotes[k];
     for(const b of el('ports').children){
       const on=Number(b.dataset.port)===k;
       if(on)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current');
       b.querySelector('svg').style.visibility=on?'visible':'hidden'
     }
   }
   if(!ready)return;
   const card=el('portView'),ctx=card.getContext('2d');
   card.setAttribute('aria-label',names[k]+', вид с реки');
   const key=atlas?k:'logbook';
   if(this.cards.has(key)){
     ctx.drawImage(this.cards.get(key),0,0);
     return
   }
   const z=atlas?berth(k,this.lap)+[0,0,-12,0,9,0,1,-1,6,-14,-13,-3,9,0][k]:boat.z;
   const x=atlas?channel(z):boat.x;
   const facing=atlas?Math.atan2(channel(z+41)-x,41):boat.heading;
   const shot={postcard:true,x,y:2.6,z,focal:atlas?.83:.9,yaw:facing,roll:0,shift:atlas&&[6,9,10].includes(k)?-.033:.019,zoom:1.14,slip:0,speed:0};
   const world=dynamicScene(shot,clock,mail,ferryTraffic(z,clock.t));
   // Render the postcard with its own aspect ratio, so rotating a phone
   // never crops a landscape down to a narrow strip of water.
   const w=card.width,h=card.height;
   try{
    renderer.resize(w,h);renderer.draw(shot,clock,world);
    ctx.drawImage(waterCanvas,0,0,w,h);
    const picture=layer(w,h);
    picture.getContext('2d').drawImage(card,0,0);
    this.cards.set(key,picture)
   }finally{
    renderer.resize(width,height);draw(0)
   }
 }
 key(e){
   const key=e.code;
   if(key==='Tab'){
    const focusable=[...el('book').querySelectorAll('button:not(:disabled),input')].filter(o=>o.getClientRects().length);
    if(e.shiftKey&&(document.activeElement===focusable[0]||document.activeElement===el('book'))){focusable.at(-1).focus();e.preventDefault()}
    else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){focusable[0].focus();e.preventDefault()}
    return
   }
   if(key==='Escape'||key==='KeyP'){e.preventDefault();if(!e.repeat)pause(false);return}
   if(key==='KeyR'||key==='KeyM'||key==='KeyF'){
    if(e.repeat)return;
    e.preventDefault();
    if(key==='KeyR'){setStation((state.radio+1)%4);this.show('sound')}
    else if(key==='KeyM')mute();else fullscreenMode();
    return
   }
   if(e.target instanceof HTMLInputElement||e.defaultPrevented)return;
   if(this.page==='atlas'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key)){
    e.preventDefault();this.choose(key==='ArrowLeft'||key==='ArrowUp'?-1:1,key==='ArrowDown'||key==='ArrowUp'?1:7);
    el('ports').querySelector('[aria-current]').focus({preventScroll:true})
   }else if(this.page==='sound'&&(key==='ArrowRight'||key==='ArrowLeft')){
     e.preventDefault();setStation(mod(state.radio+(key==='ArrowRight'?1:-1),4))
   }else if(key==='Enter'&&(e.target===el('book')||e.target.classList.contains('port'))){
     e.preventDefault();if(!e.repeat)el(this.page==='atlas'?'depart':'resume').click()
   }
 }
}
