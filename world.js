"use strict";
const palette=new Map();
function rgb(c){
 if(typeof c!=='number')return c;
 if(!palette.has(c))palette.set(c,[(c>>16)/255,(c>>8&255)/255,(c&255)/255]);
 return palette.get(c)
}
function shade(c,s){const a=rgb(c);return [a[0]*s,a[1]*s,a[2]*s]}
const amber=0xffac54, honey=0xffe399,iron=0x14162d, wood=0x533347;
class Mesh{
 constructor(){this.v=[];this.g=[]}
 pt(p,c){this.v.push(p[0],p[1],p[2],c[0],c[1],c[2],0,0,0)}
 tri(a,b,c,k){k=rgb(k);this.pt(a,k);this.pt(b,k);this.pt(c,k)}
 quad(a,b,c,d,k){k=rgb(k);this.pt(a,k);this.pt(b,k);this.pt(c,k);this.pt(c,k);this.pt(d,k);this.pt(a,k)}
 glow(x,y,z,c,size,intensity=1){
  let col=shade(c,intensity);
  for(let [a,b] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]])
    this.g.push(x,y,z,col[0],col[1],col[2],a,b,size)
 }
 // Box arguments denote the centre and full dimensions.
 box(x,y,z,w,h,d,c){
  let X=x+w/2,Y=y+h/2,Z=z+d/2;x-=w/2;y-=h/2;z-=d/2;
  let a=[x,y,z],b=[X,y,z],e=[X,y,Z],f=[x,y,Z],A=[x,Y,z],B=[X,Y,z],E=[X,Y,Z],F=[x,Y,Z];
  this.quad(a,b,B,A,c);this.quad(e,f,F,E,shade(c,.79));
  this.quad(f,a,A,F,shade(c,.84));this.quad(b,e,E,B,shade(c,1.08));
  this.quad(A,B,E,F,shade(c,1.24));this.quad(a,f,e,b,shade(c,.5))
 }
 pole(x,z,y,h,w,col){this.box(x,y+h/2,z,w,h,w,col)}
 beam(a,b,w,col){
  let [x,y,z]=a,[X,Y,Z]=b;
  if(abs(X-x)>abs(Z-z))this.quad([x,y,z-w],[x,y,z+w],[X,Y,Z+w],[X,Y,Z-w],col);
  else this.quad([x-w,y,z],[x+w,y,z],[X+w,Y,Z],[X-w,Y,Z],col);
  this.quad([x,y-w,z],[x,y+w,z],[X,Y+w,Z],[X,Y-w,Z],col)
 }
 cone(x,y,z,r,R,h,c,n=8){
  let a,b;
  for(let i=0;i<=n;i++){
    let u=sin(TAU*i/n),v=cos(TAU*i/n),A=[x+r*u,y,z+r*v],B=[x+R*u,y+h,z+R*v];
    if(i)this.quad(a,b,B,A,shade(c,.8+.22*u-.12*v));
    a=A;b=B
  }
 }
}
function pine(m,x,y,z,h,rnd){
 m.pole(x,z,y-.4,h*.58,h*.037,0x211c37);
 let w=h*(.12+rnd()*.12),c=[0x143348,0x152642,0x192644,0x115057,0x1e3250][floor(rnd()*5)];
 for(let j=0;j<4;j++){
  const radius=w*(1-.18*j),Y=y+h*(.15+.168*j),tip=[x,Y+h*.34,z];
  let prev;
  for(let i=0;i<=10;i++){
    let a=TAU*i/10+.25*j,s=radius*(i%2?.71:1),p=[x+cos(a)*s,Y+(i%2?.53:0)*radius,z+sin(a)*s];
    if(i)m.tri(p,prev,tip,shade(c,.49+.15*j+.15*cos(a)-.17*sin(a)+rnd()*.18));
    prev=p
  }
 }
}
function lantern(m,x,y,z,col=amber,size=1){
 m.pole(x,z,y,2.77*size,.105,iron);m.pole(x,z,y,.48*size,.22,wood);
 m.box(x,y+size*2.7,z,.43*size,.14,.43*size,iron);
 m.box(x,y+size*3,z,.29*size,.53*size,.29*size,honey);
 m.cone(x,y+size*3.25,z,.39*size,.03,.35*size,iron,4);
 m.glow(x,y+size*3,z,col,3*size,1.08)
}
function stringLights(m,a,b,fall=1.5){
 let p=a;
 const count=Math.ceil(hypot(a[0]-b[0],a[2]-b[2])/1.65);
 for(let i=1;i<=count;i++){
   let f=i/count,x=mix(a[0],b[0],f),y=mix(a[1],b[1],f)-4*fall*f*(1-f),z=mix(a[2],b[2],f);
   let q=[x,y,z];m.beam(p,q,.038,iron);p=q;
   if(i<count){
     let color=i%4===0?0xff796b:0xffcf6d;
     m.box(x,y-.13,z,.16,.23,.16,color);m.glow(x,y-.19,z,color,1.25,1)
   }
 }
}
function house(m,x,Y,z,w,d,h,side,rnd,lit=true){
 let wall=[0x67425a,0x354968,0x304866,0x60435c,0x673849,0x305369,0x433550][floor(rnd()*7)];
 let roof=[0x24213d,0x462339,0x352344,0x1b2440][floor(rnd()*4)];
 let H=Y+h,r=2+rnd()*2.2,a=x-w*.5,b=x+w*.5,j=z-d*.5,k=z+d*.5;
 m.box(x,Y+h*.5,z,w,h,d,wall);
 m.box(x,Y-.24,z,w+.5,.67,d+.6,0x221f34);
 for(let X of [a,b])for(let Z of [j,k])m.pole(X,Z,Y-.25,h+.6,.23,0x281e35);
 // Ridge perpendicular to the water. Three offset roof strips catch moonlight.
 for(let X of [a,b])m.tri([X,H,j],[X,H,k],[X,H+r,z],shade(wall,.89));
 for(let S of [-1,1]){
   const f=t=>[H+r+.14-(r+.32)*t,z+S*(d*.5+.52)*t];
   for(let v of [0,.28,.59]){
     const [y1,z1]=f(v),[y2,z2]=f(v===0?.28:v===.28?.59:1);
     m.quad([a-.65,y1,z1],[a-.65,y2,z2],[b+.65,y2,z2],[b+.65,y1,z1],shade(roof,(.97-S*.27)*(1+v*.17)))
   }
   for(let X of [a-.65,b+.65])m.beam([X,H-.18,f(1)[1]],[X,H+r+.14,z],.13,0x171730);
   m.box(x,H-.18,f(1)[1],w+1.4,.21,.23,iron)
 }
 m.box(x,H+r+.14,z,w+1.45,.18,.23,0x353351);
 const X=x+side*w*.24;
 m.box(X,H+r*.73,z+d*.19,.8,r*.85,.8,0x39263d);
 m.box(X,H+r*1.14,z+d*.19,1,.32,1,iron);
 let levels=Math.max(1,Math.round(h/3.3));
 function windowAt(X,y,Z,dx,dz,big,target,canGlow){
   let u=big?1.31:.86,v=big?1.62:1.04;
   const box=(o,g,width,height,c)=>m.box(X+dx*o,y+g,Z+dz*o,dx?.115:width,height,dz?.115:width,c);
   box(.054,0,u+.25,v+.27,0x181831);
   let on=rnd()<.68&&lit&&!target;
   let c=on?[0xffac56,0xffd480,0xf78057,0xffbf73,0xffce81][floor(rnd()*5)]:0x222944;
   box(.121,0,u,v,c);box(.19,.12,u,.092,0x673540);box(.2,0,.082,v,0x592f3a);
   box(.22,-v/2-.078,u+.41,.16,0x2a233e);
   if(on&&canGlow)m.glow(X+dx*.44,y,Z+dz*.44,c,2.72,.47)
 }
 const facing=x-side*w*.5;
 for(let l=0;l<levels;l++){
   let y=Y+(l+.5)*h/levels;
   if(l)m.box(x,y-h/levels*.5,z,w+.16,.17,d+.19,0x291e36);
   for(let p=-1;p<=1;p++){
     if(p===0&&l===0){
       m.box(facing-side*.13,Y+1.25,z,.26,2.52,1.55,0x2b2034);
       m.box(facing-side*.27,Y+1.77,z,.06,.6,.75,lit?0xfd9157:0x252139)
     } else windowAt(facing,y,z+p*d*.307,-side,0,true,false,true)
   }
   for(let S of [-1,1])for(let p of [-1,1])windowAt(x+p*w*.229,y,z+S*d*.5,0,S,true,false,S<0);
 }
 windowAt(facing,H+.62,z,-side,0,false,false,true);
 if(rnd()<.6){
    let u=facing-side*.8;
    m.box(u,Y-.06,z,2,.24,d+.45,wood);
    for(let o of [-1,1])m.pole(u-side*.84,z+o*(d*.5-.1),.01,Y+2.6,.15,wood);
    m.box(u,Y+2.68,z,2.1,.19,d+.36,roof)
 }
}
function lighthouse(m,x,y,z,scale=1){
 const s=scale;
 m.cone(x,y,z,3.8*s,3*s,2.3*s,0x303451,10);
 for(let k=0;k<5;k++)m.cone(x,y+(k*2.8+2.3)*s,z,(3-k*.22)*s,(2.78-k*.22)*s,2.8*s,k%2?0xa64c50:0xa9a3ac,10);
 for(let i=0;i<4;i++)m.box(x,y+(4+i*3.35)*s,z-(2.94-i*.23)*s,.54*s,1.1*s,.24,amber);
 m.cone(x,y+16.3*s,z,2*s,2.95*s,.84*s,iron);
 m.cone(x,y+17.1*s,z,1.83*s,1.83*s,2.5*s,honey);
 for(let i=-1;i<=1;i++)for(let j of [-1,1])m.pole(x+i*1.34*s,z+j*1.33*s,y+17*s,2.8*s,.21*s,iron);
 m.cone(x,y+19.6*s,z,2.82*s,.1,2.6*s,0x903d49);
 m.pole(x,z,y+21.4*s,2.2*s,.16,iron);
 m.glow(x,y+18.5*s,z-1.6*s,0xffcc75,9*s,1.06);
 m.glow(x,y+18.5*s,z+1.6*s,0xffcc75,9*s,1.06)
}
function beacon(m,x,y,z,s,t){
 const a=t*.46+z;
 for(let i=0;i<27;i++){
   const r=2+i*1.63;
   m.glow(x+sin(a)*r,y+s*18.6-r*.075,z+cos(a)*r,0xffcb76,2.1+r*.14,.25*(1-i/27));
 }
}
function cafe(m,x,z,s){
 // A glowing coffee-cup sign in a metal bracket over a striped awning.
 const X=x-s*2.7;
 m.box(x-s*1.45,5.88,z,3.8,.11,.13,iron);m.pole(X,z,4.7,1.14,.11,iron);
 m.box(X,4.57,z,2.22,2.23,.23,0x23162e);
 m.box(X,4.58,z,1.37,.11,.32,0xfa7291);m.box(X,4.08,z,1.2,.11,.32,0xff6895);
 m.box(X,3.83,z,1.56,.075,.32,0x61e8da);
 for(let side of [-1,1])m.box(X+side*.56,4.33,z,.1,.56,.32,0xff7593);
 for(let i=0;i<3;i++)m.box(X-.35+i*.33,4.98,z,.11,.32,.32,0x6fffdb);
 for(let side of [-1,1]){
   m.glow(X,4.38,z+side*.24,0xff487c,2.3,.57);
   m.glow(X,5.06,z+side*.24,0x63ffe4,1.5,.51)
 }
 for(let i=0;i<12;i++){
   let Z=z+i*.57;
   m.quad([x,3.98,Z],[x,3.98,Z+.57],[X,3.54,Z+.57],[X,3.54,Z],i%2?0xa74359:0xd19a81)
 }
}
function bridge(m,i){
 const z=i*CELL+34,L=bank(z,-1)-4,R=bank(z,1)+4,x=(L+R)/2,t=R-L,H=7.9;
 m.box(x,H,z,t+25,1.24,5.4,0x26233a);
 m.box(x,H-.5,z,t+25,.23,5.62,0x664457);
 m.box(x,H+1.45,z,t+25,.17,4.44,iron);
 for(let S of [-1,1]){
  let Z=z+S*2.54;
  const arch=k=>[x+t*.5*k,7.36-5.8*pow(abs(k),3.7),Z];
  for(let j=-10;j<10;j++){
    let a=arch(j/10),b=arch((j+1)/10);
    m.quad(a,b,[b[0],H,Z],[a[0],H,Z],j%2?0x49334a:0x3f334a);
    m.beam(a,b,.19,0x8c5a5a)
  }
  for(let X=L;X<R;X+=2.25)m.pole(X,z+S*2.11,H+.4,1.1,.12,iron);
  for(let X of [L+5,R-5,x])lantern(m,X,H+.67,z+S*2,amber,.86);
  stringLights(m,[L+5,H+2.6,Z],[x,H+2.6,Z],1);
  stringLights(m,[R-5,H+2.6,Z],[x,H+2.6,Z],1);
 }
 for(let X of [L+2,R-2])m.box(X,3.9,z,5,8,6,0x282441);
 for(let X of [L+6,R-6]){m.box(X,5,z,.55,.44,.55,amber);m.glow(X,5,z,amber,3,1)}
}
function dock(m,i){
 const {x,z,side:s}=landing(i);
 for(let j=0;j<12;j++)m.box(x+s*5.2,.72,z-2.53+j*.46,10.6,.29,.44,j%2?0x6f4749:0x64414c);
 for(let Z of [z-2.55,z+2.55])for(let k of [.1,3.4,6.1]){
   m.pole(x+s*k,Z,-.18,1.58,.38,0x352239);
   m.box(x+s*k,1.26,Z,.43,.13,.43,0xac735e)
 }
 lantern(m,x+s*2.6,.86,z+2.26,0xff9541,1.16);
 let X=x+s*.76;
 m.box(X,1.47,z,1.35,1.22,2.5,0x914033);
 m.box(X,2.06,z,1.49,.18,2.68,0xffaf52);
 for(let k=-2;k<=2;k++)m.pole(x,z+k*.54,1.08,.94,.06,0xffb957);
 for(let k of [-1,1])m.pole(X,z+k*1.18,1.98,1.42,.09,wood);
 m.box(X,3.03,z,.19,1.24,2.4,0x87343b);
}
function coastalLight(i){
 return [0,3].includes(zone(i*CELL))&&cellNumber(i)===5
}
function chunk(i){
 let m=new Mesh(),rnd=rng(182943+i*809),base=i*CELL,k=zone(base);
 for(let side of [-1,1]){
   for(let j=0;j<12;j++){
     let z=base+5*j,a=bank(z,side),b=bank(z+5,side),h=1.14;
     let wild=[1,3,4,5,6,7,11,12,13].includes(k);
     let f=wild?1.22:0;
     m.quad([a-f*side,-.25,z],[b-f*side,-.25,z+5],[b,h,z+5],[a,h,z],wild?0x213342:j%2?0x26233d:0x2e263f);
     m.quad([a,h,z],[b,h,z+5],[b+side*58,h,z+5],[a+side*58,h,z],k===7?0x8eabc8:k===12?0x744237:0x21314a);
     const det=rng(i*116+side*j+2123);
     if(wild){
       for(let p=0;p<3;p++){
         const X=mix(a,b,p/3),Z=z+5*p/3;
         m.cone(X,.14,Z,1.22+det()*.37,.01,1.22+det(),k===7?0x87a9c7:p===1?0x214055:0x274551,5);
         if(k!==7&&k!==13)for(let u=0;u<7;u++){
           let a=X-(.59+det()*.8)*side,b=Z+det()-.5;
           m.tri([a,.06,b-.075],[a,.06,b+.11],[a-.32*side,.71+det()*1.23,b+det()*.42],k===12||k===4?u%3?0xcf843f:0x8d4932:u%3?0x236266:0x385065)
         }
       }
     }else{
       m.beam([a,h,z],[b,h,z+5],.15,0x745066);
       m.pole(a,z,-.05,1.45,.32,0x392b41);
       if(j%2){
         m.pole(a,z,1.13,.37,.31,iron);m.box(a,1.53,z,.54,.11,.44,0x51374d)
       }
       for(let k=0;k<6;k++){
          let u=det();
          m.box(mix(a,b,u)-side*.021,.3+det()*.63,z+5*u,.07,.17,.4+det()*.42,k%2?0x453046:0x1f1d36)
       }
     }
     distantShore(m,i,k,j,side,a+side*14,z,rnd)
   }
   let hasBox=isDock(i)&&landing(i).side===side;
   for(let j=0;j<5;j++){
     let z=base+6+12*j,x=bank(z,side),k=zone(z),d=7+rnd()*3;
     if(isBridge(i)&&j===2)continue;
     let houses=[.87,.13,.64,.14,.31,.14,0,0,0,.98,0,0,0,0][k],target=hasBox&&j===2;
     if(!target&&(k!==4&&k!==5||rnd()>houses)&&shoreline(m,k,i,j,side,x,z,rnd))continue;
     if(i===0&&side===1&&j===4||coastalLight(i)&&j===1&&side===-1){
       lighthouse(m,x+side*5,1.15,z,.96);
     }else if(target||rnd()<houses||i===0&&j<=1){
       let W=6+rnd()*3;
       if(target){z=landing(i).z;x=bank(z,side);W=7.8}
       house(m,x+side*(W*.5+3.1),1.48,z,W,d,target?5.8:(k===9?9.8:3.3)+floor(rnd()*2.9)*3.25,side,rnd,!target);
       if(!target&&(k===2||k===0||k===9)&&j===1&&(mod(i+side,3)===0||k===9))cafe(m,x+side*3,z-d*.41,side);
       if(j%2===1||i===0)lantern(m,x+side*.4,1.1,z-1.85);
     }else{
       for(let n=0;n<3;n++)pine(m,x+side*(1.9+rnd()*6),1,z-5+n*3.4,4+12*rnd(),rnd);
       for(let n=0;n<4;n++){
         const Z=z-4+rnd()*8;
         m.cone(bank(Z,side),-.3,Z,1.5,.025,1.93+rnd()*.54,0x36394e,6)
       }
     }
   }
   if((k===0||k===2||k===9)&&i%2===0){
     let a=base+8,b=base+48,A=bank(a,side)+side*.38,B=bank(b,side)+side*.38;
     m.pole(A,a,1,5.8,.18,wood);m.pole(B,b,1,5.8,.18,wood);
     stringLights(m,[A,6.75,a],[B,6.75,b],2.42)
   }
 }
 landmarks(m,i,0,null);
 if(isBridge(i))bridge(m,i);
 if(isDock(i))dock(m,i);
 let a=island(i);
 if(a){
   m.cone(a.x,-.4,a.z,a.r,a.r*.77,2.4,0x333349,11);
   m.cone(a.x,2,a.z,a.r*.77,0,.7,0x244052,11);
   if(k===7)crag(m,a.x,a.z,a.side,a.r,4+10*rnd());
   else if(k===11)crystals(m,a.x,2,a.z,rnd);
   else if(k===4||k===5)tree(m,a.x,a.z,k,rnd);
   else if(i%4===0||k===3&&cellNumber(i)===3)lighthouse(m,a.x,2,a.z,.87);
   else for(let j=0;j<8;j++)pine(m,a.x+a.r*(rnd()-.5),1.6,a.z+a.r*(rnd()-.5),5+10*rnd(),rnd)
 }
 return m
}

