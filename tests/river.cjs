// Validate the real geometry and ferries, independently of WebGL and the UI.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['navigation','world','fleet','landmarks','render'].map(n=>fs.readFileSync(path.join(__dirname,'..',n+'.js'),'utf8')).join('\n');
const {CELL,REGION,chunk,zone,dynamicScene,landscape,berth,Launch,ferryTraffic,isBridge,isDock,names,lapLength,nearbySounds}=
 Function(src+';return {CELL,REGION,chunk,zone,dynamicScene,landscape,berth,Launch,ferryTraffic,isBridge,isDock,names,lapLength,nearbySounds}')();
const b=new Launch(),mail=new Set(),env={t:11.2,hour:'23:51'};
const finite=mesh=>{
 assert(mesh.v.length>0&&mesh.v.length%27===0&&mesh.v.every(Number.isFinite));
 assert(mesh.g.length%54===0&&mesh.g.every(Number.isFinite))
};
const seen=new Set(),counts=new Set();
for(let i=-5;i<lapLength/CELL+4;i++){
 let z=i*CELL+16;
 const m=chunk(i);
 assert(!(isDock(i)&&isBridge(i)));
 finite(m);
 counts.add(m.v.length);
 seen.add(zone(z));
 b.reset(z);
 let d=dynamicScene(b,env,mail,ferryTraffic(z,env.t));finite(d);
 const light=landscape(z);
 assert(light.tint.length===3&&light.tint.every(Number.isFinite));
 if(isDock(i))mail.add(i);
 env.t+=7.7
}
assert.equal(seen.size,14);
assert(counts.size>90);
console.log('PASS geometry, effects and lighting for '+seen.size+' regions, '+counts.size+' distinct vertex counts');
for(let k=0;k<names.length;k++){
  const z=berth(k);
  assert.equal(zone(z),k);
  assert.equal(zone(z+REGION-121),k);
  let a=landscape(z-120.001),b=landscape(z-120);
  for(let j=0;j<3;j++)assert(Math.abs(a.tint[j]-b.tint[j])<.001)
}
console.log('PASS light transitions at atlas boundaries');
b.reset(0);b.pilot=true;
const keys={left:false,right:false,go:false,back:false,slide:false};
let passing=0,previous=-Infinity;
const peak={train:0,cascade:0,firework:0};
for(let frame=0;frame<60*730;frame++){
 const t=frame/60,traffic=ferryTraffic(b.z,t);
 for(let q=0;q<2;q++)b.step(1/120,t+q/120,keys,traffic);
 if(traffic.some(f=>Math.abs(f.z-b.z)<.17)&&b.z-previous>8){
   previous=b.z;passing++
 }
 if(frame%6===0){
  const env=nearbySounds(b,t);
  for(let id in env){
   assert(env[id]>=0&&env[id]<=1);peak[id]=Math.max(peak[id],env[id])
  }
 }
 assert(b.bump<.1&&b.knock<.01,'autopilot collision at '+b.z)
}
assert(b.z>lapLength&&passing>10);
assert(Object.values(peak).every(x=>x>.1));
console.log('PASS environmental sounds approach and decay',peak);
console.log('PASS autopilot with moving traffic for '+Math.round(b.z)+' m, '+passing+' boats passed')
