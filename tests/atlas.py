"""Measure atlas responsiveness and inspect every actual view in one contact sheet."""
click("#pickPort")
until("paused && journal.page==='atlas'")
time.sleep(.4)
print("All ports, first pass",flush=True)
for repeat in range(2):
 times=[]
 for k in range(14):
  stats=js("""(()=>{
   if(!window.album){
     window.album=layer(1280,1484);
     album.style.cssText='position:fixed;inset:0;z-index:9999;pointer-events:none;width:100vw;height:100dvh';
   }
   const i="""+str(k)+""",start=performance.now();
   journal.selected=i;
   journal.postcard();
   let g=album.getContext('2d');
   g.drawImage(el('portView'),(i%3)*426,Math.floor(i/3)*290,426,220);
   g.fillStyle='#ffdc93';g.font='23px Golos';g.fillText(ui.names[i],(i%3)*426+25,Math.floor(i/3)*290+255);
   return [performance.now()-start,renderer.gl.getError(),boat.z,boat.distance,renderer.cache.size]
  })()""")
  assert stats[1:4]==[0,0,0]
  times.append(round(stats[0]))
 print('Milliseconds for each preview',times,'max =',max(times),'cache =',stats[4],flush=True)
size(1280,1450)
js("document.body.appendChild(album);album.style.background='#141326'")
snap('portViews')
