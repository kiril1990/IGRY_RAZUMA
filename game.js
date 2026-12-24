"use strict";

/* ================= ДАННЫЕ ================= */

const CHARACTERS = {
  male: [
    { id: "ork", name: "Орк", emoji: "🧌", desc: "Сила, смелость и брутальное обаяние" },
    { id: "elf", name: "Эльф", emoji: "🧝", desc: "Грация, лёгкость и острое чутьё" }
  ],
  female: [
    { id: "mermaid", name: "Русалка", emoji: "🧜‍♀️", desc: "Загадочность морской глубины" },
    { id: "fairy", name: "Фея", emoji: "🧚‍♀️", desc: "Волшебство, нежность и игра" }
  ]
};

const PLAYER_COLORS = ["#e8546d", "#3b9ae1", "#f2a93b", "#7bc96f"];

const ZONES = [
  { from: 1,   to: 30,  name: "Пустыня забвения", icon: "🏜️", cls: "zone-desert-cell",    banner: "z-desert",    taskKey: "desert" },
  { from: 31,  to: 60,  name: "Горы стиснения",   icon: "🏔️", cls: "zone-mountains-cell", banner: "z-mountains", taskKey: "mountains" },
  { from: 61,  to: 90,  name: "Пещера страсти",   icon: "🔥", cls: "zone-cave-cell",      banner: "z-cave",      taskKey: "cave" },
  { from: 91,  to: 120, name: "Море удовольствия",icon: "🌊", cls: "zone-sea-cell",       banner: "z-sea",       taskKey: "sea" },
  { from: 121, to: 150, name: "Пучина разврата",  icon: "🌀", cls: "zone-abyss-cell",     banner: "z-abyss",     taskKey: "abyss" }
];

function getZone(pos) {
  if (pos <= 0) return { name: "Старт", icon: "🏁", taskKey: "desert" };
  return ZONES.find(z => pos >= z.from && pos <= z.to) || ZONES[ZONES.length - 1];
}

/* Задания по зонам: тон растёт от зоны к зоне. Все — только по согласию. */
const TASKS = {
  desert: [
    "Посмотри в глаза игроку {target} в течение 30 секунд и назови три искренних комплимента, не отводя взгляда.",
    "Обними игрока {target} и удерживай объятие 20 секунд.",
    "Проведи пальцем по ладони игрока {target} и скажи, какое желание прячется в этой линии.",
    "Шепни на ухо игроку {target} фразу, от которой становится теплее, чем в пустыне полудня.",
    "Накорми игрока {target} кусочком фрукта или шоколада с рук.",
    "Сделай игроку {target} расслабляющий массаж плеч в течение одной минуты.",
    "Расскажи игроку {target}, какой оазис вы ищете вместе посреди этой пустыни.",
    "Сыграй с игроком {target} в «камень, ножницы, бумага»: проигравший говорит победителю комплимент."
  ],
  mountains: [
    "Медленно согрей холодные руки игрока {target} своими ладонями в течение минуты.",
    "Встань спиной к игроку {target}: теперь игрок {target} аккуратно массирует плечи поверх одежды.",
    "Придумай и расскажи игроку {target} легенду о горе, на которой вы оказались вдвоём.",
    "С согласия игрока {target} завяжи ему глаза платком на 30 секунд и дай угадать, кто из игроков дотронулся до его руки.",
    "Медленный танец с игроком {target} под одну песню, не размыкая рук.",
    "Шепни игроку {target} своё желание из списка «если бы горы не давили».",
    "Передайте друг другу с игроком {target} воображаемый тёплый камень — каждый говорит комплимент.",
    "Прижмись спиной к игроку {target} на 20 секунд и почувствуйте, как выравнивается дыхание."
  ],
  cave: [
    "При свете фонарика расскажи игроку {target} тайну, которую давно хранил в тени этой пещеры.",
    "Проведи мягкой кисточкой, пером или кончиком пальца по шее игрока {target}.",
    "Поцелуй руку игрока {target} — только если это приятно обоим; иначе замените крепким объятием.",
    "Шепни на ухо игроку {target} эхо-фразу: сначала почти беззвучно, потом чуть громче.",
    "С согласия игрока {target} завяжи глаза и медленно проведи ладонью в воздухе перед лицом: пусть угадает, где она остановится.",
    "Накорми игрока {target} шоколадом, не глядя, полагаясь только на подсказки.",
    "Устрой мини-показ теней рук для игрока {target}: сердце, птица или что-то своё.",
    "На 10 секунд приглушите свет, обнимите игрока {target} и просто посидите молча."
  ],
  sea: [
    "Проведи кубиком льда по запястью игрока {target} — только с согласия и если нет аллергии на холод.",
    "Сделай игроку {target} массаж ладоней или ступней в течение минуты.",
    "Медленно покружись в танце с игроком {target}, словно вас качает морская волна.",
    "Нарисуй пальцем на ладони игрока {target} букву — пусть угадает задуманное слово.",
    "Покормите друг друга фруктом с рук: сначала ты игрока {target}, потом игрок {target} тебя.",
    "Расскажи игроку {target} о море, в котором хочется утонуть от удовольствия, — красиво и метафорично.",
    "Смотри в глаза игроку {target} и вслух считайте до десяти: нельзя сбиться и нельзя смеяться.",
    "С согласия игрока {target} положи руку ему на сердце и слушай пульс 15 секунд."
  ],
  abyss: [
    "Выберите с игроком {target} одно действие из трёх: медленный танец, массаж с закрытыми глазами или кормление десертом с рук. Выполните его минуту.",
    "Опиши игроку {target} свою фантазию одной красивой метафорой — только образы и настроение, без пошлостей.",
    "Поцелуй игрока {target} в губы — только при явном согласии обоих. Если согласия нет, замените объятием и комплиментом.",
    "Сними один предмет одежды: свой, или аксессуар игрока {target} с его согласия, — или выполни дополнительное задание.",
    "Завяжи себе глаза и позволь игроку {target} выбрать: угостить тебя фруктом, шоколадом или комплиментом на ухо.",
    "Устрой двухминутную ролевую мини-сцену «Встреча на дне бездны» с игроком {target}. Стоп-слово прекращает всё мгновенно.",
    "Проведи рукой по спине игрока {target} поверх одежды и опиши вслух, какая «волна» сейчас проходит между вами.",
    "Выбери случайного игрока, пусть он придумает задание для игрока {target} из этой финальной зоны."
  ]
};

/* ================= ФИГУРКИ ПЕРСОНАЖЕЙ (SVG, псевдо-3D) ================= */
/* Руки/ноги/крылья/хвост — отдельные группы: CSS анимирует их при ходьбе. */

