"use strict";
// Signed RGB offsets and local sky effects blend continuously at the
// waterways between regions. Weather stays independent of the landscape.
const skies=[
 [0,0,0],[-.07,.03,-.05],[-.04,-.05,-.13],[-.01,.02,.08],[.14,.015,-.09],
 [-.096,.055,-.05],[.158,-.029,.018],[-.03,.12,.135],[.042,.018,-.115],
 [.088,-.03,-.044],[.11,-.041,.071],[-.105,-.077,-.027],[.145,.052,-.11],[-.19,-.245,-.31]
];
function landscape(z){
 const k=zone(z),u=transition(z),old=u<1?zone(z-REGION):k;
 const weight=id=>mix(Number(id===old),Number(id===k),u);
 return {tint:skies[k].map((v,i)=>mix(skies[old][i],v,u)),grotto:weight(13),cosmos:weight(11),ice:weight(7)}
}
const common=`#version 300 es
precision highp float;
uniform vec2 size,dir;
uniform float time,lens,mirror,day,fog,rain,polar;
uniform vec3 eye,area;
uniform float grotto,cosmos,ice,opening;
vec3 haze(){
 return mix(mix(vec3(.33,.39,.66)+area,vec3(.98,.65,.59)+area*.44,day),vec3(.38,.47,.61)+day*.25,fog*.92+rain*.08);
}
`;
const full=common+`
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const noiseGL=`
float hash(vec2 p){
 vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 a+=dot(a,a.yzx+33.33);
 return fract((a.x+a.y)*a.z);
}
float noise(vec2 p) {
 vec2 b=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);
}
vec3 world(vec2 p){
 p.x*=size.x/size.y;
 return vec3(p.x*dir.y+dir.x*lens,p.y,dir.y*lens-p.x*dir.x);
}
`;
const sky=common+noiseGL+`
in vec2 uv;
out vec4 frag;
float stars(vec2 p,float seed){
 vec2 cell=floor(p);
 float s=hash(cell+seed);
 vec2 d=abs(fract(p)-.14-.72*vec2(hash(cell),hash(cell+5.33)));
 float a=1.-smoothstep(.004,.052,length(d));
 if(s>.98)a+=max(0.,1.-min(d.x,d.y)*48.)*max(0.,1.-max(d.x,d.y)*6.);
 return a*step(.49,s)*(.59+.27*sin(time*1.6+s*71.)+.24*hash(cell+7.));
}
void main() {
 vec3 w=normalize(world(uv-.5));
 w.y=abs(w.y);
 float h=w.y;
 vec2 p=vec2(atan(w.x,w.z),asin(h));
 vec3 top=mix(vec3(.037,.045,.18),vec3(.19,.42,.71),day);
 vec3 mid=mix(vec3(.17,.22,.52),vec3(.73,.58,.77),day);
 vec3 low=mix(vec3(.71,.42,.64),vec3(1.,.79,.52),day);
 vec3 c=mix(top,mid,exp(-h*4.4));
 c=mix(c,low,exp(-h*12.));
 c+=area*(.22+.73*exp(-h*3.1))*(1.-day*.57);
 vec2 m=vec2(.19+.121*opening*smoothstep(.43,1.,size.x/size.y),.281-.062*opening);
 float d=distance(p,m);
 float veil=noise(p*vec2(3.,7.)-time*.003);
 float star=(stars(p*32.,4.)*.64+stars(p*17.,88.))*smoothstep(.045,.31,h);
 c+=vec3(.83,.88,1.)*(star+cosmos*stars(p*53.,12.)*.86)*(1.-day);
 float band=exp(-abs(p.y-p.x*.27-.25)*6.)*noise(p*6.)*cosmos;
 c+=vec3(.26,.18,.5)*band*(1.-day);
 float a=sin(6.*p.x+time*.12+veil*3.)*.063+sin(11.*p.x-time*.2)*.032+.32;
 float aur=exp(-abs(h-a)*13.)*(.46+.47*noise(vec2(p.x*107.,time*.1)));
 c+=mix(vec3(.04,.77,.57),vec3(.43,.11,.73),smoothstep(.19,.44,h))*aur*polar;
 vec2 q=vec2(p.x-time*.003,p.y)*vec2(3.2,24.);
 float n=noise(q)*.55+.28*noise(q*2.35)+.17*noise(q*4.8);
 float sh=step(.57,n)*.34+step(.63,n)*.43;
 vec3 cloud=mix(vec3(.45,.32,.6),vec3(.095,.12,.32),smoothstep(.08,.38,h))+day*vec3(.39,.29,.19);
 cloud+=step(n,.62)*vec3(.19,.1,.11);
 c=mix(c,cloud,sh*smoothstep(.03,.16,h)*(.98-.6*smoothstep(.2,.6,h)));
 vec3 light=mix(vec3(1.,.924,.73),vec3(1.,.84,.5),day);
 c+=vec3(.24,.34,.44)*exp(-d*7.)+light*.33*exp(-abs(d-.045)*54.);
 if(d<.047){
    float cr=noise(floor((p-m)*270.)*.34);
    c=light+vec3(.085)-vec3(.07,.085,.12)*step(.57,cr)-.08*step(.72,cr);
 }
 // Shooting star. Mirrored by the same sky pass as the stars.
 float k=mod(time+3.,mix(22.,6.,cosmos));
 vec2 tail=p-vec2(-.54+.54*k,.49-.22*k);
 c+=vec3(.66,.8,1.)*(1.-smoothstep(.0,.003,abs(tail.y+tail.x*.407)))*smoothstep(-.22,0.,tail.x)*step(tail.x,.0)*(1.-smoothstep(.36,.83,k))*(1.-day);
 float mountain=.035+noise(vec2(p.x*8.,10.))*.115+noise(vec2(p.x*29.,3.))*.037+noise(vec2(p.x*80.,8.))*.014;
 if(h<mountain)c=mix(haze(),vec3(.174,.19,.41)+day*.21,h*4.5);
 float forest=.025+.05*noise(vec2(p.x*11.+2.,8.))+.023*noise(vec2(p.x*160.,9.));
 if(h<forest)c=mix(haze(),vec3(.08,.113,.254)+day*.16,.57);
 c=mix(c,haze(),clamp(fog*(1.-smoothstep(.0,.6,h))+.55*rain,0.,.94));
 frag=vec4(c,1.);
}`;
const geom=common+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 color;
layout(location=2) in vec3 info;
out vec3 tint;
out vec2 disc;
out float shine;
out vec3 local;
void main(){
 vec3 p=position*vec3(1,mirror,1)-eye;
 local=position;
 float z=dot(dir,p.xz);
 float x=dot(vec2(dir.y,-dir.x),p.xz);
 vec2 plane=vec2(x,p.y);
 disc=info.xy;
 shine=info.z;
 if(shine>0.)plane+=disc*shine;
 plane.x*=size.y/size.x;
 gl_Position=vec4(plane*(2.*lens),1.00045*z-.24,z);
 float dist=length(p);
 float lit=step(.85,max(color.r,max(color.g,color.b)));
 float mist=1.-exp(-dist*(.0045+.025*fog+.004*rain)*(.94-lit*.65));
 mist=mix(mist,1.,smoothstep(149.,221.,dist));
 float sun=day*(1.-grotto*.89);
 vec3 base=mix(color*(1.+sun*.53)+sun*vec3(.115,.069,.056),color*(1.-sun*.17),lit);
 tint=mix(base,haze(),mist);
 if(shine>0.)tint=color*(1.-mist)*(1.-sun*.78);
}`;
const matte=common+`
in vec3 tint;
in vec3 local;
out vec4 frag;
void main(){
 if(local.y<0.)discard;
 vec3 col=tint;
 float d=distance(eye,local);
 if(d<70.&&max(col.r,col.g)<.72){
   vec2 px=floor(vec2(local.x+local.z,local.y)*9.);
   float n=fract(52.982*fract(dot(px,vec2(.06711056,.00583715))));
   float seam=step(.93,fract(local.y*2.7));
   col*=1.+(.085*(n-.5)-.082*seam)*(1.-smoothstep(26.,70.,d));
 }
 frag=vec4(col,1.);
}
`;
const halo=common+`
in vec3 tint;
in vec2 disc;
out vec4 frag;
void main(){
 float r=length(disc);
 float a=max(0.,exp(-r*4.6)-.012)+.23*exp(-abs(disc.y)*90.-abs(disc.x)*3.3);
 frag=vec4(a*tint,0.);
}`;
const water=common+noiseGL+`
in vec2 uv;
out vec4 frag;
uniform sampler2D reflection;
uniform float speed,slip;
uniform vec2 heading;
uniform int boatCount;
uniform vec4 hull[2],motion[2],track[2];
uniform vec4 rings[2];
// Each wake is evaluated in metres on the water surface. The two outward
// wave trains follow the path already travelled by the vessel.
vec3 wash(vec2 p,float chop,float n,float grain){
 vec3 outflow=vec3(0.);
 for(int i=0;i<boatCount;i++){
   vec4 ship=hull[i],vel=motion[i],path=track[i];
   vec2 r=p-ship.xy;
   if(r.y< -11.||r.y>56.||abs(r.x)>48.)continue;
   float axial=dot(r,vel.xy);
   float lateral=dot(r,vec2(vel.y,-vel.x));
   float z=max(0.,r.y);
   float line=mix(ship.x,path.x,clamp(z/10.,0.,1.));
   line=mix(line,path.y,clamp((z-10.)/14.,0.,1.));
   line=mix(line,path.z,clamp((z-24.)/16.,0.,1.));
   line=mix(line,path.w,clamp((z-40.)/17.,0.,1.));
   float bend=smoothstep(3.,10.,z);
   float along=mix(axial,z/max(vel.y,.82),bend);
   float across=mix(lateral,(p.x-line)*vel.y,bend);
   float bow=along+ship.w;
   float stern=along-ship.w;
   if(bow<-.55||along>55.)continue;
   float flow=clamp(vel.z*.168,.54,1.35);
   float d=max(0.,stern);
   float x=abs(across);
   float width=ship.z*smoothstep(-1.,ship.w*.83,bow)+max(0.,along+1.)*.28;
   if(x>width+5.)continue;
   float life=1.-smoothstep(3.,32.+15.*flow,d);
   float wiggle=(n*.39+chop*.55+grain*.23)*(.56+.035*d);
   float edge=x-width+wiggle;
   float rib=sin(5.*edge+along*.48-3.1*time+sin(2.15*along-4.*time));
   float wedge=1.-smoothstep(.0,.56+d*.053,abs(edge));
   float echo=1.-smoothstep(0.,.5+d*.055,abs(edge+1.23+d*.06));
   float jet=smoothstep(-1.55,1.,stern)*(1.-smoothstep(.12,ship.z*.84+.137*d,x+wiggle));
   float breaker=smoothstep(-.4,.74,bow)*(wedge+.39*echo);
   float aft=jet*(1.-smoothstep(0.,18.*flow,d));
   float ripples=sin(d*3.1-time*4.8+.7*x+1.8*chop);
   float energy=life*vel.w*(.53+.47*flow);
   float bubbles=smoothstep(-.28,.49,grain*.97+chop*.9+.3*n+.18*rib);
   float foam=energy*(breaker*(.18+.82*bubbles)+aft*(.22+.92*bubbles));
   outflow.xy+=energy*vec2(sign(across)*breaker*rib,breaker*rib+jet*ripples)*.027;
   outflow.z+=foam;
 }
 for(int j=0;j<2;j++){
   if(rings[j].w<=0.)continue;
   float d=distance(p,rings[j].xy)-rings[j].z+chop*.16;
   float energy=rings[j].w*(1.-smoothstep(.0,.24,abs(d)));
   outflow.y+=energy*.043;
   outflow.z+=energy*(.48+grain*.67);
 }
 return outflow;
}
void main(){
 if(uv.y>=.5){frag=texture(reflection,uv);return;}
 vec3 ray=world(uv-.5);
 float scale=eye.y/max(.0001,-ray.y);
 vec2 pos=ray.xz*scale;
 float dist=length(pos);
 vec2 v=pos/dist, right=vec2(v.y,-v.x);
 vec2 p=eye.xz+pos;
 float t=time;
 float n=noise(p*1.82+vec2(t*.54,-t*.58))-.5;
 float wave=noise(p*.71+vec2(-t*.4,t*.14))-.5;
 float fine=noise(p*5.1+vec2(-t*.61,-t*.46))-.5;
 float ripple=(n*.58+wave*.81+fine*.34);
 float horizon=smoothstep(.0,.06,.5-uv.y);
 float amp=(.55+1.6*min(.36,.5-uv.y))*horizon*(1.+rain*.7);
 vec3 wake=wash(p,ripple,n,fine);
 vec2 offset=vec2(.022*(n+wave*.47),.109*ripple)*amp+wake.xy;
 vec2 sampleUV=uv+offset;
 sampleUV.y=min(sampleUV.y,.497);
 vec3 ref=texture(reflection,sampleUV).rgb;
 // Break bright reflected pixels into glints, leaving dark troughs between them.
 vec3 neighbor=texture(reflection,sampleUV-vec2(.001,.043*amp)).rgb;
 ref=max(ref,neighbor*(.34+.5*smoothstep(.03,.46,fine)));
 float sparkle=smoothstep(.66,.94,max(ref.r,max(ref.g,ref.b)));
 float deep=smoothstep(.0,.36,.5-uv.y);
 vec3 base=mix(vec3(.045,.14,.245),vec3(.16,.33,.46),day);
 vec3 c=mix(ref*vec3(.88,.93,1.),base,clamp(.17+.5*deep-.65*sparkle,.0,.78));
 c+=vec3(.063,.12,.15)*(wave+n*.4)*horizon;
 float crest=smoothstep(.28,.61,ripple+fine*.33);
 c+=vec3(.18,.31,.36)*crest*horizon*(.65+deep);
 float glint=dot(v,normalize(vec2(tan(.19+.121*opening*smoothstep(.43,1.,size.x/size.y)),1.)));
 c+=vec3(.69,.66,.48)*smoothstep(.986,1.,glint)*smoothstep(.30,.58,ripple+fine*.56)*horizon*(1.-grotto);
 c+=area*.19*horizon+ice*vec3(.015,.083,.086)*deep;
 c+=grotto*(vec3(.018,.064,.061)+vec3(.02,.84,.61)*smoothstep(.16,.76,ripple+fine*.65))*horizon;
 c*=1.-.21*deep;
 c+=vec3(.19,.29,.38)*rain*smoothstep(.39,.49,fine)*horizon;
 // A cone of lamplight and displaced whitecaps just ahead of the bow.
 c=mix(c,vec3(.69,.88,1.)+day*.085,clamp(wake.z,0.,.92));
 float f=dot(heading,pos),x=dot(pos,vec2(heading.y,-heading.x));
 float lamp=exp(-abs(x)*1.1/max(1.,f*.26))*exp(-dist*.16);
 c+=vec3(.28,.15,.046)*lamp*(.7+wave);
 float foam=(1.-smoothstep(3.,7.,f))*speed*smoothstep(1.3,2.5,abs(x+slip*.1)+ripple*1.6)*(1.-smoothstep(3.,6.,abs(x)))*(1.-smoothstep(7.,23.,-f));
 c+=vec3(.47,.79,.91)*foam*smoothstep(.07,.54,n+fine);
 frag=vec4(c,1.);
}`;
const finish=common+`
in vec2 uv;
out vec4 frag;
uniform sampler2D picture;
uniform float roll,shift,zoom,flash;
void main(){
 vec2 q=uv-.5;
 float ar=size.x/size.y;
 q.y-=shift;
 q.x*=ar;
 float c=cos(roll),s=sin(roll);
 q=mat2(c,s,-s,c)*q;
 q.x/=ar;
 vec2 p=q/zoom+.5;
 vec3 col=textureLod(picture,p,0.).rgb;
 vec3 soft=textureLod(picture,p,2.4).rgb;
 vec3 broad=textureLod(picture,p,4.2).rgb;
 col+=(max(soft-.45,0.)*.29+max(broad-.35,0.)*.17)*(1.-.81*day);
 col+=flash*vec3(.57,.74,.98);
 col*=1.08-.085*day-.32*dot(uv-.5,uv-.5);
 frag=vec4(col,1.);
}`;
class Renderer{
 constructor(canvas){
  const gl=this.gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:false});
  if(!gl)throw Error('Для плавания нужен WebGL 2. Включите аппаратное ускорение в браузере.');
  function compile(v,f){
    let p=gl.createProgram();
    function attach(type,source){
      let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);gl.deleteShader(s)
    }
    attach(gl.VERTEX_SHADER,v);attach(gl.FRAGMENT_SHADER,f);gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
    const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      let name=gl.getActiveUniform(p,i).name;u[name]=gl.getUniformLocation(p,name)
    }
    return {p,u}
  }
  this.sky=compile(full,sky);this.mat=compile(geom,matte);this.light=compile(geom,halo);
  this.river=compile(full,water);this.fx=compile(full,finish);
  this.dynamic=this.allocate();this.cache=new Map();
  gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,1);
 }
 resize(w,h){
  const gl=this.gl;
  gl.canvas.width=w;gl.canvas.height=h;
  const frame=(prev,mips)=>{
    if(prev){gl.deleteFramebuffer(prev.f);gl.deleteTexture(prev.tex);gl.deleteRenderbuffer(prev.depth)}
    let f=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mips?gl.NEAREST_MIPMAP_NEAREST:gl.NEAREST);
    for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,gl.CLAMP_TO_EDGE);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    return {f,tex,depth}
  };
  this.a=frame(this.a,false);this.b=frame(this.b,true);
  gl.viewport(0,0,w,h);
 }
 allocate(){
  const gl=this.gl;let vao=gl.createVertexArray(),buf=gl.createBuffer();
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}
  gl.bindVertexArray(null);return {buf,vao}
 }
 upload(mesh,b,live=false){
  let gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);
  b.count=mesh.v.length/9;b.glows=mesh.g.length/9;
  let data=new Float32Array(mesh.v.length+mesh.g.length);
  data.set(mesh.v);data.set(mesh.g,mesh.v.length);
  gl.bufferData(gl.ARRAY_BUFFER,data,live?gl.STREAM_DRAW:gl.STATIC_DRAW);return b
 }
 draw(cam,clock,scene){
  let gl=this.gl, ix=floor(cam.z/CELL),list=[],temporary=[];
  if(!cam.postcard)for(const [i,b] of this.cache)if(abs(ix-i)>5){
    gl.deleteBuffer(b.buf);gl.deleteVertexArray(b.vao);this.cache.delete(i)
  }
  for(let i=ix-4;i<=ix+4;i++){
    // Exclude geometry wholly behind the camera from both water and main passes.
    const mid=i*CELL+CELL*.5,dx=center(mid)-cam.x,dz=mid-cam.z;
    const near=dx*sin(cam.yaw)+dz*cos(cam.yaw);
    const visible=near+abs(sin(cam.yaw))*(radius(mid)+84)+abs(cos(cam.yaw))*37>0;
    if(!visible&&cam.postcard)continue;
    let b=this.cache.get(i);
    if(!b){
      b=this.upload(chunk(i),this.allocate());
      if(cam.postcard)temporary.push(b);
      else this.cache.set(i,b)
    }
    if(visible)list.push(b)
  }
  list.push(this.upload(scene,this.dynamic,true));
  const land=landscape(cam.z);
  const program=({p,u},flip=1)=>{
    gl.useProgram(p);
    const params={time:clock.t,day:clock.day,polar:max(clock.polar,land.cosmos*.82+land.ice*.31),rain:clock.rain,fog:clock.fog,flash:clock.flash,
      grotto:land.grotto,ice:land.ice,cosmos:land.cosmos,opening:cam.boarding||0,
      mirror:flip,lens:cam.focal/cam.zoom,shift:cam.shift,roll:cam.roll,zoom:cam.zoom,speed:cam.speed/16,slip:cam.slip};
    for(let k in params)if(u[k])gl.uniform1f(u[k],params[k]);
    if(u.area)gl.uniform3fv(u.area,land.tint);
    if(u.size)gl.uniform2f(u.size,gl.canvas.width,gl.canvas.height);
    if(u.dir)gl.uniform2f(u.dir,sin(cam.yaw),cos(cam.yaw));
    if(u.heading){
      const angle=cam.heading??cam.yaw;
      gl.uniform2f(u.heading,sin(angle),cos(angle));
      const craft=(scene.wakes||[]).filter(b=>abs(b.z-cam.z)<191).slice(0,2);
      gl.uniform1i(u.boatCount,craft.length);
      if(craft.length){
       gl.uniform4fv(u['hull[0]'],craft.flatMap(b=>[b.x,b.z,b.beam,b.half]));
       gl.uniform4fv(u['motion[0]'],craft.flatMap(b=>[b.s,b.c,b.speed,b.wash]));
       gl.uniform4fv(u['track[0]'],craft.flatMap(b=>b.trail))
      }
      gl.uniform4fv(u['rings[0]'],scene.rings||[0,0,0,0,0,0,0,0])
    }
    if(u.eye)gl.uniform3f(u.eye,cam.x,cam.y,cam.z)
  };
  const page=(frame,shader,source)=>{
    gl.bindFramebuffer(gl.FRAMEBUFFER,frame?frame.f:null);gl.disable(gl.DEPTH_TEST);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.bindTexture(gl.TEXTURE_2D,source?source.tex:null);
    program(shader);gl.drawArrays(gl.TRIANGLES,0,3)
  };
  const drawMesh=mirror=>{
    gl.enable(gl.DEPTH_TEST);program(this.mat,mirror);
    for(const b of list){gl.bindVertexArray(b.vao);gl.drawArrays(gl.TRIANGLES,0,b.count)}
    gl.enable(gl.BLEND);gl.depthMask(false);program(this.light,mirror);
    for(const b of list){gl.bindVertexArray(b.vao);gl.drawArrays(gl.TRIANGLES,b.count,b.glows)}
    gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)
  };
  page(this.a,this.sky);drawMesh(-1);
  page(this.b,this.river,this.a);drawMesh(1);
  gl.bindTexture(gl.TEXTURE_2D,this.b.tex);gl.generateMipmap(gl.TEXTURE_2D);
  page(null,this.fx,this.b);
  for(const b of temporary){gl.deleteBuffer(b.buf);gl.deleteVertexArray(b.vao)}
 }
}
