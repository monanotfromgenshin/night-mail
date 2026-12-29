<p align="center">
  <strong>Night Mail</strong> is a first-person pixel art game you can play in your browser.<br>
  Deliver letters by boat, tune the radio and try not to wake the cat.
</p>

<p align="center">
  <strong><a href="https://monanotfromgenshin.github.io/night-mail/">Click the screenshot to play</a></strong> &nbsp;·&nbsp;
  <a href="https://monanotfromgenshin.github.io/night-mail/">Играть в браузере</a>
</p>

[![Play Night Mail — fireworks over the riverside fair, seen from the helm of your mail boat](docs/night-mail.svg)](https://monanotfromgenshin.github.io/night-mail/)

## Your first delivery

Choose **Start voyage** and follow the lights along the river. When you see an envelope above a pier, press **Space**. Watch your parcel skip across the water and the windows light up on shore.

| At the helm | Keys |
| --- | --- |
| Drive and steer | **W A S D** |
| Drift through a bend | Hold **Shift** while turning |
| Look around | Drag the view or hold **Z** or **X** |
| Deliver a letter | **Space** |
| Toggle autopilot · Change radio station | **Q** · **R** |
| Open the logbook and settings | **Esc** |

On a phone, turn the screen sideways and use the touch controls. The game runs in browsers with WebGL 2.

**English / Русский**

The game starts in English. Switch languages in **Settings → Language** or mid-voyage in **Esc → Boat → Language**. Your browser remembers your choice.

Чтобы включить русский, открой **Settings → Language** и нажми **English**. Чтобы вернуть английский, открой **Настройки → Язык** и нажми **Русский**. [Как управлять катером](Как%20играть.md)

## Along the river

Each trip takes you through 14 districts in a different order. Take the wheel under the northern lights or switch on autopilot and watch the shore drift by.

<p align="center">
  <a href="docs/aurora.png"><img src="docs/aurora.png" alt="Northern lights over the water" width="49%"></a>
  <a href="docs/starboard.png"><img src="docs/starboard.png" alt="Lantern and mailbag on the starboard side" width="49%"></a>
</p>

<details>
<summary><strong>Ночная почта · Путеводитель по реке и управление</strong></summary>

## Как сыграть

Открой [игру](https://monanotfromgenshin.github.io/night-mail/) в браузере с поддержкой WebGL 2 и нажми **Начать рейс** или **Выбрать причал**. На телефоне удобнее развернуть экран горизонтально. Для игры без интернета скачай проект через **Code → Download ZIP**, распакуй архив и открой `index.html`.

Управляй катером клавишами **WASD**, удерживай **Shift** для скольжения. Когда увидишь конверт у причала, нажми **пробел**.

**Q** включает автопилот, **R** переключает радио, **V** прячет подсказки. **Esc** открывает судовой журнал. Пока он открыт, катер стоит, а музыка продолжает играть.

[Все клавиши и советы по управлению](Как%20играть.md)

## Речной атлас

Рейс начинается в Тёплой гавани. Через 360 метров река приведёт в один из 13 других районов. На каждом круге длиной 6,72 км все 14 мест встречаются в случайном порядке по одному разу. Можно развернуться и снова найти тот же причал.

Держись правее, когда навстречу идёт буксир, паром, рыболовное судно, катер или баржа. За кормой расходится волна, и на ней катер покачивается. В тихих местах из воды выпрыгивает рыба, а над рекой иногда пролетают чайки.

![Судовой журнал с открыткой и выбором причала](docs/journal.png)

Открой **Причалы**, выбери место и нажми **Отчалить**. Доставленные письма и пройденный путь сохранятся до перезагрузки страницы.

## На борту

Зажми кнопку мыши и веди в сторону или удерживай **Z** и **X** по очереди. Справа на кронштейне качается фонарь. Его можно выключить клавишей **L** или щелчком по стеклу. Щёлкни по сумке с картой, чтобы открыть атлас.

</details>

<details>
<summary><strong>Development · Исходники и сборка автономной версии</strong></summary>

## Разработка

Игра написана на JavaScript с WebGL 2 и Canvas. Можно править исходники и сразу обновлять страницу в браузере. Для запуска не нужны сервер и установленные пакеты.

| Файл | За что отвечает |
| --- | --- |
| `navigation.js` | Движение катера, инерция, столкновения и автопилот |
| `world.js` | Генерация берегов, домов, мостов и причалов |
| `fleet.js` | Модели встречных судов и их движение по изгибам русла |
| `wildlife.js` | Полёт чаек, прыжки рыб и всплески |
| `landmarks.js` | Архитектура районов, растения, движущиеся ориентиры и источники звука |
| `render.js` | Небо, вода, отражения и освещение |
| `helm.js` | Штурвал, стекло, дворник, приборы и кот |
| `interface.js`, `night.css` | Заставка, судовой журнал, радио и атлас |
| `i18n.js` | Английский и русский интерфейс, названия районов и тексты открыток |
| `game.js` | Управление, погода, доставка и игровой цикл |
| `sound.js`, `audio/` | Радио, двигатель и звуки воды |

Для проверки модели движения нужен Node.js.

```sh
node tests/physics.cjs
node tests/river.cjs
node tests/traffic.cjs
node tests/wildlife.cjs
```

Для сборки автономной версии нужен Python 3.

```sh
python build.py
```

Скрипт создаёт `Ночная почта.html` со встроенными графикой, шрифтами и звуком. Этот файл можно переслать отдельно. Для сборки нужны исходники, `audio/` и `fonts/`. Сетевых запросов при игре нет.

Для заголовков используется [Lora](fonts/Lora-OFL.txt), для подписей и кнопок [Golos Text](fonts/GolosText-OFL.txt). Оба шрифта распространяются по SIL Open Font License 1.1. Условия лицензий включены в автономный файл.

</details>