const CHAR_SVG = {
  ork: `<svg class="char-svg" viewBox="0 0 64 84" aria-hidden="true">
    <polygon points="23,14 9,8 20,21" fill="#579c2c"/><polygon points="41,14 55,8 44,21" fill="#579c2c"/>
    <g class="limb arm-l"><rect x="13" y="28" width="8" height="21" rx="4" fill="#579c2c"/><circle cx="17" cy="50" r="5" fill="#579c2c"/></g>
    <g class="limb arm-r"><rect x="43" y="28" width="8" height="21" rx="4" fill="#579c2c"/><circle cx="47" cy="50" r="5" fill="#579c2c"/>
      <g transform="rotate(24 48 52)"><rect x="45" y="40" width="6" height="20" rx="3" fill="#8a5a2b"/></g></g>
    <g class="limb leg-l"><rect x="24" y="50" width="8" height="18" rx="3" fill="#579c2c"/><rect x="22" y="66" width="11" height="6" rx="2" fill="#3d2410"/></g>
    <g class="limb leg-r"><rect x="34" y="50" width="8" height="18" rx="3" fill="#579c2c"/><rect x="32" y="66" width="11" height="6" rx="2" fill="#3d2410"/></g>
    <rect x="19" y="26" width="26" height="23" rx="8" fill="#7a4a21"/>
    <path d="M24 49 L40 49 L43 60 L21 60 Z" fill="#8a5a2b"/>
    <rect x="19" y="42" width="26" height="6" fill="#3d2410"/><rect x="28" y="43" width="8" height="4" rx="1" fill="#f5c86e"/>
    <circle cx="32" cy="17" r="10" fill="#6abe30"/><ellipse cx="32" cy="23" rx="7" ry="5" fill="#5aa82c"/>
    <path d="M22 11 Q32 2 42 11 Q36 7 32 10 Q28 7 22 11" fill="#243b12"/>
    <polygon points="26,24 28,24 27,19" fill="#fff"/><polygon points="36,24 38,24 37,19" fill="#fff"/>
    <circle cx="28" cy="16" r="1.7" fill="#1d2b12"/><circle cx="36" cy="16" r="1.7" fill="#1d2b12"/>
    <path d="M29 27 Q32 29 35 27" stroke="#2c4d14" stroke-width="1.6" fill="none" stroke-linecap="round"/>
  </svg>`,
  elf: `<svg class="char-svg" viewBox="0 0 64 84" aria-hidden="true">
    <path d="M20 28 Q8 52 15 74 L30 56 Q24 40 24 28 Z" fill="#6d28a8" opacity=".9"/>
    <polygon points="24,15 11,3 24,23" fill="#f2c9a4"/><polygon points="40,15 53,3 40,23" fill="#f2c9a4"/>
    <g class="limb arm-l"><rect x="17" y="28" width="6" height="19" rx="3" fill="#2fa8a0"/><circle cx="20" cy="48" r="4" fill="#f2c9a4"/>
      <path d="M13 36 Q5 48 13 60" stroke="#8a5a2b" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
    <g class="limb arm-r"><rect x="41" y="28" width="6" height="19" rx="3" fill="#2fa8a0"/><circle cx="44" cy="48" r="4" fill="#f2c9a4"/></g>
    <g class="limb leg-l"><rect x="25" y="50" width="7" height="19" rx="3" fill="#245c4c"/><rect x="23" y="67" width="10" height="6" rx="2" fill="#6b4423"/></g>
    <g class="limb leg-r"><rect x="34" y="50" width="7" height="19" rx="3" fill="#245c4c"/><rect x="32" y="67" width="10" height="6" rx="2" fill="#6b4423"/></g>
    <path d="M23 27 L41 27 L44 52 L20 52 Z" fill="#2fa8a0"/>
    <rect x="21" y="42" width="22" height="5" fill="#174f47"/><rect x="29" y="43" width="6" height="3" fill="#f5c86e"/>
    <path d="M21 10 Q32 1 43 10 L45 30 Q38 24 32 27 Q26 24 19 30 Z" fill="#f5d76e"/>
    <circle cx="32" cy="17" r="9" fill="#f2c9a4"/>
    <circle cx="29" cy="16" r="1.5" fill="#234"/><circle cx="35" cy="16" r="1.5" fill="#234"/>
    <path d="M29 21 Q32 23 35 21" stroke="#8a5a3b" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="26" cy="19" r="1.8" fill="#ffb3a0" opacity=".8"/><circle cx="38" cy="19" r="1.8" fill="#ffb3a0" opacity=".8"/>
  </svg>`,
  fairy: `<svg class="char-svg" viewBox="0 0 64 84" aria-hidden="true">
    <g class="wing wing-l"><ellipse cx="16" cy="33" rx="14" ry="7" fill="rgba(255,182,255,.5)" stroke="rgba(255,255,255,.8)" transform="rotate(-32 16 33)"/><ellipse cx="18" cy="42" rx="10" ry="5" fill="rgba(182,220,255,.45)" transform="rotate(-14 18 42)"/></g>
    <g class="wing wing-r"><ellipse cx="48" cy="33" rx="14" ry="7" fill="rgba(255,182,255,.5)" stroke="rgba(255,255,255,.8)" transform="rotate(32 48 33)"/><ellipse cx="46" cy="42" rx="10" ry="5" fill="rgba(182,220,255,.45)" transform="rotate(14 46 42)"/></g>
    <g class="limb arm-l"><rect x="18" y="28" width="6" height="18" rx="3" fill="#ffd9b3"/><circle cx="21" cy="47" r="4" fill="#ffd9b3"/></g>
    <g class="limb arm-r"><rect x="40" y="28" width="6" height="18" rx="3" fill="#ffd9b3"/><circle cx="43" cy="47" r="4" fill="#ffd9b3"/>
      <line x1="45" y1="49" x2="54" y2="38" stroke="#f5c86e" stroke-width="2.5" stroke-linecap="round"/>
      <polygon points="55,31 57,36 62,36 58,39 59,44 55,41 51,44 52,39 48,36 53,36" fill="#ffd94d"/></g>
    <g class="limb leg-l"><rect x="26" y="56" width="6" height="15" rx="3" fill="#ffd9b3"/><ellipse cx="28" cy="72" rx="5" ry="2.6" fill="#ff5d8f"/></g>
    <g class="limb leg-r"><rect x="34" y="56" width="6" height="15" rx="3" fill="#ffd9b3"/><ellipse cx="37" cy="72" rx="5" ry="2.6" fill="#ff5d8f"/></g>
    <path d="M23 27 L41 27 L50 58 L14 58 Z" fill="#ff5d8f"/>
    <circle cx="27" cy="40" r="2" fill="#ffd3e2"/><circle cx="36" cy="47" r="2" fill="#ffd3e2"/><circle cx="30" cy="52" r="2" fill="#ffd3e2"/>
    <path d="M21 10 Q32 1 43 10 L44 26 Q37 21 32 24 Q27 21 20 26 Z" fill="#ff9ecb"/>
    <circle cx="32" cy="17" r="9" fill="#ffd9b3"/>
    <circle cx="29" cy="16" r="1.5" fill="#402040"/><circle cx="35" cy="16" r="1.5" fill="#402040"/>
    <path d="M29 21 Q32 23 35 21" stroke="#b04a72" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="25" cy="19" r="2" fill="#ff9ecb" opacity=".8"/><circle cx="39" cy="19" r="2" fill="#ff9ecb" opacity=".8"/>
  </svg>`,
  mermaid: `<svg class="char-svg" viewBox="0 0 64 84" aria-hidden="true">
    <path d="M20 8 Q32 0 44 8 L47 38 Q40 32 38 40 L26 40 Q24 32 17 38 Z" fill="#e8546d"/>
    <g class="limb arm-l"><rect x="17" y="28" width="6" height="18" rx="3" fill="#ffd9b3"/><circle cx="20" cy="47" r="4" fill="#ffd9b3"/></g>
    <g class="limb arm-r"><rect x="41" y="28" width="6" height="18" rx="3" fill="#ffd9b3"/><circle cx="44" cy="47" r="4" fill="#ffd9b3"/></g>
    <g class="tail">
      <path d="M23 44 Q32 51 41 44 L44 64 Q38 71 32 66 Q26 71 20 64 Z" fill="#18b8a6"/>
      <path d="M24 52 Q32 57 40 52 M25 59 Q32 63 39 59" stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none"/>
      <path d="M32 66 Q20 75 12 66 Q22 62 32 69 Q42 62 52 66 Q44 75 32 66" fill="#0f8f83"/>
    </g>
    <rect x="24" y="26" width="16" height="19" rx="6" fill="#ffd9b3"/>
    <circle cx="27" cy="33" r="4.4" fill="#9d6bff"/><circle cx="37" cy="33" r="4.4" fill="#9d6bff"/>
    <circle cx="32" cy="39" r="2" fill="#f5c86e"/>
    <circle cx="32" cy="17" r="9" fill="#ffd9b3"/>
    <path d="M23 13 Q32 5 41 13 Q36 9 32 11 Q28 9 23 13" fill="#e8546d"/>
    <circle cx="29" cy="16" r="1.5" fill="#123"/><circle cx="35" cy="16" r="1.5" fill="#123"/>
    <path d="M29 21 Q32 23 35 21" stroke="#b04a5e" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <circle cx="25" cy="19" r="2" fill="#ff9e9e" opacity=".85"/><circle cx="39" cy="19" r="2" fill="#ff9e9e" opacity=".85"/>
  </svg>`
};

