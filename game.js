"use strict";
const el=id=>document.getElementById(id);
const waterCanvas=el('water'),glass=el('glass'),g=glass.getContext('2d');
const journal=new Journal(),wildlife=new Wildlife();
const cam={boarding:1,look:0,tilt:0,goalX:0,goalY:0,focal:.91,zoom:1.24};
const clock={t:0,day:0,rain:0,fog:0,flash:0,polar:0,awake:0,hour:'23:40'};
const state={language:'en',radio:0,sway:.76,weather:0,period:0,bulb:0,charm:0,quality:0,volume:.68,music:.78,effects:.88,quiet:false,lamp:true};
let renderer,started=false,paused=false,ready=false,drag,toss,nearby,timeout,tipTime=0;
let elapsed=0,traffic=[],last=0,bankTime=0,oldZone=0,scale=1,lastHorn=-10;
const pressed=new Set(),mail=new Set(),splashes=[];
let width,height,placeTimeout;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
try{
 let pref=JSON.parse(localStorage.getItem('nightmail.v1')||'{}');
 for(let k of Object.keys(state))if(typeof pref[k]===typeof state[k]){
   if(k==='language'){state.language=pref.language==='ru'?'ru':'en';continue}
   const limit=ui.choices[k]?ui.choices[k].length-2:k==='radio'?3:1;
   state[k]=typeof pref[k]==='boolean'?pref[k]:limit===1?clamp(pref[k]):clamp(floor(pref[k]),0,limit)
 }
}catch{}
setLanguage(state.language);
const view=new Helm(el('helm')),sound=new Soundscape(),boat=new Launch();
function save(){
 try{localStorage.setItem('nightmail.v1',JSON.stringify(state))}catch{}
}
function notice(msg,delay=2400){
 el('toast').textContent=msg;el('toast').classList.add('show');
 clearTimeout(timeout);timeout=setTimeout(()=>el('toast').classList.remove('show'),delay)
}
function showPlace(k){
 el('place').querySelector('span').textContent=ui.names[k];
 el('place').classList.add('show');
 clearTimeout(placeTimeout);placeTimeout=setTimeout(()=>el('place').classList.remove('show'),3100)
}
function moveTo(z){
 boat.reset(z);cam.look=cam.tilt=cam.goalX=cam.goalY=0;
 wildlife.reset();
 oldZone=zone(z);toss=null;nearby=null;splashes.length=0;bankTime=0;
 view.windshield.drops.length=0;view.particles.length=0;
 el('post').classList.remove('show');el('toast').classList.remove('show');el('place').classList.remove('show');
 if(paused)pause(false);
 if(!started)start()
}
function resize(){
 let ratio=innerWidth/innerHeight;scale=[1,1.43,.75][state.quality];
 height=Math.round(clamp(380*scale*max(1,sqrt(1.46/ratio)),285,690));
 width=Math.round(height*ratio);
 if(ratio>2.25){width=Math.min(width,1152);height=Math.round(width/ratio)}
 renderer.resize(width,height);view.resize(width,height);
 glass.width=width;glass.height=height;g.imageSmoothingEnabled=false;
 if(ready&&paused)draw(0)
}
function start(){
  if(!started){
  started=true;document.body.classList.remove('intro');tipTime=5.8;
  el('tips').classList.add('show');el('cover').inert=true;document.activeElement?.blur()
 }
 sound.start()
}
function clearKeys(){
 pressed.clear();drag=null;cam.goalX=cam.goalY=0;
 document.querySelectorAll('.pressed').forEach(x=>x.classList.remove('pressed','sliding'))
}
function pause(value=!paused,page='view'){
 if(value===paused)return;
 paused=value;clearKeys();
 document.body.classList.toggle('paused',paused);
 if(paused)journal.open(page);
 else{
   journal.close();if(started&&!document.hidden&&!sound.on)sound.start()
 }
 last=performance.now()
}
function setStation(n){
 state.radio=n;
 if(!sound.on&&!document.hidden)sound.start();
 sound.cycle(n);journal.radioText();save();
 if(started&&!paused)notice(ui.stationNames[n]+(frequencies[n]?'   ·   '+frequencies[n]:''),2100)
}
function mute(){
 sound.quiet=state.quiet=!state.quiet;
 if(!state.quiet&&!sound.on&&!document.hidden)sound.start();
 journal.speaker();save()
}
async function fullscreenMode(){
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{notice(tr('fullHint'))}
}
function horn(){
 if(clock.t-lastHorn<1.1)return;
 clock.awake=4;lastHorn=clock.t;sound.horn();
 if(zone(boat.z)===13){sound.horn(.31,.22);sound.horn(.67,.083)}
 if(traffic.some(a=>abs(a.z-boat.z)<110))sound.horn(1.36)
}
function action(code){
 if(code==='Escape'||code==='KeyP'){pause();return}
 if(paused)return;
 if(code==='KeyF')return fullscreenMode();
 if(code==='KeyM')return mute();
 if(!started){
   start();if(code==='Space'||code==='Enter')return
 }
 switch(code){
  case 'KeyW':case 'ArrowUp':boat.engine=true;boat.cruise=false;break;
  case 'KeyS':case 'ArrowDown':boat.engine=true;boat.cruise=false;break;
  case 'KeyQ':
    boat.engine=true;boat.cruise=false;boat.pilot=!boat.pilot;
    notice(boat.pilot?tr('pilotOn'):tr('pilotOff'));break;
  case 'KeyE':
    boat.pilot=false;
    boat.cruise=false;boat.engine=!boat.engine;sound.noise(.18,270,.12);
    notice(boat.engine?tr('engineOn'):tr('engineOff'));break;
  case 'KeyC':boat.pilot=false;
    boat.engine=true;boat.cruise=!boat.cruise;notice(boat.cruise?tr('cruiseOn'):tr('cruiseOff'));break;
  case 'KeyH':horn();break;
  case 'KeyV':document.body.classList.toggle('cinematic');break;
  case 'KeyR':setStation((state.radio+1)%4);break;
  case 'Space':sendMail();break;
 }
}
function controls(){
 let p=(a,b)=>pressed.has(a)||pressed.has(b);
 return {go:p('KeyW','ArrowUp'),back:p('KeyS','ArrowDown'),left:p('KeyA','ArrowLeft'),right:p('KeyD','ArrowRight'),slide:p('ShiftLeft','ShiftRight')||pressed.has('TouchSlide')}
}
const MAX_LOOK=PI*8/9;
function lookDrag(origin,current,span,initial){
 const dx=current-origin,space=dx<0?origin:span-origin;
 const u=clamp(abs(dx)/max(1,min(span*.46,space*.93)));
 // Fine control near the centre, faster rotation as the cursor reaches either edge.
 return clamp(initial+Math.sign(dx)*MAX_LOOK*(.61*u+.39*u*u*u),-MAX_LOOK,MAX_LOOK)
}
function toggleLamp(){
 state.lamp=!state.lamp;sound.noise(.095,1200,.2);save()
}
function tapDeck(e){
 const {x,y}=view.local(cam,e.clientX/innerWidth*width,e.clientY/innerHeight*height);
 if(x>514&&x<585&&y>-43&&y<36)toggleLamp();
 else if(x>880&&x<1009&&y>53&&y<163)pause(true,'atlas');
 else if(x>135&&x<235&&y>46&&y<91)clock.awake=5;
 else if(x>144&&x<282&&y>96)setStation((state.radio+1)%4);
 else if(abs(x)<20&&y>128)horn();
 else if(x<-150&&x>-270&&y>99)sendMail()
}
function bind(){
 sound.volume=state.volume;sound.quiet=state.quiet;sound.radio=state.radio;sound.music=state.music;sound.effects=state.effects;
 journal.bind();
 el('launch').onclick=start;el('post').onclick=sendMail;
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(paused)return journal.key(e);
   if(started&&['KeyZ','KeyX','KeyL'].includes(e.code)){
     e.preventDefault();if(e.repeat)return;
     if(e.code==='KeyL')toggleLamp();
     else pressed.add(e.code);
     return
   }
   if(!['KeyW','KeyS','KeyA','KeyD','KeyR','KeyC','KeyQ','KeyE','KeyH','KeyM','KeyF','KeyP','KeyV','ArrowLeft','ArrowUp','ArrowDown','ArrowRight','ShiftLeft','ShiftRight','Escape','Space','Enter'].includes(e.code))return;
   if(e.target instanceof HTMLButtonElement&&['Space','Enter'].includes(e.code)&&e.target.matches(':focus-visible'))return;
   e.preventDefault();if(e.repeat)return;
   if(!started){
     if(e.code==='ArrowUp'||e.code==='ArrowDown'){
       document.activeElement?.blur();journal.highlight(journal.main+(e.code==='ArrowUp'?-1:1));return
     }
     if(e.code==='Space'||e.code==='Enter'){journal.menu[journal.main].click();return}
   }
   action(e.code);if(!paused)pressed.add(e.code)
 });
 window.addEventListener('keyup',e=>pressed.delete(e.code));
 for(let b of document.querySelectorAll('#touch button')){
   let previous=-Infinity;
   const turn=['KeyA','KeyD'].includes(b.dataset.key);
   b.onpointerdown=e=>{
    e.preventDefault();b.setPointerCapture(e.pointerId);action(b.dataset.key);pressed.add(b.dataset.key);b.classList.add('pressed');
    if(turn&&e.timeStamp-previous<340){pressed.add('TouchSlide');b.classList.add('sliding')}
    previous=e.timeStamp
   };
   b.onlostpointercapture=()=>{pressed.delete(b.dataset.key);b.classList.remove('pressed','sliding');if(turn)pressed.delete('TouchSlide')}
 }
 waterCanvas.onpointerdown=e=>{
   if(!started||paused)return;
   if(drag){
     if(e.pointerType==='touch'&&drag.id!==e.pointerId)tapDeck(e);
     return
   }
   drag={x:e.clientX,y:e.clientY,a:cam.look,b:cam.tilt,id:e.pointerId};
   waterCanvas.setPointerCapture(e.pointerId)
 };
 waterCanvas.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   cam.goalX=lookDrag(drag.x,e.clientX,innerWidth,drag.a);
   cam.goalY=clamp(drag.b+(drag.y-e.clientY)/innerHeight,-.112,.235)
 };
 waterCanvas.onlostpointercapture=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   if(hypot(e.clientX-drag.x,e.clientY-drag.y)<6&&abs(cam.look-drag.a)<.12)tapDeck(e);
   drag=null;cam.goalX=cam.goalY=0
 };
 addEventListener('blur',()=>{clearKeys();if(started&&!paused)pause(true)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){
   if(started&&!paused)pause(true);
   sound.suspend()
 }else if(sound.ctx)sound.start()});
 addEventListener('resize',resize);
 waterCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;pause(true)});
 waterCanvas.addEventListener('webglcontextrestored',()=>{renderer=new Renderer(waterCanvas);resize();ready=true})
}
function tickWeather(dt,instant=false){
 const e=clock,t=elapsed;
 e.t+=dt;e.awake=max(0,e.awake-dt);
 const minutes=mod(220+t*.84,600),u=mod(t,380);
 const day=state.period===1?0:state.period===2?1:ss(438,563,minutes)*(1-ss(563,600,minutes));
 const rain=state.weather===0?ss(96,111,u)*(1-ss(156,174,u)):Number(state.weather===2);
 const fog=state.weather===0?ss(163,191,u)*(1-ss(211,250,u)):Number(state.weather===3);
 const glow=state.weather===0?ss(255,285,u)*(1-ss(319,351,u)):Number(state.weather===4);
 e.day=damp(e.day,day,1.35,dt);e.rain=damp(e.rain,rain,1.22,dt);e.fog=damp(e.fog,fog,1.25,dt);
 e.polar=damp(e.polar,glow,1.2,dt);e.flash=max(0,e.flash-1.42*dt);
 if(instant)Object.assign(e,{day,rain,fog,polar:glow,flash:0});
 if(e.rain>.7&&Math.random()<dt*.026){e.flash=.29;sound.noise(3.9,147,.69,1.5)}
 let m=state.period===2?333:state.period===1?1420:mod(1200+floor(minutes),1440);
 e.hour=String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
function camera(dt){
 const s=state.sway;
 if(started){
  cam.boarding=reducedMotion.matches?0:damp(cam.boarding,0,6.32,dt);
  if(cam.boarding<.002)cam.boarding=0
 }
 const entry=cam.boarding;
 if(!drag)cam.goalX=(Number(pressed.has('KeyX'))-Number(pressed.has('KeyZ')))*1.96;
 cam.look=damp(cam.look,cam.goalX,drag?16:6,dt);cam.tilt=damp(cam.tilt,cam.goalY,drag?14:7,dt);
 cam.x=boat.x;cam.y=2.24+s*boat.bob+entry*.47;cam.z=boat.z;
 cam.yaw=boat.heading+cam.look+boat.turn*.044*s+entry*(.012*sin(clock.t*.26));
 cam.focal=.92-max(0,boat.speed-2)*.0046-entry*.078;
 cam.heading=boat.heading;cam.slip=boat.slip;cam.speed=boat.speed;
 cam.roll=-boat.roll*s*cos(cam.look);cam.shift=.079-s*boat.pitch-cam.tilt-entry*.121;
 cam.zoom=max(1.24,1+2*abs(cam.shift)+abs(cam.roll)*width/height+.036)
}
function projected(x,y,z){
 let s=sin(cam.yaw),c=cos(cam.yaw),dx=x-cam.x,dz=z-cam.z,dist=dx*s+dz*c;
 if(dist<.1)return;
 let X=(dx*c-dz*s)*cam.focal*height/dist,Y=(y-cam.y)*cam.focal*height/dist;
 let a=cam.roll;
 return {x:Math.round(width*.5+X*cos(a)+Y*sin(a)),y:Math.round(height*(.5-cam.shift)+X*sin(a)-Y*cos(a)),dist}
}
function updateDelivery(dt){
 const i=Math.round((boat.z-32)/180)*3,d=landing(i),len=hypot(d.x-boat.x,d.z-boat.z);
 const ahead=(d.x-boat.x)*sin(cam.yaw)+(d.z-boat.z)*cos(cam.yaw);
 const can=len<48&&(ahead>-3||len<14)&&!mail.has(i)&&!toss;
 nearby=can?d:null;
 el('post').classList.toggle('show',!!nearby&&started&&cam.boarding<.34);
 if(!toss)return;
 let a=toss;
 a.u+=dt/a.duration;
 if(a.u>=1){
   mail.add(a.d.id);el('count').textContent=mail.size;clock.awake=3;
   notice(tr('success'),1700);sound.delivered();toss=null;return
 }
 let k=a.u,x=mix(a.x,a.d.x,k),z=mix(a.z,a.d.z,k);
 let y=k<.38?mix(1.65,.14,k/.38)+1.08*sin(k*PI/.38):k<.7?.14+.92*sin((k-.38)*PI/.32):mix(.14,1.95,(k-.7)/.3)+.97*sin((k-.7)*PI/.3);
 a.pos={x,y,z};
 if(k>=[.38,.7,2][a.n]){sound.splash();splashes.push({x,z,life:.46});a.n++}
}
function sendMail(){
 if(!nearby){if(!toss)notice(tr('findDock'));return}
 let d=nearby;
 const distance=hypot(d.x-boat.x,d.z-boat.z);
 toss={x:boat.x+1.5*sin(cam.yaw),z:boat.z+1.5*cos(cam.yaw),d,u:0,n:0,duration:clamp(distance/32,.66,1.49)};
 sound.noise(.25,980,.28);nearby=null
}
function letterOverlay(){
 let {rect,line}=pixels(g);
 let i=Math.round((boat.z-32)/180)*3,d=landing(i),p=projected(d.x,4.92,d.z);
 if(cam.boarding>.34||!p||p.dist>95||mail.has(i)||toss||!started||document.body.classList.contains('cinematic'))return;
 let x=p.x,y=p.y+Math.round(1.5*sin(3*clock.t));
 g.globalAlpha=ss(95,49,p.dist);
 rect(x-9,y-6,19,13,ink);rect(x-8,y-5,17,11,nearby?ivory:peach);
 line(x-8,y-5,x,y+1,bronze);line(x,y+1,x+8,y-5,bronze);
 for(let i=0;i<4;i++)rect(x-3+i,y+9+i,7-2*i,1,ivory);
 g.globalAlpha=1
}
function draw(dt){
 camera(dt);const m=dynamicScene(boat,clock,mail,traffic);
 wildlife.paint(m);
 if(toss&&toss.pos){
   let {x,y,z}=toss.pos;
   m.box(x,y,z,.28,.19,.32,honey);m.box(x,y,z,.3,.205,.075,0xb6443d);m.glow(x,y,z,0xff963b,.65,.87)
 }
 for(let i=splashes.length-1;i>=0;i--){
    let a=splashes[i];a.life-=dt;if(a.life<=0){splashes.splice(i,1);continue}
    for(let j=0;j<10;j++){
      let r=(.48-a.life)*2;
      m.box(a.x+r*sin(j*2.4),.09+.41*sin(PI*r),a.z+r*cos(j*2.4),.075,.11,.075,0xb6ebff)
    }
 }
 renderer.draw(cam,clock,m);view.paint(dt,boat,cam,clock,state,mail.size);
 g.clearRect(0,0,width,height);letterOverlay()
}
function frame(now){
 const dt=clamp((now-last)*.001,0,.09);last=now;
 if(!ready){requestAnimationFrame(frame);return}
 if(!paused){
   tickWeather(dt);traffic=ferryTraffic(boat.z,clock.t);
   if(started){
     elapsed+=dt;bankTime+=dt;
     let input=controls();
     while(bankTime>=1/120){boat.step(1/120,clock.t-bankTime,input,traffic);bankTime-=1/120}
     if(boat.bump>2.8){
       sound.noise(.38,190,min(.98,boat.bump*.11));sound.splash();clock.awake=2.4
     }
     boat.bump=0;
     if(tipTime>0&&(tipTime-=dt)<=0)el('tips').classList.remove('show');
     if(oldZone!==zone(boat.z)){oldZone=zone(boat.z);showPlace(oldZone)}
     let km=distanceLabel(boat.distance)+(boat.pilot?'  •  '+tr('auto'):boat.cruise?'  •  '+tr('cruise'):'');
     if(el('route').textContent!==km)el('route').textContent=km;
     updateDelivery(dt);
     if(wildlife.step(dt,boat,clock,traffic))sound.noise(.26,2550,.078)
   }else{
     boat.bob=waves(boat.x,boat.z,clock.t);boat.roll=.005*sin(clock.t);
   }
   draw(dt)
 }
 sound.update(dt,boat,clock,paused||!started);
 requestAnimationFrame(frame)
}
function boot(){
 renderer=new Renderer(waterCanvas);bind();resize();tickWeather(0,true);ready=true;last=performance.now();frame(last)
}
try{boot()}catch(e){el('error').hidden=false;el('error').textContent=tr('title')+'\n\n'+e.message;console.error(e)}
