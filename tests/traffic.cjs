const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=['navigation','fleet'].map(f=>fs.readFileSync(path.join(__dirname,'..',f+'.js'),'utf8')).join('\n');
const factory=Function('seed',src.replace('floor(Math.random()*4294967296)','seed')+';return {Launch,bank,island,landing,isDock,ferryTraffic,lapLength,zone,hullSections,craft,crossingWake,lane}');
const {craft,crossingWake,lane}=factory(0);
for(let i=0;i<5;i++){
 const b=craft(42,112.1,21,i,5.6);
 assert(b.trail.every((x,j)=>Math.abs(x-lane(b.z+[10,24,40,57][j]))<.001));
 assert.equal(crossingWake(b,b.x,b.z-10,21),0);
 assert.equal(crossingWake(b,b.x,b.z+70,21),0);
 let peak=0;
 for(let d=0;d<53;d+=.3)for(let offset=-12;offset<=12;offset+=.3){
   const y=crossingWake(b,lane(b.z+d)+offset,b.z+d,21);
   assert(Number.isFinite(y)&&Math.abs(y)<.32);
   peak=Math.max(peak,Math.abs(y))
 }
 assert(peak>.08);
}
console.log('PASS five hulls, curved tracks, wave response and decay');
const keys={left:false,right:false,go:false,back:false,slide:false};
let contacts=0,passed=0,near=Infinity;
const kinds=new Set();
for(let seed=0;seed<Number(process.argv[2]||6);seed++){
 const {Launch,ferryTraffic,lapLength,zone}=factory(seed*71933);
 const b=new Launch();b.pilot=true;
 const traffic=new Set();
 let last=-100;
 for(let f=0;f<60*700;f++){
   const t=f/60,list=ferryTraffic(b.z,t);
   for(let j=0;j<2;j++)b.step(1/120,t+j/120,keys,list);
   for(const a of list){
     kinds.add(a.kind);
     if(Math.abs(b.z-a.z)<.22){
       traffic.add(a.id);near=Math.min(near,Math.abs(b.x-a.x)-a.beam)
     }
   }
   if((b.knock>.01||b.bump>.1)&&f-last>120){
    last=f;contacts++;
    if(contacts<10)console.log('Contact',seed,Math.round(b.z),zone(b.z),list.map(a=>[a.kind,Math.round(a.z)]),b.bump)
   }
   b.bump=0
 }
 passed+=traffic.size;
 assert(b.z>lapLength)
}
console.log({passed,contacts,near,types:kinds.size});
assert.equal(contacts,0);
assert.equal(kinds.size,5);