/* ================= НАРИСОВАННЫЕ СЦЕНЫ ЗОН ================= */

function zoneSceneSVG(key) {
  const open = `<svg class="zone-scene" viewBox="0 0 1000 430" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`;
  if (key === "desert") return open + `
    <defs><linearGradient id="dsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd98a"/><stop offset=".6" stop-color="#f7a95c"/><stop offset="1" stop-color="#e07a3f"/></linearGradient></defs>
    <rect width="1000" height="430" fill="url(#dsky)"/>
    <circle cx="845" cy="72" r="72" fill="#fff3b0" opacity=".35"/><circle cx="845" cy="72" r="42" fill="#fff3b0"/>
    <polygon points="90,330 210,190 330,330" fill="#b06a28" opacity=".85"/><polygon points="210,190 250,240 170,240" fill="#8a4f1c" opacity=".7"/>
    <path d="M0 330 Q250 285 520 325 T1000 315 V430 H0 Z" fill="#e8a34e"/>
    <path d="M0 375 Q300 335 620 368 T1000 360 V430 H0 Z" fill="#cf8433"/>
    <g fill="#1f7a4d"><rect x="92" y="300" width="16" height="70" rx="8"/><rect x="74" y="318" width="12" height="34" rx="6"/><rect x="108" y="310" width="12" height="40" rx="6"/></g>
    <g fill="#17603d"><rect x="900" y="315" width="14" height="60" rx="7"/><rect x="884" y="330" width="10" height="28" rx="5"/><rect x="914" y="326" width="10" height="32" rx="5"/></g>
    <path d="M330 80 q10 -8 20 0 q10 -8 20 0 M390 105 q8 -6 16 0 q8 -6 16 0" stroke="#7a3c14" stroke-width="3" fill="none" stroke-linecap="round"/>
  </svg>`;
  if (key === "mountains") return open + `
    <defs><linearGradient id="msky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d6fa8"/><stop offset=".6" stop-color="#a8a0d8"/><stop offset="1" stop-color="#e6c9e0"/></linearGradient></defs>
    <rect width="1000" height="430" fill="url(#msky)"/>
    <circle cx="120" cy="70" r="34" fill="#f5eeda" opacity=".9"/><circle cx="108" cy="62" r="30" fill="#a8a0d8" opacity=".55"/>
    <ellipse cx="700" cy="75" rx="90" ry="20" fill="#fff" opacity=".65"/><ellipse cx="770" cy="62" rx="70" ry="16" fill="#fff" opacity=".5"/>
    <polygon points="-40,400 180,150 400,400" fill="#5a6d94"/><polygon points="180,150 222,198 142,202" fill="#f2f6ff"/>
    <polygon points="240,400 470,110 700,400" fill="#3f5175"/><polygon points="470,110 522,168 422,172" fill="#ffffff"/>
    <polygon points="580,400 800,180 1040,400" fill="#52688f"/><polygon points="800,180 840,224 764,226" fill="#eef3ff"/>
    <path d="M0 400 Q500 360 1000 395 V430 H0 Z" fill="#2c3a57"/>
    <g fill="#16263f"><polygon points="40,400 62,340 84,400"/><polygon points="920,400 942,338 964,400"/><polygon points="880,400 898,352 916,400"/></g>
  </svg>`;
  if (key === "cave") return open + `
    <defs><linearGradient id="cbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a0a18"/><stop offset="1" stop-color="#671636"/></linearGradient></defs>
    <rect width="1000" height="430" fill="url(#cbg)"/>
    <g fill="#1d0712"><polygon points="0,0 90,0 60,150 30,90"/><polygon points="120,0 230,0 180,120 150,60"/><polygon points="330,0 430,0 390,170 355,80"/><polygon points="560,0 680,0 630,130 595,55"/><polygon points="790,0 900,0 855,160 820,70"/><polygon points="930,0 1000,0 1000,120 960,60"/></g>
    <polygon points="70,430 105,330 140,430" fill="#b06bff" opacity=".85"/><polygon points="112,430 132,360 152,430" fill="#ff5d8f" opacity=".8"/>
    <polygon points="860,430 895,325 930,430" fill="#b06bff" opacity=".8"/><polygon points="902,430 920,365 938,430" fill="#59d6ff" opacity=".75"/>
    <path d="M0 405 Q260 378 520 400 T1000 395 V430 H0 Z" fill="#1d0712"/>
    <g fill="#ffd94d"><circle cx="250" cy="250" r="4"/><circle cx="420" cy="300" r="3"/><circle cx="610" cy="240" r="4"/><circle cx="740" cy="310" r="3"/><circle cx="340" cy="180" r="2.5"/><circle cx="520" cy="340" r="3"/></g>
    <ellipse cx="500" cy="90" rx="340" ry="60" fill="#ff8fb0" opacity=".14"/>
  </svg>`;
  if (key === "sea") return open + `
    <defs><linearGradient id="ssky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a0"/><stop offset=".55" stop-color="#ffb3c8"/><stop offset=".56" stop-color="#23b3c9"/><stop offset="1" stop-color="#0d6e8c"/></linearGradient></defs>
    <rect width="1000" height="430" fill="url(#ssky)"/>
    <circle cx="830" cy="78" r="40" fill="#fff3b0" opacity=".95"/>
    <g stroke="#ffffff" stroke-width="4" fill="none" opacity=".65" stroke-linecap="round">
      <path d="M40 300 Q120 282 200 300 T360 300 T520 300 T680 300 T840 300 T1000 300"/>
      <path d="M-20 355 Q80 338 180 355 T380 355 T580 355 T780 355 T980 355" opacity=".7"/>
      <path d="M60 405 Q160 390 260 405 T460 405 T660 405 T860 405" opacity=".5"/>
    </g>
    <g transform="translate(120 205)"><line x1="40" y1="55" x2="40" y2="-45" stroke="#5a3a1c" stroke-width="5"/><polygon points="44,-40 44,38 92,38" fill="#fff7ea"/><polygon points="36,-28 36,30 4,30" fill="#ffd3e2"/><path d="M-8 48 L96 48 L82 72 L8 72 Z" fill="#7a3c1c"/></g>
    <g fill="#fff" opacity=".7"><circle cx="560" cy="330" r="6"/><circle cx="620" cy="360" r="4"/><circle cx="760" cy="325" r="5"/><circle cx="300" cy="380" r="4"/></g>
    <polygon points="920,398 928,378 936,398 956,390 940,406 948,424 928,412 908,424 916,406 900,390" fill="#ff9f43"/>
  </svg>`;
  return open + `
    <defs><radialGradient id="abg" cx=".5" cy=".35" r="1"><stop offset="0" stop-color="#57138c"/><stop offset=".55" stop-color="#2b0a4a"/><stop offset="1" stop-color="#0d021f"/></radialGradient></defs>
    <rect width="1000" height="430" fill="url(#abg)"/>
    <ellipse cx="450" cy="150" rx="330" ry="110" fill="#ff5d8f" opacity=".16"/><ellipse cx="640" cy="220" rx="260" ry="90" fill="#9d6bff" opacity=".16"/>
    <g fill="none" stroke="#c9a7ff" opacity=".55" stroke-linecap="round">
      <path d="M140 130 a90 90 0 1 1 90 90 a55 55 0 1 0 -55 -55 a28 28 0 1 1 28 28" stroke-width="7"/>
      <path d="M820 90 a60 60 0 1 1 -60 60 a34 34 0 1 0 34 -34" stroke-width="5"/>
    </g>
    <g fill="#fff"><circle cx="90" cy="60" r="3"/><circle cx="260" cy="40" r="2.4"/><circle cx="520" cy="70" r="3"/><circle cx="700" cy="45" r="2.2"/><circle cx="940" cy="180" r="3"/><circle cx="180" cy="250" r="2.4"/><circle cx="880" cy="300" r="2.6"/><circle cx="60" cy="320" r="2.6"/><circle cx="430" cy="120" r="2"/><circle cx="760" cy="160" r="2"/></g>
    <polygon points="0,430 120,330 260,430" fill="#16042c"/><polygon points="700,430 860,320 1000,430" fill="#16042c"/>
    <g fill="#ff8fb0"><circle cx="300" cy="398" r="10"/><circle cx="330" cy="408" r="7"/><circle cx="660" cy="402" r="9"/></g>
    <g fill="#d9c2ff"><circle cx="300" cy="412" r="4"/><circle cx="330" cy="420" r="3"/><circle cx="660" cy="415" r="4"/></g>
  </svg>`;
}

