"""Run only against the game in an isolated headless Chrome profile."""
import base64, json, os, pathlib, subprocess, sys, tempfile, time, urllib.request
import websocket
root=pathlib.Path(__file__).resolve().parents[1]
def main():
 with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as p:
  chrome=subprocess.Popen([r"C:\Program Files\Google\Chrome\Application\chrome.exe","--headless=new","--no-first-run","--no-default-browser-check","--disable-sync","--disable-background-networking","--allow-pre-commit-input","--remote-debugging-port=0","--enable-unsafe-swiftshader","--disable-extensions","--user-data-dir="+p,"about:blank"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  try:
   pf=pathlib.Path(p)/"DevToolsActivePort"
   for k in range(120):
    if pf.exists():break
    time.sleep(.1)
   port=pf.read_text().splitlines()[0]
   url="http://127.0.0.1:"+port+"/json"
   t=json.load(urllib.request.urlopen(url))[0]
   ws=websocket.create_connection(t['webSocketDebuggerUrl'],suppress_origin=True,timeout=60)
   errors=[]
   def send(method,**kw):
    ws.send(json.dumps(dict(id=1,method=method,params=kw)))
    while True:
     msg=json.loads(ws.recv())
     if msg.get('method')=='Runtime.exceptionThrown':
      errors.append(msg['params']['exceptionDetails'])
      print(errors[-1],flush=True)
     if msg.get('method')=='Runtime.consoleAPICalled':
      print([a.get('value') for a in msg['params']['args']],flush=True)
     if msg.get('id')==1:
      if msg.get('error'):raise ValueError(msg)
      return msg.get('result')
   def js(expr):
    x=send('Runtime.evaluate',expression=expr,returnByValue=True,awaitPromise=True)
    if 'exceptionDetails' in x:raise RuntimeError(x['result'].get('description'))
    return x['result'].get('value')
   def size(w,h):send('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=False)
   def snap(n):
    time.sleep(.32)
    b=send('Page.captureScreenshot',format="png",fromSurface=True)
    (root/'tests'/(n+'.png')).write_bytes(base64.b64decode(b['data']))
   def key(k,down=True):
    vk={"Space":32,"Tab":9,"Enter":13,"Escape":27,"ArrowLeft":37,"ArrowUp":38,"ArrowRight":39,"ArrowDown":40}
    send("Input.dispatchKeyEvent",type="keyDown" if down else "keyUp",code=k,key=" " if k=="Space" else k,windowsVirtualKeyCode=vk.get(k,0))
   def tap(k):
    key(k);key(k,False)
   def click(selector):
    x,y=js("((e)=>{let b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})(document.querySelector("+json.dumps(selector)+"))")
    for action in ('mousePressed','mouseReleased'):
     send("Input.dispatchMouseEvent",type=action,x=x,y=y,button="left",clickCount=1)
   def until(condition,limit=6):
    start=time.monotonic()
    while time.monotonic()-start<limit:
     if js(condition):return
     time.sleep(.07)
    raise AssertionError("Timed out waiting for "+condition)
   send('Runtime.enable');send('Page.enable');size(1152,648)
   send('Page.navigate',url=(root/(sys.argv[2] if len(sys.argv)>2 else 'index.html')).as_uri())
   time.sleep(1.7)
   if len(sys.argv)>1:exec((root/'tests'/sys.argv[1]).read_text('utf-8-sig'),{**globals(),**locals()})
   else:snap('view')
   send("Browser.close")
   assert not errors, "Browser raised an uncaught exception"
  finally:
   try:chrome.wait(timeout=4)
   except subprocess.TimeoutExpired:chrome.terminate()
if __name__=="__main__":main()
