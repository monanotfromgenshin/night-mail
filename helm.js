"use strict";
// Pixel art at a fixed logical scale. No browser fonts or antialiasing on instruments.
const ink='#100f21',black='#0c0e1c',gold='#e79455',ivory='#ffe9a4',peach='#ffc47d',bronze='#9e533d';
const glyphs={
 В:'1e11111e11111e',Д:'07090909091f11',И:'11111315191111',К:'11121418141211',Л:'07090909090911',Р:'1e11111e101010',
 У:'1111110f01010e',З:'0e11010601110e',Ы:'1111111d15151d',М:'111b1515111111',',':'00000000000604',
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',
 H:'1111111f111111',I:'0e04040404040e',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',
 O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',
 V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 0:'0e11111319110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',
 6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','-':'0000001f000000','.':'00000000000606',':':'00040400040400',
 Н:'1111111f111111',О:'0e11111111110e',Ч:'1111110f010101',А:'0e11111f111111',Я:'0f11110f050911',П:'1f111111111111',Т:'1f040404040404'
};
function pixels(g){
 const round=Math.round;
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))};
 function disk(x,y,a,b,c){
  a=round(a);b=round(b);x=round(x);y=round(y);
  for(let i=-b;i<=b;i++){
    let w=round(a*sqrt(1-i*i/(b+.18)/(b+.18)));
    rect(x-w,y+i,2*w+1,1,c)
  }
 }
 function line(x,y,X,Y,c,w=1){
  let n=max(1,Math.ceil(max(abs(X-x),abs(Y-y))));
  for(let i=0;i<=n;i++)rect(mix(x,X,i/n),mix(y,Y,i/n),w,w,c)
 }
 function label(x,y,s,c,k=1){
  x-=floor((s.length*6-1)*k/2);
  for(let l of s){
   let a=glyphs[l];
   if(a)for(let j=0;j<7;j++){
    let r=parseInt(a.slice(2*j,2*j+2),16);
    for(let i=0;i<5;i++)if(r&(16>>i))rect(x+i*k,y+j*k,k,k,typeof c==='string'?c:c[j])
   }
   x+=6*k
  }
 }
 function bevel(x,y,w,h,a,b,c){
  rect(x,y+2,w,h-4,a);rect(x+2,y,w-4,h,a);rect(x+2,y+2,w-4,h-4,b);
  rect(x+3,y+1,w-6,1,c)
 }
 function screw(x,y){
  disk(x,y,2,2,ink);rect(x-1,y-1,3,3,'#985444');rect(x-1,y,3,1,ink);rect(x-1,y-1,2,1,peach)
 }
 return {rect,disk,line,label,bevel,screw}
}
function layer(w,h){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function starboardLight(g,t,b,on){
 const {disk,rect,line,screw}=pixels(g);
 g.save();g.translate(550,-47);
 // A hand-forged bracket with a swivelling oil lamp.
 for(const [w,c] of [[6,ink],[3,'#765456'],[1,'#e1a96c']]){
   line(-36,111,-36,0,c,w);line(-36,0,-29,-7,c,w);
   line(-29,-7,-4,-7,c,w);line(-4,-7,0,-2,c,w);
   line(-36,24,-7,-7,c,w)
 }
 rect(-41,83,15,28,ink);rect(-39,84,11,26,bronze);screw(-34,88);screw(-34,106);
 disk(0,0,4,4,ink);disk(0,0,2,2,gold);
 g.rotate(.052*sin(2.16*t)+.024*sin(3.75*t)+b.roll*1.5);
 for(let s of [-1,1]){
   line(0,2,s*11,16,ink,3);line(0,2,s*11,16,'#c09265');
   line(s*11,16,s*11,29,ink,3);line(s*11,16,s*11,28,peach)
 }
 const flame=sin(8.7*t)+.5*sin(16.2*t);
 if(on){
   const halo=g.createRadialGradient(0,43,3,0,43,87+3*flame);
   halo.addColorStop(0,'#ffb347a6');halo.addColorStop(.4,'#ff803d44');halo.addColorStop(1,'#f1692300');
   rect(-100,-57,200,200,halo)
 }
 rect(-11,27,23,34,ink);rect(-9,29,19,29,on?'#fa8b36':'#253445');
 rect(-7,31,15,25,on?'#ffd477':'#395062');
 if(on){
   disk(0,48,5,8,'#fff5b0');disk(1,44+flame,3,8,'#fffbd9');
   rect(2,34+flame,2,6,'#fffbd9')
 }
 rect(-7,32,1,16,on?'#fffbd5':'#8ba4ac');rect(5,36,1,6,'#ffefb688');
 for(let s of [-1,1]){
   rect(s*13-1,24,3,38,ink);rect(s*13,28,1,28,bronze);
   line(s*9,30,-s*9,56,'#5b3736');
 }
 for(let [y,w,c] of [[13,7,ink],[16,5,bronze],[19,8,ink],[22,11,'#974535'],[25,15,ink],[27,14,'#bb5b38'],[56,13,ink],[59,15,'#983c31'],[62,15,ink],[65,13,'#c05b39'],[68,12,ink]]){
    rect(-w,y,w*2+1,3,c);if(c!==ink)rect(-w+1,y,min(w,9),1,peach)
 }
 rect(-5,54,10,3,ink);screw(0,63);
 g.restore()
}
function sideGear(g){
 const {disk,rect,line,screw}=pixels(g);
 // A life ring to port. The rope threads through coloured canvas bands.
 g.save();g.translate(-763,107);
 const ring=(x,y,r,w,c)=>{
   for(let i=0;i<395;i++){
     const a=i/395*TAU;
     rect(x+cos(a)*r,y+sin(a)*r,w,w,c)
   }
 };
 ring(-2,2,47,3,ink);ring(-1,-1,47,2,'#ac7651');
 ring(2,5,34,8,'#261525');
 for(let x=-44;x<=44;x++)for(let y=-44;y<=44;y++){
   const r=hypot(x,y);
   if(r<27||r>43)continue;
   const a=Math.atan2(y,x);
   const band=cos(4*a)<-.33;
   let light=clamp(1-abs(r-34)*.097-y*.006);
   const colors=band?['#80564b','#ba8869','#eab787','#ffebac']:['#802638','#ab3234','#dc4b37','#ff8050'];
   rect(x,y,1,1,r<28.4||r>42?ink:colors[floor(3.9*light)])
 }
 for(let n=0;n<4;n++){
   let x=32.4*sin(PI/4+PI*n*.5),y=32.4*cos(PI/4+PI*n*.5);
   line(x*.9,y*.9,x,y,ink,5);line(x*.9,y*.9,x,y,'#ebb16d',2)
 }
 g.restore();
 // Starboard mooring line and its brass cleat.
 g.save();g.translate(766,92);
 for(let i=0;i<6;i++){
   let x=-8+i*3+1.6*sin(i),y=-10+i*3.6;
   for(let pass=0;pass<3;pass++)for(let j=0;j<210;j++){
    const a=TAU*j/210;
    let X=x+cos(a)*24,Y=y+sin(a)*31+16;
    if(pass===0)rect(X-2,Y-2,6,6,ink);
    if(pass===1)rect(X-1,Y-1,4,4,'#a76544');
    if(pass===2)rect(X-1,Y-1,2,2,j%4?peach:'#b86e4c')
   }
 }
 for(let n=0;n<4;n++){
  rect(-19,-8+n*4,40,4,ink);rect(-18,-8+n*4,38,3,'#b1724a');rect(-17,-8+n*4,36,1,peach)
 }
 for(let s of [-1,1]){
   rect(8*s-3,-26,7,9,ink);rect(8*s-2,-25,4,7,'#a15e47')
 }
 rect(-25,-26,51,6,ink);rect(-23,-25,47,2,'#d7ad82');
 g.restore();
 for(let s of [-1,1]){
   for(let x of [593,916]){
     const y=x===593?69:87;
     rect(s*x-5,y,11,71,ink);rect(s*x-3,y+1,7,69,'#753c39');
     rect(s*x-3,y+1,1,69,'#c27d4a');screw(s*x,y+8);screw(s*x,y+61)
   }
   for(let x of [560,587]){
     disk(s*x,122,5,5,ink);disk(s*x,122,3,3,bronze);rect(s*x-2,120,3,1,peach)
   }
 }
 // Sailcloth saddlebag with a chart, letters and a pencil tucked into the fold.
 g.save();g.translate(944,92);
 for(let s of [-1,1]){
   const x=s*47;
   rect(x-6,-30,13,49,ink);rect(x-4,-28,9,47,'#864e3b');
   rect(x-4,-28,2,47,'#c78151');screw(x,-23)
 }
 rect(-63,-6,127,81,ink);rect(-60,-4,121,75,'#21404a');
 rect(-56,-36,79,61,ink);rect(-54,-34,75,58,'#b17f5b');
 rect(-52,-34,71,55,'#eed298');rect(-19,-34,3,48,'#d7aa74');
 for(let j=0;j<68;j++){
   let y=-20+6*sin(j*.1)+2*sin(j*.29);
   rect(-51+j,y,1,5,'#488493');rect(-51+j,y,1,1,'#77c1b2');
   if(j%5===0)rect(-51+j,y+2,2,1,'#fff6b8')
 }
 disk(-10,-24,3,3,'#b44334');rect(-38,-31,1,10,'#784036');rect(-41,-27,7,1,'#784036');
 for(let j=0;j<2;j++){
  const x=3+j*5,y=-14-j*6;
  rect(x,y,46,31,ink);rect(x+1,y+1,44,29,j?'#ffe9b7':'#ce915e');
  line(x+1,y+2,x+23,y+17,bronze);line(x+44,y+2,x+23,y+17,bronze);
  disk(x+23,y+16,4,4,'#b23a32')
 }
 line(58,-33,45,19,ink,6);line(59,-32,46,17,'#e58644',4);line(59,-31,46,17,ivory);
 rect(58,-37,6,6,'#efc37a');rect(60,-40,3,4,ink);
 rect(-60,9,121,56,'#316061');rect(-60,8,121,4,ink);rect(-58,10,116,2,'#78a489');
 for(let j=-54;j<56;j+=5)rect(j,15,3,1,'#acaa7a');
 for(let s of [-1,1]){
   rect(44*s-7,6,15,62,ink);rect(44*s-5,6,11,59,'#814938');
   rect(44*s-5,7,2,54,'#cd8153');rect(44*s-7,22,15,12,gold);rect(44*s-5,24,11,8,ink);screw(44*s,27)
 }
 rect(-25,22,51,26,ink);rect(-24,23,49,24,'#eac48b');
 pixels(g).label(0,28,tr('bag'),'#7e4137');rect(-17,39,34,1,bronze);
 g.restore()
}
function makeDash(charm=0){
 let art=layer(3200,290),g=art.getContext('2d');g.translate(1600,0);
 const {line,rect,disk,bevel,label,screw}=pixels(g);
 let r=rng(784);
 // Guard rails, varnished bow and port/starboard lamps.
 for(let s of [-1,1]){
  for(let i=0;i<32;i++){
    line(414*s,23+i,693*s,47+i,[ink,bronze,peach,gold,'#764044','#703642','#6f3440','#4f2739','#3a2234'][min(8,i)],2);
    line(693*s,47+i,1600*s,85+i,[ink,bronze,peach,gold,'#764044','#703642','#6f3440','#4f2739','#3a2234'][min(8,i)],2)
  }
  for(let x=195;x<1600;x++){
    let y=x<414?95-.235*(x-191):x<693?43+.12*(x-414):76+.042*(x-693);
    rect(x*s,y,1,235,ink);
    for(let i=0;i<10;i++){
     let yy=y+i*19;
     rect(x*s,yy+2,1,17,i<1?'#492137':i<2?'#341a2b':'#291529');
     rect(x*s,yy+2,1,1,i<1?bronze:'#472637')
    }
  }
  for(let x=478;x<1580;x+=176){
    let y=x<693?54+.086*(x-414):78+.042*(x-693);
    bevel(x*s-10,y-2,21,140,ink,'#402334','#95624d');
    rect(x*s-7,y+1,3,135,'#66323a');
    for(let d of [6,43,78])screw(x*s,y+d);
    line(x*s,y-30,(x-13)*s,y-15,ink,4);line(x*s,y-30,(x+13)*s,y-15,ink,4);
    rect(x*s-18,y-33,37,5,ink);rect(x*s-16,y-32,32,1,'#c9b2b1')
  }
  for(let [o,c] of [[4,ink],[2,'#645072'],[1,'#c9b2b1'],[0,'#1b1b38']]){
    line(62*s,48+o,194*s,36+o,c,2);line(194*s,36+o,410*s,61+o,c,2)
  }
  for(let a of [104,192,264]){
    let y=a===104?48:a===192?37:45;
    line(a*s,y+3,(a+19)*s,90,'#1a1930',5);line(a*s,y+4,(a+19)*s,90,'#b17f79',1)
  }
 }
 for(let y=47;y<120;y++){
   let x=Math.round(95+sqrt(y-47)*32);
   rect(-x,y,2*x,1,y<51?'#1e1930':y===51?'#dca16e':y<54?'#875047':y%11===1?'#382038':'#5b3340');
   for(let j=0;j<9;j++)rect(-x+4+r()*(2*x-23),y,3+r()*15,1,r()<.5?'#67383b':'#43283b')
 }
 for(let s of [-1,1]){
  line(7*s,52,10*s,83,ink,2);line(78*s,51,119*s,82,ink,2);
  bevel(145*s-9,52,18,8,ink,woodColor(s),s<0?'#ff8b79':'#8affdd');
  function woodColor(s){return s===1?'#26a9a0':'#b53848'}
 }
 rect(-10,43,20,3,'#2c2336');rect(-7,45,14,4,'#35273a');rect(-8,43,16,1,'#c5957c');
 for(let s of [-1,1]){
   for(let i=0;i<23;i++){
    line(191*s,76+i,415*s,23+i,[ink,bronze,peach,gold,'#764044','#703642','#6f3440','#4f2739','#3a2234'][min(8,i)],2)
   }
   line(268*s,68,400*s,36,'#aa634e',2)
 }
 sideGear(g);
 const bow=layer(art.width,art.height);
 bow.getContext('2d').drawImage(art,0,0);
 g.clearRect(-1600,0,3200,290);
 // Dashboard curves and inlaid wood grain.
 const top=x=>78+Math.round(.00014*x*x+max(0,abs(x)-462)**2*.0086);
 const bands=[ink,'#25182b','#934e41','#ed9c61','#925045','#773943','#6a3540','#5b3040','#50283a','#412337','#8c4940','#9c5449','#3b2338',ink,ink,'#73363c','#4f2434'];
 for(let x=-600;x<=600;x++){
   let y=top(x);
   if(y>290)continue;
   rect(x,y,1,290-y,'#3f2030');
   bands.forEach((v,j)=>rect(x,y+j,1,1,v))
 }
 for(let j=0;j<2800;j++){
   let x=r()*960-480;
   rect(x,top(x)+16+floor(r()*60),r()*38,1,['#562937','#472131','#321b2c'][j%3])
 }
 for(let x of [-280,-136,136,280]){rect(x,top(x)+16,2,85,ink);rect(x+2,top(x)+16,1,85,bronze);screw(x+7,top(x)+23)}
 for(let x of [-97,97]){
   let y=127;
   for(let [rad,c] of [[32,ink],[30,bronze],[29,'#e39a68'],[28,'#613440'],[26,black],[23,'#302335'],[22,'#171525']])disk(x,y,rad,rad,c);
   for(let s of [-1,1]){
     screw(x+s*25,y+21);screw(x+s*25,y-22)
   }
   if(x<0){
    for(let i=0;i<=30;i++){
     let a=mix(-2.28,2.28,i/30),sx=sin(a),sy=-cos(a),len=i%5?2:5;
     line(x+sx*21,y+sy*21,x+sx*(21-len),y+sy*(21-len),i>24?'#ff7352':i%5?gold:ivory)
    }
   }else{
    for(let j=0;j<32;j++){
      let a=j*PI/16;rect(x+sin(a)*21,y-cos(a)*21,1,j%4?1:2,j%4?gold:ivory)
    }
    label(x,y-17,'N',peach);label(x,y+11,'S',peach);label(x-15,y-3,'W',peach);label(x+15,y-3,'E',peach)
   }
 }
 bevel(-50,90,100,60,ink,'#231929','#8b4b42');
 bevel(-27,99,54,18,ink,'#121423','#54333c');
 for(let s of [-1,1])for(let i=0;i<3;i++)rect(33*s-5,101+i*5,10,2,black);
 // Shortwave receiver with metal grille and Bakelite knobs.
 bevel(150,101,119,51,black,'#312237',bronze);
 bevel(158,107,103,23,ink,'#0e1625','#765451');
 for(let n=0;n<3;n++)rect(179,135+n*4,61,2,black);
 for(let x of [165,254]){
   disk(x,140,9,9,ink);disk(x,139,7,7,'#8f5043');disk(x,138,6,6,'#392533');
   line(x,137,x+3,133,peach)
 }
 // Envelopes with a red wax seal in a brass pocket.
 for(let i=0;i<3;i++){
   let x=-259+i*9,y=115-i*5;
   rect(x-1,y-1,61,33,ink);rect(x,y,59,32,['#966952','#c88a5e','#f3c885'][i]);
   line(x,y+1,x+28,y+19,'#9b6151');line(x+58,y+1,x+28,y+19,'#9b6151');
   disk(x+28,y+17,4,4,'#b94138');rect(x+26,y+15,3,1,'#fa8860');
 }
 bevel(-266,130,103,32,ink,'#542838','#db8053');screw(-259,138);screw(-170,138);
 // Mug and dark coffee.
 const x=-171,y=53;
 disk(x+1,y+34,25,5,ink);
 if(charm===1){
   for(let i=0;i<27;i++){
     let k=floor(i*.69);
     rect(x-k,y+2+i,k+1,1,'#ffdea2');rect(x+1,y+2+i,k,1,'#cb8362')
   }
   for(let i=0;i<14;i++){
     rect(x-26+i,y+19+i,53-2*i,1,ink);
     if(i>1)rect(x-25+i,y+18+i,51-2*i,1,'#efae76');
   }
   for(let i=0;i<30;i++)rect(x-25+i,y+20+floor(i*.38),2,12-floor(i*.38),'#fff2c4');
   line(x+24,y+20,x+4,y+31,bronze);
   return {art,bow}
 }
 if(charm===2){
   for(let [X,Y,w,h] of [[x,y+5,8,18],[x-11,y+10,5,8],[x+10,y+6,5,8]]){
     disk(X,Y,w,h,ink);disk(X,Y,w-1,h-1,'#267270');disk(X-1,Y-1,w-3,h-2,'#63ae72');
     for(let i=-1;i<=1;i++)rect(X-2,Y+i*4,2,1,ivory)
   }
   disk(x-2,y-14,4,3,'#ea5478');rect(x-2,y-16,3,3,peach);
   rect(x-11,y+19,22,14,ink);rect(x-9,y+19,18,12,bronze);
   rect(x-7,y+20,7,10,'#da7951');rect(x-13,y+15,26,6,ink);rect(x-12,y+16,24,3,gold);
   return {art,bow}
 }
 disk(x-15,y+17,10,11,'#211930');disk(x-15,y+17,9,9,'#7c909c');disk(x-15,y+17,6,6,'#1a1729');
 rect(x-15,y,31,31,ink);disk(x,y+30,15,4,ink);disk(x,y+29,13,4,'#7e797e');
 rect(x-13,y+1,27,29,'#8b99a0');rect(x-11,y+2,19,29,'#dbbd99');rect(x-9,y+3,5,26,'#fee2ac');rect(x+10,y+3,3,26,'#56566b');
 disk(x,y,15,5,ink);disk(x,y,14,4,'#fbe1ad');disk(x,y,12,3,'#452134');
 rect(x-7,y+1,6,1,'#d58a59');
 // Tiny anchor on the enamel.
 disk(x+1,y+12,2,2,'#66374a');rect(x+1,y+12,1,11,'#66374a');rect(x-3,y+15,9,1,'#66374a');
 line(x-4,y+19,x+1,y+23,'#66374a');line(x+6,y+19,x+1,y+23,'#66374a');
 return {art,bow}
}
function makeWheel(){
 let canvas=layer(160,160),g=canvas.getContext('2d');g.translate(80,80);
 const {rect,disk,line,screw}=pixels(g);
 for(let n=0;n<3;n++){
   let a=[0,PI,PI/2][n];
   for(let r=9;r<67;r++){
    let x=cos(a)*r,y=sin(a)*r,u=sin(a),v=-cos(a),w=Math.round(7-r*.061);
    for(let j=-w;j<=w;j++)rect(x+u*j,y+v*j,2,2,abs(j)===w?ink:j===w-1?peach:j>=1?'#b67858':j>-3?'#74424a':'#342034')
   }
 }
 for(let i=-77;i<=77;i++)for(let j=-77;j<=77;j++){
    let d=hypot(i,j),a=Math.atan2(i,-j);
    if(d>76||d<59)continue;
    let rim=[ink,ink,'#975044','#582836','#632e38','#773337','#853d39','#904439','#ac503e','#a34a37','#964635','#ae533e','#be6a43','#df8a54','#f4ac6c','#84423a',ink,ink];
    let color=rim[floor(d-59)];
    if(cos(a*6)>.972&&d>60&&d<74)color=cos(a*6)>.985?d<68?'#805153':'#d99e69':ink;
    else if(d>61&&d<72&&cos(a*9+d*4.3)>.91)color='#693039';
    rect(i,j,1,1,color)
 }
 for(let [r,c] of [[20,ink],[17,bronze],[15,peach],[14,'#713e40'],[11,ink],[9,'#292035']])disk(0,0,r,r,c);
 for(let i=0;i<3;i++)screw(13*cos(i*TAU/3+.21),13*sin(i*TAU/3+.21));
 rect(-5,-4,11,8,gold);line(-5,-4,0,0,ink);line(5,-4,0,0,ink);
 return canvas
}
function tabby(g,t,awake){
 const {rect,disk,line}=pixels(g);
 let fur='#cf6036', light='#f79047',milk='#ffdd9b',mark='#893730',shadow='#6e3032';
 const breath=Math.round(.8*sin(2.15*t));
 disk(0,0,48,5,ink);
 g.save();g.translate(0,breath);
 disk(8,-14,34,18,ink);disk(9,-15,31,16,fur);disk(11,-18,27,13,light);
 for(let o of [-2,9,20]){
   let y=o===9?-30:-29;
   line(o,y,o-4,y+9,mark,4);line(o+1,y,o+4,y+6,mark,3);
   line(o-4,y+8,o-3,y+13,mark,2)
 }
 line(31,-24,37,-20,milk,2);line(23,-29,30,-26,milk,1);
 g.restore();
 let h=awake?-5:0;
 g.save();g.translate(-20,h);
 for(let s of [-1,1]){
    let X=17*s;
    for(let i=0;i<16;i++){
      let x=X-s*i*.32, w=2+floor(i*.66);
      rect(x-w,-35+i,2*w+1,1,ink);
      if(i>=3)rect(x-w+2,-35+i,2*w-3,1,light);
      if(i>6)rect(x-w+5,-35+i,2*w-9,1,'#ac4340')
    }
 }
 disk(0,-16,21,14,ink);disk(0,-16,19,13,light);disk(0,-11,16,8,milk);
 for(let x of [-6,0,6])line(x-1,-28,x*.68-1,x===0?-20:-23,mark,3);
 for(let s of [-1,1]){
  line(17*s,-18,13*s,-17,mark,2);
  if(awake&&mod(t,3.8)>.2){
    disk(s*8,-15,2,3,ink);rect(s*8,-17,1,1,milk)
  }else{
    rect(s*8-3,-14,7,2,ink);rect(s*11,-15,2,1,ink)
  }
  rect(s*14-3,-11,6,2,'#f58764');line(s*14,-10,s*24,-12,'#ffc075');line(s*14,-9,s*22,-7,'#ffc075')
 }
 rect(-2,-11,5,2,mark);rect(-1,-9,3,1,mark);
 g.restore();
 for(let x of [-27,-15]){
   disk(x,-3,7,4,shadow);disk(x,-4,6,3,milk);rect(x-1,-4,1,3,'#e69b68')
 }
 for(let j=0;j<29;j++){
  let a=j*.061+.1,x=6+32*cos(a),y=-15+11*sin(a);
  disk(x,y,6,5,shadow);disk(x,y-1,6,4,j>23?milk:j%10<4?mark:fur)
 }
}
// All glass geometry, including the sweep, lives in the same 360-unit
// coordinate system as the boat. Free look only changes its projection.
class Windscreen{
 constructor(){
   this.drops=[];this.angle=-1.542;this.phase=0;this.pivot={x:0,y:78};
 }
 paint(g,dt,b,env,k){
   const r=env.rain;
   const {line,disk,rect,screw}=pixels(g);
   const prev=this.angle;
   const wet=r>.04;
   if(wet)this.phase+=dt*(2.18+1.22*r);
   else this.phase=0;
   const angle=this.angle=damp(prev,wet?-1.24*cos(this.phase):-1.542,wet?30:7,dt),length=211;
   const lo=min(prev,angle)-.022,hi=max(prev,angle)+.022;
   const {x,y}=this.pivot;
   g.save();g.translate(x,y);
   const tall=max(319,g.canvas.height/k),top=256+tall*.196;
   // The metal channels meet the side rails. The glass is clear in fair weather.
   for(const s of [-1,1]){
     line(s*256,1,s*top,-tall,ink,3);
     line(s*256+1,1,s*top+1,-tall,'#785759');
     line(s*253,-2,s*(top-3),-tall,'#dfecfd49');
     rect(s*256-4,-9,11,10,ink);rect(s*256-3,-8,9,2,bronze);
     screw(s*256,-4)
   }
   g.beginPath();g.moveTo(-256,1);g.lineTo(-top,-tall);
   g.lineTo(top,-tall);g.lineTo(256,1);g.closePath();g.clip();
   for(let i=0;i<floor(112*r*dt+Math.random());i++){
     this.drops.push({x:(Math.random()*2-1)*top,y:-tall*Math.random(),s:Math.random()>.8?2:1,life:2+Math.random()*3})
   }
   for(let i=this.drops.length-1;i>=0;i--){
     const d=this.drops[i];d.life-=dt;d.y+=dt*(2+d.s**3);d.x-=b.turn*dt*4;
     const distance=hypot(d.x,d.y),theta=Math.atan2(d.x,-d.y);
     if(d.life<=0||d.y>0||(distance>length*.26&&distance<length+1&&theta>=lo&&theta<=hi)){
       this.drops.splice(i,1);continue
     }
     rect(d.x,d.y,d.s,d.s+1,'#1017358c');rect(d.x,d.y+d.s,d.s,1,'#ebf3ff98')
   }
   const a=sin(angle),c=-cos(angle);
   const arm=(from,to,n,color,w=1)=>line(a*from-c*n,c*from+a*n,a*to-c*n,c*to+a*n,color,w);
   arm(0,144,-1,'#161426',3);arm(5,138,0,'#705a60');
   arm(55,length,-1,'#0c1020',3);arm(61,205,1,'#424257');
   arm(110,157,-2,'#262135',4);arm(118,153,-2,'#726577');
   disk(a*132,c*132,3,3,ink);rect(a*132-1,c*132-1,2,1,'#8e7970');
   disk(0,0,9,7,ink);disk(0,-1,6,5,'#433443');screw(0,-3);
   g.restore()
 }
}
class Helm{
 constructor(canvas){
  this.canvas=canvas;this.g=canvas.getContext('2d');this.charm=0;this.lang=ui.index;this.panel=makeDash();this.wheel=makeWheel();this.particles=[];
  this.windshield=new Windscreen()
 }
 resize(w,h){
   this.canvas.width=w;this.canvas.height=h;
   this.g.imageSmoothingEnabled=false
 }
 basis(cam){
  const {width:w,height:h}=this.canvas,k=min(h/360,w/435);
  const x=w*.5-cam.look*366*k;
  const y=h-154*k+cam.tilt*h+(cam.boarding||0)*h*.48;
  return {x:Math.round(x),y:Math.round(y),k}
 }
 project(cam,x,y){
   const p=this.basis(cam);return {x:p.x+x*p.k,y:p.y+y*p.k}
 }
 local(cam,x,y){
   const p=this.basis(cam);return {x:(x-p.x)/p.k,y:(y-p.y)/p.k}
 }
 paint(dt,b,cam,env,state,letters=0){
  const g=this.g,{width:w,height:h}=this.canvas;
  const {rect,line,disk,label,bevel}=pixels(g);
  let t=env.t;
  g.clearRect(0,0,w,h);
  const {x:cx,y:cy,k}=this.basis(cam);
  if(cam.boarding>=1)return;
  if(env.rain>.01){
   for(let i=0;i<env.rain*w*.17;i++){
    let u=Math.random()*w,v=Math.random()*h;
    line(u,v,u-2-b.turn*2,v+5+Math.random()*4,'#c7e4ff55')
   }
  }
  // Spray rolls past the rails on the outside of a hard turn.
  let spray=this.particles;
   for(let i=0;i<floor(dt*b.splash*b.splash*215+Math.random());i++){
    let s=Math.random()<.5+b.roll*1.25?-1:1;
    spray.push({x:s*(157+Math.random()*155),y:59,dx:s*(23+Math.random()*110),dy:-Math.random()*(117+79*b.splash)*(1-s*b.roll*2),life:.44})
  }
  g.save();g.translate(Math.round(cx),Math.round(cy));g.scale(k,k);
  for(let a of spray){
    a.x+=a.dx*dt;a.y+=a.dy*dt;a.dy+=420*dt;a.life-=dt;
    rect(a.x,a.y,1+Math.random()*2,1+Math.random()*2,'#dbf9ffd9')
  }
  this.particles=spray.filter(p=>p.life>0);
  {
   if(this.charm!==state.charm||this.lang!==ui.index){
     this.lang=ui.index;this.charm=state.charm;this.panel=makeDash(this.charm)
   }
   g.drawImage(this.panel.bow,-1600,0);
   if(cx+449*k<w)starboardLight(g,t,b,state.lamp);
   this.windshield.paint(g,dt,b,env,k);
   g.drawImage(this.panel.art,-1600,0);
  // Steam trails and sleeping passenger.
  if(!state.charm)for(let j=0;j<3;j++)for(let i=0;i<28;i++){
    let a=mod(i+t*13+j*6,28);
    g.globalAlpha=(1-a/28)*(.2+.12*sin(a*.6+t));
    rect(-178+6*j+3*cos(t*2+a*.28+j)+b.roll*a,47-a,2.2,1.5,'#fff0cc')
  }
  g.globalAlpha=1;
  g.save();g.translate(183,86);tabby(g,t,env.awake>0||mod(t,48)>44);g.restore();
  const speed=Math.round(b.speed*3.6),a=2.28*(speed/32.5-1);
  line(-97,127,-97+19*sin(a),127-19*cos(a),'#ff5537',2);
  disk(-97,127,3,3,bronze);label(-97,134,String(speed),ivory);
  let an=-b.heading;
  for(let j of [-1,1])line(97,127,97+j*10*sin(an),127-j*10*cos(an),j<0?ivory:'#ff5f47',2);
  disk(97,127,2,2,bronze);
  label(0,105,env.hour,b.engine?['#ffa551','#6bffca','#e8a1ff'][state.bulb]:'#985a41');
  for(let i=0;i<9;i++)rect(-17+i*4,122,3,4,i<b.rpm*9?['#ffa551','#6bffca','#e8a1ff'][state.bulb]:'#542d38');
  const channel=state.radio;
  // Enamel mileage plate on the mail pocket, visible even with the HUD hidden.
  bevel(-253,134,77,16,ink,'#251824','#b47648');
  rect(-249,139,9,6,gold);line(-249,139,-245,142,ink);line(-245,142,-241,139,ink);
  const count=String(letters).padStart(2,'0');
  label(-230,138,letters>999?'999':count,ivory);
  rect(-218,138,1,8,'#95513d');
  const km=b.distance/1000;
  label(-197,138,km.toFixed(km<9.995?2:km<99.95?1:0).replace('.',ui.decimal)+tr('km').toUpperCase(),peach);
  if(b.pilot||b.cruise){
    bevel(-139,83,49,13,ink,'#262234',bronze);
    label(-114,86,tr(b.pilot?'auto':'cruise'),'#7bf3c1')
  }
  label(209,112,['MELLOW JAZZ','LO-FI  98.6','NIGHT AIR',tr('off')][channel],channel===3?'#807874':'#80ecc9');
  for(let i=0;i<45;i++){
    rect(165+i*2,122,1,i%5?2:4,'#3a796d')
  }
  if(channel<3)rect(176+channel*32,121,2,6,'#fc985b');
  g.translate(0,147);g.rotate(b.rudder*.95);g.drawImage(this.wheel,-70,-70,140,140);
  }
  g.restore()
 }
}