/* ================= СОСТОЯНИЕ ================= */

const $ = id => document.getElementById(id);
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = n => Math.floor(Math.random() * n);
const pick = arr => arr[rand(arr.length)];

let playerCount = 2;
let setupPlayers = [
  { name: "Игрок 1", gender: "male",   charId: "ork" },
  { name: "Игрок 2", gender: "female", charId: "fairy" },
  { name: "Игрок 3", gender: "male",   charId: "elf" },
  { name: "Игрок 4", gender: "female", charId: "mermaid" }
];

let players = [];
let current = 0;
let traps = new Map(); // pos -> {target, back}
let CELL_POINTS = [];
const CELLS_KEY = "igryRazumaCellPointsV1";
function loadCustomPoints() {
  try {
    const raw = localStorage.getItem(CELLS_KEY);
    if (!raw) return Array(150).fill(null);
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length !== 150) return Array(150).fill(null);
    return arr.map(p => (Array.isArray(p) && p.length >= 2 && isFinite(p[0]) && isFinite(p[1]))
      ? [Math.max(0, Math.min(100, +p[0])), Math.max(0, Math.min(100, +p[1]))] : null);
  } catch (_) { return Array(150).fill(null); }
}
let customPoints = loadCustomPoints();
const START_PT = [3, 96];
let busy = false;
let gameOver = false;

/* ================= ЗВУК (WebAudio, без файлов) ================= */

let audioCtx = null;
let soundOn = true;

function ensureAudio() {
  if (!soundOn) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  } catch (_) { return null; }
}

function tone(freq, dur = .12, type = "sine", vol = .13, delay = 0, slideTo = null) {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + dur);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + .02);
}

function noiseBurst(dur = .05, vol = .1, freq = 1000, delay = 0) {
  const ctx = ensureAudio(); if (!ctx) return;
  const t = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = freq; filter.Q.value = .8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(.001, t + dur);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(t);
}

function playStep(player) {
  const base = { ork: 150, elf: 320, fairy: 520, mermaid: 240 }[player.charId] || 280;
  noiseBurst(.04, .09, base * 3);
  tone(base, .07, "triangle", .10, 0, base * .55);
}
function playDice() { for (let i = 0; i < 8; i++) noiseBurst(.035, .12, 900 + Math.random() * 900, i * .085); }
/* Взвешенный кубик: 2 и 3 выпадают чаще остальных (среднее ~3.1 вместо 3.5) */
function rollDiceBiased() {
  const weights = [10, 28, 28, 16, 10, 8]; // 1..6, сумма 100
  let r = Math.random() * 100;
  for (let i = 0; i < 6; i++) { if ((r -= weights[i]) < 0) return i + 1; }
  return 3;
}
function playTask() { tone(880, .12, "sine", .10); tone(1175, .16, "sine", .09, .09); }
function playGood() { [523, 659, 784].forEach((f, i) => tone(f, .13, "triangle", .11, i * .09)); }
function playBad() { tone(300, .35, "sawtooth", .08, 0, 130); tone(190, .3, "triangle", .09, .05, 90); }
function playWin() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .22, "triangle", .12, i * .12)); }

$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  $("soundBtn").textContent = soundOn ? "🔊 Звук: вкл" : "🔇 Звук: выкл";
  if (soundOn) playGood();
});

/* ================= НАСТРОЙКА ИГРОКОВ ================= */

function charOf(p) {
  const list = CHARACTERS[p.gender];
  return list.find(c => c.id === p.charId) || list[0];
}

function renderSetup() {
  const wrap = $("playersSetup");
  wrap.innerHTML = "";
  for (let i = 0; i < playerCount; i++) {
    const p = setupPlayers[i];
    const card = document.createElement("div");
    card.className = "player-setup-card";

    const head = document.createElement("div");
    head.className = "player-setup-head";
    head.innerHTML = `<span class="p-dot" style="background:${PLAYER_COLORS[i]}"></span> Игрок ${i + 1}`;
    card.appendChild(head);

    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Имя";
    card.appendChild(nameLabel);

    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 18;
    input.value = p.name;
    input.placeholder = "Например, Анна";
    input.dataset.index = i;
    input.addEventListener("input", () => { p.name = input.value; validateSetup(); });
    card.appendChild(input);

    const genderLabel = document.createElement("label");
    genderLabel.textContent = "Пол";
    card.appendChild(genderLabel);

    const genderRow = document.createElement("div");
    genderRow.className = "gender-row";
    [["male", "🧔 Парень"], ["female", "👩 Девушка"]].forEach(([g, label]) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gender-btn" + (p.gender === g ? " active" : "");
      b.textContent = label;
      b.addEventListener("click", () => {
        p.gender = g;
        if (!CHARACTERS[g].some(c => c.id === p.charId)) p.charId = CHARACTERS[g][0].id;
        renderSetup();
      });
      genderRow.appendChild(b);
    });
    card.appendChild(genderRow);

    const charLabel = document.createElement("label");
    charLabel.textContent = p.gender === "male" ? "Персонаж: парни выбирают Орка или Эльфа" : "Персонаж: девушки выбирают Русалку или Фею";
    card.appendChild(charLabel);

    const opts = document.createElement("div");
    opts.className = "char-options";
    CHARACTERS[p.gender].forEach(c => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "char-option" + (p.charId === c.id ? " active" : "");
      b.innerHTML = `<img class="char-portrait" src="images/characters/${c.id}.jpg" alt="Персонаж ${c.name}" loading="lazy"><span class="cname">${c.name}</span><span class="cdesc">${c.desc}</span>`;
      b.addEventListener("click", () => { p.charId = c.id; renderSetup(); });
      opts.appendChild(b);
    });
    card.appendChild(opts);
    wrap.appendChild(card);
  }
  validateSetup();
}

