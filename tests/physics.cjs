const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const core=fs.readFileSync(path.join(__dirname,'..','navigation.js'),'utf8');
const {Launch,bank,landing,island,isDock,isBridge,CELL,rng,berth,zone,itinerary,lapLength,REGION,names,shuffled,hullSections}=Function(core+';return {Launch,bank,landing,island,isDock,isBridge,CELL,rng,berth,zone,itinerary,lapLength,REGION,names,shuffled,hullSections}')();
function run(b,n,input={},traffic=[]){
  let dt=1/120;
  for(let i=0;i<n*120;i++)b.step(dt,i*dt,{left:false,right:false,go:false,back:false,slide:false,...input},traffic)
}
function test(label,fn){fn();console.log('PASS',label)}
test('gentle takeoff, top speed, coasting, braking and reverse',()=>{
  let b=new Launch();run(b,1,{go:true});assert(b.speed>3&&b.speed<6);
  run(b,6,{go:true});assert(b.speed>16&&b.speed<17.3);
  run(b,1);assert(b.speed<15&&b.speed>10);
  run(b,2,{back:true});assert(b.long<0);
});
test('drift angles, recovering traction and rudder centring',()=>{
  const arc=slide=>{
    let b=new Launch();b.reset(berth(3)+49);b.vz=15;b.vx=0;b.heading=0;
    run(b,1.15,{go:true,right:true,slide});return b
  };
  let a=arc(false),b=arc(true);
  assert(Math.abs(b.slip)>Math.abs(a.slip)*1.5);
  assert(b.roll>.07&&b.speed>9&&b.roll<.19);
  run(b,1.5);assert(Math.abs(b.rudder)<.001&&Math.abs(b.slip)<.6);
});
test('idle drift with engine off and wave response',()=>{
 let b=new Launch();b.engine=false;run(b,2,{right:true,go:true});assert.equal(b.speed,0);assert.equal(b.rpm,0);assert(Math.abs(b.bob)>.001)
});
test('dock and island separation in both directions',()=>{
 for(let i=-144;i<=144;i++){
  if(isDock(i)){
   assert(!isBridge(i));let d=landing(i);
   for(let s of [1,-1]){
    let b=new Launch();b.reset(d.z-7*s);b.x=d.x+d.side*2;b.vz=s*14;b.heading=s>0?0:Math.PI;
    run(b,.64,{go:true});assert(Math.abs(b.z-d.z)>2.59);
   }
  }
  let a=island(i);
  if(a){
    let b=new Launch();b.reset(a.z-a.r-4);b.x=a.x;b.vz=14;b.heading=0;
    run(b,.6,{go:true});assert(Math.hypot(a.x-b.x,a.z-b.z)>a.r+1.4);
  }
 }
});
test('bank contacts over 5 min of varied inputs',()=>{
 let b=new Launch(),r=rng(584);
 for(let i=0;i<600;i++){
   if(i%30===0)b.reset(i*10-1200);
   run(b,.5,{go:true,left:r()>.42,right:r()>.58,slide:r()>.59});
   assert(Number.isFinite(b.roll)&&Number.isFinite(b.speed));
   assert(b.x>bank(b.z,-1)&&b.x<bank(b.z,1));
 }
});
test('passing boat wake and collision',()=>{
 let b=new Launch(),x=b.x;b.vz=10;
 run(b,.4,{go:true},[{x:x+.6,z:5,dir:-1}]);assert(Math.abs(b.x-x)>.95)
});
test('bow, stern, beam and glancing impacts with a moving hull',()=>{
 const place=berth(3)+48;
 function hit(dx,dz,vx,vz,otherV=0){
   const b=new Launch();b.reset(place);b.heading=0;b.vx=vx;b.vz=vz;
   const ship={x:b.x+dx,z:place+dz,half:4,beam:1.5,vz:otherV};
   run(b,1/120,{},[ship]);return b
 }
 const ahead=hit(0,8.65,0,13),astern=hit(0,-7.7,0,-6),side=hit(3.84,0,4,0);
 assert(ahead.vz<0&&ahead.bump>11&&ahead.z<=place-.049);
 assert(astern.vz>0&&astern.bump>5&&astern.z>=place+.049);
 assert(side.vx<.3&&side.bump>3);
 assert.equal(hit(4.2,0,4,0).bump,0);
 const slow=hit(0,8.65,0,3,-4),fast=hit(0,8.65,0,3,2);
 assert(slow.bump>fast.bump+5);
 const a=hit(3.22,6.1,1.3,12),b=hit(-3.22,6.1,-1.3,12);
 assert(a.vz>7&&b.vz>7&&a.turn<-.2&&b.turn>.2);
 assert(Math.abs(a.turn+b.turn)<1e-6);
});
test('all 14 ports in both directions, seamless lap boundaries and revisits',()=>{
 assert.equal(new Set(names).size,14);
 assert.equal(zone(0),0);assert.notEqual(zone(360),0);
 const second=new Set();
 for(let seed=0;seed<512;seed++){
   const route=shuffled(0,seed);
   assert.equal(route[0],0);
   assert.equal(new Set(route).size,14);
   second.add(route[1])
 }
 assert.equal(second.size,13);
 const visits=[];
 for(let lap=-32;lap<=32;lap++){
   const route=itinerary(lap);
   assert.equal(new Set(route).size,names.length);
   assert.notEqual(route[0],itinerary(lap-1).at(-1));
   assert.notDeepEqual(route,itinerary(lap-1));
   for(let id=0;id<names.length;id++){
     let z=berth(id,lap);
     assert.equal(zone(z),id);
     assert.equal(zone(z-120),id);
     assert.equal(zone(z-120+REGION-1),id);
     for(let side of [-1,1]){
       assert(Math.abs(bank(z-120-.001,side)-bank(z-120,side))<.01);
       visits.push([z,side,bank(z,side)])
     }
   }
 }
 for(let [z,s,v] of visits.reverse())assert.equal(bank(z,s),v);
});
test('hands-free journey through 3 complete procedural voyages',()=>{
 let b=new Launch();b.pilot=true;
 for(let i=0;i<2050;i++){
   run(b,1);
   assert(b.knock<.01&&b.bump<.1,'contact at '+b.z)
 }
 assert(b.z>lapLength*3,'stopped at '+b.z);
 run(b,.1,{left:true});assert(!b.pilot)
});
