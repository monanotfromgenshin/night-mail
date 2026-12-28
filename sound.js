"use strict";
class Soundscape{
 constructor(){
   this.volume=.68;this.music=.78;this.effects=.88;this.on=false;this.radio=0;this.quiet=false;
 }
 start(){
  if(!this.ctx){
    const c=this.ctx=new AudioContext(), master=this.master=c.createGain();master.gain.value=0;
    master.connect(c.destination);
    this.tracks=['jazz','lofi','ambient','waves'].map((name,i)=>{
      let a=new Audio('audio/'+name+'.mp3');a.loop=true;a.volume=0;
      if(i===3||i===this.radio)a.play().catch(()=>{});
      return a
    });
    let buffer=c.createBuffer(1,c.sampleRate*5,c.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
    this.buffer=buffer;
    const source=(kind,hz,cutoff)=>{
      let node=kind==='noise'?c.createBufferSource():c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter();
      if(kind==='noise'){node.buffer=buffer;node.loop=true}
      else{node.type=kind;node.frequency.value=hz}
      gain.gain.value=0;filter.frequency.value=cutoff;
      node.connect(filter).connect(gain).connect(master);node.start();
      return {node,gain:gain.gain,freq:filter.frequency}
    };
    this.motor=source('triangle',44,175);this.motor2=source('sawtooth',82,180);
    this.wind=source('noise',0,770);this.spray=source('noise',0,1900);this.rain=source('noise',0,6600);
    this.shore=source('noise',0,1250);this.rumble=source('noise',0,190);
  }
  this.ctx.resume().catch(()=>{});this.on=true;
  this.tracks.forEach((v,i)=>{if((i===this.radio||i===3)&&v.paused)v.play().catch(()=>{})})
 }
 suspend(){
   this.on=false;
   if(this.ctx){this.ctx.suspend().catch(()=>{});for(let a of this.tracks)a.pause()}
 }
 cycle(station){
   this.radio=station;
   if(this.ctx&&station<3&&this.on)this.tracks[station].play().catch(()=>{});
   this.noise(.09,1600,.12)
 }
 // Short mechanical and water effects, generated independently of the radio.
 noise(seconds,hz,volume,delay=0){
  if(!this.on)return;
  let c=this.ctx,t=c.currentTime+delay,s=c.createBufferSource(),f=c.createBiquadFilter(),a=c.createGain();
  s.buffer=this.buffer;f.type='lowpass';f.frequency.value=hz;s.connect(f).connect(a).connect(this.master);
  a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(volume,t+.02);a.gain.exponentialRampToValueAtTime(.0001,t+seconds);
  s.start(t,Math.random());s.stop(t+seconds)
 }
 tone(hz,vol,len,delay=0,kind='sine',ratio=1){
  if(!this.on)return;
  let c=this.ctx,t=c.currentTime+delay,s=c.createOscillator(),a=c.createGain();
  s.type=kind;s.frequency.setValueAtTime(hz,t);s.frequency.exponentialRampToValueAtTime(hz*ratio,t+len);
  s.connect(a).connect(this.master);a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.035);
  a.gain.linearRampToValueAtTime(vol*.75,t+len*.5);a.gain.exponentialRampToValueAtTime(.0001,t+len);
  s.start(t);s.stop(t+len)
 }
 horn(delay=0,level=delay?.39:1){
   this.tone(173,.098*level,.86,delay,'triangle',.97);this.tone(259,.061*level,.81,delay+.025,'triangle',.975)
 }
 splash(){this.noise(.42,3400,.14);this.tone(390,.053,.138,0,'sine',.28)}
 delivered(){this.tone(1140,.062,.64);this.tone(1760,.024,.68,.018)}
 update(dt,b,clock,inBook=false){
   if(!this.on)return;
   const now=this.ctx.currentTime;
   let volume=this.quiet?0:this.volume;
   // Opening the journal dims the launch and waves, never the radio.
   const environment=volume*this.effects*(inBook?.18:1);
   this.tracks.forEach((a,i)=>{
     let goal=i===3?environment:i===this.radio?volume*this.music*.5:0;
     a.volume=this.quiet?0:clamp(damp(a.volume,goal,4.7,dt));
     if(!goal&&i!==3&&i!==this.radio&&a.volume<.002&&!a.paused)a.pause()
   });
   const change=(p,v)=>p.setTargetAtTime(v,now,.095);
   let r=b.rpm,u=b.speed/16,t=clock.t;
   change(this.master.gain,environment);
   let freq=(27+77*r)*(1+.014*sin(t*16)+.006*sin(t*41));
   change(this.motor.node.frequency,freq);change(this.motor2.node.frequency,freq*2.013);
   change(this.motor.freq,99+84*r);change(this.motor2.freq,137+202*r);
   change(this.motor.gain,(.115-.031*r)*ss(0,.078,r));
   change(this.motor2.gain,.043*ss(0,.14,r));
   change(this.wind.gain,.026+.23*u);change(this.wind.freq,320+630*u);
   change(this.spray.gain,(.027*u+.076*b.splash)*(1+.23*sin(5*t)));
   change(this.rain.gain,clock.rain*.071);
   const shore=inBook?{cascade:0,train:0,firework:0}:nearbySounds(b,t);
   change(this.shore.freq,670+shore.cascade*1510);
   change(this.shore.gain,.147*shore.cascade+.126*shore.train);
   change(this.rumble.gain,.064*shore.cascade+.19*shore.train+.44*shore.firework)
 }
}