function validateSetup() {
  const namesOk = setupPlayers.slice(0, playerCount).every(p => p.name.trim().length > 0);
  const adultOk = $("adultConfirm").checked;
  $("startBtn").disabled = !(namesOk && adultOk);
  $("setupHint").textContent = !namesOk
    ? "Заполните имена всех игроков."
    : !adultOk
      ? "Подтвердите, что всем игрокам есть 18 лет."
      : "Всё готово — можно начинать!";
}

$("countSelector").addEventListener("click", e => {
  const btn = e.target.closest("button[data-count]");
  if (!btn) return;
  playerCount = Number(btn.dataset.count);
  document.querySelectorAll("#countSelector button").forEach(b =>
    b.classList.toggle("active", Number(b.dataset.count) === playerCount));
  renderSetup();
});
$("adultConfirm").addEventListener("change", validateSetup);

/* ================= ЛОВУШКИ ================= */
/* Одна в каждых 20 клетках, позиция случайна каждую партию.
   Откат: на 2–3 клетки раньше ближайшей предыдущей клетки с заданием. */
function generateTraps() {
  traps = new Map();
  const blocks = [[1, 20], [21, 40], [41, 60], [61, 80], [81, 100], [101, 120], [121, 140], [141, 150]];
  blocks.forEach(([from, to]) => {
    const candidates = [];
    for (let pos = from; pos <= to; pos++) {
      if (pos % 5 !== 0 && pos % 10 !== 8 && pos !== 150) candidates.push(pos);
    }
    const pos = pick(candidates);
    const priorTask = Math.floor((pos - 1) / 5) * 5;
    const back = Math.random() < 0.5 ? 2 : 3;
    let target = priorTask >= 5 ? priorTask - back : Math.max(0, pos - back);
    if (target >= pos) target = Math.max(0, pos - back);
    traps.set(pos, { target, back: pos - target });
  });
}

/* ================= ПОЛЕ ================= */

function cellKind(pos) {
  if (pos === 150) return "finish";
  if (traps.has(pos)) return "trap";
  if (pos % 10 === 8) return "choice";
  if (pos % 5 === 0) return "task";
  return "plain";
}

function cellIcon(kind) {
  return { finish: "🏆", trap: "🪤", choice: "🎭", task: "⭐", plain: "" }[kind];
}

function cellTitle(pos) {
  const kind = cellKind(pos);
  const zone = getZone(pos);
  if (kind === "finish") return "Финиш! Клетка 150";
  if (kind === "trap") return `Ловушка: откат на клетку ${traps.get(pos).target}`;
  if (kind === "choice") return "Клетка выбора: пропуск хода или задание";
  if (kind === "task") return `Задание зоны «${zone.name}»`;
  return zone.name;
}

/* Большая общая карта (одна картинка, пять зон слева направо).
   Путь: 10 колонок × 15 рядов «змейкой». Каждая пара колонок — одна зона:
   клетки 1–30 пустыня, 31–60 горы, 61–90 пещера, 91–120 море, 121–150 бездна.
   Масштаб клетки зависит от глубины на карте: у дальнего (верхнего) края
   меньше, у ближнего (нижнего) края больше. */
const STONE_CLS = { desert: "stone-desert", mountains: "stone-mountains", cave: "stone-cave", sea: "stone-sea", abyss: "stone-abyss" };

const BAND_TOP = { desert: 3008, mountains: 2256, cave: 1504, sea: 752, abyss: 0 };
const WORLD_H = 3840;
function bigMapPath() {
  const pts = [];
  const fracs = [0.82, 0.66, 0.50, 0.34, 0.18];
  ZONES.forEach(zone => {
    const top = BAND_TOP[zone.taskKey];
    for (let r = 0; r < 5; r++) {
      const y = (top + fracs[r] * 832) / WORLD_H * 100;
      const xs = [];
      for (let c = 0; c < 6; c++) xs.push(8 + c * (84 / 5));
      if (r % 2 === 1) xs.reverse();
      xs.forEach(x => {
        const idx = pts.length;
        pts.push([
          Math.min(96, Math.max(4, x + Math.cos(idx * 2.1) * 1.0)),
          Math.min(98, Math.max(2, y + Math.sin(idx * 1.9) * 0.35))
        ]);
      });
    }
  });
  return pts;
}

function depthScaleByY(y) {
  const t = Math.max(0, Math.min(1, (y - 6) / 90));
  return 0.62 + t * 0.56; // у дальнего края ~0.62, у ближнего ~1.18
}

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";
  const SVGNS = "http://www.w3.org/2000/svg";
  const pts = bigMapPath();
  pts.forEach((pt, i) => { if (customPoints[i]) pts[i] = customPoints[i].slice(); });

  CELL_POINTS = pts;
  const panel = document.createElement("div");
  panel.className = "big-map-panel";
  panel.id = "mapViewport";
  const world = document.createElement("div");
  world.className = "map-world";
  world.id = "mapWorld";
  world.innerHTML = `<img class="big-map-photo" src="images/big-world.jpg" alt="Большая карта: пять зон от пустыни до бездны" onerror="this.remove()">`;
  const inner = document.createElement("div");
  inner.className = "zone-panel-inner path-inner";
  world.appendChild(inner);
  panel.appendChild(world);
  board.appendChild(panel);

  // Таблички зон по верхнему краю карты
  ZONES.forEach((zone, i) => {
    const sign = document.createElement("div");
    sign.className = "zone-sign big-sign";
    sign.style.left = "10px";
    sign.style.top = ((BAND_TOP[zone.taskKey] + 483) / WORLD_H * 100).toFixed(2) + "%";
    sign.innerHTML = `<span>${zone.icon} ${zone.name}</span><span class="zone-sign-range">клетки ${zone.from}–${zone.to}</span>`;
    inner.appendChild(sign);
  });

  // Клетки-«камни» вдоль тропы
  pts.forEach((pt, i) => {
    const pos = i + 1;
    const zone = ZONES[Math.floor(i / 30)];
    const kind = cellKind(pos);
    const cell = document.createElement("div");
    cell.className = "cell path-cell";
    cell.dataset.pos = pos;
    cell.title = cellTitle(pos);
    cell.style.left = pt[0] + "%";
    cell.style.top = pt[1] + "%";
    cell.style.setProperty("--s", depthScaleByY(pt[1]).toFixed(2));
    const prevPt = pts[Math.max(0, i - 1)], nextPt = pts[Math.min(pts.length - 1, i + 1)];
    const angDeg = Math.atan2(nextPt[1] - prevPt[1], (nextPt[0] - prevPt[0]) * 1.85) * 180 / Math.PI;
    cell.style.setProperty("--rot", Math.max(-18, Math.min(18, angDeg)).toFixed(1) + "deg");
    cell.innerHTML =
      `<span class="stone ${STONE_CLS[zone.taskKey]} stone-${kind}"><span class="stone-num">${pos}</span></span>` +
      `<span class="cell-icon">${cellIcon(kind)}</span>` +
      `<div class="tokens" id="tokens-${pos}"></div>`;
    inner.appendChild(cell);
  });

  const layer = document.createElement("div");
  layer.className = "tokens-layer";
  layer.id = "tokensLayer";
  inner.appendChild(layer);

  const ghost = document.createElement("div");
  ghost.className = "edit-ghost hidden";
  ghost.id = "editGhost";
  ghost.textContent = "1";
  inner.appendChild(ghost);
  panel.addEventListener("pointerdown", onMapPointerDown);
  panel.addEventListener("pointermove", onMapPointerMove);
}

/* ================= РЕНДЕР ================= */

