"use strict";
// Dimensions are half-length and half-beam in metres. Drawing, water and
// contact detection all use the same local axes, with the bow facing -Z.
const vessels=[
 {kind:'trawler',half:3.85,beam:1.28,paint:0x17696a,trim:0xf5c587,wash:.86},
 {kind:'tug',half:4.31,beam:1.54,paint:0x9b3635,trim:0xffae4a,wash:1.08},
 {kind:'ferry',half:5.25,beam:1.55,paint:0x244d78,trim:0xf1d7a8,wash:.93},
 {kind:'runabout',half:2.86,beam:1.03,paint:0x85403b,trim:0xf3cb8b,wash:.72},
 {kind:'lighter',half:5.83,beam:1.66,paint:0x23505b,trim:0xc0864e,wash:1.03}
];
function lanePoint(z){
 let x=channel(z)-clamp(radius(z)*.36,5.88,7.64);
 const i=floor(z/CELL);
 if(isDock(i)){
   const d=landing(i);
   if(d.side<0){
     const skew=abs(channel(d.z+4)-channel(d.z-4))*.39;
     const laneOffset=channel(d.z)-d.x-2.62-skew;
     x=mix(x,max(x,channel(z)-laneOffset),ss(25,6,abs(z-d.z)))
   }
 }
 for(let n=i;n<=i+1;n++){
   const a=island(n);
   if(a&&a.side<0)x=mix(x,max(x,channel(z)-(channel(a.z)-a.x-a.r-3.1)),ss(a.r+15,a.r*.6,abs(z-a.z)))
 }
 return x
}
function lane(z){return (lanePoint(z-3)+2*lanePoint(z)+lanePoint(z+3))*.25}
function craft(id,z,t,type,pace){
 const x=lane(z),dx=(lane(z+2)-lane(z-2))*.25;
 const c=1/hypot(1,dx),s=c*dx;
 return {...vessels[type],id,t,x,z,dir:-1,s,c,vx:-dx*pace,vz:-pace,
    speed:pace/c,trail:[lane(z+10),lane(z+24),lane(z+40),lane(z+57)]}
}
function ferryTraffic(z,t){
 const list=[],speed=4.75,pitch=353;
 const nearest=Math.round((z+speed*t-152)/pitch);
 for(let i=nearest-1;i<=nearest+1;i++){
   const r=rng(voyageSeed+Math.imul(i,53821));
   const phase=r()*TAU+t*.071;
   const Z=i*pitch+152+(r()-.5)*68+16*sin(phase)-speed*t;
   if(Z<z-263||Z>z+235)continue;
   const type=mod(i+mod(voyageSeed,5)+floor(i/5)*2,vessels.length);
   list.push(craft(i,Z,t,type,speed-1.136*cos(phase)))
 }
 return list
}
function plankedHull(m,b){
 const w=b.beam,h=b.half;
 const barge=b.kind==='lighter',low=b.kind==='runabout',height=low?.63:barge?.93:1.06;
 const frame=[[-1,barge?.59:.04],[-.87,barge?.88:.51],[-.58,.91],[-.34,1],[.48,1],[.91,.89],[1,.74]];
 for(let side of [-1,1]){
   const pt=(p,y,r)=>[p[1]*side*w*r,height*y+(p[0]<-.5?(-p[0]-.5)*.49:0),p[0]*h];
   for(let j=1;j<frame.length;j++){
    const a=frame[j-1],d=frame[j];
    for(let [y,Y,r,R,color] of [[-.49,.17,.72,.92,0x401e35],[.17,.77,.92,1,b.paint],[.77,.89,1,1,b.trim],[.89,1,1,1,0x2d2332]]){
      m.quad(pt(a,y,r),pt(a,Y,R),pt(d,Y,R),pt(d,y,r),shade(color,.74+j*.063+(side>0?.11:0)))
    }
    m.quad(pt(a,1,0),pt(a,1,1),pt(d,1,1),pt(d,1,0),0x6a4940);
    m.beam(pt(a,1,1),pt(d,1,1),.048,b.trim);
    if(!low&&!barge&&j<5){
      m.beam(pt(a,1,1),pt(a,1.43,1),.028,iron);
      m.beam(pt(a,1.43,1),pt(d,1.43,1),.03,0xb6a48e)
    }
   }
 }
 for(const p of [frame[0],frame.at(-1)]){
  const y=p[0]===-1?.24:0;
  m.box(0,y+height*.36,p[0]*h,p[1]*w*2,height*1.25,.04,b.paint)
 }
}
function wheelhouse(m,z,y,w,h,d,c,roof,windows=3){
 m.box(0,y+h*.45,z,w,h*.9,d,c);
 m.box(0,y+h*.63,z,w+.035,h*.45,d+.035,0xffbc68);
 m.box(0,y+h*.94,z,w+.28,.17,d+.32,roof);
 m.box(0,y+h,z,w+.21,.068,d+.26,0xa6816a);
 for(let s of [-1,1]){
   for(let j=0;j<=windows;j++)m.box(s*w*.5,y+h*.65,z+d*(j/windows-.5),.084,h*.6,.115,iron);
   for(let j=0;j<4;j++)m.box((j/3-.5)*w,y+h*.65,z+s*d*.5,.087,h*.57,.09,iron);
   m.glow(s*w*.54,y+h*.63,z,amber,1.62,.26)
 }
 m.glow(0,y+h*.65,z-d*.52,0xff9f50,1.85,.35)
}
function tire(m,x,y,z,r){
 for(let j=0;j<10;j++){
   let a=TAU*j/10;
   m.box(x,y+r*cos(a),z+r*sin(a),.24,r*.78,r*.78,j<2?0x34304a:0x101324)
 }
 m.box(x,y+r+.18,z,.071,.38,.082,0xcc9962)
}
// A few loose droplets above the shader's bow wave. Positions are in
// ship space so the spray keeps its direction even on a tight bend.
function bowSpray(m,b,t){
 const energy=clamp(b.speed/6,.45,1.3)*b.wash;
 for(let side of [-1,1])for(let i=0;i<17;i++){
   const phase=i*2.39996+side+b.id;
   const u=mod(t*(1.65+.43*cos(phase))+phase,1);
   const z=-b.half*(.78+.096*sin(phase))+b.speed*.47*u;
   const x=side*(b.beam*(b.kind==='lighter'?.84:.68)+(.49+.17*sin(phase))*energy*u+.35*u);
   const y=.04+(.23+.13*cos(phase))*energy*4*u*(1-u);
   const r=(.025+.015*cos(phase*2))*(1.3-u)*energy;
   m.tri([x-r,y,z-r],[x+r,y,z+r],[x,y+2.6*r,z-.06],i%3?0x9acae6:0xe8f6fc)
 }
}
function drawFerry(m,b,t){
 const V=m.v.length,G=m.g.length;
 const w=b.beam,h=b.half;
 plankedHull(m,b);
 bowSpray(m,b,t);
 let beaconHeight=2.9;
 switch(b.kind){
 case 'trawler':
   wheelhouse(m,-.83,1.04,1.9,1.53,2.4,0xe29d63,0x236260);
   m.pole(0,.84,1,3.98,.123,wood);m.box(0,4,.84,3.24,.104,.12,iron);
   for(let s of [-1,1]){
     m.beam([s*1.58,4,.84],[s*.73,1.17,2.97],.029,0xe3aa6c);
     m.beam([0,4.9,.84],[s*1.45,4,.84],.033,iron);
     m.box(s*.66,1.32,2.18,.92,.6,1.16,0x885742);
     for(let j=0;j<3;j++)m.box(.66*s,1.1+j*.21,2.18,.98,.061,1.2,0xc18951);
     for(let j=0;j<4;j++)m.cone(s*1.23,1.12-.13*j,1.12+j*.34,.145,.115,.25,j%2?honey:0xff7048,6)
   }
   m.box(0,4.95,.84,.17,.22,.21,honey);m.glow(0,5,.84,amber,1.27,.85);beaconHeight=2.74;break;
 case 'tug':
   wheelhouse(m,-.49,1.05,2.54,1.03,4.29,0x993642,iron);
   wheelhouse(m,-.95,2.11,2.08,1.4,2.09,0xd78e55,0x592c40);
   m.cone(0,1.94,1.17,.48,.43,2.16,iron);
   m.cone(0,3.24,1.17,.46,.46,.43,0xef7f44);
   m.cone(0,4.06,1.17,.55,.55,.17,iron);
   m.pole(0,-.08,3.55,1.65,.066,iron);m.box(0,5,-.08,1.48,.105,.15,0xc2b59b);
   for(let side of [-1,1])for(let n=0;n<4;n++)tire(m,side*1.52,.83,-2.14+n*1.35,.317);
   beaconHeight=3.64;break;
 case 'ferry':
   wheelhouse(m,.24,1.04,2.68,1.59,7.08,0xc5aaa0,0x214669,8);
   wheelhouse(m,-1.23,2.71,2.27,1.18,3.71,0xd5c8b3,0x243b59,4);
   for(let j=0;j<6;j++){
     let z=.86+.56*j;
     m.box(0,2.9,z,1.83,.41,.25,0x993c46);
     for(let a of [-1,1])m.pole(a*1.24,z,2.68,.78,.062,iron)
   }
   for(let a of [-1,1])m.box(a*1.24,3.46,2.38,.08,.08,3.44,0xdab180);
   m.pole(0,-1.4,3.86,1.24,.09,iron);
   m.glow(0,4.98,-1.4,honey,1.5,.89);beaconHeight=4;break;
 case 'runabout':
   m.box(0,.67,.23,1.56,.19,2.44,0x211c33);
   for(let s of [-1,1]){
    m.box(s*.47,.93,.62,.65,.53,.42,0xc89b72);
    m.beam([s*.87,.64,-.97],[s*.87,1.33,-.57],.06,0xb89366)
   }
   m.quad([-.87,.64,-.97],[.87,.64,-.97],[.87,1.33,-.57],[-.87,1.33,-.57],0x367184);
   m.box(0,1.34,-.57,1.87,.066,.08,b.trim);
   m.box(0,.76,2.76,.66,.82,.39,iron);m.pole(.72,2.12,.64,1.18,.05,iron);
   m.tri([.72,1.82,2.12],[.72,1.51,2.12],[.6,1.77,2.95],0xe04c3a);beaconHeight=1.05;break;
 case 'lighter':
   wheelhouse(m,3.6,.89,2.55,1.95,2.34,0xe1b57c,0x25565e);
   for(let n=0;n<3;n++){
    const z=-3.68+n*2.09;
    m.box(0,1.66,z,2.88,1.46,2.02,[0x91483a,0x245d70,0xa47741][n]);
    for(let j=0;j<7;j++)m.box(0,1.65,z-.85+j*.28,2.93,1.34,.056,0x483447)
   }
   for(let s of [-1,1])for(let j of [-3,1,3.94])tire(m,s*1.61,.71,j,.28);
   m.pole(0,4.34,2.88,1.86,.075,iron);beaconHeight=3;break
 }
 for(let side of [-1,1]){
   const c=side<0?0x5fffd2:0xff543e;
   const z=b.kind==='lighter'?2.63:-.21*h;
   m.box(side*w*.87,beaconHeight,z,.18,.17,.21,c);m.glow(side*w*.87,beaconHeight,z,c,1.77,.88)
 }
 const y=b.kind==='runabout'?.92:1.37;
 m.box(0,y,-.97*h,.36,.19,.24,honey);
 m.glow(0,y,-h-.05,honey,2.43,.93);
 m.glow(0,y,h,amber,1.64,.77);
 // Transform all newly emitted geometry and lights as one rigid vessel.
 const bob=.81*waves(b.x,b.z,t),roll=.033*sin(t*1.86+b.id),pitch=.015*cos(t*1.67+b.id);
 function pose(a,start){
   for(let j=start;j<a.length;j+=9){
     const x=a[j],y=a[j+1],z=a[j+2],X=x-y*roll,Z=z-y*pitch;
     a[j]=b.x+b.c*X+b.s*Z;a[j+1]=bob+y+x*roll+z*pitch;a[j+2]=b.z+b.c*Z-b.s*X
   }
 }
 pose(m.v,V);pose(m.g,G)
}
