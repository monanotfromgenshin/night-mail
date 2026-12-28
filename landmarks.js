"use strict";
// Geometry is generated once per stretch of shoreline. Moving parts use
// exactly the same local anchors as the static parts, even after a jump.
function crown(m,x,y,z,w,h,d,c,n=8){
 let p,q;
 for(let j=0;j<=n;j++){
   let a=j*TAU/n,u=sin(a),v=cos(a),A=[x+u*w,y-h*.28,z+v*d],B=[x+u*w*.84,y+h*.43,z+v*d*.84];
   if(j){
    const s=.84+.16*u-.14*v;
    m.tri(p,A,[x,y-h,z],shade(c,s*.57));m.quad(p,q,B,A,shade(c,s));
    m.tri(q,B,[x,y+h,z],shade(c,s*1.36))
   }
   p=A;q=B
 }
}
function tree(m,x,z,k,r){
 const scale=.75+r()*.56,trunk=0x342239;
 const color=k===6?[0xeb849d,0xc55d93,0xe17fa5,0xa6578b]:k===4?[0xe88e37,0xc85b3e,0xbe4a3e,0xeaab44]:[0x306668,0x265862,0x21716d,0x38836f];
 const h=5.1*scale;
 m.cone(x,.7,z,.41*scale,.18,h,trunk,6);
 for(let j=0;j<5;j++){
   const a=j*2.39+z,d=(j<4?2.36:0)*scale,X=x+d*sin(a),Z=z+d*cos(a),Y=h+(j===4?3.5:1.55*r())*scale;
   m.beam([x,h*.63,z],[X,Y,Z],.18,trunk);
   let w=(1.87+r()*1.34)*scale;
   const col=color[floor(r()*4)];
   crown(m,X,Y,Z,w,w*(k===5?.73:.86),w*.92,col,7);
   // Irregular clusters of bright and shaded leaves break up the silhouette.
   for(let l=0;l<26;l++){
     let a=r()*TAU,h=r()-.38,q=sin(a)*w*(1-abs(h)*.39),v=cos(a)*w*(1-abs(h)*.39);
     let px=X+q,py=Y+h*w,pz=Z+v,d=.14+r()*.32;
     const shadeLeaf=shade(col,.76+.42*h+.58*r());
     m.tri([px-d,py,pz-d*.4],[px+d,py+d*.2,pz],[px,py+d,pz+d],shadeLeaf);
     m.tri([px-d,py,pz-d*.4],[px+d,py+d*.2,pz],[px,py-d*.53,pz-d],shade(shadeLeaf,.8))
   }
   if(k===5)for(let l=0;l<9;l++){
     const a=TAU*l/9,X1=X+w*.87*sin(a),Z1=Z+w*.8*cos(a);
     let L=1.8+r()*3.4;
     m.quad([X1-.24,Y+.4,Z1-.12],[X1+.25,Y+.4,Z1+.12],[X1+.12,Y-L,Z1+.22],[X1-.1,Y-L+.61,Z1],color[l%4])
   }
 }
}
function paperLamp(m,x,y,z,c=0xff6968,s=1){
 m.cone(x,y-.47*s,z,.26*s,.43*s,.24*s,c,8);
 m.cone(x,y-.23*s,z,.43*s,.43*s,.46*s,c,8);
 m.cone(x,y+.23*s,z,.43*s,.26*s,.24*s,c,8);
 for(let d of [-1,1])m.box(x,y+.47*s*d,z,.43*s,.12*s,.43*s,iron);
 m.box(x,y-.73*s,z,.085*s,.43*s,.085*s,amber);
 m.glow(x,y,z,c,2.38*s,.75)
}
function pagoda(m,x,z,levels){
 for(let f=0;f<levels;f++){
  const y=1.12+f*4.86,w=6.7-f*.74;
  m.box(x,y+1.6,z,w*1.32,3.8,w*1.32,0x592338);
  m.box(x,y+1.9,z,w*1.34,1.63,w*1.34,f%2?0xff7959:0xffc270);
  for(let s of [-1,1])for(let j=-3;j<=3;j++){
    m.pole(x+w*.68*s,z+j*w*.212,y,3.7,.22,0x432239);
    m.pole(x+j*w*.212,z+w*.68*s,y,3.7,.22,0x432239)
  }
  for(let j=0;j<4;j++){
    const a=TAU*j/4,u=sin(a),v=cos(a);
    const roof=(d,l)=>[x+w*(u+d*v)*(1.08-l*.6),y+3.45+l*l*1.99+pow(abs(d),4)*.97*(1-l),z+w*(v-d*u)*(1.08-l*.6)];
    for(let i=-4;i<4;i++){
      const d=i*.25;
      for(let l of [0,.5])m.quad(roof(d,l),roof(d+.25,l),roof(d+.25,l+.5),roof(d,l+.5),shade(0x263552,.65+j*.14+l*.51));
      m.beam(roof(d,0),roof(d+.25,0),.12,0xb63b43)
    }
    m.beam(roof(1,0),roof(1,1),.115,0xfbb06c);
    const [X,Y,Z]=roof(1,0);
    paperLamp(m,X,Y-.78,Z,0xff483a,.8)
  }
 }
 const h=levels*4.86+1.5;
 m.cone(x,h,z,3.44,0,2.9,0x202442,4);
 m.pole(x,z,h+1.9,3.32,.19,amber);
 for(let l=0;l<3;l++)m.cone(x,h+3+l*.54,z,.76-l*.16,.07,.45,amber,7)
}
function redGate(m,z){
 const x=channel(z),r=bank(z,1)-x+.24,red=0xb83238;
 for(let s of [-1,1]){
  const X=x+s*r;
  m.beam([X+s*.6,0,z],[X,11.8,z],.68,red);
  m.cone(X+s*.55,0,z,1.05,.86,2.1,iron);
  m.box(X,9.96,z,2.1,.56,2,0x612238);
  paperLamp(m,X-1.6*s,7.36,z,0xff5634,1.7)
 }
 for(let j=-9;j<9;j++){
  const pt=i=>[x+i*r*.16,11.36+1.6*pow(i/9,6),z];
  let p=pt(j),q=pt(j+1);
  m.beam(p,q,.6,red);p[1]+=.76;q[1]+=.76;m.beam(p,q,.34,iron)
 }
 m.box(x,8.98,z,r*2.52,.62,.86,red);
 m.box(x,10.06,z,2.04,2.86,1.1,0xc98644);
 m.box(x,10.06,z,1.79,2.62,1.15,0x261a35);
 for(let i=0;i<4;i++)m.box(x,9.34+i*.52,z,i%2?.24:1.03,.22,1.21,honey)
}
function snowPine(m,x,z,h,r){
 pine(m,x,1,z,h,r);
 for(let i=0;i<4;i++){
  const y=1+h*(.238+.17*i),w=h*(.151-i*.025);
  m.cone(x,y,z,w,0,h*.264,0xa1c6e2,7)
 }
}
// Place a rock footprint outside the whole bend, not just outside its
// midpoint. This leaves the actual bank and the feet of the pines exposed.
function hillside(z,s,w,gap){
 let x=-Infinity;
 for(let d=-w;d<w;d+=2)x=max(x,s*bank(z+d,s)+sqrt(w*w-d*d));
 return s*(x+gap)
}
function crag(m,x,z,s,w,h,snow=true){
 const top=[x+s*h*.24,h,z-1.4];
 let last,lastTip;
 for(let j=0;j<=9;j++){
   let a=j*TAU/9,c=sin(a),v=cos(a),base=[x+c*w,-1,z+v*w];
   let u=.62+.18*sin(3*a+z);
   const p=[mix(base[0],top[0],u),u*h,mix(base[2],top[2],u)];
   if(j){
    const bright=.93+.32*c-.19*v;
    m.quad(last,lastTip,p,base,shade(snow?0x45496a:0x24234a,bright));
    m.tri(lastTip,p,top,shade(snow?0xa9d2ec:0x383659,bright))
   }
   last=base;lastTip=p
 }
}
function waterfall(m,x,z,s,t,dynamic){
 const high=18.4;
 if(!dynamic){
  m.box(x+s*4,high*.48,z,8,high,10,0x324062);
  for(let j=-6;j<=6;j++){
   const Z=z+j*.65,X=x-s*(.33+.36*cos(j*2.9));
   m.quad([X,high,Z],[X,high,Z+.68],[X-s*1.53,.1,Z+.68],[X-s*1.53,.1,Z],j%3===0?0x79aacf:0x5586ae);
   m.box(X,high,Z,1.3,.42,.71,0xa8cee4)
  }
 }else{
  for(let j=0;j<34;j++){
    const u=mod(j*.47+t*.79,1),Y=high*(1-u*u),Z=z+3.76*sin(j*4.38);
    const X=x-s*(.93+1.62*u*u);
    m.beam([X,Y,Z],[X+s*.18,Y+min(high-Y,1.9*u),Z],.09,0xb8e6f4);
    if(j%2)m.glow(X,.25+u,Z,0x8fdfff,1.64,.37)
  }
 }
}
function crane(m,x,z,s,t,dynamic){
 const lift=7.8+3.75*sin(t*.4+z),X=x-s*11;
 if(dynamic){
   for(let a of [-1,1])m.beam([X+a*.75,15.9,z],[X+a*.75,lift,z],.065,iron);
   m.box(X,lift,z,2.3,.66,1.7,0x97433b);
   m.beam([X,lift,z],[X,lift-.84,z],.17,amber);m.box(X+.25,lift-.96,z,.6,.21,.23,amber);
   m.glow(x,23.29,z,0xff382e,2.6,.57+.42*sin(t*3))
 }else{
   const orange=0xbf5b37;
   for(let s1 of [-1,1])for(let s2 of [-1,1]){
      m.beam([x+s1*4,1,z+s2*4],[x+s1*.96,14.4,z+s2*.96],.53,orange);
      m.beam([x+s1*2.8,5,z+s2*2.8],[x-s1*1.8,10,z+s2*1.8],.17,0x723343)
   }
   m.box(x,13.3,z,7.23,1.1,6.6,iron);m.box(x,14.9,z,5.7,2.33,4.42,orange);
   m.box(x-s*2.71,14.89,z,.67,1.58,4.47,0xffd485);
   m.box(x-s*4,16,z,22,.58,2,orange);
   m.box(x,19.5,z,1.15,7.5,1.03,orange);m.box(x,23.29,z,.4,.32,.4,0xff543e);
   for(let a of [-1,1]){
     m.beam([x,23,z+a*.51],[x-s*14.96,16,z+a],.097,0x29233a);
     m.beam([x,23,z+a*.51],[x+s*6.92,16,z+a],.097,iron);
     m.box(x-s*4,17.45,z+a,22,.22,.21,orange);
     for(let j=-8;j<14;j++){
       m.beam([x-s*(j+1),16,z+a],[x-s*(j+2),17.48,z+a],.1,orange)
     }
   }
   m.box(x+s*4.8,14.74,z,3.6,2.3,4,0x483651);
   m.glow(x-s*3.2,14.72,z,amber,4,.65);
   m.glow(x-s*14,16,z,0x84fbea,3,.68)
 }
}
function containers(m,x,z,s,r){
 const colors=[0xa33e39,0x19566a,0x8a603c,0x53335b,0x2d6871,0x8c364e];
 const n=1+floor(3*r());
 for(let j=0;j<n;j++){
    let y=2.49+j*2.69,c=colors[floor(r()*colors.length)];
    m.box(x,y,z,4.48,2.59,8.6,c);
    for(let i=-7;i<=7;i++)m.box(x-s*2.23,y,z+i*.55,.16,2.35,.15,shade(c,.61));
    for(let a of [-1,1])m.box(x+a*1.34,y,z,.12,2.34,8.75,iron);
    m.box(x-s*2.36,y+.52,z+2.42,.09,.57,1.68,0xdec6a1)
 }
}
function clockTower(m,x,z,s,env){
 const H=20.8;
 if(!env){
   m.box(x,10.36,z,7.36,19.1,7.36,0x704050);
   for(let j=0;j<4;j++)m.box(x,4.8+j*4.25,z,7.81,.41,7.81,0xa27b71);
   m.box(x,H,z,8.52,8.22,8.52,0x553747);
   for(let i of [-1,1])for(let j of [-1,1]){
     m.pole(x+i*3.71,z+j*3.71,1.1,24,.63,0x945953);
     m.cone(x+i*3.71,H+4.05,z+j*3.71,1.23,.03,3.8,0x2a424c,4)
   }
   for(let y of [16.7,24.51,25.17])m.box(x,y,z,9.43,.47,9.43,0x946151);
   m.cone(x,H+4.5,z,6.52,2.1,4,0x246270,8);
   m.cone(x,H+8.5,z,2.1,1.75,2.74,0xffaf63,8);
   m.cone(x,H+11.24,z,2.6,.01,6.42,0x214154,8);
   m.pole(x,z,H+16,3.47,.15,honey);m.glow(x,H+9.4,z,amber,5,.82)
 }
 for(let [u,v] of [[-s,0],[0,-1],[0,1]]){
   const face=(a,d,r=.02)=>[x+u*(4.28+r)-sin(a)*d*v,H+cos(a)*d,z+v*(4.28+r)+sin(a)*d*u];
   if(!env){
    for(let i=0;i<32;i++){
      const a=i*TAU/32;
      m.tri(face(a,3.28),face(a+TAU/32,3.28),face(0,0),0xffcf85);
      m.beam(face(a,3.28,.07),face(a+TAU/32,3.28,.07),.19,iron)
    }
    for(let j=0;j<12;j++)m.beam(face(j*TAU/12,2.4,.15),face(j*TAU/12,2.91,.15),.14,wood);
    m.glow(...face(0,0,.7),amber,6,.29);
    for(let j=-1;j<2;j++)for(let y of [3.1,6.9,11.38,15.2]){
     m.box(x+3.72*u+j*v*1.72,y,z+3.72*v+j*u*1.72,u?.16:.58,1.9,v?.16:.58,j?amber:iron)
    }
   }else{
    const [hour,minute]=env.hour.split(':').map(Number);
    for(const [a,d] of [[(hour+minute/60)*PI/6,1.64],[minute*PI/30,2.33]])
     m.beam(face(a,-.52,.23),face(a,d,.23),.164,iron)
   }
 }
}
function pavilion(m,x,z,r){
 const w=4.18,h=4.2;
 let c=r()>.5?0xd3485b:0x187d81;
 m.cone(x,1.05,z,w*.85,w*.85,h-1,0x6a364b,12);
 for(let j=0;j<18;j++){
   const p=i=>[x+w*sin(TAU*i/18),h,z+w*cos(TAU*i/18)];
   const a=p(j),b=p(j+1),t=j%2?c:0xedbc83;
   m.tri(a,b,[x,h+3.86,z],t);
   m.tri(a,b,[mix(a[0],b[0],.5),h-.82,mix(a[2],b[2],.5)],t);
   if(j%2)m.glow(...a,amber,1.36,.74)
 }
 m.pole(x,z,7.2,2,.09,wood);
 m.tri([x,9.21,z],[x+2.55,8.84,z-.61],[x,8.25,z],c)
}
function stall(m,x,z,s,r){
 const red=r()<.5?0xb53346:0x138585;
 m.box(x,2.1,z,3.8,1.94,6.43,red);
 m.box(x,3.14,z,4.2,.23,6.89,0xe29d64);
 for(let side of [-1,1])m.pole(x,z+3.06*side,2.14,3.28,.19,wood);
 for(let j=0;j<12;j++){
    const Z=z-3.63+j*.61;
    m.box(x,5.51,Z,4.73,.46,.61,j%2?red:0xffdf96);
    m.box(x-s*2.27,5,Z,.24,.63,.61,j%2?red:0xe9a46e);
    if(j%2)m.glow(x-s*2.59,4.9,Z,amber,1.07,.75);
    m.box(x,3.38,Z,.74,.43,.45,j%3===0?0xff7377:amber)
 }
 for(let i=0;i<4;i++){
   const X=x+cos(i*2.1),Z=z+sin(i*2.1)*.84;
   const Y=7+r()*2.9;
   m.beam([x,5.9,z],[X,Y,Z],.037,wood);
   crown(m,X,Y,Z,.61,.8,.61,[0xe84657,0xffbc5b,0x259baa,0xf06c86][i],7)
 }
}
function ferris(m,x,z,s,t,dynamic){
 const y=19.8,R=15.23,ux=.866,uz=-s*.5;
 const at=(a,r,d=0)=>[x+sin(a)*r*ux+uz*d,y+cos(a)*r,z+sin(a)*r*uz-ux*d];
 if(!dynamic){
   for(let j of [-1,1])for(let h of [-1,1])
    m.beam(at(0,0,j*1.71),[x+h*8.7,1.01,z+j*6.4],.54,0x9e445e);
   for(let h of [-1,1]){
    for(let j=0;j<72;j++){
     let a=j*TAU/72,b=(j+1)*TAU/72;
     m.beam(at(a,R,h),at(b,R,h),.19,0xf57874);
     m.beam(at(a,R*.86,h),at(b,R*.86,h),.115,0x5bcfcf);
     m.beam(at(a,R,h),at(b,R*.86,h),.111,0xfbb36d);
     m.glow(...at(a,R,h*1.22),j%3===0?0xff6095:h===1?0xffc674:0x72ffff,1.76,.94)
    }
   }
   for(let j=0;j<20;j++){
    const a=TAU*j/20,b=TAU*(j+1)/20;
    m.tri(at(a,2.44,1.3),at(b,2.44,1.3),at(0,0,1.3),j%2?0xb1425b:0x9a2c61);
    m.tri(at(a,j%2?1:2.33,1.51),at(b,j%2?2.33:1,1.51),at(0,0,1.51),honey)
   }
 }else{
   const colors=[0xff6774,0x67fdef,0xffb956,0xf176ce];
   for(let i=0;i<16;i++){
    const a=TAU*i/16+t*.127,[X,Y,Z]=at(a,R),c=colors[i%4];
    m.beam(at(a,1),at(a,R),.16,0xe5877a);
    m.beam(at(a,1.2),at(a+.18,R*.86),.083,0x744055);
    m.box(X,Y-1.6,Z,2.51,1.17,1.71,c);m.box(X,Y-.72,Z,2.14,.91,1.44,0xffce81);
    m.box(X,Y-.21,Z,2.51,.25,1.71,c);
    for(let d of [.24,.49,.73,1])m.glow(...at(a,d*R,1.28),c,2.58,.81+.18*cos(t*3+i+d))
   }
   m.glow(...at(0,0,1.9),honey,4.8,.85)
 }
}
function flare(x,z,t,f){
 const u=mod(t+f*2.7,9),n=floor((t+f*2.7)/9),r=rng(754+f+n);
 return {u,n,r,X:x+(r()-.5)*53,H:29+r()*18,Z:z+r()*26}
}
function fireworks(m,x,z,t){
 for(let f=0;f<3;f++){
  const {u,n,r,X,H,Z}=flare(x,z,t,f);
  if(u>2.12)continue;
  const col=[0xff659b,0x86fff9,0xffb056][mod(n+f,3)];
  if(u<.55){m.glow(X,2+(H-2)*u/.55,Z,amber,2,1.12);continue}
  for(let j=0;j<32;j++){
    const a=j*TAU/32,dist=(.54+r()*.63)*14;
    for(let l=0;l<3;l++){
     const v=max(0,u-.55-l*.046),d=dist*(1-exp(-v*2));
     m.glow(X+sin(a)*d,H+cos(a)*d-4*v*v,Z,col,1.66,1.54*(1-l*.26)*ss(1.59,.48,v))
    }
  }
 }
}
function observatory(m,x,z,s){
 m.cone(x,1,z,10.6,9.8,8,0x667291,18);
 for(let i=0;i<18;i++){
  const a=TAU*i/18;
  m.box(x+10.2*sin(a),6.4,z+10.2*cos(a),1.14,2.33,1.12,i%3?0xffad5a:0x233145)
 }
 m.cone(x,8.92,z,10.56,10.4,.52,0x1e233a,18);
 for(let j=0;j<8;j++){
    const a=j*PI/16,b=(j+1)*PI/16;
    m.cone(x,9.44+10*sin(a),z,10*cos(a),10*cos(b),10*(sin(b)-sin(a)),j%3?0xa9aed0:0x8497b4,18)
 }
 for(let j=0;j<17;j++){
    const f=j/16;
    m.box(x-s*7.7*f,10+10.7*f,z-5.22*f,3.25,2.49,3.43,j>13||j<8?0x282946:0x939bb7)
 }
 m.glow(x-s*8.7,21.07,z-6.64,0x77edff,3.38,.73);
 for(let i of [-1,1])m.glow(x+i*8.72,4.8,z-5.73,0xff975e,4.4,.74)
}
function antenna(m,x,z,s,t){
 const a=sin(.17*t+z)*.8-s*1.5,u=sin(a),v=cos(a);
 const p=(b,r,d)=>[x+r*cos(b)*v+u*d-u*r*sin(b)*.6,10+d*.75+r*sin(b)*.8,z-r*cos(b)*u+v*d-v*r*sin(b)*.6];
 m.pole(x,z,1.1,8.96,.97,0x414463);
 for(let i=0;i<16;i++){
  const t=i*TAU/16,n=(i+1)*TAU/16;
  m.tri(p(0,0,0),p(t,5.7,1.8),p(n,5.7,1.8),i%2?0xa0b5c8:0x788cb2);
  m.beam(p(t,5.7,1.8),p(n,5.7,1.8),.12,0x303046);
  if(i%4===0)m.beam(p(t,5.7,1.8),p(0,0,5.28),.103,iron)
 }
 m.glow(...p(0,0,5.28),0xff5634,1.7,.6+.51*cos(t*3))
}
function mill(m,x,z,s,t,dynamic){
 const base=[x-s*2.8,13.43,z-4.1];
 if(!dynamic){
   m.cone(x,1.1,z,5.66,3.64,12.32,0xc6a28d,9);
   m.cone(x,13.4,z,5,0,5,0x733349,9);
   m.cone(x,8.19,z,6,6,.49,0x563044,12);
   for(let j=0;j<12;j++){
     const a=j*TAU/12,b=a+TAU/12;
     m.pole(x+6*cos(a),z+6*sin(a),8.43,1.1,.132,wood);
     m.beam([x+6*cos(a),9.53,z+6*sin(a)],[x+6*cos(b),9.53,z+6*sin(b)],.095,wood);
     if(j%3===0){
      m.box(x+5.23*sin(a),5,z+5.23*cos(a),1.27,2.16,1.23,amber);
      m.glow(x+6*sin(a),5,z+6*cos(a),amber,4,.79)
     }
   }
 }else{
  m.box(...base,1.39,1.39,1.39,0x623343);
  for(let i=0;i<4;i++){
    const a=i*PI/2+z+t*.38;
    const p=(r,v)=>{let l=sin(a)*r+cos(a)*v;return [base[0]+l*.83,base[1]+cos(a)*r-sin(a)*v,base[2]-s*l*.56]};
    m.beam(p(0,0),p(11.04,0),.21,wood);
    m.quad(p(3,.23),p(11,.23),p(11,2.44),p(3,2.11),0xddb984);
    m.beam(p(2.84,2),p(11.2,2.44),.074,wood);
    for(let j=3;j<=11;j++)m.beam(p(j,0),p(j,2+j*.044),.061,wood)
  }
 }
}
function crystals(m,x,y,z,r,ceiling=false){
 const tint=[0x4bddf1,0x4981e6,0x9f74ef,0x28ebd0][floor(r()*4)];
 for(let i=0;i<5;i++){
  const h=(i===0?5.4:1.6)+r()*3.24,w=.55+r()*.68;
  const X=x+1.6*sin(i*1.25),Z=z+1.75*cos(i*1.25);
  const a=r()-.5,b=r()-.5,S=ceiling?-1:1;
  const pt=(j,k)=>[X+(1.13-.29*k)*w*cos(j*TAU/5)+k*a*h,y+S*k*h,Z+w*sin(j*TAU/5)+b*h*k];
  const tip=[X+a*h*1.18,y+S*h*1.18,Z+b*h*1.18];
  for(let j=0;j<5;j++){
   m.quad(pt(j,0),pt(j+1,0),pt(j+1,1),pt(j,1),shade(tint,[.42,.25,.64,.98,.69][j]));
   m.tri(pt(j,1),pt(j+1,1),tip,shade(tint,[.97,.64,1.15,1.34,.83][j]))
  }
  if(i<2)m.glow(...tip,tint,6.1,.64)
 }
}
function cavern(m,i,r){
 const n=cellNumber(i);
 // Share the last ring of each segment with the next. Gaps at both
 // ends and in the central chamber open onto the starry sky.
 const ring=(z,j)=>{
    let a=j*PI/12;
    const c=channel(z),d=j>6?1:-1;
    const extent=abs(bank(z,d)-c)+2.33;
    const scale=1+.1*sin(j*32+z*.55);
    return [c-extent*cos(a)*scale,1.2+(19.3+2.7*sin(z*.15))*sin(a)*scale,z]
 };
 for(let j=0;j<6;j++){
   const Z=i*CELL+j*10;
   if(n===0&&j<3||n===7&&j>2)continue;
   for(let p=0;p<12;p++){
     if(n===4&&j<4&&p>3&&p<8)continue;
     const c=[0x161935,0x211c42,0x22234e,0x1e2844,0x202849][floor(r()*5)];
     const a=ring(Z,p),b=ring(Z,p+1),d=ring(Z+10,p),e=ring(Z+10,p+1);
     m.tri(a,b,d,c);m.tri(b,d,e,shade(c,.78));
     if(p>2&&p<9&&r()<.32){
       const h=min(7,a[1]-8.6);
       m.cone(a[0],a[1]+1,Z,1.7+r()*2,0,-h,c,6)
     }
   }
   if(j===2&&n%2===1){
    const p=ring(Z,4+floor(r()*4));
    crystals(m,p[0],p[1],Z,r,true)
   }
 }
}
function waterlilies(m,x,z,s,r){
 for(let i=0;i<13;i++){
  let X=x-s*(1.9+r()*5),Z=z+r()*9-4.5;
  m.cone(X,.069,Z,.44+r()*.45,0,.033,0x206456,7);
  if(i%4===0){
    m.cone(X,.1,Z,.35,.21,.33,0xea8baf,6);
    m.glow(X,.32,Z,0xff87a8,.93,.87)
  }
 }
}
function lockHouse(m,x,z,s){
 m.box(x+s*3.1,5.66,z,6.31,9.12,8.32,0x52394f);
 m.box(x+s*3.1,10.18,z,6.82,.77,8.9,0xa17668);
 m.box(x+s*3.1,12.05,z,5.8,3.54,6.5,0x333451);
 m.box(x+s*3.1,13.89,z,6.24,.47,7.26,iron);
 for(let j=-1;j<2;j++){
   m.box(x+s*.18,12.33,z+1.94*j,.27,1.39,1.53,amber);
   m.box(x+s*(3.11+j*1.77),12.33,z,1.41,1.39,6.65,amber)
 }
 for(let d of [-1,1]){
   m.pole(x,z+3.46*d,.5,10,.53,iron);
   for(let j=0;j<8;j++)m.box(x-s*.32,1+j*.68,z+3.46*d,.16,.29,.43,j%2?honey:0xab3f3c)
 }
 m.glow(x,12.33,z,amber,5.1,.64)
}
// The clock and the wheel sit on the outside of the bend.
function landmarkSide(k,n){
 const side=n===3||n===1||n===6?1:-1;
 return k===9||k===10?-side:side
}
// Distances refer to the same landmarks and instants as the rendered scene.
function nearbySounds(b,t){
 let cascade=0,train=0,firework=0;
 for(let i=floor(b.z/CELL)-2;i<=floor(b.z/CELL)+2;i++){
  const z=i*CELL+16,k=zone(z),n=cellNumber(i),s=landmarkSide(k,n);
  if(isBridge(i)){
    const p=trainPosition(i,t),d=hypot(b.x-clamp(b.x,p.x-38,p.x+4),p.z-b.z);
    const axle=mod(p.x-b.x,8.6);
    train=max(train,ss(69,6,d)*(.58+.42*ss(1.48,0,min(abs(axle-1),abs(axle-6.73)))))
  }
  if(k===7&&(n===3||n===5||n===1)){
    const d=hypot(bank(z,s)+s*.47-b.x,z-b.z);
    cascade=max(cascade,ss(88,5,d))
  }
  if(k===10&&(n===4||n===7)){
    for(let f=0;f<3;f++){
      const {u,X,H,Z}=flare(bank(z,s)+s*9,z,t,f);
      const d=hypot(X-b.x,H,Z-b.z),age=u-.55-d/343;
      if(age>=0)firework=max(firework,ss(140,32,d)*exp(-age*4.8))
    }
  }
 }
 return {cascade,train,firework}
}
// Per-region anchor points are separated from the piers and post houses.
function landmarks(m,i,t,env){
 const base=i*CELL,n=cellNumber(i),k=zone(base);
 const live=!!env,r=rng(1135+i*79);
 const s=landmarkSide(k,n);
 const z=base+16,x=bank(z,s),X=x+s*10;
 if(k===6){
   if(!live){
    if(n===3||n===6)pagoda(m,x+s*14,z,n===3?4:3);
    if(n===2||n===5)redGate(m,base+49)
   }
 }else if(k===7&&(n===3||n===5||n===1))waterfall(m,x+s*.47,z,s,t,live);
 else if(k===8&&(n===1||n===3||n===4||n===7))crane(m,x+s*5.2,z,s,t,live);
 else if(k===9&&(n===3||n===5))clockTower(m,x+s*6.3,z,s,env);
 else if(k===10){
   if(n===3||n===5)ferris(m,x+s*16.5,z,s,t,live);
   if(live&&(n===4||n===7))fireworks(m,x+s*9,z,t)
 }else if(k===11){
   if(!live&&(n===3||n===6))observatory(m,x+s*14,z,s);
   if(live&&(n===1||n===4||n===5||n===7))antenna(m,X,z,s,t)
 }else if(k===12&&(n===1||n===3||n===4||n===6))mill(m,x+s*7.66,z,s,t,live);
 else if(!live&&k===13)cavern(m,i,r);
 else if(!live&&k===2&&(n===2||n===4||n===7)){
   for(let side of [-1,1])lockHouse(m,bank(z,side),z,side)
 }
}
function shoreline(m,k,i,j,s,x,z,r){
 const n=cellNumber(i),near=j===1&&landmarkSide(k,n)===s;
 const X=x+s*(4.4+r()*2.2);
 if(k===6){
   if(!(near&&(n===3||n===6)))tree(m,X,z,k,r);
   m.pole(x,z,.85,3.28,.14,wood);
   m.box(x-s*.49,4.16,z,1.37,.12,.19,iron);
   paperLamp(m,x-s*.84,3.47,z,0xff6060,1.16);
   for(let j=0;j<4;j++)m.cone(x+s*.34,.93,z+2+j,1.22+r(),.01,1.44,0x265060,6)
 }else if(k===7){
   if(near&&(n===3||n===5||n===1))return;
   crag(m,hillside(z,s,6.4,2.65),z,s,6.4,7+r()*13);
   if(j%2===0)snowPine(m,bank(z+3,s)+s*1.1,z+3,7+r()*8,r)
 }else if(k===8){
   if(!near)containers(m,X,z,s,r);
   if(j%2===0){
    m.pole(x,z,1.1,7,.14,iron);
    m.box(x,8.1,z,.33,.32,1.47,0x9ffffe);
    m.glow(x,8.1,z,0x70d7f0,4,.58)
   }
 }else if(k===10){
   if(j===1||j===4||r()>.67)stall(m,X,z,s,r);else pavilion(m,X,z,r);
   m.pole(x,z,1.1,5,.157,iron);
   if(j<4)stringLights(m,[x,6.1,z],[bank(z+12,s),6.1,z+12],1.11)
 }else if(k===11){
   for(let l=0;l<3;l++)m.cone(X,1,z+2.83*l,4.2,0,2.1+r()*4,0x31375a,8);
   if(!near&&j%2)pine(m,X,1,z,4.29+r()*4,r);
   if(j%2===0)lantern(m,x,1,z,0x80eaff)
 }else if(k===12){
   if(!near&&j===3&&r()<.64)house(m,X+s*3,1.44,z,8,7.9,5.4,s,r);
   else if(!near&&j===4&&(n!==2||s===-1))tree(m,X,z,4,r);
   for(let l=0;l<13;l++){
    const a=bank(z-6+l,s)+s*2.35;
    m.cone(a,1,z-6+l,1+r()*.8,.32,1.22+r(),l%2?0xa05c36:0xc7803c,5)
   }
 }else if(k===13){
   crag(m,x+s*5,z,s,6.54,21+r()*9,false);
   if((j+Number(s===1))%2===0)crystals(m,x+s*.74,.47,z,r)
 }else if(k===4||k===5){
   tree(m,X,z,k,r);
   if(k===5)waterlilies(m,x,z,s,r);
   else m.cone(x,.46,z,2.83,.4,1.88,0x53374b,6)
 }else if(k===2&&j===1&&[2,4,7].includes(n)||k===9&&landmarkSide(k,n)===s&&[3,5].includes(n)&&j<=1){
   lantern(m,x,1.1,z)
 }else return false;
 return true
}
function distantShore(m,i,k,j,s,x,z,r){
 if(k===13)return;
 if(k===7){
   if(j%2===0){
     const w=17+r()*11;
     crag(m,hillside(z,s,w,9+r()*12),z,s,w,29+r()*32)
   }
   return
 }
 if(k===8||k===9||k===2){
   if(j%2)return;
   const h=10+r()*15;
   m.box(x+s*7,h*.5,z,11,h,12,k===8?0x263346:0x493349);
   for(let y=4;y<h-1;y+=3){
     for(let l=-3;l<=3;l+=2)if(r()>.44)m.box(x+s*1.43,y,z+l,.25,1.27,1.14,k===8?0x91aaac:0xe79562)
   }
   return
 }
 if(k===12||k===6||k===10||k===11||k===4||k===5){
   if(j%2===0)crag(m,x+s*23,z,s,18.42,8+r()*15,false);
   return
 }
 if(r()<.82)pine(m,x+r()*s*6,1,z,7+14*r(),r);
 if(j%2===0)pine(m,x+s*13,1,z,15+12*r(),r)
}
function motes(m,b,t){
 const k=zone(b.z);
 if(![4,5,6,7,11,12,13].includes(k))return;
 const fade=ss(0,30,progress(b.z))*ss(REGION,REGION-34,progress(b.z));
 const r=rng(42+k),snow=k===7,leaves=k===4||k===6;
 for(let j=0;j<(snow?185:75);j++){
   let x=b.x+mod(r()*56-b.x+sin(t*.72+j)*1.33,56)-28;
   let z=b.z+mod(r()*72-b.z+t*.28,72)-36;
   const y=mod(r()*14-t*(snow?2.45:1.29),14);
   const v=fade*ss(32,12,hypot(b.x-x,b.z-z));
   if(v<.02)continue;
   if(leaves||snow){
    const d=(snow?.038:.092)*v;
    m.tri([x-d,y,z],[x+d*cos(j+t*2),y+d*sin(t*3+j),z+d],[x+d,y-d,z-d*.44],snow?0xd4e8ff:k===4?0xffab5a:0xffbfd6)
   }else if(k===13||k===11){
     m.glow(x,.18+.14*sin(t+j),z,0x48fff2,.29+.23*r(),v*(.65+.56*cos(j+t)))
   }else m.glow(x,.25+y*.28,z,0xffdf64,.41,v*(.8+.77*sin(t*1.55+j)))
 }
}