function renderTokens() {
  document.querySelectorAll(".tokens").forEach(el => { el.innerHTML = ""; });
  players.forEach((p, idx) => {
    const box = $(`tokens-${p.pos}`);
    if (!box) return;
    const t = document.createElement("span");
    t.className = "token3d" + (idx === current ? " active" : "") + (p.walking ? " hidden-token" : "");
    t.title = `${p.name} — ${p.char.name} (клетка ${p.pos})`;
    t.innerHTML = `<span class="token-shadow"></span><span class="fig-wrap" style="--face:${p.facing || 1};border-bottom:4px solid ${p.color}">` +
      `<img class="token-cutout" src="images/characters/${p.charId}-cutout.png" alt=""></span>`;
    const img = t.querySelector("img");
    if (img) img.onerror = () => { t.querySelector(".fig-wrap").innerHTML = CHAR_SVG[p.charId]; };
    box.appendChild(t);
  });
  document.querySelectorAll(".cell").forEach(c =>
    c.classList.toggle("landed", Number(c.dataset.pos) === players[current].pos && players[current].pos > 0));
}

function renderStatus() {
  const wrap = $("playersStatus");
  wrap.innerHTML = "";
  players.forEach((p, idx) => {
    const zone = getZone(p.pos);
    const card = document.createElement("div");
    card.className = "status-card" + (idx === current && !gameOver ? " turn" : "");
    card.innerHTML =
      `<div class="sc-head"><span class="p-dot" style="background:${p.color}"></span>` +
      `<img class="sc-portrait" src="images/characters/${p.charId}.jpg" alt="">` + `<span>${escapeHtml(p.name)}</span>` +
      `<span class="sc-pos">${p.pos}</span></div>` +
      `<div class="sc-meta">${p.char.name} • ${zone.icon} ${zone.name}</div>` +
      `<div class="progress"><div style="width:${Math.round(p.pos / 150 * 100)}%;background:${p.color}"></div></div>` +
      (p.skipNext ? `<span class="skip-badge">⏭ пропустит следующий ход</span>` : "");
    wrap.appendChild(card);
  });
}

function updateCurrentUI() {
  const p = players[current];
  if (!p) return;
  $("currentAvatar").innerHTML = `<img class="current-portrait" src="images/characters/${p.charId}.jpg" alt="">`;
  $("currentAvatar").style.borderColor = p.color;
  $("currentName").textContent = p.name;
  const zone = getZone(p.pos);
  $("currentMeta").textContent = `${p.char.name} • клетка ${p.pos}${p.pos > 0 ? " • " + zone.icon + " " + zone.name : " • старт"}`;
}

function renderAll() { renderTokens(); renderStatus(); updateCurrentUI(); }

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function addLog(text, cls = "") { /* журнал игры убран */ }

/* ================= МОДАЛКИ ================= */

function showEvent({ icon, eyebrow, title, text, buttons }) {
  return new Promise(resolve => {
    $("eventIcon").textContent = icon;
    $("eventEyebrow").textContent = eyebrow;
    $("eventTitle").textContent = title;
    $("eventText").textContent = text;
    const box = $("eventButtons");
    box.innerHTML = "";
    buttons.forEach(b => {
      const btn = document.createElement("button");
      btn.className = b.primary ? "primary-btn" : "ghost-btn";
      btn.textContent = b.label;
      btn.addEventListener("click", () => {
        $("eventModal").classList.add("hidden");
        resolve(b.id);
      });
      box.appendChild(btn);
    });
    $("eventModal").classList.remove("hidden");
  });
}

function pickTask(player, avoidText) {
  const zone = getZone(player.pos);
  const pool = TASKS[zone.taskKey];
  let text = pick(pool);
  let guard = 0;
  while (text === avoidText && pool.length > 1 && guard++ < 10) text = pick(pool);
  const others = players.filter(p => p !== player);
  const target = others.length ? pick(others).name : "игрока рядом";
  return text.replaceAll("{target}", target);
}

async function offerTask(player) {
  let avoid = null;
  playTask();
  while (true) {
    const text = pickTask(player, avoid);
    avoid = text;
    const choice = await showEvent({
      icon: getZone(player.pos).icon,
      eyebrow: `Задание • зона «${getZone(player.pos).name}»`,
      title: `${player.char.emoji} ${player.name}, твой ход выполнить!`,
      text,
      buttons: [
        { id: "done", label: "Выполнено ♥", primary: true },
        { id: "another", label: "🔁 Другое задание" },
        { id: "pass", label: "Пропустить это задание" }
      ]
    });
    if (choice === "another") continue;
    if (choice === "done") { playGood(); addLog(`♥ ${player.name} выполнил(а) задание на клетке ${player.pos}.`, "good"); }
    else addLog(`${player.name} пропустил(а) задание (это всегда можно).`, "");
    return;
  }
}

/* ================= ХОД ================= */

function setDice(v) { $("dice").dataset.value = v; }

function cellElByPos(pos) {
  if (pos <= 0) return $("startStrip");
  return document.querySelector(`.cell[data-pos="${pos}"]`);
}

function worldPointForPos(pos) {
  if (!pos || pos <= 0) return { x: START_PT[0], y: START_PT[1] };
  const pt = CELL_POINTS[pos - 1] || START_PT;
  return { x: pt[0], y: pt[1] };
}

/* Камера большой карты: видна только окрестность текущего игрока */
let camX = 0, camY = 0, camAnimId = null;
function applyCamera() {
  const world = $("mapWorld");
  if (world) world.style.transform = `translate(${-camX}px,${-camY}px)`;
}
function cameraTargetForPoint(pt) {
  const vp = $("mapViewport"), world = $("mapWorld");
  if (!vp || !world) return { x: 0, y: 0 };
  const vw = vp.clientWidth, vh = vp.clientHeight;
  const ww = world.clientWidth, wh = world.clientHeight;
  const px = pt.x / 100 * ww, py = pt.y / 100 * wh;
  return {
    x: Math.max(0, Math.min(Math.max(0, ww - vw), px - vw / 2)),
    y: Math.max(0, Math.min(Math.max(0, wh - vh), py - vh / 2))
  };
}
function setCameraToPoint(pt) {
  const t = cameraTargetForPoint(pt);
  camX = t.x; camY = t.y; applyCamera();
}
function animateCameraToPoint(pt, dur = 550) {
  const target = cameraTargetForPoint(pt);
  const sx = camX, sy = camY, t0 = performance.now();
  if (camAnimId) cancelAnimationFrame(camAnimId);
  function step(now) {
    const p = Math.min(1, (now - t0) / dur);
    const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    camX = sx + (target.x - sx) * e;
    camY = sy + (target.y - sy) * e;
    applyCamera();
    if (p < 1) camAnimId = requestAnimationFrame(step);
  }
  camAnimId = requestAnimationFrame(step);
}
function followCameraAt(pt) {
  const t = cameraTargetForPoint(pt);
  camX += (t.x - camX) * 0.16;
  camY += (t.y - camY) * 0.16;
  applyCamera();
}

function createWalkerToken(player) {
  const layer = $("tokensLayer");
  if (!layer) return null;
  const el = document.createElement("span");
  el.className = "token3d walker-token walking";
  el.title = `${player.name} — ${player.char.name}`;
  el.innerHTML =
    `<span class="token-nameplate" style="background:${player.color}">${escapeHtml(player.name)}</span>` +
    `<span class="token-shadow"></span>` +
    `<span class="fig-wrap" style="--face:${player.facing || 1};border-bottom:4px solid ${player.color}">` +
    `<img class="token-cutout" src="images/characters/${player.charId}-cutout.png" alt=""></span>`;
  const img = el.querySelector("img");
  if (img) img.onerror = () => { el.querySelector(".fig-wrap").innerHTML = CHAR_SVG[player.charId]; };
  layer.appendChild(el);
  return el;
}

function placeWalker(el, pt) {
  el.style.left = pt.x + "%";
  el.style.top = pt.y + "%";
  el.style.setProperty("--ws", depthScaleByY(pt.y).toFixed(2));
}

