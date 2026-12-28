const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['navigation','world','fleet','wildlife'].map(name=>fs.readFileSync(path.join(__dirname,'..',name+'.js'),'utf8')).join('\n');
const {Wildlife,Mesh,Launch,berth,zone,landing,island,clearWater,fishingWaters,ferryTraffic}=Function(src+';return {Wildlife,Mesh,Launch,berth,zone,landing,island,clearWater,fishingWaters,ferryTraffic}')();
const b=new Launch(),w=new Wildlife(23),clear={fog:0,rain:0},storm={fog:0,rain:1};
const finite=m=>assert(m.v.length%27===0&&m.v.every(Number.isFinite));
for(const k of [2,8,9,10,13]){
 b.reset(berth(k));
 assert(!w.flock(b)&&!w.leap(b,[]))
}
b.reset(berth(3)+48);
for(let i=0;i<1000;i++)w.step(.1,b,storm,[]);
assert(!w.birds&&!w.fish);
assert(!w.leap(b,[{x:b.x,z:b.z+14,beam:20}]));
for(let j=-112;j<112;j++){
 const d=landing(j),a=island(j);
 if(j%3===0)assert(!clearWater(d.x,d.z,[]));
 if(a)assert(!clearWater(a.x,a.z,[]))
}
w.reset();
let flocks=0,leaps=0,hits=0,quiet=0;
for(let i=0;i<12000;i++){
 const before=w.birds,fish=w.fish;
 if(w.step(.1,b,clear,[]))hits++;
 if(w.birds&&!before)flocks++;
 if(w.fish&&!fish)leaps++;
 assert(!(w.fish&&w.birds));
 const m=new Mesh();w.paint(m);finite(m);
 if(w.fish)assert(m.rings.length===8&&m.rings.every(Number.isFinite));
 if(!w.birds&&!w.fish)quiet++
}
assert(flocks>12&&flocks<=38&&leaps>13&&leaps<=50&&quiet>8300);
assert(hits<=leaps&&hits>=leaps-1);
console.log('PASS 20 minutes on the lake',{flocks,leaps,hits,quiet:Math.round(100*quiet/12000)+'%'});
w.reset();
assert(!w.birds&&!w.fish);
const kinds=new Set();
for(let j=0;j<11000;j++){
 const t=j*.1;
 b.reset(t*11);b.vz=11;b.long=11;b.speed=11;
 const traffic=ferryTraffic(b.z,t);
 const fish=w.fish;
 w.step(.1,b,clear,traffic);
 if(!fish&&w.fish){
   const f=w.fish;kinds.add(zone(f.z));
   for(const u of [0,.5,1])assert(clearWater(f.x+u*f.dx,f.z+u*f.dz,traffic));
 }
}
assert(kinds.size>=3&&[...kinds].every(k=>fishingWaters.has(k)));
console.log('PASS weather, ports, vessel clearance and wildlife in suitable habitats');
