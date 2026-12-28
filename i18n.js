"use strict";
// Short phrases are paired in English / Russian order. Longer copy lives
// in the two language packs, indexed by the same river and boat IDs.
const phrases={
 title:["Night Mail","Ночная почта"],
 view:["View from the boat","Вид с катера"],
 menu:["Main menu","Главное меню"],
 launch:["Start voyage","Начать рейс"],
 pickPort:["Choose a dock","Выбрать причал"],
 settings:["Settings","Настройки"],
 mute:["Mute","Выключить звук"],
 unmute:["Unmute","Включить звук"],
 muteTip:["Sound · M","Звук · M"],
 fullscreen:["Full screen","На весь экран"],
 fullTip:["Full screen · F","На весь экран · F"],
 pause:["Logbook and settings","Судовой журнал и настройки"],
 pauseTip:["Logbook · Esc","Журнал · Esc"],
 letters:["Letters delivered","Доставлено писем"],
 space:["Space","Пробел"],
 send:["Deliver letter","Отправить письмо"],
 speed:["Speed","Ход"],
 steer:["Steer","Руль"],
 drift:["Drift","Занос"],
 radio:["Radio","Радио"],
 logbook:["Logbook","Журнал"],
 left:["Turn left","Налево"],
 right:["Turn right","Направо"],
 brake:["Brake and reverse","Тормоз и задний ход"],
 throttle:["Throttle","Газ"],
 shipLog:["Ship’s log","Судовой журнал"],
 stamp:["NIGHT MAIL","НОЧНАЯ ПОЧТА"],
 riverLine:["RIVER POST","РЕЧНАЯ ЛИНИЯ"],
 time:["Time","Время"],
 distance:["Distance","В пути"],
 delivered:["Delivered","Доставлено"],
 autopilot:["Autopilot","Автопилот"],
 takeWheel:["Take the helm","Взять руль"],
 recenter:["Recenter boat","На фарватер"],
 tabs:["Logbook sections","Разделы журнала"],
 ports:["Docks","Причалы"],
 boat:["Boat","Катер"],
 keys:["Keys","Клавиши"],
 gestures:["Gestures","Жесты"],
 chooseDock:["Choose a dock","Выбор причала"],
 back:["Back","Назад"],
 next:["Next","Дальше"],
 tuner:["Radio tuner","Радиоприёмник"],
 prevStation:["Previous station","Предыдущая станция"],
 nextStation:["Next station","Следующая станция"],
 controls:["Controls","Управление"],
 resume:["Resume","Продолжить"],
 depart:["Cast off","Отчалить"],
 close:["Close logbook","Закрыть журнал"],
 closeTip:["Close · Esc","Закрыть · Esc"],
 atlas:["River atlas","Речной атлас"],
 dock:["Dock","Причал №"],
 viewFromRiver:["view from the river","вид с реки"],
 sway:["Camera sway","Качка"],
 volume:["Master volume","Общая громкость"],
 music:["Music","Музыка"],
 effects:["Sound effects","Звуки рейса"],
 m:["m","м"],
 km:["km","км"],
 auto:["AUTO","АВТО"],
 cruise:["CRUISE","КРУИЗ"],
 bag:["MAIL","ПОЧТА"],
 off:["RADIO OFF","РАДИО ВЫКЛ"],
 recentered:["Back in the channel","Катер на фарватере"],
 fullHint:["Press F11 for full screen","Для полного экрана нажмите F11"],
 pilotOn:["Autopilot  •  WASD to take the helm","Автопилот  •  WASD вернёт руль"],
 pilotOff:["Manual steering","Ручное управление"],
 engineOn:["Engine started","Мотор запущен"],
 engineOff:["Engine stopped","Мотор заглушён"],
 cruiseOn:["Cruise on","Круиз включён"],
 cruiseOff:["Cruise off","Круиз выключен"],
 success:["Letter delivered  ✦","Письмо доставлено  ✦"],
 findDock:["Look for an envelope by a dock","Ищи конверт у причала"],
 webgl:["This game requires WebGL 2. Turn on hardware acceleration in your browser.","Для плавания нужен WebGL 2. Включите аппаратное ускорение в браузере."],
};
const languages={
 en:{
  index:0,decimal:'.',
  names:['Warm Harbor','Pine Reach','Old Locks','Lighthouse Lake','Amber Isles','Quiet Cove',
   'Moon Gardens','Blue Fjords','Cargo Port','Clock District','Fairground Lights','Star Cape','Windmill Meadows','Crystal Caves'],
  stationNames:['Mellow Jazz','Lo-Fi','Night Air','Radio off'],
  choices:{
   language:['Language','English','Русский'],
   weather:['Weather','Changing','Clear','Rain','Fog','Aurora'],
   period:['Time of day','Auto','Night','Dawn'],
   quality:['Graphics','Medium','High','Low'],
   bulb:['Dash lights','Amber','Mint','Lilac'],
   charm:['On the dash','Mug','Boat','Cactus']
  },
  controlsHelp:[
   ['Throttle and brake','W','S'],['Steer','A','D'],['Drift in turns','Shift'],
   ['Look around','Mouse','Z','X'],['Letter and lamp','Space','L'],['Horn','H'],
   ['Engine and cruise','E','C'],['Autopilot','Q'],['Change station','R'],
   ['Mute and full screen','M','F'],['Hide controls','V'],['Logbook','Esc','P']
  ],
  touchHelp:[
   ['Throttle','Hold ↑'],['Brake and reverse','Hold ↓'],
   ['Steer','←  →'],['Drift','Double-tap and hold ← or →'],
   ['Look around','Drag on water'],['Look ahead','Release'],
   ['Deliver letter','Tap the prompt'],['Horn','Wheel center'],
   ['Change station','Tap the radio'],['Wake the cat','Tap the cat'],
   ['Open logbook','Book icon'],['Autopilot','In the logbook']
  ],
  portNotes:[
   'Lights in the windows tremble as the last train crosses the bridge.',
   'Pine scents the air. A light burns all night at the forest post office.',
   'The river narrows past the striped gates. Stay in the middle of the channel.',
   'A lighthouse beam sweeps the shore. A new light appears around each island.',
   'Copper leaves fall into the wake and spin there long after the boat has passed.',
   'Willows trail in the shallows. Fireflies flicker above the lily pads.',
   'Petals drift under red gates. Paper lanterns glow among the cherry blossoms.',
   'Between snowy cliffs you hear the falls long before they come into view.',
   'The night shift is on. Crane hooks sway slowly above the water.',
   'Set the ship’s clock by the tower. The pink café sign is still glowing.',
   'A Ferris wheel turns behind the striped tents. Watch for fireworks over the river.',
   'The lights go out early here. A ribbon of aurora hangs above the observatory.',
   'Reeds rustle in the breeze. Windmills turn on the sandy hills.',
   'Daylight slips through cracks in the roof. At night, crystals light the water.'
  ]
 },
 ru:{
  index:1,decimal:',',names,
  stationNames:['Mellow Jazz','Лоу-фай','Night Air','Радио выключено'],
  choices:{
   language:['Язык','English','Русский'],
   weather:['Погода','Сменяется','Ясно','Дождь','Туман','Сияние'],
   period:['Время суток','По часам','Ночь','Рассвет'],
   quality:['Детализация','Средняя','Высокая','Низкая'],
   bulb:['Подсветка','Янтарь','Мята','Сирень'],
   charm:['На панели','Кружка','Кораблик','Кактус']
  },
  controlsHelp:[
   ['Ход и торможение','W','S'],['Поворот','A','D'],['Занос в повороте','Shift'],
   ['Обзор и борта','Мышь','Z','X'],['Письмо и фонарь','Пробел','L'],['Подать гудок','H'],
   ['Мотор и круиз','E','C'],['Автопилот','Q'],['Сменить волну','R'],['Звук и полный экран','M','F'],['Скрыть подсказки','V'],['Журнал','Esc','P']
  ],
  touchHelp:[
   ['Ход вперёд','Зажать ↑'],['Тормоз и задний ход','Зажать ↓'],
   ['Повернуть','←  →'],['Занос','Дважды и держать ← или →'],
   ['Осмотреться','Вести по воде'],['Вернуть взгляд','Отпустить палец'],
   ['Отправить письмо','Коснуться подсказки'],['Подать гудок','Центр руля'],
   ['Сменить волну','Приёмник'],['Разбудить кота','Коснуться кота'],
   ['Открыть журнал','Книга сверху'],['Автопилот','В журнале']
  ],
  portNotes:[
   'Когда по мосту идёт последняя электричка, в окнах дрожит свет.',
   'На плёсе пахнет хвоей. В окнах лесной почты свет горит до самого утра.',
   'За полосатыми створками река сужается. Держись середины канала.',
   'Луч маяка то и дело задевает воду. За каждым островом открывается новый огонь.',
   'Медные листья летят за кормой и долго кружатся в следе катера.',
   'У самого берега ивы касаются воды. Над кувшинками мигают светлячки.',
   'Под красными воротами плывут лепестки. В ветках вишен мерцают бумажные фонари.',
   'Между снежными склонами гул водопадов слышно раньше, чем видно сами каскады.',
   'В порту идёт ночная смена. Над водой медленно качаются крюки подъёмных кранов.',
   'Часы на башне сверяют с судовыми. У кофейни ещё горит розовая вывеска.',
   'За полосатыми шатрами медленно крутится колесо. Дождись первого залпа над рекой.',
   'Здесь гасят фонари пораньше. Над куполом обсерватории проходит полоса сияния.',
   'Камыш шуршит под ветром. На песчаных холмах мельницы машут парусами.',
   'Дневной свет попадает сюда через разрывы в своде. По ночам воду освещают кристаллы.'
  ],
 }
};
let ui=languages.en;
function tr(key){return phrases[key][ui.index]}
function setLanguage(lang){
 ui=languages[lang];
 document.documentElement.lang=lang;
 document.title=tr('title');
 for(const e of document.querySelectorAll('[data-text]'))e.textContent=tr(e.dataset.text);
 for(const e of document.querySelectorAll('[data-label]'))e.setAttribute('aria-label',tr(e.dataset.label));
 for(const e of document.querySelectorAll('[data-tip]'))e.title=tr(e.dataset.tip)
}