function animateWalkerSegment(el, a, b, dur) {
  return new Promise(resolve => {
    const t0 = performance.now();
    function frame(now) {
      const t = Math.min(1, (now - t0) / dur);
      const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const pt = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
      placeWalker(el, pt);
      followCameraAt(pt);
      if (t < 1) requestAnimationFrame(frame); else resolve();
    }
    requestAnimationFrame(frame);
  });
}

async function animateMove(player, targetPos) {
  const fromPos = player.pos;
  const dir = targetPos >= fromPos ? 1 : -1;
  if (fromPos === targetPos) return;
  player.walking = true;
  renderTokens(); // прячем стоящую фишку — вместо неё идёт walker
  const walker = createWalkerToken(player);
  let prevPt = worldPointForPos(fromPos);
  if (walker) placeWalker(walker, prevPt);
  for (let p = fromPos + dir; ; p += dir) {
    const pt = worldPointForPos(p);
    if (Math.abs(pt.x - prevPt.x) > 0.01) player.facing = pt.x < prevPt.x ? -1 : 1;
    if (walker) {
      const fig = walker.querySelector(".fig-wrap");
      if (fig) fig.style.setProperty("--face", player.facing);
      playStep(player);
      await animateWalkerSegment(walker, prevPt, pt, 430);
    } else {
      await wait(300);
    }
    player.pos = p;
    renderStatus();
    prevPt = pt;
    if (p === targetPos) break;
  }
  if (walker) walker.remove();
  player.walking = false;
  renderAll();
}

function advanceTurn() {
  if (gameOver) return;
  let guard = 0;
  while (guard++ < 20) {
    current = (current + 1) % players.length;
    const p = players[current];
    if (p.skipNext) {
      p.skipNext = false;
      addLog(`😴 ${p.name} пропускает ход (клетка выбора).`, "bad");
      continue;
    }
    break;
  }
  busy = false;
  $("rollBtn").disabled = false;
  $("rollResult").textContent = `Ход игрока ${players[current].name}. Нажмите кубик!`;
  renderAll();
  // Камера фокусируется на месте текущего игрока
  animateCameraToPoint(worldPointForPos(players[current].pos));
}

async function resolveLanding(player) {
  // Финиш
  if (player.pos === 150) {
    gameOver = true;
    busy = false;
    $("rollBtn").disabled = true;
    const rest = players.filter(p => p !== player)
      .sort((a, b) => b.pos - a.pos)
      .map(p => `${p.char.emoji} ${escapeHtml(p.name)} — клетка ${p.pos}`).join("<br>");
    $("winTitle").textContent = `${player.char.emoji} ${player.name} дошёл(ла) до Пучины разврата!`;
    $("winText").innerHTML = `Победитель — <strong>${escapeHtml(player.name)}</strong> (${player.char.name}).<br><br>Остальные:${rest ? "<br>" + rest : " —"}`;
    playWin();
    $("winModal").classList.remove("hidden");
    addLog(`🏆 ${player.name} победил(а), достигнув клетки 150!`, "gold");
    renderAll();
    return;
  }

  const kind = cellKind(player.pos);

  if (kind === "trap") {
    playBad();
    const trap = traps.get(player.pos);
    addLog(`🪤 ${player.name} попал(а) в ловушку на клетке ${player.pos}! Откат на клетку ${trap.target}.`, "bad");
    $("rollResult").textContent = `🪤 Ловушка! ${player.name} откатывается на клетку ${trap.target}.`;
    await wait(800);
    await animateMove(player, trap.target);
    addLog(`↩️ ${player.name} теперь на клетке ${trap.target} (эффекты этой клетки не срабатывают).`, "");
    scrollToCell(player.pos);
    await wait(500);
    advanceTurn();
    return;
  }

  if (kind === "choice") {
    const choice = await showEvent({
      icon: "🎭",
      eyebrow: "Клетка выбора",
      title: `${player.name}, восьмая клетка десятки!`,
      text: `Ты остановился(лась) на клетке ${player.pos}. Выбирай: пропустить свой следующий ход — или выполнить задание зоны «${getZone(player.pos).name}» прямо сейчас.`,
      buttons: [
        { id: "task", label: "🎭 Выполнить задание", primary: true },
        { id: "skip", label: "⏭ Пропустить следующий ход" }
      ]
    });
    if (choice === "skip") {
      player.skipNext = true;
      addLog(`🎭 ${player.name} выбрал(а): пропустить следующий ход.`, "bad");
      advanceTurn();
      return;
    }
    await offerTask(player);
    advanceTurn();
    return;
  }

  if (kind === "task") {
    addLog(`⭐ ${player.name} на клетке задания ${player.pos} (зона «${getZone(player.pos).name}»).`, "gold");
    await offerTask(player);
    advanceTurn();
    return;
  }

  addLog(`${player.name} остановился(лась) на обычной клетке ${player.pos}.`, "");
  await wait(350);
  advanceTurn();
}

function scrollToCell(pos) {
  animateCameraToPoint(worldPointForPos(pos));
}

$("rollBtn").addEventListener("click", async () => {
  if (busy || gameOver) return;
  busy = true;
  $("rollBtn").disabled = true;
  const player = players[current];
  playDice();
  const diceEl = $("dice");
  diceEl.classList.add("rolling");
  const timer = setInterval(() => setDice(1 + rand(6)), 80);
  await wait(720);
  clearInterval(timer);
  diceEl.classList.remove("rolling");

  const roll = rollDiceBiased();
  setDice(roll);
  $("rollResult").textContent = `🎲 ${player.name} выбрасывает: ${roll}!`;
  addLog(`${player.char.emoji} ${player.name} бросает кубик: ${roll}.`, "");
  await wait(550);

  let target = player.pos + roll;
  if (target > 150) {
    const bounced = 150 - (target - 150);
    addLog(`↩️ Переброс через финиш! ${player.name} отскакивает с клетки 150 на клетку ${bounced}.`, "bad");
    $("rollResult").textContent = `↩️ Переброс! Отскок на клетку ${bounced}.`;
    target = bounced;
  }
  await animateMove(player, target);
  scrollToCell(player.pos);
  renderAll();
  await wait(350);
  await resolveLanding(player);
});

/* ================= СТАРТ / РЕСТАРТ ================= */

