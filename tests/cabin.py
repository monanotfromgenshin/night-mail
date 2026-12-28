"""Check both the movement of the cockpit and the persistence of the radio."""
tap('KeyW')
js("clock.rain=1;state.weather=2;tipTime=.1")
until("cam.boarding===0 && view.windshield.drops.length>15")
snap('ahead')
def mouse(action,x,y):
 send("Input.dispatchMouseEvent",type=action,x=x,y=y,button="left",buttons=0 if action=="mouseReleased" else 1,clickCount=1)
def projection():
 return js("""(()=>{
  const g=view.windshield,p=view.project(cam,g.pivot.x,g.pivot.y),q=view.project(cam,0,147),a=view.local(cam,p.x,p.y);
  const K=view.basis(cam).k;
  if(Math.abs(q.x-p.x)>.01||Math.abs(q.y-p.y-69*K)>.01||Math.abs(a.x)>.01||Math.abs(a.y-78)>.01)throw Error('wiper separated');
  return [p.x,p.y,g.angle,g.drops.length,width,height,K]
 })()""")
p=projection()
mouse("mousePressed",185,280)
mouse("mouseMoved",315,214)
until("cam.look>.34 && cam.tilt>.09")
snap('angled')
a=projection()
assert a[0]<p[0]-90 and a[1]>p[1]+35
mouse("mouseMoved",775,270)
until("cam.look>1.6 && cam.tilt<.025")
snap('side')
b=projection()
assert b[0]+211*b[6]<0 and b[3]>0
mouse("mouseReleased",775,270)
until("Math.abs(cam.look)<.003")
c=projection()
assert abs(c[0]-p[0])<2
mouse("mousePressed",972,272)
mouse("mouseMoved",346,310)
until("cam.look< -1.6 && cam.tilt<-.04")
d=projection()
assert d[0]-211*d[6]>d[4]
snap("left")
mouse("mouseReleased",346,310)
until("Math.abs(cam.look)<.003")
print("Mount in logical pixels, forward, tilted, right, left", [v[:2] for v in [p,a,b,d]],flush=True)
for start in [175,576,983]:
 sides=[]
 for end in [0,1151]:
  mouse('mousePressed',start,218)
  mouse('mouseMoved',end,218)
  until('Math.abs(cam.look)>MAX_LOOK-.01')
  sides.append(js('cam.look'))
  if start==576:snap('port_limit' if end==0 else 'starboard_limit')
  mouse('mouseReleased',end,218)
  until('Math.abs(cam.look)<.003')
 assert sides[0]<0<sides[1] and abs(sum(sides))<.012
key('KeyX')
until('cam.look>1.954')
snap('starboard')
tap('KeyL')
assert js('!state.lamp')
def deck_click(x,y):
 X,Y=js(f"(()=>{{let p=view.project(cam,{x},{y});return [p.x*innerWidth/width,p.y*innerHeight/height]}})()")
 mouse('mousePressed',X,Y)
 mouse('mouseReleased',X,Y)
deck_click(550,-4)
until('state.lamp')
deck_click(944,82)
until("paused && journal.page==='atlas'")
key('KeyX',False)
tap('Escape')
until('!paused')
until('Math.abs(cam.look)<.01')
tap("KeyQ")
until("boat.speed>3")
click('#pause')
until("paused && sound.tracks[0].volume>.19")
def status():
 return js("[sound.tracks[0].paused,sound.tracks[0].currentTime,sound.tracks[0].volume,boat.z,boat.distance,clock.t,view.windshield.angle]")
before=status()
time.sleep(.68)
snap('settings')
after=status()
assert before[3:]==after[3:] and not after[0] and after[1]>before[1]+.6 and abs(before[2]-after[2])<.02
print('Playback before and during menu',before[:3],after[:3],flush=True)
tap('Escape')
until('!paused && sound.on && boat.z>'+str(after[3]))
assert js("!sound.tracks[0].paused && sound.tracks[0].currentTime>"+str(after[1]))
print("PASS wiper position, tilt, both sides, camera return, frozen physics and continuous music")
