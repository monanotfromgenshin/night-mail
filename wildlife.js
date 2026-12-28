"use strict";
// The river is quiet most of the time. Each encounter has a fixed course
// in world space, independent of where the player is looking.
const fishingWaters=new Set([1,3,4,5,6,7,11,12]);
function clearWater(x,z,traffic){
 if(!fishingWaters.has(zone(z))||bank(z,1)-x<3||x-bank(z,-1)<3)return false;
 const dock=landing(Math.round((z-32)/180)*3);
 if(abs(z-dock.z)<7&&(x-dock.x)*dock.side>-4)return false;
 const i=floor(z/CELL);
 for(let n=i;n<=i+1;n++){
   const a=island(n);
   if(a&&hypot(x-a.x,z-a.z)<a.r+3)return false;
   if(isBridge(n)&&abs(z-n*CELL-34)<10)return false;
   const Z=n*CELL+16;
   for(let side of [-1,1])if(hypot(x-buoy(Z,side),z-Z)<2)return false
 }
 return !traffic.some(b=>abs(b.z-z)<18&&abs(x-b.x)<b.beam+7)
}
class Wildlife{
 constructor(seed=voyageSeed){
   this.random=rng(seed^0x4ab5512);
   this.reset()
 }
 reset(){
   this.birds=this.fish=null;
   this.flightIn=6+this.random()*5;
   this.jumpIn=12+this.random()*13
 }
 flock(b){
   const r=this.random,sign=cos(b.heading)<0?-1:1;
   const z=b.z+sign*(21+r()*10)+clamp(b.vz,-17,17)*3;
   if(![0,1,3,4,5,6,7,11,12].includes(zone(z))||zone(z)!==zone(b.z))return;
   const i=Math.round((z-34)/CELL);
   const bridge=isBridge(i)&&abs(z-i*CELL-34)<22;
   const count=2+floor(3*r());
   return {age:0,x:channel(z),z,y:(bridge?14:5.7)+r()*2,
     vx:(r()<.5?-1:1)*(9+r()*2),vz:sign*(r()<.5?-1:1)*(3.4+r()*2.2),
     group:Array.from({length:count},(_,j)=>({
       lag:j*(.29+r()*.13),lift:r()*1.6,offset:(j%2?1:-1)*j*(1.34+.42*r()),
       phase:r()*TAU,scale:.87+.21*r()
     }))}
 }
 leap(b,traffic){
   if(!fishingWaters.has(zone(b.z)))return;
   const r=this.random,s=sin(b.heading),c=cos(b.heading);
   const dist=12+max(0,b.long)*.63+3*r(),side=r()<.5?-1:1;
   const start=b.speed>10?5.4:3.4;
   for(const direction of [side,-side]){
     const x=b.x+s*dist+c*direction*start,z=b.z+c*dist-s*direction*start;
     const length=2.7+1.1*r(),a=b.heading+direction*(1.22+r()*.67);
     const dx=sin(a)*length,dz=cos(a)*length;
     if(![0,.5,1].every(u=>clearWater(x+dx*u,z+dz*u,traffic)))continue;
     return {age:0,x,z,dx,dz,length,duration:.91+.14*r(),scale:.9+r()*.26}
   }
 }
 step(dt,b,env,traffic){
   let splash=false;
   if(this.birds&&(this.birds.age+=dt)>8.4)this.birds=null;
   if(this.fish){
     const f=this.fish,wasAirborne=f.age<f.duration;
     f.age+=dt;
     splash=wasAirborne&&f.age>=f.duration&&hypot(b.x-f.x-f.dx,b.z-f.z-f.dz)<23;
     if(f.age>f.duration+1.65)this.fish=null
   }
   this.flightIn-=dt;this.jumpIn-=dt;
   if(env.rain>.24||env.fog>.55)return splash;
   if(this.flightIn<=0&&!this.fish){
     this.birds=this.flock(b);
     this.flightIn=this.birds?32+this.random()*31:5+this.random()*5
   }
   if(this.jumpIn<=0&&!this.birds){
     this.fish=this.leap(b,traffic);
     this.jumpIn=this.fish?24+this.random()*27:4+this.random()*5
   }
   return splash
 }
 paint(m){
   if(this.birds)for(const gull of this.birds.group)drawGull(m,this.birds,gull);
   if(this.fish)drawLeap(m,this.fish)
 }
}
function drawGull(m,f,g){
 const t=f.age-g.lag,u=t-3;
 if(t<=0||t>=7)return;
 const x=f.x+f.vx*u,z=f.z+f.vz*u+g.offset;
 const side=x-channel(z),climb=ss(0,29,abs(side)-radius(z)+9);
 const phi=g.phase+t*(12.2+.67*g.lift),glide=ss(-.45,.16,sin(2.07*t+g.phase));
 const y=f.y+g.lift+climb*13+.36*sin(u*1.65)+.076*glide*cos(phi);
 const scale=g.scale*ss(0,.66,t)*ss(7,6.1,t);
 const bankAngle=.28*sin(t*1.72+g.phase)+.29*sin(u*1.18);
 const speed=hypot(f.vx,f.vz),s=f.vx/speed,c=f.vz/speed;
 function p(a,h,l){
   const w=a*cos(bankAngle)-h*sin(bankAngle);
   return [x+scale*(w*c+l*s),y+scale*(a*sin(bankAngle)+h*cos(bankAngle)),z+scale*(l*c-w*s)]
 }
 const throat=p(0,-.077,.075),nape=p(0,.11,.21),rump=p(0,.035,-.29);
 const ivory=0xffedcf;
 for(const d of [-1,1]){
   const chest=p(.087*d,.024,.1),head=p(.056*d,.015,.282);
   m.tri(chest,rump,throat,0xccd7e1);m.tri(chest,rump,nape,ivory);
   m.quad(chest,nape,head,throat,ivory);
   m.tri(nape,head,p(0,.038,.397),0xffb45c);
   m.tri(chest,rump,p(.16*d,.02,-.4),0xb2c6de);
   // Shoulder and wrist move out of phase. The dark wing tips fold
   // slightly on the upstroke and feather out when the bird glides.
   const a=.31+.76*glide*sin(phi),b=-.17+.77*glide*sin(phi-.88);
   const W=.43*cos(a),H=.43*sin(a);
   const wrist=p(d*W,H,.075),back=p(d*W,H-.034,-.142);
   const feather=p(d*(W+.31*cos(b)),H+.31*sin(b),-.095);
   const tip=p(d*(W+.51*cos(b)),H+.51*sin(b),-.33);
   m.quad(chest,wrist,back,p(0,.036,-.185),0xe2e4ed);
   m.tri(wrist,back,feather,0xc0cddb);
   m.tri(feather,back,tip,0x35425e)
 }
}
function drawLeap(m,f){
 const dt=f.age,d=f.duration,u=dt/d;
 m.rings=[];
 for(let i=0;i<2;i++){
   const age=dt-i*d,x=f.x+i*f.dx,z=f.z+i*f.dz;
   const power=(i?1:.66)*ss(1.65,0,age);
   m.rings.push(x,z,.13+max(0,age)*1.66,age>=0?power:0);
   if(age<0||age>.58)continue;
   for(let j=0;j<15;j++){
     const a=j*2.4,r=(1.3+.89*cos(j+.4))*age;
     const y=.054+age*((i?2.36:1.75)+.68*sin(a)-4.905*age);
     if(y<0)continue;
     const X=x+r*sin(a),Z=z+r*cos(a),k=.032+.022*sin(j*6.9);
     m.tri([X-k,y,Z-k],[X+k,y,Z+k],[X,y+2.6*k,Z],j%4?0x9adde9:0xe6faff)
   }
 }
 if(u>1.085)return;
 const x=f.x+f.dx*u,z=f.z+f.dz*u,y=4.905*dt*(d-dt);
 const a=Math.atan2(4.905*(d-2*dt),f.length/d);
 const s=f.dx/f.length,c=f.dz/f.length;
 function p(l,h,w=0){
   const along=l*cos(a)-h*sin(a);
   const bend=w+.08*ss(0,-.53,l)*sin(21*dt);
   return [x+f.scale*(s*along+c*bend),y+f.scale*(h*cos(a)+l*sin(a)),z+f.scale*(c*along-s*bend)]
 }
 const nose=p(.43,0),tail=p(-.35,0),spine=p(.04,.152),belly=p(.06,-.12);
 for(const side of [-1,1]){
   const flank=p(.073,-.015,.113*side);
   m.quad(nose,spine,tail,flank,0x318799);
   m.tri(nose,flank,belly,0xffe6b5);m.tri(tail,flank,belly,0xa9dce2);
   m.tri(nose,p(.06,.029,.116*side),flank,0x9fe5e6);
   m.tri(tail,p(-.49,0),p(-.61,side*.174),0xd97c55);
   m.tri(flank,p(-.09,-.08,.145*side),p(-.048,-.054,.093*side),0xf2bd74)
 }
 m.tri(spine,p(-.08,.21),p(-.14,.074),0x246e84)
}
