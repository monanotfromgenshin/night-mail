"""Inspect every hull and its bow and stern water effects in real WebGL."""
until("ready")
tap('KeyW')
until("cam.boarding===0")
size(960,540)
js("paused=true; document.body.classList.add('cinematic'); state.quality=1; resize();clock.t=14;clock.day=0;clock.rain=0")
for j in range(5):
 for stern in [False,True]:
  stats=js("""(()=>{
   const stern=%s,type=%d,z=berth(3)+48;
   const vessel=craft(42,z,clock.t,type,5.75);
   traffic=[vessel];
   boat.reset(z+(stern?15:-8));
   boat.x=vessel.x+15;
   boat.heading=Math.atan2(vessel.x-boat.x,vessel.z-boat.z);
   cam.look=0;cam.tilt=0;
   draw(0);
   return [renderer.gl.getError(),traffic[0].kind,renderer.gl.getUniform(renderer.river.p, renderer.river.u.boatCount)]
  })()"""%(str(stern).lower(),j))
  print(stats,flush=True)
  assert stats[0]==0 and stats[2]==1
  snap(('wake' if stern else 'boat')+str(j))