function drawPost(m,i,t,delivered){
 const {x,z,side:s}=landing(i);
 if(delivered){
   let X=bank(z,s)+s*2.85;
   for(let Z of [z-2.45,z+2.45])for(let y of [2.91,5.84]){
     m.box(X,y,Z,.14,1.65,1.21,honey);m.glow(X-s*.31,y,Z,amber,3.6,.8)
   }
   m.box(x+s*.63,3.03,z,.28,.8,1.98,0x52e6bb);
   m.glow(x,3.03,z,0x58ffbc,2.4,.57)
 }else{
   let X=x+s*.58,y=3.08;
   m.box(X,y,z,.23,.97,2.09,0xffd469);m.glow(x,y,z,amber,3.4,.42);
   for(let a of [-1,1])m.beam([X-s*.14,y+.46,z+a],[X-s*.14,y-.06,z],.085,wood);
   m.glow(x,1.6,z,0xff703d,2.8,.72+.06*sin(t*4))
 }
}
function trainPosition(i,t){
 const z=i*CELL+34;
 return {z,x:channel(z)+mod(t*11+45-i*14,455)-118}
}
function passingTrain(m,i,t){
 const {x,z}=trainPosition(i,t);
 if(abs(x-channel(z))>100)return;
 for(let j=0;j<5;j++){
   let X=x-j*8.6;
   m.box(X,10.06,z,8.35,2.84,3.02,0x70374c);
   m.box(X,11.44,z,8.5,.24,3.24,iron);
   for(let k=0;k<4;k++)m.box(X+k*1.95-2.89,10.4,z,1.32,1.15,3.11,0xffbc66)
 }
 m.glow(x+4,10,z,honey,5,.88)
}
function dynamicScene(b,env,mail,traffic){
 const t=env.t,m=new Mesh();
 for(let i=floor(b.z/CELL)-3;i<=floor(b.z/CELL)+3;i++){
   const z=i*CELL+16;
   const a=island(i);
   landmarks(m,i,t,env);
   if(a&&zone(z)===3&&(i%4===0||cellNumber(i)===3))beacon(m,a.x,2,a.z,.87,t);
   if(i===0)beacon(m,bank(54,1)+5,1.15,54,.96,t);
   if(coastalLight(i))beacon(m,bank(z+2,-1)-5,1.15,z+2,.96,t);
   if(isBridge(i))passingTrain(m,i,t);
   if(isDock(i))drawPost(m,i,t,mail.has(i));
   if(zone(z)===0&&i===0)continue;
   for(let s of [-1,1]){
     let x=buoy(z,s),y=waves(x,z,t),c=s===1?0x58ffde:0xff5d50;
     m.cone(x,y-.22,z,.51,.28,.72,0x963c46,6);m.pole(x,z,y+.47,.52,.11,iron);
     m.box(x,y+1,z,.23,.28,.23,c);
     m.glow(x,y+1,z,c,1.8,.79+.21*sin(t*3+i))
   }
 }
 motes(m,b,t);
 m.wakes=traffic;
 for(let boat of traffic)drawFerry(m,boat,t);
 for(let i=floor(b.z/30)-2;i<=floor(b.z/30)+2;i++){
   let r=rng(i*421);
   for(let j=0;j<18;j++){
     let z=i*30+r()*30,x=bank(z,j%2?-1:1)+(j%2?1:-1)*r()*9+sin(t*.56+j);
     let y=1.6+r()*3+.6*cos(t*.62+j),a=sin(t*1.6+j*4);
     if(a>0)m.glow(x,y,z,0xffd165,.33,a*1.3)
   }
 }
 return m
}
