size(880,495)
key("KeyW")
key("KeyW",False)
print(js("[ready,waterCanvas.width,waterCanvas.height,clock.t]"))
for k in range(14):
 print(k,js(f"""(()=>{{
 let z=berth({k});boat.reset(z);tipTime=.01;oldZone=zone(z);toss=null;
 document.body.classList.add('cinematic');
 return [z,Math.round(boat.heading*57.3),zone(z),renderer.gl.getError()];
 }})()"""),flush=True)
 snap('spot'+str(k))
