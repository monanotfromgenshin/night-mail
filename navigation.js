"use strict";
const PI=Math.PI, TAU=2*PI, {sin,cos,abs,sqrt,hypot,floor,max,min,pow,exp}=Math;
const clamp=(a,b=0,c=1)=>max(b,min(c,a)), mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t), ss=(a,b,x)=>ease(clamp((x-a)/(b-a)));
const damp=(a,b,k,dt)=>mix(a,b,1-exp(-k*dt));
const mod=(a,b)=>a-b*floor(a/b);
function rng(seed) {
  let n=seed|0;
  return ()=>{n=n+0x6D2B79F5|0; let v=Math.imul(n^n>>>15,1|n);
    v=v+Math.imul(v^v>>>7,61|v)^v;return ((v^v>>>14)>>>0)/4294967296};
}
const CELL=60, REGION=CELL*8, START=120;
const names=['Тёплая гавань','Сосновый плёс','Старые шлюзы','Озеро маяков','Янтарные острова','Тихая заводь',
 'Лунные сады','Синие фьорды','Грузовой порт','Часовой квартал','Огни ярмарки','Звёздный мыс','Ветряные луга','Хрустальные гроты'];
// Pick one seed per launch. Visiting an atlas page or reversing cannot change the route.
const voyageSeed=floor(Math.random()*4294967296);
const lapLength=REGION*names.length;
const routes=new Map();
function shuffled(lap,seed=voyageSeed){
 const order=names.map((_,id)=>id),random=rng(seed+Math.imul(lap,0x236b91d5));
 const start=lap===0?1:0;
 for(let n=order.length-1;n>start;n--){
   const j=start+floor(random()*(n+1-start));
   [order[n],order[j]]=[order[j],order[n]]
 }
 // The stretch immediately before the departure harbour must be different.
 if(lap===-1&&order.at(-1)===0)order.reverse();
 return order
}
// Only the first two places can swap at a seam, so looking up any
// stretch in reverse or jumping there from the atlas needs no history.
function itinerary(lap){
 if(!routes.has(lap)){
  const order=shuffled(lap);
  if(lap!==0&&order[0]===shuffled(lap-1).at(-1)){
   [order[0],order[1]]=[order[1],order[0]]
  }
  if(routes.size>=6)routes.delete(routes.keys().next().value);
  routes.set(lap,order)
 }
 return routes.get(lap)
}
function lapAt(z){return floor((z+START)/lapLength)}
function section(z){return floor((z+START)/REGION)}
function progress(z){return mod(z+START,REGION)}
function zone(z){return itinerary(lapAt(z))[mod(section(z),names.length)]}
function berth(k,lap=0){return lap*lapLength+itinerary(lap).indexOf(k)*REGION}
function cellNumber(i){return mod(i+START/CELL,REGION/CELL)}
function transition(z){return ss(0,116,progress(z))}
function center(z){return 18*sin(z*.014)-11*sin(z*.023)+27*sin(z*.0051)}
function radius(z){
  const k=zone(z),u=transition(z);
  const prev=u===1?k:zone(z-REGION);
  const extra=id=>id===3?62+14*sin(.02*z):widths[id];
  return max(13.45,16+3*sin(.033*z)+3*cos(.012*z)+mix(extra(prev),extra(k),u));
}
const widths=[0,9,-2,62,26,15,4,15,9,0,9,20,7,1];
function edgeRaw(z,side) {
  return center(z)+side*(radius(z)+1.85*sin(z*.061+side)+2*sin(z*.025+side));
}
// Rendering and collision share the same polyline, even between streamed chunks.
const banks=new Array(1024);
function nodeBank(i,side){
 const j=i&1023;
 let a=banks[j];
 if(!a||a.i!==i)a=banks[j]={i,left:edgeRaw(i*5,-1),right:edgeRaw(i*5,1)};
 return side<0?a.left:a.right
}
function bank(z,side){
  const i=floor(z/5);return mix(nodeBank(i,side),nodeBank(i+1,side),z/5-i);
}
function channel(z){return (bank(z,-1)+bank(z,1))*.5}
function landing(i){
  const z=i*CELL+32, side=i===0?-1:(rng(i*431+51)()<.5?1:-1);
  let x=bank(z,side)-side*6.3;
  return {x,z,side,id:i}
}
function isDock(i){return mod(i,3)===0}
function isBridge(i){
 if(isDock(i))return false;
 const k=zone(i*CELL),n=cellNumber(i);
 if(k===0)return n===3||n===6;
 if(k===2||k===9)return n===1||n===3||n===6||n===7;
 return (k===1||k===8||k===12)&&n===6
}
function buoy(z,side){return bank(z,side)-side*min(radius(z)*.46,15)}
function island(i){
  const z=i*CELL+9,k=zone(z),side=i%2===0?-1:1;
  if((k===3||k===4||k===5||k===7||k===11)&&radius(z)>29&&!isBridge(i))
    return {x:channel(z)+side*radius(z)*.51,z,r:min(9,radius(z)*.21),side};
}
function waves(x,z,t){
  return .05*sin(x*.83+z*.71-t*2.7)+.032*sin(.44*z+.19*x-t*1.7)+.022*cos(.36*z-.97*x+t*2);
}
function crossingWake(b,x,z,t){
 const dz=z-b.z,dx=x-b.x;
 if(dz< -6||dz>56||abs(dx)>50||!b.trail)return 0;
 // Match the water shader's sampled sailing line, including curved reaches.
 const knots=[0,10,24,40,57],j=dz<10?0:dz<24?1:dz<40?2:3;
 const line=mix(j?b.trail[j-1]:b.x,b.trail[j],clamp((dz-knots[j])/(knots[j+1]-knots[j])));
 const bend=ss(3,10,dz);
 const along=mix(dx*b.s+dz*b.c,dz/max(.82,b.c),bend);
 const across=abs(mix(dx*b.c-dz*b.s,(x-line)*b.c,bend));
 const edge=across-b.beam-max(0,along+1)*.28;
 const d=max(0,along-b.half);
 const swell=.19*cos(2.84*edge-d*.45)*exp(-abs(edge)*.78);
 const wash=.095*sin(d*3.1-t*4.8+.7*across)*ss(b.beam+1+d*.14,0,across)*ss(0,3,d);
 return (swell+wash)*b.wash*ss(-2,3,along)*ss(48,4,d)
}
// Five overlapping waterline sections in metres, relative to the helm.
// The tapered bow extends further ahead of the driver than the transom behind.
const hullSections=[[-1.65,2.1],[-.3,2.37],[1.16,2.29],[2.52,1.88],[3.48,1.22]];
function hullContacts(b,traffic,t){
 const s=sin(b.heading),c=cos(b.heading);
 const i=floor(b.z/CELL),dock=isDock(i)?landing(i):null;
 const isles=[island(i),island(i+1)];
 let hit=false;
 // Resolve impulses at the contact point. Off-centre blows also turn
 // the boat, while a shallow graze keeps most of its forward motion.
 function contact(nx,nz,overlap,offset,vx=0,vz=0){
   if(overlap<=.00001)return;
   hit=true;
   b.x+=nx*overlap;b.z+=nz*overlap;
   const arm=offset*(nx*c-nz*s);
   const into=-(nx*(b.vx-vx)+nz*(b.vz-vz)+arm*b.turn);
   if(into<=0)return;
   const j=into*(1+.16*ss(.9,6,into))/(1+.13*arm*arm);
   const tangential=(b.vx-vx)*nz-(b.vz-vz)*nx;
   const friction=clamp(.17*tangential,-.22*j,.22*j);
   b.vx+=nx*j-nz*friction;b.vz+=nz*j+nx*friction;
   b.turn=clamp(b.turn+arm*j*.13,-1.58,1.58);
   b.knock=max(b.knock,clamp(into/11));b.bump=max(b.bump,into)
 }
 function circle(dx,dz,radius,off,vx,vz){
   const d2=dx*dx+dz*dz;
   if(d2>=radius*radius)return;
   const len=sqrt(d2);
   if(len<.00001)contact(1,0,radius,off,vx,vz);
   else contact(dx/len,dz/len,radius-len,off,vx,vz)
 }
 for(let iter=0;iter<4;iter++){
   hit=false;
   for(const [off,r] of hullSections){
     const px=b.x+off*s,pz=b.z+off*c;
     for(const other of traffic){
       const R=other.beam??1.2,half=other.half??3.1;
       const dt=clamp(t-(other.t??t),-.1,.1),vx=other.vx||0,vz=other.vz||0;
       const dx=px-other.x-vx*dt,dz=pz-other.z-vz*dt;
       if(abs(dz)>half+r||abs(dx)>half+r)continue;
       const u=other.s||0,v=other.c??1;
       const h=clamp(dx*u+dz*v,R-half,half-R);
       circle(dx-h*u,dz-h*v,r+R,off,vx,vz)
     }
     if(dock&&abs(pz-dock.z)<r+2.8){
       const u=(b.x+off*s-dock.x)*dock.side+.17,v=pz-dock.z;
       if(u>=0&&abs(v)<2.78){
         if(u<2.78-abs(v))contact(-dock.side,0,r+u,off);
         else contact(0,v>=0?1:-1,r+2.78-abs(v),off)
       }else circle(min(0,u)*dock.side,v-clamp(v,-2.78,2.78),r,off)
     }
     for(const a of isles)if(a)circle(b.x+off*s-a.x,b.z+off*c-a.z,a.r+r,off);
     // Nearest point on the very same five-metre segments used by the mesh.
     for(const side of [-1,1]){
       const x=b.x+off*s,z=b.z+off*c;
       const gap=(bank(z,side)-x)*side;
       if(gap>7)continue;
       const p=floor(z/5);
       if(gap<0){
         const slope=(nodeBank(p+1,side)-nodeBank(p,side))*.2,k=hypot(1,slope);
         contact(-side/k,side*slope/k,r-gap/k,off);
         continue
       }
       let best=r*r,bx=0,bz=0;
       for(let j=p-1;j<=p+1;j++){
         const a=nodeBank(j,side),dx=nodeBank(j+1,side)-a;
         const u=clamp(((x-a)*dx+(z-j*5)*5)/(dx*dx+25));
         const X=x-a-u*dx,Z=z-j*5-5*u,d=X*X+Z*Z;
         if(d<best){best=d;bx=X;bz=Z}
       }
       if(best<1e-10)contact(-side,0,r,off);
       else if(best<r*r)circle(bx,bz,r,off)
     }
   }
   if(!hit)break
 }
}
class Launch {
  constructor(){this.reset(0);this.distance=0}
  reset(z){
    this.x=channel(z);this.z=z;this.heading=Math.atan2(channel(z+23)-this.x,23);
    this.vx=this.vz=this.rudder=this.turn=this.roll=this.pitch=this.bob=this.throttle=this.rpm=0;
    this.speed=this.slip=this.long=this.knock=this.splash=this.heave=this.bump=0;
    this.cruise=false;this.engine=true;this.pilot=false;
  }
  // Follow the channel using a point ahead and compensate for angular momentum.
  course(traffic=[]){
    let ahead=13+this.speed*.72;
    // Keep a little to starboard during a meeting, then return to the
    // centre once both sterns have cleared each other.
    let pass=0;
    for(let boat of traffic){
      const gap=boat.z-this.z;
      pass=max(pass,ss(96,42,gap)*ss(-21,4,gap))
    }
    const target=this.z+ahead;
    let offset=2.4;
    if(pass>0){
      const i=Math.round((target-32)/180)*3,d=landing(i);
      if(d.side<0)offset+=2.52*ss(56,24,abs(target-d.z))*ss(12,6,channel(d.z)-d.x)
    }
    let bearing=Math.atan2(channel(target)+offset*pass-this.x,ahead);
    let error=mod(bearing-this.heading+PI,TAU)-PI;
    return clamp(1.98*error-.54*this.turn,-1,1)
  }
  step(dt,t,keys,boatWakes=[]){
    let x=this.x,z=this.z, s=sin(this.heading),c=cos(this.heading);
    let f=this.vx*s+this.vz*c, l=this.vx*c-this.vz*s;
    if(keys.go||keys.back||keys.left||keys.right||keys.slide)this.pilot=false;
    let gas=this.engine?(keys.back?-1:keys.go?1:this.pilot ? .49:this.cruise ? .77:0):0;
    let steer=keys.axis??(Number(keys.right)-Number(keys.left)),slide=keys.slide&&f>3;
    if(this.pilot){
      steer=this.course(boatWakes);
      gas*=1-.88*abs(steer)
    }
    this.throttle=damp(this.throttle,gas,gas*f<0?8:4.2,dt);
    this.rudder=damp(this.rudder,steer,steer?6.6:8,dt);
    // Prop thrust, quadratic drag and the rudder act along different axes.
    let power=this.throttle*(this.throttle*f<0?10:this.throttle>0?6.2:3.4);
    let drag=f*(.075+abs(f)*(f>0?.017:.095));
    let accel=power-drag-(slide?f*.075:0);
    f+=accel*dt;
    let speed=hypot(f,l), grip=slide ? .92:2.55+.45*ss(9,17,speed);
    let authority=.58+.62*ss(0,7,speed)-.34*ss(7,18,speed);
    let torque=this.rudder*authority*(slide?1.26:1)*(f<-.6?-1:1)*(this.engine?1:ss(0,4,speed));
    this.turn=damp(this.turn,torque,slide?3.7:5.5,dt);
    l*=exp(-grip*dt);
    this.heading+=this.turn*dt;
    this.vx=s*f+c*l;this.vz=c*f-s*l;
    x+=this.vx*dt;z+=this.vz*dt;
    this.knock=max(0,this.knock-dt*1.8);
    this.x=x;this.z=z;hullContacts(this,boatWakes,t);x=this.x;z=this.z;
    this.speed=hypot(this.vx,this.vz);
    this.slip=this.vx*cos(this.heading)-this.vz*sin(this.heading);
    this.long=this.vx*sin(this.heading)+this.vz*cos(this.heading);
    this.distance+=this.speed*dt;
    this.rpm=damp(this.rpm,this.engine ? .09+.58*abs(this.throttle)+.33*clamp(speed/17):0,5,dt);
    let wake=0;
    for(let b of boatWakes)wake+=crossingWake(b,x,z,t);
    let lift=waves(x,z,t)*(.68+speed*.04)+wake+.035*cos(t*1.2)+.087*this.knock;
    this.heave+=((lift-this.bob)*61-this.heave*9)*dt;
    this.bob+=this.heave*dt;
    this.roll=damp(this.roll,clamp(this.turn*f*.0065-l*.008,-.15,.15)+.008*sin(t*.96)+wake*.18,4,dt);
    this.pitch=damp(this.pitch,.0028*accel+.009*ss(4,11,speed)+.0045*cos(t*1.55)+this.heave*.018,4.6,dt);
    this.splash=clamp((abs(l)*.12+speed*.04+abs(this.heave)*.36+this.knock)*ss(1,7,speed));
  }
}
