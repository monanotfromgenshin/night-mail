"""Visual tests with the game paused at repeatable points in an encounter."""
until("ready")
tap('KeyW')
until("cam.boarding===0")
size(960,540)
js("paused=true; document.body.classList.add('cinematic'); state.quality=1; resize();clock.t=14;clock.day=0;clock.rain=0;traffic=[];wildlife.random=rng(14);boat.reset(0);wildlife.birds=wildlife.flock(boat)")
for frame in (2.6,3.54,4.23):
 assert js(f"wildlife.birds.age={frame};draw(0);renderer.gl.getError()===0")
 snap('gulls'+str(int(frame*100)))
assert js("""wildlife.birds=null;boat.reset(berth(3)+48);wildlife.fish=wildlife.leap(boat,[]);!!wildlife.fish""")
for u in (.19,.5,.81,1.22,1.6):
 vals=js("""(()=>{
   const f=wildlife.fish;f.age=f.duration*%s;draw(0);
   return [renderer.gl.getError(),Array.from(renderer.gl.getUniform(renderer.river.p, renderer.river.u['rings[0]']))]
 })()"""%u)
 assert vals[0]==0 and vals[1][2]>0
 snap('fish'+str(int(100*u)))
print('PASS flock, rising fish, apex, dive, splash and water rings',flush=True)
