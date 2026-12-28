"""Use the visible controls to change languages before and during a voyage."""
import re

def check_language(lang):
 assert js("document.documentElement.lang")==lang
 assert js("document.title")==("Night Mail" if lang=="en" else "Ночная почта")
 labels=js("""[
   el('options').textContent, el('launch').textContent, el('post').textContent,
   el('pause').getAttribute('aria-label'), el('resume').textContent,
   el('weather').textContent, el('logbook').textContent,
   el('prevStation').getAttribute('aria-label')
 ]""")
 for text in labels:
  assert text and re.search('[a-zA-Z]' if lang=='en' else '[а-яА-ЯёЁ]',text), (lang,text)

def open_settings():
 click('#options')
 until("paused && journal.page==='view' && el('language').offsetWidth>0")
 time.sleep(.35)

def inspect_journal(lang):
 check_language(lang)
 click('[data-page=keys]')
 help_text=js("el('bindings').innerText")
 click('[data-page=atlas]')
 ports=js("Array.from(el('ports').children,b=>b.innerText)")
 note=js("el('portNote').querySelector('p').textContent")
 assert len(ports)==7
 click('[data-page=sound]')
 assert js('state.radio===0')
 click('#prevStation')
 until('state.radio===3')
 off=js("el('station').value")
 for text in [help_text,note,off,*ports]:
  assert text and bool(re.search('[а-яА-ЯёЁ]',text))==(lang=='ru'), (lang,text)
 click('#nextStation')
 until('state.radio===0')
 click('[data-page=view]')
 return [help_text,ports,note,off]

until("ready && !started && !paused")
open_settings()
english=inspect_journal('en')
click('#language')
russian=inspect_journal('ru')
assert all(a!=b for a,b in zip(english,russian))
assert english[1][0].endswith("Warm Harbor") and russian[1][0].endswith("Тёплая гавань")
snap("language_ru")
send('Page.reload',ignoreCache=True)
time.sleep(1.2)
until("typeof ready!=='undefined' && ready && !started && !paused")
assert js("document.documentElement.lang==='ru' && document.title==='Ночная почта'")
snap("cover_ru")
print("PASS English default, journal, controls, atlas, radio and saved Russian preference",flush=True)

click('#launch')
until('started && !paused && nearby && cam.boarding<.1')
tap('Space')
tap('KeyQ')
until('boat.speed>2 && mail.size===1 && sound.tracks[0].currentTime>.5')
tap('Escape')
until("paused && journal.page==='view'")
time.sleep(.35)
check_language('ru')
voyage="[boat.z,boat.x,boat.speed,boat.distance,boat.pilot,clock.t,elapsed,[...mail],journal.order]"
frozen=js(voyage)
at=js('sound.tracks[0].currentTime')
click('#language')
check_language('en')
assert js("started && paused && journal.page==='view' && state.radio===0")
until(f"!sound.tracks[0].paused && sound.tracks[0].currentTime>{at}+.3 && sound.tracks[0].volume>.1")
assert js(voyage)==frozen
click('#resume')
until(f"!paused && boat.pilot && boat.z>{frozen[0]} && mail.size===1")
assert js("renderer.gl.getError()===0")
print("PASS live language switch preserves route, deliveries, movement and radio",flush=True)