$("startBtn").addEventListener("click", () => {
  ensureAudio();
  try { localStorage.setItem(AGE_KEY, "1"); } catch (_) {}
  validateSetup();
  if ($("startBtn").disabled) return;

  players = setupPlayers.slice(0, playerCount).map((p, i) => ({
    name: p.name.trim(),
    gender: p.gender,
    charId: p.charId,
    char: charOf(p),
    color: PLAYER_COLORS[i],
    pos: 0,
    skipNext: false,
    lastTask: null,
    walking: false,
    facing: 1
  }));
  current = 0;
  gameOver = false;
  busy = false;
  generateTraps();
  buildBoard();
  $("setupScreen").classList.add("hidden");
  $("gameScreen").classList.remove("hidden");
  $("gameLog").innerHTML = "";
  setDice(6);
  $("rollBtn").disabled = false;
  $("rollResult").textContent = `Ход игрока ${players[0].name}. Нажмите кубик!`;
  renderAll();
  setCameraToPoint(worldPointForPos(1));
  addLog(`🏁 Игра началась! ${players.map(p => `${p.char.emoji} ${p.name}`).join(", ")} — на старте.`, "gold");
  addLog(`🪤 В каждой двадцатке спрятана ловушка-откат — позиции случайны в этой партии.`, "");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function resetToSetup() {
  gameOver = false;
  busy = false;
  $("winModal").classList.add("hidden");
  $("eventModal").classList.add("hidden");
  $("gameScreen").classList.add("hidden");
  $("setupScreen").classList.remove("hidden");
  validateSetup();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$("restartBtn").addEventListener("click", () => {
  if (confirm("Начать новую игру? Текущий прогресс будет сброшен.")) resetToSetup();
});
$("winRestartBtn").addEventListener("click", resetToSetup);

$("rulesBtn").addEventListener("click", () => $("rulesModal").classList.remove("hidden"));
$("rulesCloseBtn").addEventListener("click", () => $("rulesModal").classList.add("hidden"));
$("rulesModal").addEventListener("click", e => { if (e.target === $("rulesModal")) $("rulesModal").classList.add("hidden"); });

renderSetup();

/* ================= ВОЗРАСТ: подтверждение один раз при первом запуске ================= */
const AGE_KEY = "igryRazumaAgeConfirmedV1";
function initAgeConfirm() {
  try {
    if (localStorage.getItem(AGE_KEY) === "1") {
      const cb = $("adultConfirm");
      cb.checked = true;
      cb.disabled = true;
      const label = document.querySelector(".adult-check span");
      if (label) label.textContent = "Подтверждение возраста уже пройдено при первом запуске ✓";
      validateSetup();
    }
  } catch (_) {}
}
initAgeConfirm();

window.addEventListener("resize", () => {
  if (players.length && !$("gameScreen").classList.contains("hidden")) {
    setCameraToPoint(worldPointForPos(players[current].pos));
  }
});

/* ================= РЕДАКТОР РАСПОЛОЖЕНИЯ КЛЕТОК ================= */
let editMode = false, editNext = 1, editHistory = [];

function saveCustomPoints() {
  try { localStorage.setItem(CELLS_KEY, JSON.stringify(customPoints)); } catch (_) {}
}

function applyCellPosition(pos) {
  const cell = document.querySelector(`.path-cell[data-pos="${pos}"]`);
  if (!cell) return;
  const pt = CELL_POINTS[pos - 1];
  if (!pt) return;
  cell.style.left = pt[0] + "%";
  cell.style.top = pt[1] + "%";
  cell.style.setProperty("--s", depthScaleByY(pt[1]).toFixed(2));
  [pos - 1, pos, pos + 1].forEach(p => {
    if (p < 1 || p > 150) return;
    const c = document.querySelector(`.path-cell[data-pos="${p}"]`);
    if (!c) return;
    const prev = CELL_POINTS[Math.max(0, p - 2)], next = CELL_POINTS[Math.min(149, p)];
    const ang = Math.atan2(next[1] - prev[1], (next[0] - prev[0]) * 1.85) * 180 / Math.PI;
    c.style.setProperty("--rot", Math.max(-18, Math.min(18, ang)).toFixed(1) + "deg");
  });
}
function applyAllCellPositions() { for (let p = 1; p <= 150; p++) applyCellPosition(p); }

function clientToWorldPercent(clientX, clientY) {
  const world = $("mapWorld");
  if (!world) return null;
  const r = world.getBoundingClientRect();
  return {
    x: Math.max(1, Math.min(99, (clientX - r.left) / r.width * 100)),
    y: Math.max(1, Math.min(99, (clientY - r.top) / r.height * 100))
  };
}

function updateEditHint() {
  const h = $("editHint");
  if (h) h.textContent = editNext > 150
    ? "Все 150 клеток расставлены ✓ Нажмите «Готово»."
    : `Кликните по карте: ставим клетку №${editNext} из 150. Ошибка — кнопка «Отменить».`;
  const g = $("editGhost");
  if (g) g.textContent = editNext > 150 ? "✓" : editNext;
}

function setEditMode(on) {
  editMode = on;
  $("mapEditorBar").classList.toggle("hidden", !on);
  $("editMapBtn").textContent = on ? "✏️ Редактирование..." : "✏️ Клетки на карте";
  const ghost = $("editGhost");
  if (ghost) ghost.classList.toggle("hidden", !on);
  if (on) {
    editNext = 1;
    editHistory = [];
    updateEditHint();
    $("rollBtn").disabled = true;
  } else if (!gameOver) {
    $("rollBtn").disabled = false;
  }
}

function placeCellAt(clientX, clientY) {
  if (editNext > 150 || busy) return;
  const pt = clientToWorldPercent(clientX, clientY);
  if (!pt) return;
  const idx = editNext - 1;
  editHistory.push({ idx, prev: CELL_POINTS[idx].slice(), prevCustom: customPoints[idx] ? customPoints[idx].slice() : null });
  customPoints[idx] = [+pt.x.toFixed(1), +pt.y.toFixed(1)];
  CELL_POINTS[idx] = customPoints[idx].slice();
  saveCustomPoints();
  applyCellPosition(editNext);
  renderTokens();
  editNext++;
  updateEditHint();
}

function onMapPointerDown(e) {
  if (!editMode) return;
  e.preventDefault();
  placeCellAt(e.clientX, e.clientY);
}
function onMapPointerMove(e) {
  if (!editMode) return;
  const pt = clientToWorldPercent(e.clientX, e.clientY);
  const g = $("editGhost");
  if (!g || !pt) return;
  g.style.left = pt.x + "%";
  g.style.top = pt.y + "%";
}

$("editMapBtn").addEventListener("click", () => {
  if (busy && !editMode) { alert("Дождитесь конца хода."); return; }
  setEditMode(!editMode);
});
$("editDoneBtn").addEventListener("click", () => setEditMode(false));
$("editUndoBtn").addEventListener("click", () => {
  const last = editHistory.pop();
  if (!last) return;
  customPoints[last.idx] = last.prevCustom;
  CELL_POINTS[last.idx] = last.prev;
  saveCustomPoints();
  applyCellPosition(last.idx + 1);
  renderTokens();
  editNext = last.idx + 1;
  updateEditHint();
});
$("editResetBtn").addEventListener("click", () => {
  if (!confirm("Сбросить все свои позиции клеток к исходным?")) return;
  customPoints = Array(150).fill(null);
  CELL_POINTS = bigMapPath();
  editHistory = [];
  editNext = 1;
  saveCustomPoints();
  applyAllCellPositions();
  renderTokens();
  updateEditHint();
});
$("editExportBtn").addEventListener("click", () => {
  const payload = { app: "igry-razuma", version: 1, points: CELL_POINTS.map(p => [+p[0].toFixed(1), +p[1].toFixed(1)]) };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "cells-layout.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
});
$("editImportInput").addEventListener("change", async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    const arr = Array.isArray(data) ? data : data.points;
    if (!Array.isArray(arr) || arr.length !== 150) throw new Error("нужен массив из 150 точек");
    const pts = arr.map(p => {
      if (!Array.isArray(p) || p.length < 2 || !isFinite(p[0]) || !isFinite(p[1])) throw new Error("неверная точка в файле");
      return [Math.max(0, Math.min(100, +p[0])), Math.max(0, Math.min(100, +p[1]))];
    });
    customPoints = pts.map(p => p.slice());
    CELL_POINTS = pts.map(p => p.slice());
    editHistory = [];
    editNext = 151;
    saveCustomPoints();
    applyAllCellPositions();
    renderTokens();
    updateEditHint();
  } catch (err) {
    alert("Не удалось импортировать: " + err.message);
  }
  e.target.value = "";
});
document.querySelectorAll(".edit-jump").forEach(btn => {
  btn.addEventListener("click", () => {
    const top = BAND_TOP[btn.dataset.zone];
    if (top !== undefined) animateCameraToPoint({ x: 50, y: (top + 416) / WORLD_H * 100 });
  });
});
