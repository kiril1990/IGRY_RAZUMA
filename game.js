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

/* Живой фон: шум ветра/моря меняется по зоне игрока, в пещере капает вода */
let amb = null, ambTimer = null;
function startAmbience() {
  if (amb || !soundOn) return;
  const ctx = ensureAudio(); if (!ctx) return;
  try {
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .04 * w) / 1.04; data[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 420; filter.Q.value = .6;
    const gain = ctx.createGain(); gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(.03, ctx.currentTime + 2);
    src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    src.start();
    amb = { src, filter, gain };
    ambTimer = setInterval(updateAmbience, 1500);
    updateAmbience(0);
  } catch (_) {}
}
function stopAmbience() {
  if (!amb) return;
  clearInterval(ambTimer); ambTimer = null;
  const a = amb; amb = null;
  try {
    a.gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + .4);
    setTimeout(() => { try { a.src.stop(); } catch (_) {} }, 500);
  } catch (_) {}
}
function updateAmbience(smooth = 1.2) {
  if (!amb || !audioCtx) return;
  const key = players.length ? getZone(players[current].pos).taskKey : "desert";
  const prof = { desert: [380, .032], mountains: [540, .037], cave: [240, .020], sea: [720, .044], abyss: [170, .034] }[key] || [420, .03];
  const t = audioCtx.currentTime;
  amb.filter.frequency.linearRampToValueAtTime(prof[0], t + smooth);
  amb.gain.gain.linearRampToValueAtTime(prof[1], t + smooth);
  if (key === "cave" && Math.random() < .5) tone(1350, .09, "sine", .04, 0, 680);
  if (key === "abyss" && Math.random() < .3) tone(72, .9, "sine", .045, 0, 58);
  if (key === "sea" && Math.random() < .25) noiseBurst(.18, .03, 500);
}

$("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;
  $("soundBtn").textContent = soundOn ? "🔊 Звук: вкл" : "🔇 Звук: выкл";
  if (soundOn) { playGood(); startAmbience(); } else stopAmbience();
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

/* ================= ПОЛНОЦЕННЫЙ ИГРОВОЙ МИР (Canvas RPG) =================
   Мир 2400x5200 рисуется кодом каждый кадр: ландшафт пяти зон, объекты,
   живые существа с поведением, вода, свет. Персонаж управляется игроком
   (джойстик / WASD / клик по карте) и идёт сам — после броска кубика нужно
   дойти до камня назначения (подсвечен лучом). */

const WORLD_W = 2400, WORLD_H = 5200, ZONE_H = WORLD_H / 5;
const ZONE_TOP = zi => (4 - zi) * ZONE_H; // zi: 0 пустыня (низ) … 4 бездна (верх)
function zoneIndexAtY(y) {
  return Math.max(0, Math.min(4, Math.floor((WORLD_H - y) / ZONE_H)));
}
function shoreYAt(x) {
  return ZONE_TOP(3) + ZONE_H * 0.70 + Math.sin(x * 0.008) * 22 + Math.sin(x * 0.021) * 8;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Камни 1–150 по миру: 5 рядов змейкой в каждой зоне, снизу вверх */
function defaultStoneWorld() {
  const pts = [];
  const rowFrac = [0.10, 0.30, 0.50, 0.70, 0.88]; // от низа зоны вверх
  const colFrac = [0.10, 0.26, 0.42, 0.58, 0.74, 0.90];
  for (let zi = 0; zi < 5; zi++) {
    const bot = ZONE_TOP(zi) + ZONE_H;
    for (let r = 0; r < 5; r++) {
      const y = bot - rowFrac[r] * ZONE_H;
      const xs = colFrac.map(f => f * WORLD_W);
      if (r % 2 === 1) xs.reverse();
      xs.forEach(x => {
        const idx = pts.length;
        pts.push([
          Math.max(90, Math.min(WORLD_W - 90, x + Math.cos(idx * 2.1) * 18)),
          Math.max(80, Math.min(WORLD_H - 80, y + Math.sin(idx * 1.9) * 14))
        ]);
      });
    }
  }
  return pts;
}
function spawnCampPoint() {
  const s1 = CELL_POINTS[0] || [240, 5076];
  return {
    x: Math.max(110, Math.min(WORLD_W - 110, s1[0] - 160)),
    y: Math.max(120, Math.min(WORLD_H - 120, s1[1] - 40))
  };
}
function spawnPointFor(i) {
  const c = spawnCampPoint();
  const offs = [[-78, 46], [78, 54], [-104, -16], [104, -8]];
  const o = offs[i % offs.length];
  const clampPt = (x, y) => ({
    x: Math.max(44, Math.min(WORLD_W - 44, x)),
    y: Math.max(44, Math.min(WORLD_H - 44, y))
  });
  const first = clampPt(c.x + o[0], c.y + o[1]);
  if (!collidesAt(first.x, first.y, 16)) return first;
  // Точка занята объектом (палатка/костёр) — ищем свободную вокруг лагеря
  for (let rad = 70; rad <= 200; rad += 15) {
    for (let a = 0; a < 12; a++) {
      const ang = a / 12 * Math.PI * 2 + i * .7;
      const cand = clampPt(c.x + Math.cos(ang) * rad, c.y + Math.sin(ang) * rad);
      if (!collidesAt(cand.x, cand.y, 16)) return cand;
    }
  }
  return first;
}

/* Глобальное состояние мира */
let worldProps = [], worldCreatures = [];
let camFocus = spawnCampPoint(), camGoal = { x: camFocus.x, y: camFocus.y }, camMode = "goto";
let camZoom = 1, zoomTarget = 1;
let tapTarget = null;
let joyVec = { x: 0, y: 0, active: false };
let worldT = 0;

const PROP_RADIUS = {
  palm: 16, pine: 15, tree: 17, cactus: 12, rock: 20, deadBush: 11, bones: 10,
  stalagmite: 16, crystal: 13, brazier: 12, coral: 12, runestone: 15,
  obelisk: 17, tent: 30, cabin: 42, hut: 40, campfire: 20, portal: 60, floatRock: 0, pyramid: 72
};
function genProps(stones) {
  const rng = mulberry32(987654321);
  const props = [];
  const camp = spawnCampPoint();
  const pyr = { x: camp.x + 35, y: camp.y - 256 }; // большая пирамида за лагерем
  const nearStone = (x, y, d) => stones.some(s => Math.hypot(s[0] - x, s[1] - y) < d);
  const nearProp = (x, y, d) => props.some(pr => Math.hypot(pr.x - x, pr.y - y) < d);
  const pathPts = [[camp.x, camp.y], ...stones];
  const distToPath = (x, y) => {
    let best = 1e12;
    for (let i = 0; i < pathPts.length - 1; i++) {
      const a = pathPts[i], b = pathPts[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const L2 = dx * dx + dy * dy;
      let tt = L2 ? ((x - a[0]) * dx + (y - a[1]) * dy) / L2 : 0;
      tt = Math.max(0, Math.min(1, tt));
      const px = a[0] + dx * tt - x, py = a[1] + dy * tt - y;
      const d = px * px + py * py;
      if (d < best) best = d;
    }
    return Math.sqrt(best);
  };
  function add(type, x, y, scaleMul) {
    props.push({
      type, x, y, zone: zoneIndexAtY(y),
      r: PROP_RADIUS[type] || 14,
      seed: rng(), scale: (scaleMul || 1) * (0.85 + rng() * 0.45),
      phase: rng() * Math.PI * 2
    });
  }
  const zoneTypes = [
    ["cactus", "cactus", "rock", "deadBush", "bones", "palm"],
    ["pine", "pine", "pine", "rock", "rock", "bush"],
    ["stalagmite", "stalagmite", "crystal", "rock", "brazier"],
    null, // море — отдельно (вода/суша)
    ["floatRock", "runestone", "crystal", "obelisk", "rock"]
  ];
  const zoneCounts = [24, 30, 28, 26, 24];
  for (let zi = 0; zi < 5; zi++) {
    for (let n = 0; n < zoneCounts[zi]; n++) {
      for (let attempt = 0; attempt < 60; attempt++) {
        const x = 70 + rng() * (WORLD_W - 140);
        const y = ZONE_TOP(zi) + 70 + rng() * (ZONE_H - 140);
        if (nearStone(x, y, 158) || nearProp(x, y, 68) || distToPath(x, y) < 85) continue;
        if (Math.hypot(x - camp.x, y - camp.y) < 190) continue;
        if (Math.hypot(x - pyr.x, y - pyr.y) < 215) continue;
        let type;
        if (zi === 3) {
          const inWater = y < shoreYAt(x) - 40;
          type = inWater
            ? (rng() < .62 ? "coral" : "rock")
            : ["palm", "palm", "rock", "bush"][(rng() * 4) | 0];
        } else {
          const pool = zoneTypes[zi];
          type = pool[(rng() * pool.length) | 0];
        }
        add(type, x, y);
        break;
      }
    }
  }
  // Рукотворные места: лагерь старта, хижины, портал финиша, жаровни у пещерных камней
  add("campfire", camp.x, camp.y, 1.25);
  add("pyramid", pyr.x, pyr.y, 0.8);
  add("brazier", Math.max(50, pyr.x - 62), pyr.y + 42, 1);
  add("brazier", Math.min(WORLD_W - 50, pyr.x + 62), pyr.y + 42, 1);
  add("cabin", 430, ZONE_TOP(1) + 625, 1.35);
  add("hut", 2254, shoreYAt(2254) + 304, 1.3);
  add("portal", Math.min(WORLD_W - 120, stones[149][0] + 240), Math.max(190, stones[149][1] - 175), 1.3);
  for (let posNum = 66; posNum <= 88; posNum += 8) {
    const s = stones[posNum - 1];
    let placed = false;
    for (let ang = 0; ang < Math.PI * 2 && !placed; ang += .18) {
      for (const rad of [132, 150, 172]) {
        const bx = s[0] + Math.cos(ang + posNum) * rad;
        const by = s[1] + Math.sin(ang + posNum) * rad;
        if (bx < 60 || bx > WORLD_W - 60 || by < 60 || by > WORLD_H - 60) continue;
        if (distToPath(bx, by) < 82) continue;
        if (nearStone(bx, by, 118) || nearProp(bx, by, 60)) continue;
        add("brazier", bx, by, 1);
        placed = true;
        break;
      }
    }
  }
  return props;
}
function genCreatures(stones) {
  const rng = mulberry32(424242);
  const out = [];
  const nearStone = (x, y, d) => stones.some(s => Math.hypot(s[0] - x, s[1] - y) < d);
  const plan = [
    [0, [["camel", 2], ["scorpion", 3]]],
    [1, [["deer", 3], ["goat", 3], ["rabbit", 3]]],
    [2, [["bat", 4], ["spider", 3]]],
    [3, [["crab", 4], ["gull", 3], ["fish", 3]]],
    [4, [["wisp", 4], ["bat", 2]]]
  ];
  plan.forEach(([zi, types]) => {
    types.forEach(([type, count]) => {
      for (let n = 0; n < count; n++) {
        for (let attempt = 0; attempt < 30; attempt++) {
          let x = 90 + rng() * (WORLD_W - 180);
          let y = ZONE_TOP(zi) + 90 + rng() * (ZONE_H - 180);
          if (type === "fish") y = ZONE_TOP(3) + 90 + rng() * 430;
          if (type === "gull") y = Math.max(ZONE_TOP(3) + 60, Math.min(ZONE_TOP(3) + ZONE_H - 60, shoreYAt(x) - 30 + rng() * 170));
          if (nearStone(x, y, 115)) continue;
          out.push({
            type, x, y, homeX: x, homeY: y, tx: x, ty: y,
            state: "idle", timer: rng() * 2.5, phase: rng() * 20,
            face: rng() < .5 ? -1 : 1, seed: rng(),
            moving: false, dirX: 1, dirY: 0
          });
          break;
        }
      }
    });
  });
  return out;
}

/* ================= ПОСТРОЕНИЕ МИРА НА ЭКРАНЕ ================= */

function resizeCanvasWorld() {
  const canvas = $("worldCanvas"), panel = $("mapViewport");
  if (!canvas || !panel) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = panel.clientWidth, h = panel.clientHeight;
  if (!w || !h) return;
  const nw = Math.round(w * dpr), nh = Math.round(h * dpr);
  if (canvas.width !== nw || canvas.height !== nh) { canvas.width = nw; canvas.height = nh; }
  canvas._cssW = w; canvas._cssH = h; canvas._dpr = dpr;
}
function clientToWorldPoint(clientX, clientY) {
  const canvas = $("worldCanvas");
  if (!canvas) return { x: WORLD_W / 2, y: WORLD_H / 2 };
  const r = canvas.getBoundingClientRect();
  const vr = viewRect();
  return {
    x: vr.l + (clientX - r.left) / vr.scale,
    y: vr.t + (clientY - r.top) / vr.scale
  };
}

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";
  const pts = defaultStoneWorld();
  pts.forEach((pt, i) => {
    if (customPoints[i]) pts[i] = [customPoints[i][0] / 100 * WORLD_W, customPoints[i][1] / 100 * WORLD_H];
  });
  CELL_POINTS = pts;
  worldProps = genProps(pts);
  worldCreatures = genCreatures(pts);
  wfx = [];
  ambPartsW = [];

  const ss = $("startStrip");
  if (ss) ss.classList.add("hidden");

  const panel = document.createElement("div");
  panel.className = "big-map-panel";
  panel.id = "mapViewport";

  const canvas = document.createElement("canvas");
  canvas.className = "world-canvas";
  canvas.id = "worldCanvas";
  panel.appendChild(canvas);

  const banner = document.createElement("div");
  banner.className = "zone-banner";
  banner.id = "zoneBanner";
  panel.appendChild(banner);

  const zoom = document.createElement("div");
  zoom.className = "map-zoom";
  zoom.innerHTML = `<button type="button" data-zoom="in" title="Приблизить мир" aria-label="Приблизить">+</button>` +
    `<button type="button" data-zoom="out" title="Отдалить мир" aria-label="Отдалить">−</button>` +
    `<button type="button" data-zoom="home" title="К текущему игроку" aria-label="К игроку">◎</button>`;
  zoom.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("pointerdown", e => e.stopPropagation());
    btn.addEventListener("click", () => {
      if (btn.dataset.zoom === "in") zoomCamera(1.25);
      else if (btn.dataset.zoom === "out") zoomCamera(1 / 1.25);
      else {
        const p = players.length ? players[current] : null;
        if (p && p.wx !== undefined) { camGoal = { x: p.wx, y: p.wy }; camMode = "follow"; }
      }
    });
  });
  panel.appendChild(zoom);

  const joy = document.createElement("div");
  joy.className = "joy-base";
  joy.id = "joyBase";
  joy.innerHTML = `<div class="joy-knob" id="joyKnob"></div>`;
  panel.appendChild(joy);
  attachJoystick();

  const ghost = document.createElement("div");
  ghost.className = "edit-ghost hidden";
  ghost.id = "editGhost";
  ghost.textContent = "1";
  panel.appendChild(ghost);

  panel.addEventListener("pointerdown", onMapPointerDown);
  panel.addEventListener("pointermove", onMapPointerMove);

  camZoom = zoomTarget = defaultZoomLevel();
  camFocus = spawnCampPoint();
  camGoal = { x: camFocus.x, y: camFocus.y };
  camMode = "goto";
  tapTarget = null;
  pendingQuest = null;
  lastZoneAnnounced = -1;

  board.appendChild(panel);
  resizeCanvasWorld();
  startWorldLoop();
}


/* ================= ЖИВОЙ МИР: ВВОД, ФИЗИКА, ОБНОВЛЕНИЕ ================= */

let wfx = [], ambPartsW = [], cloudShadows = [], skyBirds = [];
let lastWorldT = 0, worldLoopStarted = false;
const keysDown = new Set();

window.addEventListener("keydown", e => {
  keysDown.add(e.code);
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)
    && players.length && !$("gameScreen").classList.contains("hidden")) e.preventDefault();
});
window.addEventListener("keyup", e => keysDown.delete(e.code));

function hash2(x, y) {
  const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}
function rrPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function attachJoystick() {
  const base = $("joyBase"), knob = $("joyKnob");
  if (!base || !knob) return;
  let pid = null;
  function updateFromEvent(e) {
    const r = base.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const len = Math.hypot(dx, dy), maxR = 38;
    if (len > maxR) { dx = dx / len * maxR; dy = dy / len * maxR; }
    knob.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px)`;
    joyVec.x = dx / maxR; joyVec.y = dy / maxR; joyVec.active = true;
    tapTarget = null;
  }
  function reset() {
    pid = null;
    joyVec.x = 0; joyVec.y = 0; joyVec.active = false;
    knob.style.transform = "translate(-50%,-50%)";
  }
  base.addEventListener("pointerdown", e => {
    e.stopPropagation();
    pid = e.pointerId;
    try { base.setPointerCapture(pid); } catch (_) {}
    updateFromEvent(e);
  });
  base.addEventListener("pointermove", e => { if (e.pointerId === pid) updateFromEvent(e); });
  base.addEventListener("pointerup", reset);
  base.addEventListener("pointercancel", reset);
}
function inputVector() {
  if (joyVec.active && Math.hypot(joyVec.x, joyVec.y) > .14) return { x: joyVec.x, y: joyVec.y };
  let x = 0, y = 0;
  if (keysDown.has("KeyA") || keysDown.has("ArrowLeft")) x -= 1;
  if (keysDown.has("KeyD") || keysDown.has("ArrowRight")) x += 1;
  if (keysDown.has("KeyW") || keysDown.has("ArrowUp")) y -= 1;
  if (keysDown.has("KeyS") || keysDown.has("ArrowDown")) y += 1;
  const len = Math.hypot(x, y);
  if (len > 1) { x /= len; y /= len; }
  return { x, y };
}
function modalIsOpen() {
  const m = $("eventModal"), w = $("winModal");
  return (m && !m.classList.contains("hidden")) || (w && !w.classList.contains("hidden"));
}
function collidesAt(x, y, r) {
  if (x < 26 || x > WORLD_W - 26 || y < 26 || y > WORLD_H - 26) return true;
  for (const pr of worldProps) {
    if (!pr.r) continue;
    const dx = pr.x - x, dy = pr.y - y, rr = pr.r + r;
    if (dx * dx + dy * dy < rr * rr) return true;
  }
  return false;
}
function inWaterAt(x, y) {
  return zoneIndexAtY(y) === 3 && y < shoreYAt(x);
}
const CHAR_SPEED_MOD = { ork: .97, elf: 1.06, fairy: 1.09, mermaid: .78 };
function heroSpeed(p) {
  let s = 338 * (CHAR_SPEED_MOD[p.charId] || 1);
  const zi = zoneIndexAtY(p.wy);
  if (zi === 3 && inWaterAt(p.wx, p.wy)) {
    if (p.charId === "mermaid") s *= 1.38;
    else if (p.charId === "fairy") s *= 1.0;
    else {
      const depth = shoreYAt(p.wx) - p.wy;
      s *= Math.max(.62, .92 - depth / 900 * .3);
    }
  } else if (p.charId === "mermaid") {
    s *= 1.0; // на суше ползёт — в море её стихия
  }
  if (zi === 2) s *= .96;
  if (zi === 4) s *= .93;
  return s;
}
const STEP_DIST = { ork: 48, elf: 41, fairy: 30, mermaid: 44 };
function updatePlayerControl(dt) {
  const p = players[current];
  if (!p || p.wx === undefined || editMode || modalIsOpen()) {
    if (p) p._moveAmt = Math.max(0, (p._moveAmt || 0) - dt * 8);
    return;
  }
  let vx = 0, vy = 0, hasInput = false;
  const iv = inputVector();
  if (Math.hypot(iv.x, iv.y) > .14) {
    vx = iv.x; vy = iv.y; hasInput = true;
    tapTarget = null;
  } else if (tapTarget) {
    const dx = tapTarget.x - p.wx, dy = tapTarget.y - p.wy;
    const d = Math.hypot(dx, dy);
    if (d < 12) tapTarget = null;
    else { vx = dx / d; vy = dy / d; hasInput = true; }
  }
  let moved = 0;
  if (hasInput) {
    // Клик-цель за деревом/камнем: временно обходим препятствие сбоку
    if (tapTarget && (p._stuckT || 0) > .3) {
      if (!p._stuckSide) p._stuckSide = ((p._seed * 7) % 1) < .5 ? 1 : -1;
      let nvx = vx - vy * p._stuckSide * 1.25;
      let nvy = vy + vx * p._stuckSide * 1.25;
      const nl = Math.hypot(nvx, nvy) || 1;
      vx = nvx / nl; vy = nvy / nl;
    }
    const sp = heroSpeed(p);
    const mx = vx * sp * dt, my = vy * sp * dt;
    let nx = p.wx + mx, ny = p.wy;
    if (!collidesAt(nx, ny, 16)) { moved += Math.abs(nx - p.wx); p.wx = nx; }
    ny = p.wy + my;
    if (!collidesAt(p.wx, ny, 16)) { moved += Math.abs(ny - p.wy); p.wy = ny; }
    if (moved > 0.01) {
      const adx = vx, ady = vy;
      const cur = p._dirX || 0, cuy = p._dirY || 1;
      p._dirX = cur + (adx - cur) * Math.min(1, dt * 14);
      p._dirY = cuy + (ady - cuy) * Math.min(1, dt * 14);
      if (Math.abs(p._dirX) > .12) p._face = p._dirX < 0 ? -1 : 1;
      p._phase = (p._phase || 0) + moved * 0.052;
      p._stepAcc = (p._stepAcc || 0) + moved;
      p._trailAcc = (p._trailAcc || 0) + moved;
      const stepD = STEP_DIST[p.charId] || 44;
      if (p._stepAcc >= stepD) { p._stepAcc -= stepD; spawnStepFx(p); }
      if (p.charId === "fairy" && p._trailAcc > 26) { p._trailAcc = 0; spawnSparkleAt(p.wx, p.wy - 30, "rgba(255,220,140,"); }
      if (p.charId === "mermaid" && inWaterAt(p.wx, p.wy) && p._trailAcc > 40) { p._trailAcc = 0; spawnSparkleAt(p.wx, p.wy - 8, "rgba(160,235,255,"); }
    }
  }
  if (hasInput && tapTarget) {
    const expected = heroSpeed(p) * dt;
    if (moved < expected * .3) p._stuckT = (p._stuckT || 0) + dt;
    else { p._stuckT = 0; p._stuckSide = 0; }
  } else { p._stuckT = 0; p._stuckSide = 0; }
  const targetAmt = moved > 0.01 ? 1 : 0;
  p._moveAmt = (p._moveAmt || 0) + (targetAmt - (p._moveAmt || 0)) * Math.min(1, dt * 9);

  // Зона игрока — для баннера при входе в новую зону
  announceZoneAtPoint({ x: p.wx, y: p.wy });

  // Дошёл до камня назначения?
  checkQuestArrival(p);
}

const CREATURE_CFG = {
  camel:    { speed: 46, flee: 120 },
  scorpion: { speed: 88, flee: 190 },
  deer:     { speed: 55, flee: 165 },
  goat:     { speed: 50, flee: 140 },
  rabbit:   { speed: 72, flee: 180 },
  bat:      { speed: 98, flee: 150 },
  spider:   { speed: 76, flee: 170 },
  crab:     { speed: 62, flee: 150 },
  gull:     { speed: 42, flee: 130 },
  fish:     { speed: 48, flee: 0 },
  wisp:     { speed: 82, flee: 120 }
};
function updateCreatures(dt) {
  const flyers = { bat: 1, gull: 1, wisp: 1, fish: 1 };
  for (const c of worldCreatures) {
    const cfg = CREATURE_CFG[c.type] || { speed: 50, flee: 130 };
    c.timer -= dt;
    c.moving = false;
    let nearP = null, nd = 1e9;
    for (const p of players) {
      if (p.wx === undefined) continue;
      const d = Math.hypot(p.wx - c.x, p.wy - c.y);
      if (d < nd) { nd = d; nearP = p; }
    }
    const pickTarget = () => {
      for (let tries = 0; tries < 8; tries++) {
        const ang = Math.random() * Math.PI * 2, rad = 90 + Math.random() * 230;
        let tx = Math.max(56, Math.min(WORLD_W - 56, c.homeX + Math.cos(ang) * rad));
        let ty = Math.max(56, Math.min(WORLD_H - 56, c.homeY + Math.sin(ang) * rad));
        if (c.type === "fish") {
          ty = Math.max(ZONE_TOP(3) + 90, Math.min(shoreYAt(tx) - 75, ty));
        }
        if (c.type === "gull") ty = Math.max(ZONE_TOP(3) + 60, Math.min(ZONE_TOP(3) + ZONE_H - 60, ty));
        if (Math.hypot(tx - c.x, ty - c.y) >= 70) { c.tx = tx; c.ty = ty; return; }
      }
      c.tx = c.homeX; c.ty = c.homeY;
    };
    let tx = null, ty = null, spd = 0;
    if (nearP && nd < 125 && cfg.flee > 0 && c.type !== "fish") {
      tx = c.x + (c.x - nearP.wx) * 2.2; ty = c.y + (c.y - nearP.wy) * 2.2;
      spd = cfg.flee;
      c.state = "walk";
    } else if (c.state === "walk") {
      tx = c.tx; ty = c.ty; spd = cfg.speed;
      if (Math.hypot(c.tx - c.x, c.ty - c.y) < 14 || c.timer <= 0) {
        if (Math.random() < .68) { // чаще сразу новая цель, иногда короткая пауза
          pickTarget(); c.state = "walk"; tx = c.tx; ty = c.ty; c.timer = 16;
        } else { c.state = "idle"; c.timer = .7 + Math.random() * 1.6; }
      }
    } else if (c.timer <= 0) {
      pickTarget();
      c.state = "walk"; c.timer = 16;
    }
    if (tx !== null && spd > 0) {
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
      if (d > 3) {
        const mx = dx / d * spd * dt, my = dy / d * spd * dt;
        let nx = Math.max(34, Math.min(WORLD_W - 34, c.x + mx));
        let ny = Math.max(34, Math.min(WORLD_H - 34, c.y + my));
        if (!flyers[c.type]) {
          if (collidesAt(nx, c.y, 9)) nx = c.x;
          if (collidesAt(nx, ny, 9)) ny = c.y;
        }
        const movedDist = Math.hypot(nx - c.x, ny - c.y);
        c.x = nx; c.y = ny;
        if (c.type === "fish") {
          c.y = Math.max(ZONE_TOP(3) + 60, Math.min(shoreYAt(c.x) - 55, c.y));
        }
        c.dirX = dx / d; c.dirY = dy / d;
        if (Math.abs(c.dirX) > .1) c.face = c.dirX < 0 ? -1 : 1;
        if (movedDist > .05) { c.moving = true; c.phase += movedDist * .09; }
        else if (!flyers[c.type]) { pickTarget(); c.state = "walk"; c.timer = 16; } // упёрся — новая цель
      }
    }
  }
}

function initSkyLife() {
  if (cloudShadows.length) return;
  const rng = mulberry32(13579);
  for (let i = 0; i < 8; i++) {
    const zi = [0, 1, 3][i % 3];
    cloudShadows.push({
      x: rng() * WORLD_W, y: ZONE_TOP(zi) + 120 + rng() * (ZONE_H - 240),
      rx: 170 + rng() * 190, ry: 62 + rng() * 46, vx: 20 + rng() * 16
    });
  }
  for (let i = 0; i < 3; i++) {
    const zi = [0, 1, 3][i];
    skyBirds.push({
      x: -300 - i * 500, y: ZONE_TOP(zi) + 180 + rng() * 260,
      vx: 52 + rng() * 26, seed: rng() * 10, n: 5
    });
  }
}
function updateSkyLife(dt) {
  initSkyLife();
  for (const cs of cloudShadows) {
    cs.x += cs.vx * dt;
    if (cs.x - cs.rx > WORLD_W) cs.x = -cs.rx;
  }
  for (const f of skyBirds) {
    f.x += f.vx * dt;
    if (f.x > WORLD_W + 320) {
      f.x = -320;
      const zi = [0, 1, 3][(Math.random() * 3) | 0];
      f.y = ZONE_TOP(zi) + 150 + Math.random() * 320;
    }
  }
}

/* Частицы мира: воздух по зонам + эффекты шагов/прибытия */
function ambProfile(zi) {
  return [
    { color: "rgba(255,214,150,", vx: [55, 130], vy: [-14, 26], size: [1.6, 3.6], alpha: .5 },
    { color: "rgba(255,255,255,", vx: [-24, 24], vy: [42, 105], size: [2, 4.4], alpha: .85 },
    { color: "rgba(255,160,85,", vx: [-20, 20], vy: [-88, -30], size: [1.8, 4], alpha: .9 },
    { color: "rgba(190,242,255,", vx: [-14, 14], vy: [-64, -24], size: [2.2, 5], alpha: .7 },
    { color: "rgba(216,170,255,", vx: [-30, 30], vy: [-26, 26], size: [2, 5], alpha: .9 }
  ][zi];
}
function spawnSparkleAt(x, y, colorPrefix) {
  wfx.push({
    type: "sparkle", x, y, vx: (Math.random() - .5) * 22, vy: -18 - Math.random() * 26,
    life: 0, max: .55 + Math.random() * .4, size: 3 + Math.random() * 3.4, color: colorPrefix
  });
}
function spawnStepFx(p) {
  const x = p.wx, y = p.wy + 2;
  if (p.charId === "fairy") { spawnSparkleAt(x, y - 6, "rgba(255,220,140,"); return; }
  if (inWaterAt(x, y)) {
    for (let i = 0; i < 5; i++) {
      wfx.push({
        type: "drop", x: x + (Math.random() - .5) * 22, y,
        vx: (Math.random() - .5) * 70, vy: -40 - Math.random() * 60,
        life: 0, max: .4 + Math.random() * .25, size: 1.8 + Math.random() * 1.8,
        color: "rgba(190,240,255,"
      });
    }
    wfx.push({ type: "ring", x, y: y + 2, vx: 0, vy: 0, life: 0, max: .5, size: 10, grow: 55, color: "rgba(200,245,255," });
    return;
  }
  if (p.charId === "mermaid") return;
  const big = p.charId === "ork";
  wfx.push({
    type: "dust", x: x + (Math.random() - .5) * 14, y,
    vx: (Math.random() - .5) * 26, vy: -8 - Math.random() * 12,
    life: 0, max: .5 + Math.random() * .2, size: big ? 8 : 5.5, grow: big ? 30 : 20,
    color: "rgba(238,222,190,"
  });
}
function spawnArrivalFx(pt, color) {
  wfx.push({ type: "ring", x: pt.x, y: pt.y + 4, vx: 0, vy: 0, life: 0, max: .85, size: 16, grow: 95, color: "rgba(245,200,110," });
  wfx.push({ type: "ring", x: pt.x, y: pt.y + 4, vx: 0, vy: 0, life: 0, max: 1.1, size: 8, grow: 80, color: "rgba(255,255,255," });
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * Math.PI * 2, sp = 50 + Math.random() * 110;
    wfx.push({
      type: "sparkle", x: pt.x, y: pt.y - 8,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 70,
      life: 0, max: .6 + Math.random() * .6, size: 2.6 + Math.random() * 3.4,
      color: "rgba(255,214,120,"
    });
  }
}
function updateParticles(dt, vr) {
  // Частицы воздуха вокруг камеры — по зоне камеры
  let zi = zoneIndexAtY(camFocus.y);
  const zFrac = Math.max(0, Math.min(3.999, (WORLD_H - camFocus.y) / ZONE_H));
  const ziLow = Math.floor(zFrac), fr = zFrac - ziLow;
  if (fr > .8 && ziLow < 4 && Math.random() < (fr - .8) / .2 * .75) zi = ziLow + 1;
  const prof = ambProfile(zi);
  if (ambPartsW.length < 135 && Math.random() < .75) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    ambPartsW.push({
      x: vr.l - 20 + Math.random() * (vr.w + 40),
      y: vr.t - 20 + Math.random() * (vr.h + 40),
      vx: rnd(prof.vx[0], prof.vx[1]), vy: rnd(prof.vy[0], prof.vy[1]),
      size: rnd(prof.size[0], prof.size[1]),
      life: 0, max: rnd(2.2, 5), seed: Math.random() * 10, color: prof.color, alpha: prof.alpha
    });
  }
  for (let i = ambPartsW.length - 1; i >= 0; i--) {
    const p = ambPartsW[i];
    p.life += dt;
    p.x += p.vx * dt + (zi === 4 ? Math.sin(worldT * 1.3 + p.seed) * 18 * dt : 0);
    p.y += p.vy * dt;
    if (p.life > p.max || p.x < vr.l - 90 || p.x > vr.l + vr.w + 90 || p.y < vr.t - 90 || p.y > vr.t + vr.h + 90) {
      ambPartsW.splice(i, 1);
    }
  }
  // Искры/дым у огня и дымоходов (только видимые объекты)
  for (const pr of worldProps) {
    if (pr.x < vr.l - 160 || pr.x > vr.l + vr.w + 160 || pr.y < vr.t - 160 || pr.y > vr.t + vr.h + 160) continue;
    if (pr.type === "campfire" || pr.type === "brazier") {
      if (Math.random() < dt * 9) {
        wfx.push({
          type: "sparkle", x: pr.x + (Math.random() - .5) * 14, y: pr.y - 22,
          vx: (Math.random() - .5) * 12, vy: -36 - Math.random() * 30,
          life: 0, max: .5 + Math.random() * .5, size: 1.8 + Math.random() * 2.4,
          color: pr.type === "campfire" ? "rgba(255,180,90," : "rgba(255,150,90,"
        });
      }
      if (Math.random() < dt * 3.2) {
        wfx.push({
          type: "dust", x: pr.x + (Math.random() - .5) * 10, y: pr.y - 34,
          vx: 7 + Math.random() * 8, vy: -26 - Math.random() * 16,
          life: 0, max: 1.4 + Math.random(), size: 6, grow: 16, color: "rgba(210,200,205,"
        });
      }
    } else if (pr.type === "cabin") {
      if (Math.random() < dt * 4) {
        wfx.push({
          type: "dust", x: pr.x + 30 * pr.scale, y: pr.y - 86 * pr.scale,
          vx: 6 + Math.random() * 8, vy: -22 - Math.random() * 14,
          life: 0, max: 1.6 + Math.random(), size: 5, grow: 15, color: "rgba(225,220,225,"
        });
      }
    }
  }
  for (let i = wfx.length - 1; i >= 0; i--) {
    const p = wfx[i];
    p.life += dt;
    if (p.type === "drop") p.vy += 520 * dt;
    if (p.type === "sparkle") { p.vx *= (1 - dt * 1.6); p.vy += 60 * dt; }
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    if (p.life > p.max) wfx.splice(i, 1);
  }
}

/* ================= ЖИВОЙ МИР: ОТРИСОВКА ЗЕМЛИ, ВОДЫ, КАМНЕЙ, ОБЪЕКТОВ ================= */

const ZONE_GROUND = [
  ["#e8c27c", "#c99e52"], // пустыня
  ["#93a7ba", "#71835f"], // горы: снег сверху → трава снизу
  ["#3d3542", "#221c2b"], // пещера
  ["#e6c98f", "#d3ae72"], // море: песок (вода — поверх)
  ["#341a5e", "#170a30"]  // бездна
];
function boundaryWave(x, zi) {
  if (zi >= 4) return 0;
  return Math.sin(x * 0.004 + zi * 2.17) * 36 + Math.sin(x * 0.012 + zi * 0.7) * 15;
}
const ZONE_GROUND_RGB = ZONE_GROUND.map(pair => pair.map(hex => [
  parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)
]));
function mixRGB(c1, c2, t) {
  return [Math.round(c1[0] + (c2[0] - c1[0]) * t),
          Math.round(c1[1] + (c2[1] - c1[1]) * t),
          Math.round(c1[2] + (c2[2] - c1[2]) * t)];
}
function cssRGB(c, a = 1) {
  return a >= 1 ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
}
function zoneColorAt(zi, y) {
  const f = Math.max(0, Math.min(1, (y - ZONE_TOP(zi)) / ZONE_H));
  return mixRGB(ZONE_GROUND_RGB[zi][0], ZONE_GROUND_RGB[zi][1], f);
}
function effectiveZoneAt(x, y) {
  let zi = zoneIndexAtY(y);
  if (zi < 4 && y < ZONE_TOP(zi) + boundaryWave(x, zi)) zi++;
  else if (zi > 0 && y > ZONE_TOP(zi - 1) + boundaryWave(x, zi - 1)) zi--;
  return zi;
}
function drawGround(ctx, vr) {
  const L = vr.l - 80, R = vr.l + vr.w + 80;
  ctx.fillStyle = "#12061f";
  ctx.fillRect(L, vr.t - 40, vr.w + 160, vr.h + 80);
  for (let zi = 4; zi >= 0; zi--) {
    const top = ZONE_TOP(zi);
    const bot = top + ZONE_H + 80;
    const g = ctx.createLinearGradient(0, top, 0, top + ZONE_H);
    g.addColorStop(0, ZONE_GROUND[zi][0]);
    g.addColorStop(1, ZONE_GROUND[zi][1]);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(L, top + boundaryWave(L, zi));
    for (let x = L; x <= R; x += 48) ctx.lineTo(x, top + boundaryWave(x, zi));
    ctx.lineTo(R, bot);
    ctx.lineTo(L, bot);
    ctx.closePath();
    ctx.fill();
  }
  // Плавные переходы между зонами: вертикальные градиенты по колонкам у стыков
  for (let zi = 0; zi < 4; zi++) {
    const baseY = ZONE_TOP(zi);
    if (baseY + 260 < vr.t || baseY - 260 > vr.t + vr.h) continue;
    for (let x = L; x < R; x += 14) {
      const bY = baseY + boundaryWave(x, zi);
      const yT = bY - 190, yB = bY + 190;
      const mid = (bY - yT) / (yB - yT);
      const g2 = ctx.createLinearGradient(0, yT, 0, yB);
      g2.addColorStop(0, cssRGB(zoneColorAt(zi + 1, yT)));
      g2.addColorStop(mid, cssRGB(mixRGB(zoneColorAt(zi + 1, bY), zoneColorAt(zi, bY), .5)));
      g2.addColorStop(1, cssRGB(zoneColorAt(zi, yB)));
      ctx.fillStyle = g2;
      ctx.fillRect(x, yT, 15, yB - yT);
    }
    // Дрейфующая дымка вдоль стыка зон
    ctx.lineCap = "round";
    [[170, .045], [110, .06], [62, .085]].forEach(([w, a], pi) => {
      ctx.strokeStyle = `rgba(238,242,250,${a})`;
      ctx.lineWidth = w;
      if (pi === 2) { ctx.setLineDash([70, 120]); ctx.lineDashOffset = -worldT * 9; }
      ctx.beginPath();
      for (let x = L; x <= R; x += 48) {
        const y = baseY + boundaryWave(x, zi) + Math.sin(x * .006 + worldT * .25 + zi * 2) * 6;
        if (x === L) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    });
  }
}
function drawTuft(ctx, x, y, seed, color, dark) {
  const sway = Math.sin(worldT * 2 + seed * 20) * 3;
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  for (let i = -1; i <= 1; i++) {
    ctx.strokeStyle = i === 0 ? color : dark;
    ctx.beginPath();
    ctx.moveTo(x + i * 4, y);
    ctx.quadraticCurveTo(x + i * 5 + sway * .4, y - 9, x + i * 7 + sway, y - 15 - (i === 0 ? 3 : 0));
    ctx.stroke();
  }
}
const PATH_RGB = [[166, 124, 68], [133, 128, 102], [74, 64, 86], [194, 168, 120], [97, 63, 130]];
function catmullPt(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return {
    x: .5 * ((2 * p1.x) + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: .5 * ((2 * p1.y) + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3)
  };
}
function drawPath(ctx, vr) {
  if (!CELL_POINTS.length) return;
  const camp = spawnCampPoint();
  const pts = [{ x: camp.x, y: camp.y }, ...CELL_POINTS.map(pt => ({ x: pt[0], y: pt[1] }))];
  const samples = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 2)], p1 = pts[i - 1], p2 = pts[i], p3 = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.max(2, Math.ceil(len / 26));
    for (let k = 1; k <= steps; k++) samples.push(catmullPt(p0, p1, p2, p3, k / steps));
  }
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const passes = [{ w: 38, a: .16, light: 0 }, { w: 27, a: .30, light: .06 }, { w: 15, a: .34, light: .16 }];
  for (const pass of passes) {
    ctx.lineWidth = pass.w;
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1], b = samples[i];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      if (mx < vr.l - 90 || mx > vr.l + vr.w + 90 || my < vr.t - 90 || my > vr.t + vr.h + 90) continue;
      const zi = effectiveZoneAt(mx, my);
      ctx.strokeStyle = cssRGB(mixRGB(PATH_RGB[zi], [255, 255, 255], pass.light), pass.a);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
}
function drawGroundDetails(ctx, vr) {
  const cell = 64;
  const x0 = Math.floor(vr.l / cell), x1 = Math.floor((vr.l + vr.w) / cell);
  const y0 = Math.floor(vr.t / cell), y1 = Math.floor((vr.t + vr.h) / cell);
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      const h = hash2(gx, gy);
      const x = gx * cell + h * 60, y = gy * cell + ((h * 7919) % 1) * 60;
      const zi = effectiveZoneAt(x, y);
      // Крупные пятна тона земли — живописная неравномерность вместо плоской заливки
      if (h < .42) {
        ctx.fillStyle = h < .21 ? "rgba(255,255,255,.055)" : "rgba(24,12,0,.065)";
        ctx.beginPath(); ctx.ellipse(x, y, 26 + h * 90, 15 + h * 44, h * 6, 0, Math.PI * 2); ctx.fill();
      }
      // Мелкое зерно почвы
      ctx.fillStyle = "rgba(30,18,4,.16)";
      ctx.beginPath(); ctx.arc(x + ((h * 3571) % 1) * 44 - 22, y + ((h * 911) % 1) * 36 - 18, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.13)";
      ctx.beginPath(); ctx.arc(x + ((h * 613) % 1) * 44 - 22, y + ((h * 271) % 1) * 36 - 18, 1.4, 0, Math.PI * 2); ctx.fill();
      if (zi === 0) { // пустыня
        if (h < .22) {
          ctx.strokeStyle = "rgba(122,84,32,.28)";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, 14 + h * 40, Math.PI * .15, Math.PI * .75);
          ctx.stroke();
        } else if (h < .30) drawTuft(ctx, x, y, h, "#b39844", "#8a732e");
        else if (h < .36) {
          ctx.fillStyle = "rgba(120,90,50,.5)";
          ctx.beginPath(); ctx.ellipse(x, y, 5, 3.4, h * 3, 0, Math.PI * 2); ctx.fill();
        }
      } else if (zi === 1) { // горы
        const inSnow = y < ZONE_TOP(1) + ZONE_H * .26;
        if (inSnow && h < .20) {
          ctx.fillStyle = "rgba(252,254,255,.75)";
          ctx.beginPath(); ctx.ellipse(x, y, 20 + h * 60, 8 + h * 18, 0, 0, Math.PI * 2); ctx.fill();
        } else if (h < .20) drawTuft(ctx, x, y, h, "#5d8a46", "#446b31");
        else if (h < .25) {
          ctx.fillStyle = h < .225 ? "#ff9ecb" : "#ffffff";
          ctx.beginPath(); ctx.arc(x, y - 3, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#4d7a38"; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 3); ctx.stroke();
        } else if (h < .32) {
          ctx.fillStyle = "rgba(70,76,88,.55)";
          ctx.beginPath(); ctx.ellipse(x, y, 6, 4, h * 3, 0, Math.PI * 2); ctx.fill();
        }
      } else if (zi === 2) { // пещера
        if (h < .12) {
          const pulse = .45 + Math.sin(worldT * 2 + h * 40) * .25;
          ctx.strokeStyle = `rgba(255,120,45,${pulse})`;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(x - 18, y);
          ctx.lineTo(x - 6, y + 5); ctx.lineTo(x + 3, y - 3); ctx.lineTo(x + 16, y + 4);
          ctx.stroke();
        } else if (h < .20) {
          ctx.strokeStyle = "rgba(170,155,190,.28)"; ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(x - 16, y - 4); ctx.lineTo(x - 4, y - 12); ctx.lineTo(x + 12, y - 9);
          ctx.lineTo(x + 17, y + 4); ctx.lineTo(x + 3, y + 10); ctx.lineTo(x - 12, y + 8);
          ctx.closePath(); ctx.stroke();
          ctx.fillStyle = "rgba(150,140,160,.35)";
          ctx.beginPath(); ctx.ellipse(x, y, 5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
        } else if (h < .25) {
          ctx.fillStyle = "rgba(20,16,30,.5)";
          ctx.beginPath(); ctx.ellipse(x, y, 13, 6, 0, 0, Math.PI * 2); ctx.fill();
        }
      } else if (zi === 3) { // море: пляж и дно
        if (h < .07) {
          if (h < .035) { // ракушка
            ctx.fillStyle = "#ffd9ec";
            ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0); ctx.fill();
            ctx.strokeStyle = "rgba(190,110,160,.7)"; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 4); ctx.moveTo(x, y); ctx.lineTo(x, y - 5); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 4); ctx.stroke();
          } else { // морская звезда
            ctx.fillStyle = "#ffb35c";
            ctx.beginPath();
            for (let k = 0; k < 5; k++) {
              const a = k / 5 * Math.PI * 2 + h * 7;
              ctx.lineTo(x + Math.cos(a) * 8, y + Math.sin(a) * 8);
              const a2 = a + Math.PI / 5;
              ctx.lineTo(x + Math.cos(a2) * 3.4, y + Math.sin(a2) * 3.4);
            }
            ctx.closePath(); ctx.fill();
          }
        } else if (h < .13 && y < shoreYAt(x) - 24) {
          ctx.strokeStyle = "rgba(120,90,50,.22)"; ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(x, y, 12 + h * 36, Math.PI * .2, Math.PI * .8); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y + 7, 8 + h * 26, Math.PI * .2, Math.PI * .8); ctx.stroke();
        } else if (h < .13 && y > shoreYAt(x) + 26) {
          ctx.fillStyle = "rgba(160,140,100,.45)";
          ctx.beginPath(); ctx.ellipse(x, y, 7, 4.4, h * 9, 0, Math.PI * 2); ctx.fill();
        }
      } else { // бездна
        if (h < .10) {
          const pulse = .5 + Math.sin(worldT * 1.7 + h * 50) * .35;
          ctx.strokeStyle = `rgba(190,130,255,${pulse})`;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(x - 16, y);
          ctx.lineTo(x - 5, y + 6); ctx.lineTo(x + 4, y - 4); ctx.lineTo(x + 15, y + 5);
          ctx.stroke();
        } else if (h < .16) {
          ctx.fillStyle = "rgba(230,210,255,.8)";
          ctx.beginPath(); ctx.arc(x, y, 1.8, 0, Math.PI * 2); ctx.fill();
        }
      }
    }
  }
}
function drawCloudShadows(ctx, vr) {
  for (const cs of cloudShadows) {
    if (cs.x + cs.rx < vr.l || cs.x - cs.rx > vr.l + vr.w || cs.y < vr.t - 120 || cs.y > vr.t + vr.h + 120) continue;
    const g = ctx.createRadialGradient(cs.x, cs.y, 10, cs.x, cs.y, cs.rx);
    g.addColorStop(0, "rgba(20,16,40,.16)");
    g.addColorStop(1, "rgba(20,16,40,0)");
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(cs.x, cs.y); ctx.scale(1, cs.ry / cs.rx); ctx.translate(-cs.x, -cs.y);
    ctx.beginPath(); ctx.arc(cs.x, cs.y, cs.rx, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
function drawWaterSurface(ctx, vr, t) {
  const top = ZONE_TOP(3) - 30, L = vr.l - 60, R = vr.l + vr.w + 60;
  if (vr.t > shoreYAt(Math.max(L, Math.min(R, vr.l + vr.w / 2))) + 80 || vr.t + vr.h < top) return;
  const g = ctx.createLinearGradient(0, top, 0, top + ZONE_H * .72);
  g.addColorStop(0, "rgba(8,66,118,.58)");
  g.addColorStop(.55, "rgba(18,102,160,.46)");
  g.addColorStop(1, "rgba(40,150,190,.34)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(L, top);
  ctx.lineTo(R, top);
  for (let x = R; x >= L; x -= 36) ctx.lineTo(x, shoreYAt(x) + Math.sin(x * .02 + t * 1.5) * 3);
  ctx.closePath();
  ctx.fill();
  // Бегущие волны
  ctx.lineWidth = 2.6;
  for (let row = 0; row < 9; row++) {
    const yBase = top + 50 + row * 62;
    if (yBase > vr.t + vr.h + 30) break;
    for (let x = L + ((row * 47) % 90); x < R; x += 92) {
      const h = hash2(x, row * 13);
      const y = yBase + Math.sin(x * .05 + t * 2 + row) * 3;
      if (y > shoreYAt(x) - 14) continue;
      ctx.strokeStyle = `rgba(220,250,255,${.24 + h * .18})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 14, y - 7 - Math.sin(t * 2.4 + x * .04) * 2, x + 28, y);
      ctx.stroke();
    }
  }
  // Пена у берега
  ctx.strokeStyle = `rgba(255,255,255,${.55 + Math.sin(t * 1.8) * .2})`;
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 12]);
  ctx.lineDashOffset = -t * 26;
  ctx.beginPath();
  for (let x = L; x <= R; x += 36) {
    const y = shoreYAt(x) + Math.sin(x * .02 + t * 1.5) * 3;
    if (x === L) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);
  // Кружево пены чуть дальше от берега
  ctx.fillStyle = `rgba(255,255,255,${.34 + Math.sin(t * 2.2) * .12})`;
  for (let x = L; x <= R; x += 26) {
    const y = shoreYAt(x) - 13 + Math.sin(x * .05 + t * 1.7) * 3;
    ctx.beginPath(); ctx.arc(x + Math.sin(x * .3) * 5, y, 2.4 + hash2(x, 5) * 2, 0, Math.PI * 2); ctx.fill();
  }
}

const STONE_COLORS = [
  ["#ffedb0", "#e0aa4e"], ["#eef3ff", "#93a7c9"], ["#ffd7e6", "#d96a94"],
  ["#d8fbff", "#57c3d9"], ["#eed9ff", "#a97ae0"]
];
function drawStone(ctx, i, x, y, t) {
  const pos = i + 1;
  const kind = cellKind(pos);
  const zi = Math.floor(i / 30);
  const isTarget = pendingQuest && pendingQuest.pos === pos;
  // Луч назначения
  if (isTarget) {
    const lg = ctx.createLinearGradient(0, y - 320, 0, y);
    lg.addColorStop(0, "rgba(255,210,90,0)");
    lg.addColorStop(1, "rgba(255,210,90,.34)");
    ctx.fillStyle = lg;
    ctx.fillRect(x - 27, y - 320, 54, 320);
    const ph = (t * .85 + i * .13) % 1;
    ctx.strokeStyle = `rgba(245,200,110,${1 - ph})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, y + 4, 26 + ph * 64, 10 + ph * 24, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // Тень и камень
  ctx.fillStyle = "rgba(15,8,4,.35)";
  ctx.beginPath(); ctx.ellipse(x + 3, y + 12, 34, 12, 0, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createLinearGradient(0, y - 22, 0, y + 16);
  g.addColorStop(0, STONE_COLORS[zi][0]);
  g.addColorStop(1, STONE_COLORS[zi][1]);
  ctx.fillStyle = g;
  rrPath(ctx, x - 29, y - 21, 58, 38, 12);
  ctx.fill();
  ctx.strokeStyle = kind === "choice" ? "#0c0c12" : "rgba(45,25,0,.6)";
  ctx.lineWidth = kind === "choice" ? 4.5 : 3;
  ctx.stroke();
  // Блик, трещинка и налёт по зерну камня
  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.beginPath(); ctx.ellipse(x - 11, y - 13, 13, 5, -.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(60,40,20,.4)"; ctx.lineWidth = 1.6;
  const cr = hash2(i, 77);
  ctx.beginPath();
  ctx.moveTo(x - 6 + cr * 12, y - 18);
  ctx.lineTo(x - 2 + cr * 10, y - 6);
  ctx.lineTo(x + 3 + cr * 8, y + 2);
  ctx.stroke();
  if (zi === 2 || zi === 4) {
    ctx.fillStyle = zi === 2 ? "rgba(90,200,120,.5)" : "rgba(190,140,255,.55)";
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.arc(x - 18 + hash2(i * 3 + k, k) * 36, y + 6 + hash2(i, k * 7) * 8, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Цветовое кольцо вида клетки
  if (kind === "task" || kind === "trap" || kind === "finish" || kind === "choice") {
    ctx.lineWidth = 4;
    if (kind === "task") {
      ctx.strokeStyle = `rgba(224,60,60,${.75 + Math.sin(t * 3 + i) * .25})`;
      rrPath(ctx, x - 34, y - 26, 68, 48, 15); ctx.stroke();
    } else if (kind === "choice") {
      ctx.strokeStyle = "#14141c";
      rrPath(ctx, x - 34, y - 26, 68, 48, 15); ctx.stroke();
    } else if (kind === "trap") {
      ctx.strokeStyle = "#2ea043";
      ctx.setLineDash([9, 6]);
      ctx.lineDashOffset = -t * 22;
      rrPath(ctx, x - 34, y - 26, 68, 48, 15); ctx.stroke();
      ctx.setLineDash([]);
    } else {
      ctx.strokeStyle = "#f5c86e";
      rrPath(ctx, x - 34, y - 26, 68, 48, 15); ctx.stroke();
    }
  }
  // Номер
  ctx.font = "800 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (kind === "choice") {
    ctx.fillStyle = "#f4f4f8";
    ctx.fillText(String(pos), x, y - 1);
  } else {
    ctx.fillStyle = "#3a2000";
    ctx.fillText(String(pos), x, y - 1);
  }
  // Иконка вида
  const icon = kind === "task" ? "⭐" : kind === "choice" ? "🎭" : kind === "trap" ? "🪤" : kind === "finish" ? "🏆" : "";
  if (icon) {
    ctx.font = "19px system-ui, sans-serif";
    ctx.fillText(icon, x + 24, y - 26);
  }
  // Стрелка назначения
  if (isTarget) {
    const ay = y - 92 + Math.sin(t * 4.5) * 7;
    ctx.fillStyle = "#f5c86e";
    ctx.strokeStyle = "rgba(90,50,0,.8)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 13, ay); ctx.lineTo(x + 13, ay); ctx.lineTo(x, ay + 17);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
}

/* ---- Отрисовка объектов мира ---- */
function flamePath(ctx, x, y, w, h, lean) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.quadraticCurveTo(x - w * .42, y - h * .55, x + lean, y - h);
  ctx.quadraticCurveTo(x + w * .42, y - h * .5, x + w / 2, y);
  ctx.closePath();
}
function polyPts(ctx, seed, n, r, squashY) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 - Math.PI / 2;
    const rr = r * (.68 + hash2(seed * 100 + i, i * 7) * .48);
    const px = Math.cos(a) * rr, py = Math.sin(a) * rr * (squashY || 1);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
function drawProp(ctx, pr, t) {
  const seed = pr.seed * 100;
  ctx.save();
  ctx.translate(pr.x, pr.y);
  ctx.scale(pr.scale * (pr.seed > .5 ? -1 : 1), pr.scale);
  if (pr.seed > .5) ctx.translate(pr.x * 0, 0); // зеркалирование уже применено масштабом
  const sway = Math.sin(t * 1.25 + pr.phase) * 3;
  switch (pr.type) {
    case "tree": {
      ctx.fillStyle = "rgba(15,8,4,.3)";
      ctx.beginPath(); ctx.ellipse(0, 3, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#6b4423";
      ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(-3, -40); ctx.lineTo(3, -40); ctx.lineTo(6, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#6b4423"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(-14, -46); ctx.moveTo(0, -34); ctx.lineTo(13, -48); ctx.stroke();
      ctx.save(); ctx.translate(sway, -52);
      const greens = ["#2f7a3d", "#3f9148", "#357f42"];
      [[-21, -4, 17], [0, -17, 23], [21, -4, 17], [-9, 6, 15], [11, 6, 15]].forEach(([cx, cy, r], k) => {
        ctx.fillStyle = greens[k % 3];
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "rgba(255,255,255,.18)";
      ctx.beginPath(); ctx.arc(-6, -22, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(16,52,24,.4)"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(6, -8, 19, Math.PI * .25, Math.PI * .8); ctx.stroke();
      ctx.beginPath(); ctx.arc(-10, -2, 14, Math.PI * .3, Math.PI * .75); ctx.stroke();
      if (pr.seed > .55) {
        ctx.fillStyle = "#e05252";
        [[-16, -8], [8, -18], [18, 2], [-4, -2]].forEach(([ax, ay]) => { ctx.beginPath(); ctx.arc(ax, ay, 3.2, 0, Math.PI * 2); ctx.fill(); });
      }
      ctx.restore();
      break;
    }
    case "pine": {
      ctx.fillStyle = "rgba(15,8,4,.3)";
      ctx.beginPath(); ctx.ellipse(0, 3, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5a3a1c";
      ctx.fillRect(-4, -16, 8, 16);
      ctx.save(); ctx.translate(sway * .5, 0);
      const layers = [[30, -14, -46], [23, -38, -66], [15, -58, -82]];
      layers.forEach(([hw, y0, y1], k) => {
        ctx.fillStyle = k % 2 ? "#2c5f36" : "#35703f";
        ctx.beginPath();
        ctx.moveTo(-hw, y0); ctx.lineTo(hw, y0); ctx.lineTo(sway * (k + 1) * .7, y1);
        ctx.closePath(); ctx.fill();
      });
      if (pr.seed > .35) {
        ctx.fillStyle = "rgba(252,254,255,.9)";
        ctx.beginPath();
        ctx.moveTo(-8, -72); ctx.lineTo(8, -72); ctx.lineTo(sway * 2, -82);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      break;
    }
    case "palm": {
      ctx.fillStyle = "rgba(15,8,4,.3)";
      ctx.beginPath(); ctx.ellipse(4, 3, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineCap = "round";
      ctx.strokeStyle = "#8a6a3d"; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -42, 18, -74); ctx.stroke();
      ctx.strokeStyle = "rgba(90,60,25,.55)"; ctx.lineWidth = 2.4;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath(); ctx.moveTo(2 + i * 2, -14 - i * 17); ctx.lineTo(9 + i * 2, -12 - i * 17); ctx.stroke();
      }
      ctx.save(); ctx.translate(18, -74); ctx.rotate(Math.sin(t * 1.4 + pr.phase) * .07);
      ctx.strokeStyle = "#3f9148"; ctx.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * .95 + i * (Math.PI * .9 / 5);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(Math.cos(a) * 26, Math.sin(a) * 20 - 8, Math.cos(a) * 40, Math.sin(a) * 26 + 13);
        ctx.stroke();
      }
      ctx.fillStyle = "#7a4a21";
      ctx.beginPath(); ctx.arc(-4, 4, 4.4, 0, Math.PI * 2); ctx.arc(5, 5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }
    case "bush": {
      ctx.fillStyle = "rgba(15,8,4,.28)";
      ctx.beginPath(); ctx.ellipse(0, 3, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
      const greens = ["#3d8a46", "#2f7a3d", "#4da357"];
      [[-13, -8, 11], [0, -15, 14], [13, -8, 11]].forEach(([cx, cy, r], k) => {
        ctx.fillStyle = greens[k % 3];
        ctx.beginPath(); ctx.arc(cx + sway * .3, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.fillStyle = "#ff9ecb";
      [[-8, -14], [7, -18], [13, -6]].forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(fx, fy, 2.8, 0, Math.PI * 2); ctx.fill(); });
      break;
    }
    case "cactus": {
      ctx.fillStyle = "rgba(15,8,4,.28)";
      ctx.beginPath(); ctx.ellipse(0, 3, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#3e8e4f"; ctx.lineCap = "round"; ctx.lineWidth = 15;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -50); ctx.stroke();
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(0, -26); ctx.lineTo(-16, -26); ctx.lineTo(-16, -40); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(15, -34); ctx.lineTo(15, -46); ctx.stroke();
      ctx.strokeStyle = "rgba(20,80,35,.55)"; ctx.lineWidth = 2;
      [-4, 0, 4].forEach(off => { ctx.beginPath(); ctx.moveTo(off, -4); ctx.lineTo(off, -46); ctx.stroke(); });
      if (pr.seed > .4) {
        ctx.fillStyle = "#ff7ba9";
        ctx.beginPath(); ctx.arc(0, -53, 4.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffd35c";
        ctx.beginPath(); ctx.arc(0, -53, 2, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "rock": {
      ctx.fillStyle = "rgba(15,8,4,.32)";
      ctx.beginPath(); ctx.ellipse(0, 4, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
      const dark = pr.zone === 2 || pr.zone === 4;
      const g = ctx.createLinearGradient(0, -26, 0, 4);
      g.addColorStop(0, dark ? "#7b6f96" : "#a7b0ba");
      g.addColorStop(1, dark ? "#4a3f63" : "#6e7680");
      ctx.fillStyle = g;
      ctx.save(); ctx.translate(0, -7);
      polyPts(ctx, seed, 7, 24, .72); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = "rgba(20,16,30,.35)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-15, -8); ctx.lineTo(-4, -18); ctx.lineTo(8, -12); ctx.stroke();
      if (pr.zone === 1 && pr.seed > .4) {
        ctx.fillStyle = "rgba(252,254,255,.92)";
        ctx.beginPath(); ctx.ellipse(-2, -16, 13, 5.4, -.15, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case "deadBush": {
      ctx.strokeStyle = "#7a5c2e"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * .85 + i * (Math.PI * .7 / 6) + Math.sin(seed + i) * .12;
        const len = 20 + hash2(seed, i) * 14;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * len * .6, Math.sin(a) * len * .6);
        ctx.lineTo(Math.cos(a) * len + sway * .4, Math.sin(a) * len);
        ctx.stroke();
      }
      break;
    }
    case "bones": {
      ctx.fillStyle = "rgba(15,8,4,.25)";
      ctx.beginPath(); ctx.ellipse(0, 3, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ece2cc"; ctx.lineWidth = 4.4; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-22, -6); ctx.lineTo(16, -10); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.arc(-14 + i * 9, -8, 11, Math.PI * .1, Math.PI * .95);
        ctx.stroke();
      }
      ctx.fillStyle = "#ece2cc";
      ctx.beginPath(); ctx.ellipse(22, -8, 7, 5.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a3a20";
      ctx.beginPath(); ctx.arc(24, -9, 1.8, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case "stalagmite": {
      ctx.fillStyle = "rgba(8,5,14,.4)";
      ctx.beginPath(); ctx.ellipse(0, 4, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createLinearGradient(-14, 0, 14, 0);
      g.addColorStop(0, "#5b4f74"); g.addColorStop(.5, "#8d7fa8"); g.addColorStop(1, "#463c5c");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(-4, -52); ctx.lineTo(7, 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#6a5c88";
      ctx.beginPath(); ctx.moveTo(5, 2); ctx.lineTo(13, -30); ctx.lineTo(20, 2); ctx.closePath(); ctx.fill();
      break;
    }
    case "crystal": {
      ctx.fillStyle = "rgba(8,5,14,.35)";
      ctx.beginPath(); ctx.ellipse(0, 4, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
      const cols = pr.seed > .5 ? ["#8fe8ff", "#4fc3e8", "#c8f4ff"] : ["#ffb3e2", "#ff7ac8", "#ffd7f2"];
      const pulse = .72 + Math.sin(t * 2.2 + pr.phase) * .22;
      [[-13, -26, -6], [0, -42, 0], [12, -30, 6]].forEach(([bx, tipY, lean], k) => {
        ctx.fillStyle = cols[k % 3];
        ctx.globalAlpha = pulse;
        ctx.beginPath();
        ctx.moveTo(bx - 8, 2); ctx.lineTo(bx + lean, tipY); ctx.lineTo(bx + 8, 2);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(bx, 0); ctx.lineTo(bx + lean, tipY + 4); ctx.stroke();
      });
      break;
    }
    case "brazier": {
      ctx.fillStyle = "rgba(8,5,14,.4)";
      ctx.beginPath(); ctx.ellipse(0, 4, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#2e2438"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-11, 2); ctx.lineTo(-6, -14); ctx.moveTo(11, 2); ctx.lineTo(6, -14); ctx.moveTo(0, 2); ctx.lineTo(0, -14);
      ctx.stroke();
      ctx.fillStyle = "#3a2f47";
      ctx.beginPath(); ctx.moveTo(-16, -14); ctx.lineTo(16, -14); ctx.lineTo(11, -22); ctx.lineTo(-11, -22); ctx.closePath(); ctx.fill();
      const fl = 1 + Math.sin(t * 13 + pr.phase) * .18 + Math.sin(t * 29 + pr.phase * 2) * .08;
      ctx.globalAlpha = .9;
      ctx.fillStyle = "#ff7a26";
      flamePath(ctx, 0, -20, 15, 24 * fl, Math.sin(t * 7 + pr.phase) * 2); ctx.fill();
      ctx.fillStyle = "#ffc93c";
      flamePath(ctx, 0, -20, 8, 15 * fl, Math.sin(t * 9 + pr.phase) * 1.6); ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case "campfire": {
      ctx.fillStyle = "rgba(15,8,4,.4)";
      ctx.beginPath(); ctx.ellipse(0, 6, 32, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8d939c";
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 24, 3 + Math.sin(a) * 8, 6.4, 4.6, a, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-16, 3); ctx.lineTo(14, -4); ctx.moveTo(-13, -4); ctx.lineTo(15, 3); ctx.stroke();
      const fl = 1 + Math.sin(t * 11 + pr.phase) * .16 + Math.sin(t * 23) * .07;
      ctx.globalAlpha = .92;
      ctx.fillStyle = "#ff6a1a";
      flamePath(ctx, 0, -2, 26, 38 * fl, Math.sin(t * 6) * 3); ctx.fill();
      ctx.fillStyle = "#ff9e2c";
      flamePath(ctx, -2, -2, 17, 28 * fl, Math.sin(t * 8 + 1) * 2.4); ctx.fill();
      ctx.fillStyle = "#ffd93c";
      flamePath(ctx, 1, -2, 9, 17 * fl, Math.sin(t * 10 + 2) * 1.6); ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case "coral": {
      const cols = ["#ff8fab", "#ff7a59", "#ffb35c"];
      ctx.strokeStyle = cols[(seed * 10 | 0) % 3]; ctx.lineCap = "round";
      const branches = [[0, 0, -4, -26], [-4, -14, -16, -26], [-2, -20, 6, -34], [2, -12, 15, -22], [0, -24, -8, -36]];
      ctx.lineWidth = 6;
      branches.forEach(([x1, y1, x2, y2]) => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x1 + sway * .3, (y1 + y2) / 2, x2 + sway * .6, y2); ctx.stroke();
      });
      ctx.fillStyle = "#ffe3ee";
      branches.forEach(([, , x2, y2]) => { ctx.beginPath(); ctx.arc(x2 + sway * .6, y2, 3, 0, Math.PI * 2); ctx.fill(); });
      break;
    }
    case "pyramid": {
      const W2 = 135, H = 190, apexX = -16;
      ctx.fillStyle = "rgba(20,12,4,.35)";
      ctx.beginPath(); ctx.ellipse(0, 6, W2 + 14, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, apexX, -H, -W2, 0, [[0, "#e8c88a"], [.6, "#d9ae66"], [1, "#c2944e"]]);
      ctx.beginPath();
      ctx.moveTo(apexX, -H);
      ctx.lineTo(-W2, 0);
      ctx.lineTo(26, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = linGrad(ctx, apexX, -H, W2, 0, [[0, "#b98a4a"], [1, "#8a622c"]]);
      ctx.beginPath();
      ctx.moveTo(apexX, -H);
      ctx.lineTo(26, 0);
      ctx.lineTo(W2, 0);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(110,78,35,.35)"; ctx.lineWidth = 1.6;
      for (let i = 1; i <= 5; i++) {
        const yy = -H + i * (H / 6), f = i / 6;
        ctx.beginPath();
        ctx.moveTo(apexX + (-W2 - apexX) * f, yy);
        ctx.lineTo(apexX + (26 - apexX) * f, yy);
        ctx.moveTo(apexX + (26 - apexX) * f, yy);
        ctx.lineTo(apexX + (W2 - apexX) * f, yy);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(110,78,35,.22)";
      for (let i = 1; i <= 4; i++) {
        const fx = -W2 + i * (W2 * 2 / 5);
        if (fx > 26) continue;
        ctx.beginPath(); ctx.moveTo(fx, -6); ctx.lineTo(apexX + (fx - apexX) * .25, -H * .72); ctx.stroke();
      }
      ctx.fillStyle = "rgba(232,200,138,.55)";
      ctx.beginPath();
      ctx.moveTo(-W2 - 4, 0);
      ctx.quadraticCurveTo(-40, 9, 26, 2);
      ctx.quadraticCurveTo(80, 10, W2 + 6, 0);
      ctx.quadraticCurveTo(40, -5, -W2 - 4, 0);
      ctx.closePath(); ctx.fill();
      // Вход с рамой, свечением и ступенями
      ctx.fillStyle = "#8a6a3c";
      ctx.beginPath();
      ctx.moveTo(-26, 0); ctx.lineTo(-19, -58); ctx.lineTo(19, -58); ctx.lineTo(26, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = linGrad(ctx, 0, -56, 0, 0, [[0, "#1c1006"], [.7, "#2e1c0a"], [1, "#4a2c12"]]);
      ctx.beginPath();
      ctx.moveTo(-20, 0); ctx.lineTo(-14, -52); ctx.lineTo(14, -52); ctx.lineTo(20, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,170,80,.20)";
      ctx.beginPath(); ctx.ellipse(0, -6, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(240,210,150,.7)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-19, -58); ctx.lineTo(19, -58); ctx.stroke();
      ctx.fillStyle = "#8a6a3c";
      ctx.fillRect(-30, 0, 60, 5);
      ctx.fillStyle = "#a37c40";
      ctx.fillRect(-38, 5, 76, 5);
      ctx.fillStyle = "#b98d4c";
      ctx.beginPath(); ctx.ellipse(0, 13, 46, 6, 0, 0, Math.PI); ctx.fill();
      // Обелиски по бокам входа
      [-58, 58].forEach(ox => {
        ctx.fillStyle = "#caa25e";
        ctx.beginPath();
        ctx.moveTo(ox - 7, 0); ctx.lineTo(ox - 5, -52); ctx.lineTo(ox, -62); ctx.lineTo(ox + 5, -52); ctx.lineTo(ox + 7, 0);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(110,78,35,.4)"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(ox - 5.4, -20); ctx.lineTo(ox + 5.4, -20); ctx.moveTo(ox - 4.6, -34); ctx.lineTo(ox + 4.6, -34); ctx.stroke();
        ctx.fillStyle = "rgba(245,220,160,.85)";
        ctx.beginPath(); ctx.moveTo(ox - 5, -52); ctx.lineTo(ox, -62); ctx.lineTo(ox + 5, -52); ctx.closePath(); ctx.fill();
      });
      // Иероглифы у входа
      ctx.fillStyle = "rgba(96,66,28,.65)";
      [-44, -38, 38, 44].forEach(gx => {
        ctx.beginPath(); ctx.arc(gx, -30, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(gx - 1, -44, 2, 9);
        ctx.beginPath(); ctx.arc(gx, -50, 1.8, 0, Math.PI * 2); ctx.fill();
      });
      // Золотая верхушка
      ctx.fillStyle = linGrad(ctx, apexX - 6, -H, apexX + 8, -H + 20, [[0, "#f6dc9a"], [1, "#c9982f"]]);
      ctx.beginPath();
      ctx.moveTo(apexX - 11, -H + 16);
      ctx.lineTo(apexX, -H - 2);
      ctx.lineTo(apexX + 11, -H + 16);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "floatRock": {
      const bob = -30 + Math.sin(t * 1.25 + pr.phase) * 7;
      ctx.fillStyle = "rgba(20,8,40,.4)";
      ctx.beginPath(); ctx.ellipse(0, 6, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.translate(0, bob);
      const g = ctx.createLinearGradient(0, -24, 0, 22);
      g.addColorStop(0, "#8d7ab8"); g.addColorStop(1, "#4a3670");
      ctx.fillStyle = g;
      polyPts(ctx, seed, 7, 23, .8); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-8, 10); ctx.lineTo(0, 30); ctx.lineTo(9, 9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#c9a7ff";
      ctx.globalAlpha = .65 + Math.sin(t * 2 + pr.phase) * .3;
      ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(6, -22); ctx.lineTo(0, -12); ctx.lineTo(-6, -22); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.restore();
      break;
    }
    case "runestone": {
      ctx.fillStyle = "rgba(20,8,40,.4)";
      ctx.beginPath(); ctx.ellipse(0, 4, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.save(); ctx.rotate(Math.sin(seed) * .06);
      const g = ctx.createLinearGradient(0, -66, 0, 2);
      g.addColorStop(0, "#6f5fa0"); g.addColorStop(1, "#43335f");
      ctx.fillStyle = g;
      rrPath(ctx, -13, -66, 26, 68, 8); ctx.fill();
      const pulse = .6 + Math.sin(t * 2 + pr.phase) * .35;
      ctx.strokeStyle = `rgba(215,170,255,${pulse})`;
      ctx.lineWidth = 3.4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, -56); ctx.lineTo(0, -20);
      ctx.moveTo(0, -48); ctx.lineTo(9, -40); ctx.moveTo(0, -48); ctx.lineTo(-9, -40);
      ctx.moveTo(0, -34); ctx.lineTo(8, -27);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "obelisk": {
      ctx.fillStyle = "rgba(20,8,40,.4)";
      ctx.beginPath(); ctx.ellipse(0, 4, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createLinearGradient(0, -84, 0, 2);
      g.addColorStop(0, "#5e4690"); g.addColorStop(1, "#2c1c4c");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-8, -70); ctx.lineTo(8, -70); ctx.lineTo(14, 2); ctx.closePath(); ctx.fill();
      const bob = Math.sin(t * 1.8 + pr.phase) * 5;
      ctx.fillStyle = "rgba(201,167,255,.9)";
      ctx.save(); ctx.translate(0, -84 + bob); ctx.rotate(t * .9 + pr.phase);
      ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(8, 0); ctx.lineTo(0, 13); ctx.lineTo(-8, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
      break;
    }
    case "tent": {
      ctx.fillStyle = "rgba(15,8,4,.32)";
      ctx.beginPath(); ctx.ellipse(0, 5, 44, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#d9a05b";
      ctx.beginPath(); ctx.moveTo(-44, 2); ctx.lineTo(0, -58); ctx.lineTo(44, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(140,90,35,.6)"; ctx.lineWidth = 2.4;
      [-22, 0, 22].forEach(off => { ctx.beginPath(); ctx.moveTo(off * .9, -14); ctx.lineTo(off * 1.55, 2); ctx.stroke(); });
      ctx.fillStyle = "#3a2410";
      ctx.beginPath(); ctx.moveTo(-13, 2); ctx.lineTo(0, -26); ctx.lineTo(13, 2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -72); ctx.stroke();
      ctx.fillStyle = "#e05252";
      ctx.beginPath();
      ctx.moveTo(0, -72); ctx.lineTo(15 + Math.sin(t * 6 + pr.phase) * 2, -67); ctx.lineTo(0, -62);
      ctx.closePath(); ctx.fill();
      break;
    }
    case "cabin": {
      ctx.fillStyle = "rgba(10,18,10,.35)";
      ctx.beginPath(); ctx.ellipse(0, 5, 52, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8a5f36";
      rrPath(ctx, -46, -50, 92, 52, 5); ctx.fill();
      ctx.strokeStyle = "rgba(70,40,15,.55)"; ctx.lineWidth = 2.4;
      for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-46, -50 + i * 13); ctx.lineTo(46, -50 + i * 13); ctx.stroke(); }
      ctx.fillStyle = "#4a3a30";
      ctx.beginPath(); ctx.moveTo(-56, -48); ctx.lineTo(0, -82); ctx.lineTo(56, -48); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(252,254,255,.92)";
      ctx.beginPath(); ctx.moveTo(-40, -64); ctx.lineTo(0, -82); ctx.lineTo(40, -64); ctx.lineTo(30, -60); ctx.lineTo(0, -72); ctx.lineTo(-30, -60); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#5a3a1c";
      rrPath(ctx, -10, -36, 20, 38, 4); ctx.fill();
      ctx.fillStyle = "#ffca66";
      ctx.globalAlpha = .8 + Math.sin(t * 9 + pr.phase) * .12;
      rrPath(ctx, 20, -38, 16, 16, 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#5a3a1c"; ctx.lineWidth = 2.4;
      ctx.strokeRect(20, -38, 16, 16);
      ctx.fillStyle = "#7a7f88";
      ctx.fillRect(24, -84, 12, 22);
      break;
    }
    case "hut": {
      ctx.fillStyle = "rgba(15,10,4,.32)";
      ctx.beginPath(); ctx.ellipse(0, 5, 48, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#c9a06a";
      rrPath(ctx, -42, -42, 84, 44, 6); ctx.fill();
      ctx.fillStyle = "#8a6b35";
      ctx.beginPath(); ctx.moveTo(-54, -40); ctx.lineTo(0, -78); ctx.lineTo(54, -40); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(90,65,25,.6)"; ctx.lineWidth = 2.2;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 11, -46); ctx.lineTo(i * 15, -68 + Math.abs(i) * 3); ctx.stroke(); }
      ctx.fillStyle = "#4a2f14";
      ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-11, -22); ctx.quadraticCurveTo(0, -32, 11, -22); ctx.lineTo(11, 2); ctx.closePath(); ctx.fill();
      break;
    }
    case "portal": {
      const pulse = .75 + Math.sin(t * 2.4) * .2;
      ctx.fillStyle = "rgba(20,8,40,.45)";
      ctx.beginPath(); ctx.ellipse(0, 6, 58, 14, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a3670";
      ctx.save(); ctx.translate(-68, -6); polyPts(ctx, seed + 5, 6, 22, .9); ctx.fill(); ctx.restore();
      ctx.save(); ctx.translate(68, -4); polyPts(ctx, seed + 9, 6, 20, .9); ctx.fill(); ctx.restore();
      ctx.strokeStyle = `rgba(169,122,224,${pulse})`;
      ctx.lineWidth = 11;
      ctx.beginPath(); ctx.ellipse(0, -72, 52, 64, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.save();
      ctx.translate(0, -72);
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 57, 0, 0, Math.PI * 2); ctx.clip();
      const pg = ctx.createRadialGradient(0, 0, 4, 0, 0, 60);
      pg.addColorStop(0, "rgba(240,220,255,.95)");
      pg.addColorStop(.55, "rgba(170,110,255,.75)");
      pg.addColorStop(1, "rgba(70,30,140,.25)");
      ctx.fillStyle = pg;
      ctx.beginPath(); ctx.ellipse(0, 0, 46, 57, 0, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(t * .85);
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.arc(0, 0, 16 + i * 13, i * 2.1, i * 2.1 + 2.1); ctx.stroke();
      }
      ctx.restore();
      break;
    }
  }
  ctx.restore();
}

/* ---- Отрисовка живых существ ---- */
function creatureShadow(ctx, rx) {
  ctx.fillStyle = "rgba(12,8,20,.3)";
  ctx.beginPath(); ctx.ellipse(0, 3, rx, rx * .34, 0, 0, Math.PI * 2); ctx.fill();
}
function legLine(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function drawCreature(ctx, c, t) {
  const ph = c.phase;
  const mv = c.moving ? 1 : 0;
  ctx.save();
  ctx.translate(c.x, c.y);
  if (c.type === "fish") {
    const cyc = ((t * .11 + c.seed) % 1 + 1) % 1;
    const jump = cyc < .16;
    const prog = jump ? cyc / .16 : 0;
    ctx.strokeStyle = "rgba(230,250,255,.5)"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(0, 2, 18 + ((t * .6 + c.seed * 10) % 1) * 16, 5, 0, 0, Math.PI * 2); ctx.stroke();
    if (jump) {
      const jx = (prog - .5) * 130, jy = -Math.sin(prog * Math.PI) * 48;
      ctx.translate(jx, jy);
      ctx.rotate((prog - .5) * 2.1);
      ctx.fillStyle = "#7fd4e8";
      ctx.beginPath(); ctx.ellipse(0, 0, 19, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#bfeef8";
      ctx.beginPath(); ctx.ellipse(3, -2, 12, 4.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5fb8d4";
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(-27, -8); ctx.lineTo(-26, 7); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#123";
      ctx.beginPath(); ctx.arc(11, -2, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (c.type !== "bat" && c.type !== "wisp") creatureShadow(ctx, c.type === "camel" || c.type === "deer" ? 26 : 17);
  ctx.scale(c.face, 1);

  if (c.type === "deer" || c.type === "goat") {
    const isDeer = c.type === "deer";
    const bodyC = isDeer ? "#b07a45" : "#ddd6c8";
    const legC = isDeer ? "#8a5f36" : "#b8ae9c";
    const sw = Math.sin(ph) * 9 * mv, sw2 = Math.sin(ph + Math.PI) * 9 * mv;
    legLine(ctx, -11, -16, -11 + sw, 0, 4.6, legC);
    legLine(ctx, 11, -16, 11 + sw2, 0, 4.6, legC);
    ctx.fillStyle = bodyC;
    ctx.beginPath(); ctx.ellipse(0, -22, isDeer ? 24 : 20, isDeer ? 12 : 10.4, 0, 0, Math.PI * 2); ctx.fill();
    if (!isDeer) {
      ctx.fillStyle = "#8f8674";
      ctx.beginPath(); ctx.ellipse(-2, -24, 9, 6, .4, 0, Math.PI * 2); ctx.fill();
    }
    const graze = c.moving ? 0 : (0.5 + 0.5 * Math.sin(t * .7 + c.seed * 20));
    const hx = 24 + graze * 4, hy = -38 + graze * 17;
    ctx.strokeStyle = bodyC; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(16, -26); ctx.lineTo(hx - 4, hy + 6); ctx.stroke();
    ctx.fillStyle = bodyC;
    ctx.beginPath(); ctx.ellipse(hx + 3, hy + 2, 7.6, 5, .5 + graze * .7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a1c10";
    ctx.beginPath(); ctx.arc(hx + 7, hy + 1, 1.5, 0, Math.PI * 2); ctx.fill(); // глаз
    if (isDeer) {
      ctx.fillStyle = "#c69a68";
      ctx.beginPath(); ctx.moveTo(hx - 2, hy - 3); ctx.lineTo(hx - 7, hy - 12); ctx.lineTo(hx + 1, hy - 8); ctx.closePath(); ctx.fill();
      if (c.seed > .42) { // рога
        ctx.strokeStyle = "#8a6a44"; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(hx, hy - 5); ctx.lineTo(hx - 3, hy - 16); ctx.lineTo(hx - 8, hy - 20);
        ctx.moveTo(hx - 3, hy - 16); ctx.lineTo(hx + 3, hy - 19);
        ctx.moveTo(hx + 2, hy - 5); ctx.lineTo(hx + 4, hy - 15); ctx.lineTo(hx + 9, hy - 18);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = "#a89880"; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(hx - 1, hy - 4, 6, Math.PI * .9, Math.PI * 1.9); ctx.stroke();
      ctx.fillStyle = "#cbb99e";
      ctx.beginPath(); ctx.moveTo(hx + 6, hy + 5); ctx.lineTo(hx + 9, hy + 12); ctx.lineTo(hx + 4, hy + 12); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = bodyC; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-23, -24); ctx.lineTo(-28, -18 + Math.sin(t * 4 + ph) * 2); ctx.stroke();
  } else if (c.type === "camel") {
    const sw = Math.sin(ph) * 10 * mv, sw2 = Math.sin(ph + Math.PI) * 10 * mv;
    legLine(ctx, -13, -20, -13 + sw, 0, 5.4, "#a67a44");
    legLine(ctx, 13, -20, 13 + sw2, 0, 5.4, "#a67a44");
    ctx.fillStyle = "#c1914f";
    ctx.beginPath(); ctx.ellipse(0, -28, 27, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-2, -40, 11, Math.PI, 0); ctx.fill(); // горб
    ctx.strokeStyle = "#c1914f"; ctx.lineWidth = 8; ctx.lineCap = "round";
    const headBob = Math.sin(ph * .5) * 2 * mv + Math.sin(t * 1.3 + c.seed * 9) * 1.6;
    ctx.beginPath(); ctx.moveTo(20, -32); ctx.quadraticCurveTo(30, -46, 34, -50 + headBob); ctx.stroke();
    ctx.fillStyle = "#c1914f";
    ctx.beginPath(); ctx.ellipse(37, -50 + headBob, 8, 5, .2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a1c10";
    ctx.beginPath(); ctx.arc(35, -52 + headBob, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a6134"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-26, -30); ctx.lineTo(-30, -18 + Math.sin(t * 3 + ph) * 2.4); ctx.stroke();
  } else if (c.type === "rabbit") {
    const hop = c.moving ? Math.abs(Math.sin(ph * 1.6)) * 11 : 0;
    ctx.translate(0, -hop);
    ctx.fillStyle = c.seed > .5 ? "#e8e4da" : "#b9a48e";
    ctx.beginPath(); ctx.ellipse(0, -11, 15, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, -17, 8, 0, Math.PI * 2); ctx.fill();
    const flop = Math.sin(ph * 1.6 - 1) * .5 * (c.moving ? 1 : .35);
    ctx.save(); ctx.translate(11, -24); ctx.rotate(-.25 + flop);
    ctx.beginPath(); ctx.ellipse(0, -9, 3.4, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2b8c6";
    ctx.beginPath(); ctx.ellipse(0, -9, 1.5, 6.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#2a1c10";
    ctx.beginPath(); ctx.arc(16, -18, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f6f1e6";
    ctx.beginPath(); ctx.arc(-14, -14, 4.4, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === "scorpion") {
    ctx.strokeStyle = "#7a4520"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const wig = Math.sin(ph * 3 + i * 2.1) * 3 * (c.moving ? 1 : .3);
      legLine(ctx, -8 + i * 7, -6, -14 + i * 8 + wig, 1, 2.6, "#7a4520");
      legLine(ctx, -8 + i * 7, -6, -10 + i * 8 - wig, 1, 2.6, "#6b3a1a");
    }
    ctx.fillStyle = "#8a4f22";
    ctx.beginPath(); ctx.ellipse(0, -10, 17, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#8a4f22"; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-15, -12);
    ctx.quadraticCurveTo(-26, -26 + Math.sin(t * 2 + c.seed * 9) * 2, -14, -30);
    ctx.stroke();
    ctx.fillStyle = "#5a2e12";
    ctx.beginPath(); ctx.moveTo(-14, -30); ctx.lineTo(-19, -37); ctx.lineTo(-10, -33); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#a85f28";
    ctx.beginPath(); ctx.ellipse(17, -8, 5.4, 4.4, 0, 0, Math.PI * 2); ctx.fill(); // клешня
    ctx.fillStyle = "#160c04";
    ctx.beginPath(); ctx.arc(14, -13, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === "spider") {
    ctx.strokeStyle = "#3a2438"; ctx.lineWidth = 2.8; ctx.lineCap = "round";
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < 4; i++) {
        const wig = Math.sin(ph * 2.6 + i * 1.7 + (s > 0 ? 1 : 0)) * 3.4 * (c.moving ? 1 : .25);
        ctx.beginPath();
        ctx.moveTo(s * 4, -8);
        ctx.lineTo(s * (13 + i * 2), -14 - i + wig);
        ctx.lineTo(s * (16 + i * 3), 0 + wig * .4);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#4a2e4a";
    ctx.beginPath(); ctx.ellipse(-4, -11, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5d3a5d";
    ctx.beginPath(); ctx.arc(9, -9, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff5d5d";
    ctx.beginPath(); ctx.arc(12, -11, 1.7, 0, Math.PI * 2); ctx.arc(12, -6, 1.4, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === "bat") {
    const flyBob = Math.sin(t * 3.2 + c.seed * 20) * 4;
    ctx.translate(0, -26 + flyBob);
    const flap = Math.sin(t * 17 + c.seed * 30) * .55;
    ctx.fillStyle = "#4a3566";
    [-1, 1].forEach(s => {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(-flap * s * 0 + flap * .4);
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(14, -10, 24, -4);
      ctx.quadraticCurveTo(19, 1, 21, 6);
      ctx.quadraticCurveTo(13, 3, 12, 8);
      ctx.quadraticCurveTo(7, 4, 2, 6);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.fillStyle = "#5d4480";
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // уши
    ctx.moveTo(-6, -6); ctx.lineTo(-7, -13); ctx.lineTo(-2, -8);
    ctx.moveTo(6, -6); ctx.lineTo(7, -13); ctx.lineTo(2, -8);
    ctx.fill();
    ctx.fillStyle = "#ffd93c";
    ctx.beginPath(); ctx.arc(-3, -2, 1.6, 0, Math.PI * 2); ctx.arc(3, -2, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === "crab") {
    const stepPh = Math.sin(ph * 2);
    ctx.strokeStyle = "#c24a26"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let s = -1; s <= 1; s += 2) {
      for (let i = 0; i < 3; i++) {
        const wig = Math.sin(ph * 3 + i * 2 + (s > 0 ? 2 : 0)) * 3 * (c.moving ? 1 : .2);
        ctx.beginPath();
        ctx.moveTo(s * 12, -4);
        ctx.lineTo(s * 20, -2 + wig * .3);
        ctx.lineTo(s * 24, 2 + wig);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#e05a2c";
    ctx.beginPath(); ctx.arc(0, -8, 15, Math.PI, 0); ctx.lineTo(15, -3); ctx.lineTo(-15, -3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f07840";
    ctx.beginPath(); ctx.ellipse(0, -13, 11, 6, 0, 0, Math.PI * 2); ctx.fill();
    const snap = Math.sin(t * 3 + c.seed * 12 + stepPh) * .16;
    ctx.fillStyle = "#d94f24";
    [-1, 1].forEach(s => {
      ctx.save(); ctx.translate(s * 15, -9); ctx.rotate(s * snap);
      ctx.beginPath(); ctx.arc(s * 3, 0, 6.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(s * 3, -4); ctx.lineTo(s * 10, -9); ctx.lineTo(s * 7, -1); ctx.closePath(); ctx.fill();
      ctx.restore();
    });
    ctx.strokeStyle = "#8a2f14"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-4, -16); ctx.lineTo(-4, -21); ctx.moveTo(4, -16); ctx.lineTo(4, -21); ctx.stroke();
    ctx.fillStyle = "#160c04";
    ctx.beginPath(); ctx.arc(-4, -22, 2, 0, Math.PI * 2); ctx.arc(4, -22, 2, 0, Math.PI * 2); ctx.fill();
  } else if (c.type === "gull") {
    const peck = !c.moving && Math.sin(t * .9 + c.seed * 24) > .92 ? .5 : 0;
    ctx.strokeStyle = "#e08a3c"; ctx.lineWidth = 2.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-3, -8); ctx.lineTo(-3, 0); ctx.moveTo(4, -8); ctx.lineTo(4, 0); ctx.stroke();
    ctx.fillStyle = "#f4f6f8";
    ctx.beginPath(); ctx.ellipse(0, -13, 15, 9, -.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c8d2da";
    ctx.beginPath(); ctx.ellipse(-1, -15, 10, 5.4, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4f6f8";
    ctx.beginPath(); ctx.arc(13, -20 - peck * 12, 6.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2a03c";
    ctx.beginPath(); ctx.moveTo(18, -20 - peck * 12); ctx.lineTo(26, -18 - peck * 15); ctx.lineTo(18, -17 - peck * 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#14202c";
    ctx.beginPath(); ctx.arc(15, -21 - peck * 12, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#d5dde4"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(-14, -14); ctx.lineTo(-21, -11 + Math.sin(t * 5 + ph) * (c.moving ? 2 : 0)); ctx.stroke();
  } else if (c.type === "wisp") {
    const bob = Math.sin(t * 2.4 + c.seed * 30) * 6;
    ctx.translate(0, -22 + bob);
    ctx.fillStyle = "rgba(190,140,255,.28)";
    ctx.beginPath(); ctx.arc(-c.dirX * 12, -c.dirY * 8 + 6, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(160,110,255,.4)";
    ctx.beginPath(); ctx.arc(-c.dirX * 20, -c.dirY * 13 + 11, 6, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 17);
    g.addColorStop(0, "rgba(255,255,255,.98)");
    g.addColorStop(.4, "rgba(216,170,255,.9)");
    g.addColorStop(1, "rgba(150,80,255,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2a1050";
    ctx.beginPath(); ctx.arc(-3.4, -1, 1.8, 0, Math.PI * 2); ctx.arc(3.4, -1, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
function drawSkyBirds(ctx, vr, t) {
  const birds = [[0, 0], [-34, 10], [34, 10], [-62, 24], [62, 24]];
  ctx.strokeStyle = "rgba(24,18,36,.85)";
  ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const f of skyBirds) {
    birds.forEach(([ox, oy], bi) => {
      const x = f.x + ox, y = f.y + oy + Math.sin(t * 1.6 + bi) * 4;
      if (x < vr.l - 80 || x > vr.l + vr.w + 80 || y < vr.t - 80 || y > vr.t + vr.h + 80) return;
      ctx.fillStyle = "rgba(20,16,40,.15)";
      ctx.beginPath(); ctx.ellipse(x + 46, y + 74, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
      const flap = Math.sin(t * 9 + bi * 1.3 + f.seed * 10) * 7;
      ctx.beginPath();
      ctx.moveTo(x - 15, y + flap);
      ctx.quadraticCurveTo(x - 6, y - 6, x, y);
      ctx.quadraticCurveTo(x + 6, y - 6, x + 15, y + flap);
      ctx.stroke();
    });
  }
}

/* ---- Отрисовка игрока (живой персонаж с походкой) ---- */
function limb(ctx, x1, y1, x2, y2, w, color) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
/* ---- Детализированные персонажи (в духе портретов выбора) ---- */
function linGrad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function radGrad(ctx, x, y, r, stops) {
  const g = ctx.createRadialGradient(x, y, 1, x, y, r);
  stops.forEach(([o, c]) => g.addColorStop(o, c));
  return g;
}
function drawEye(ctx, ex, ey, iris, lash, blink) {
  if (blink) {
    ctx.strokeStyle = "rgba(40,24,16,.9)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(ex - 2.6, ey); ctx.lineTo(ex + 2.6, ey); ctx.stroke();
    return;
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.ellipse(ex, ey, 2.7, 3.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = iris;
  ctx.beginPath(); ctx.arc(ex, ey + .2, 1.85, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#140e0a";
  ctx.beginPath(); ctx.arc(ex, ey + .2, .95, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.95)";
  ctx.beginPath(); ctx.arc(ex + .7, ey - .7, .65, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(30,18,12,.85)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(ex, ey - .2, 2.75, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  if (lash) {
    const sd = ex < 0 ? -1 : 1;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(ex + sd * 2.5, ey - 1.5); ctx.lineTo(ex + sd * 4.2, ey - 2.6);
    ctx.moveTo(ex + sd * 2.2, ey - .2); ctx.lineTo(ex + sd * 3.8, ey - .7);
    ctx.stroke();
  }
}
function drawBrow(ctx, ex, ey, len, ang, color, w) {
  const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2;
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(ex - dx, ey - dy);
  ctx.quadraticCurveTo(ex, ey - 2.1, ex + dx, ey + dy);
  ctx.stroke();
}
function drawHand(ctx, x, y, r, skin, shade) {
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = shade; ctx.lineWidth = 1.2; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x - r * .55, y + r * .3); ctx.lineTo(x - r * .65, y + r * 1.05);
  ctx.moveTo(x - r * .08, y + r * .45); ctx.lineTo(x - r * .1, y + r * 1.15);
  ctx.moveTo(x + r * .42, y + r * .3); ctx.lineTo(x + r * .5, y + r * .95);
  ctx.stroke();
}
function bandAlong(ctx, x1, y1, x2, y2, t, w, h, color) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

/* ---- Табличка с именем и указатели (вынесено из drawHero) ---- */
function drawHeroPlate(ctx, p, t, isCurrent) {
  ctx.font = "700 15px system-ui, sans-serif";
  const tw = ctx.measureText(p.name).width + 20;
  const plateY = p.wy - 124;
  ctx.fillStyle = p.color;
  rrPath(ctx, p.wx - tw / 2, plateY - 11, tw, 22, 11);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(p.name, p.wx, plateY + 1);
  if (isCurrent) {
    const ay = plateY - 24 + Math.sin(t * 4.2) * 4;
    ctx.fillStyle = "#f5c86e";
    ctx.strokeStyle = "rgba(90,50,0,.85)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.wx - 10, ay); ctx.lineTo(p.wx + 10, ay); ctx.lineTo(p.wx, ay + 13);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  if (pendingQuest && pendingQuest.player === p) {
    const tp = worldPointForPos(pendingQuest.pos);
    const ang = Math.atan2(tp.y - p.wy, tp.x - p.wx);
    ctx.save();
    ctx.translate(p.wx, isCurrent ? plateY - 56 : plateY - 30);
    ctx.rotate(ang);
    ctx.fillStyle = "#ffd93c";
    ctx.strokeStyle = "rgba(90,50,0,.8)"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(13, 0); ctx.lineTo(-7, -8); ctx.lineTo(-3, 0); ctx.lineTo(-7, 8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

/* ---- Боковой вид героя (ходьба влево/вправо): профиль, лицом по +X ---- */
function drawHeroSide(ctx, p, t, cid, SKIN, seed, phase, mv, blink) {
  const S = 1.12;
  const fairy = cid === "fairy";
  const mermaid = cid === "mermaid";
  const breathe = Math.sin(t * 2 + seed * 7) * 1.2;
  const hopT = mermaid ? Math.abs(Math.sin(phase)) * mv : 0;
  let bobY;
  if (fairy) bobY = -(21 + Math.sin(t * 3 + seed) * 4) - Math.abs(Math.sin(phase)) * 2 * mv;
  else if (mermaid) bobY = -hopT * 13;
  else bobY = -Math.abs(Math.sin(phase)) * 5 * mv;
  ctx.save();
  ctx.scale((p._face || 1) * S, S);
  ctx.translate(0, bobY);
  ctx.rotate(Math.sin(phase) * 0.03 * mv + (mermaid ? 0.05 * mv : fairy ? 0.08 * mv : 0.02 * mv));
  const hipY = -46, shX = 4, shY = -67 + breathe * .4;
  const hairL = cid === "elf" ? "#ecd08a" : fairy ? "#f7bcd8" : "#e85a33";
  const hairM = cid === "elf" ? "#dbb968" : fairy ? "#eda6c8" : "#c73e22";
  const hairD = cid === "elf" ? "#b28c3e" : fairy ? "#d17fa9" : "#8f2716";
  const swayB = Math.sin(phase) * 3 * mv + Math.sin(t * 2.4 + seed) * 2;

  /* -- Задний слой: крылья феи, плащ эльфа, волосы, хвост русалки -- */
  if (fairy) {
    const flap = Math.sin(t * 24 + seed) * .5;
    ctx.save(); ctx.translate(-2, -64); ctx.rotate(-.95 - flap * .18);
    ctx.fillStyle = radGrad(ctx, -14, 0, 30, [[0, "rgba(230,215,250,.85)"], [.6, "rgba(245,185,225,.5)"], [1, "rgba(200,160,240,.25)"]]);
    ctx.strokeStyle = "rgba(245,205,235,.85)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-16, -14, -36, -12, -43, 0);
    ctx.bezierCurveTo(-34, 7, -20, 8, -10, 5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(-38, -1);
    ctx.moveTo(0, 0); ctx.lineTo(-27, -8);
    ctx.moveTo(0, 0); ctx.lineTo(-24, 4);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.85)";
    [[-15, -5], [-25, -1], [-11, 2]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sx, sy, 1.3, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();
    ctx.save(); ctx.translate(-2, -54); ctx.rotate(-1.35 - flap * .22);
    ctx.fillStyle = radGrad(ctx, -10, 0, 22, [[0, "rgba(222,202,250,.8)"], [1, "rgba(190,150,235,.25)"]]);
    ctx.strokeStyle = "rgba(240,200,230,.7)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-12, -9, -25, -6, -29, 3);
    ctx.bezierCurveTo(-20, 8, -9, 7, 0, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  if (cid === "elf") {
    const swayC = Math.sin(phase * .5) * 4 * mv + Math.sin(t * 2 + seed) * 2;
    ctx.fillStyle = linGrad(ctx, 0, -72, -30, -6, [[0, "#1d6a63"], [1, "#0c3633"]]);
    ctx.strokeStyle = "rgba(210,180,100,.55)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(2, -70);
    ctx.quadraticCurveTo(-20 + swayC * .5, -40, -31 + swayC, -10);
    ctx.lineTo(-24 + swayC, -17); ctx.lineTo(-17 + swayC, -8); ctx.lineTo(-10 + swayC, -16);
    ctx.lineTo(-4, -9); ctx.lineTo(-1, -18);
    ctx.quadraticCurveTo(3, -44, 4, -70);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(216,178,92,.6)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-15 + swayC * .7, -22, 4.6, 0, Math.PI * 1.6); ctx.stroke();
  }
  if (cid === "elf" || fairy || mermaid) {
    const botY = mermaid ? -40 : fairy ? -52 : -34;
    const W = mermaid ? 13 : 11;
    ctx.fillStyle = linGrad(ctx, 2, -94, -W - 4, botY, [[0, hairL], [.55, hairM], [1, hairD]]);
    ctx.beginPath();
    ctx.moveTo(4, -94);
    ctx.bezierCurveTo(-W - 3, -90, -W - 6 - swayB * .4, botY + 14, -W - 2 - swayB, botY);
    ctx.quadraticCurveTo(-W * .2, botY - 6, 2 + swayB * .5, botY + 4);
    ctx.quadraticCurveTo(6, -70, 5, -86);
    ctx.quadraticCurveTo(4.6, -92, 4, -94);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = mermaid ? "rgba(255,150,100,.55)" : "rgba(255,244,200,.5)";
    ctx.lineWidth = 1.8; ctx.lineCap = "round";
    for (let k = 0; k < 4; k++) {
      const fr = k / 3;
      ctx.beginPath();
      ctx.moveTo(2 - fr * 5, -88 + fr * 4);
      ctx.quadraticCurveTo(-W - 2 - swayB * .5, -66 + fr * 6, -W + 1 - swayB + fr * 3, botY + 5 + fr * 4);
      ctx.stroke();
    }
    if (mermaid) {
      ctx.strokeStyle = "rgba(160,50,30,.8)"; ctx.lineWidth = 2.2;
      [[-W - 1, botY + 3], [-W + 5, botY - 2]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(cx - swayB * .6, cy, 3.4, 0, Math.PI * 1.7); ctx.stroke();
      });
    }
  }
  if (mermaid) {
    const endX = -37 + hopT * 8, endY = -2 - hopT * 12;
    const cpx = -19, cpy = -33 - hopT * 3;
    const qPt = tt => {
      const a = (1 - tt) * (1 - tt), b = 2 * (1 - tt) * tt, c = tt * tt;
      return {
        x: a * 0 + b * cpx + c * endX, y: a * -46 + b * cpy + c * endY,
        dx: 2 * (1 - tt) * (cpx) + 2 * tt * (endX - cpx),
        dy: 2 * (1 - tt) * (cpy + 46) + 2 * tt * (endY - cpy)
      };
    };
    const tailPath = () => {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const tt = i / 10, pt = qPt(tt), dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12.5 * (1 - tt * .5);
        if (i === 0) ctx.moveTo(pt.x + nx * hw, pt.y + ny * hw); else ctx.lineTo(pt.x + nx * hw, pt.y + ny * hw);
      }
      for (let i = 10; i >= 0; i--) {
        const tt = i / 10, pt = qPt(tt), dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12.5 * (1 - tt * .5);
        ctx.lineTo(pt.x - nx * hw, pt.y - ny * hw);
      }
      ctx.closePath();
    };
    ctx.fillStyle = linGrad(ctx, 0, -46, endX, endY, [[0, "#3fc0ae"], [.55, "#1c8a96"], [1, "#11607e"]]);
    tailPath(); ctx.fill();
    ctx.save(); tailPath(); ctx.clip();
    for (let row = 0; row < 8; row++) {
      const yy = -48 + row * 6.5;
      for (let col = -1; col < 4; col++) {
        const xx = -34 + col * 10 + (row % 2 ? 5 : 0);
        ctx.strokeStyle = "rgba(8,58,72,.4)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(xx, yy, 4.6, Math.PI * .1, Math.PI * .9); ctx.stroke();
        ctx.strokeStyle = "rgba(170,255,240,.22)";
        ctx.beginPath(); ctx.arc(xx, yy - 1.4, 4.6, Math.PI * .2, Math.PI * .65); ctx.stroke();
      }
    }
    ctx.restore();
    const fpt = qPt(.5), fdl = Math.hypot(fpt.dx, fpt.dy) || 1;
    ctx.fillStyle = "rgba(165,140,240,.5)"; ctx.strokeStyle = "rgba(210,190,255,.65)"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(fpt.x, fpt.y);
    ctx.quadraticCurveTo(fpt.x - fpt.dy / fdl * 15, fpt.y + fpt.dx / fdl * 15, fpt.x - fpt.dy / fdl * 17 - fpt.dx / fdl * 5, fpt.y + fpt.dx / fdl * 17 - fpt.dy / fdl * 5);
    ctx.quadraticCurveTo(fpt.x - fpt.dy / fdl * 9, fpt.y + fpt.dx / fdl * 9, fpt.x, fpt.y);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(224,178,92,.9)"; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3.4]);
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const pt = qPt(i / 10), dl = Math.hypot(pt.dx, pt.dy) || 1;
      const px = pt.x - pt.dy / dl * 10, py = pt.y + pt.dx / dl * 10;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);
    const ept = qPt(1);
    ctx.save(); ctx.translate(endX, endY);
    ctx.rotate(Math.atan2(ept.dy, ept.dx) + Math.PI / 2 + .4 + hopT * .3);
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, 30, [[0, "#2fa8a0"], [.6, "#7a6cc8"], [1, "rgba(150,130,230,.8)"]]);
    ctx.strokeStyle = "rgba(205,225,255,.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-16, 4, -25, 12, -24, 21);
    ctx.quadraticCurveTo(-17, 18, -13, 24);
    ctx.quadraticCurveTo(-7, 19, -4, 27);
    ctx.quadraticCurveTo(0, 21, 4, 27);
    ctx.quadraticCurveTo(8, 19, 13, 24);
    ctx.bezierCurveTo(25, 12, 16, 4, 0, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  /* -- Ноги в профиль -- */
  const drawLegSide = (ph, far) => {
    if (mermaid) return;
    const dark = far ? .72 : 1;
    let kx, ky, fx, fy;
    if (fairy) {
      const sw = Math.sin(ph) * 2.4 * mv + Math.sin(t * 2.2 + seed + ph) * 1.6;
      kx = (far ? -3 : 3) + sw; ky = -23;
      fx = (far ? -2 : 5) + sw * 1.7; fy = -3 - Math.abs(Math.sin(ph)) * 2 * mv;
    } else {
      const sw = Math.sin(ph), lift = Math.max(0, -Math.cos(ph));
      fx = sw * 15 * mv; fy = -2 - lift * 11 * mv;
      kx = fx * .45 + 7 + lift * 3; ky = -24 - lift * 4;
    }
    ctx.globalAlpha = dark;
    if (cid === "ork") {
      limb(ctx, 0, hipY, kx, ky, 11, SKIN.shade);
      limb(ctx, kx, ky, fx, fy, 8.6, SKIN.mid);
      ctx.fillStyle = "#5a4632";
      bandAlong(ctx, kx, ky, fx, fy, .3, 11, 4.6, "#6d5741");
      bandAlong(ctx, kx, ky, fx, fy, .45, 10.4, 3.8, "#5d4832");
      ctx.fillStyle = linGrad(ctx, fx - 6, fy - 2, fx + 9, fy + 3, [[0, SKIN.light], [1, SKIN.shade]]);
      ctx.beginPath(); ctx.ellipse(fx + 3, fy + 1, 7.6, 3.9, .08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = SKIN.mid;
      [.9, 2.6, 4.3].forEach((off, i) => { ctx.beginPath(); ctx.arc(fx + 8.5 + off, fy + 1.6 - i * .5, 1.7 - i * .2, 0, Math.PI * 2); ctx.fill(); });
      ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(fx - 4, fy - 2.6); ctx.lineTo(fx + 7, fy - 2.2); ctx.stroke();
      ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(fx - 1, fy - 5); ctx.lineTo(fx + 4.4, fy - 7.6); ctx.stroke();
    } else if (cid === "elf") {
      limb(ctx, 0, hipY, kx, ky, 9.6, "#2c2833");
      limb(ctx, kx, ky, fx, fy - 6, 8.4, "#332e3a");
      limb(ctx, fx - (kx) * .12, (ky + fy) / 2 + 2, fx, fy - 4, 8.8, "#5a3d24");
      ctx.strokeStyle = "#8a5f36"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(kx - 3, ky + 6); ctx.lineTo(fx - 2, fy - 8);
      ctx.moveTo(kx + 3, ky + 6); ctx.lineTo(fx + 3, fy - 8);
      ctx.stroke();
      ctx.fillStyle = "#d9a93c";
      ctx.beginPath(); ctx.arc(fx + 3, fy - 6, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = linGrad(ctx, fx - 5, fy - 2, fx + 10, fy + 3, [[0, "#6b4423"], [1, "#3f2812"]]);
      ctx.beginPath(); ctx.ellipse(fx + 2.5, fy + 1.2, 8.4, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#2e1c0c";
      ctx.beginPath(); ctx.ellipse(fx + 2.5, fy + 3.4, 8, 2, 0, 0, Math.PI * 2); ctx.fill();
    } else { // фея
      limb(ctx, 0, hipY, kx, ky, 7, SKIN.mid);
      limb(ctx, kx, ky, fx, fy - 2, 5.8, SKIN.light);
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx - 5, fy - 10); ctx.lineTo(fx + 5, fy - 5);
      ctx.moveTo(fx + 5, fy - 10); ctx.lineTo(fx - 5, fy - 5);
      ctx.stroke();
      ctx.fillStyle = "#e87aae";
      ctx.beginPath(); ctx.ellipse(fx + 2, fy, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#f6a8c8";
      ctx.beginPath(); ctx.ellipse(fx + 2, fy - 1.2, 5.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#c45a8a"; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(fx - 3, fy + 2); ctx.lineTo(fx - 4, fy + 8); ctx.stroke();
      ctx.fillStyle = "#ff8fb3";
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2;
        ctx.beginPath(); ctx.arc(fx - 2 + Math.cos(a) * 2.6, fy - 7 + Math.sin(a) * 2.6, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#ffd35c";
      ctx.beginPath(); ctx.arc(fx - 2, fy - 7, 1.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
  drawLegSide(phase + Math.PI, true);

  /* -- Дальняя рука (темнее, за торсом) -- */
  const drawArmSide = (ph, far) => {
    const sw = Math.sin(ph);
    const hx = shX - 2 + sw * 12 * mv + (far ? -3 : 2);
    const hy = -40 + breathe * .5 - Math.abs(Math.cos(ph)) * 3 * mv;
    const ex = (shX + hx) / 2 - 4, ey = (shY + hy) / 2 + 6;
    ctx.globalAlpha = far ? .72 : 1;
    let upCol, foCol, uw = 8, fw = 7;
    if (cid === "ork") { upCol = SKIN.shade; foCol = "#5a3d24"; uw = 11; fw = 10.4; }
    else if (cid === "elf") { upCol = "#175751"; foCol = "#4e3520"; uw = 8; fw = 8.2; }
    else { upCol = SKIN.mid; foCol = SKIN.mid; uw = 6.4; fw = 5.6; }
    if (far && (cid === "elf")) upCol = "#12423d";
    limb(ctx, shX, shY, ex, ey, uw, upCol);
    limb(ctx, ex, ey, hx, hy, fw, foCol);
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.beginPath(); ctx.ellipse(ex - 2, ey - 1, 3.2, fw * .4, .4, 0, Math.PI * 2); ctx.fill();
    if (cid === "ork" && !far) {
      bandAlong(ctx, hx, hy, ex, ey, .3, fw + 2.4, 6, "#4e3822");
      ctx.fillStyle = "#9aa0a8";
      ctx.beginPath(); ctx.arc(hx + 2, hy - 3, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    if (cid === "elf" && !far) {
      bandAlong(ctx, hx, hy, ex, ey, .32, fw + 2, 5, "#3d2716");
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(hx + 1, hy - 4); ctx.lineTo(ex + 2, ey + 2); ctx.stroke();
    }
    if (mermaid && !far) {
      bandAlong(ctx, hx, hy, ex, ey, .3, fw + 1.6, 3.4, "#d9a93c");
      bandAlong(ctx, hx, hy, ex, ey, .45, fw + 1.4, 2.8, "#c2932f");
      ctx.strokeStyle = "rgba(224,178,92,.85)"; ctx.lineWidth = 1.4; ctx.setLineDash([2.6, 2.2]);
      ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx + 5, hy + 7, hx + 2, hy + 12); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "#8a5fd0";
      ctx.beginPath(); ctx.arc(hx + 2, hy + 13, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    drawHand(ctx, hx, hy, far ? 3.6 : 4.4, far ? SKIN.shade : SKIN.mid, SKIN.line);
    ctx.globalAlpha = 1;
    return { hx, hy, ex, ey };
  };
  const farArm = drawArmSide(phase, true);

  /* -- Торс в профиль -- */
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, -6, -72, 11, -44, [[0, "#84b34c"], [.6, "#6da344"], [1, "#557a2e"]]);
    ctx.beginPath();
    ctx.moveTo(-7, -68);
    ctx.quadraticCurveTo(-9, -56, -5, -46);
    ctx.lineTo(7, -44);
    ctx.quadraticCurveTo(13, -52, 11, -61);
    ctx.quadraticCurveTo(10, -69, 3, -71);
    ctx.quadraticCurveTo(-4, -72, -7, -68);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(30,50,15,.5)"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(6, -58, 6.4, Math.PI * .1, Math.PI * .85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(2, -55); ctx.lineTo(7, -47); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.14)";
    ctx.beginPath(); ctx.ellipse(6, -64, 4.6, 3, .3, 0, Math.PI * 2); ctx.fill();
    // Кисточки меха на спине
    ctx.fillStyle = "#6d5741";
    for (let k = 0; k < 4; k++) {
      const ty = -62 + k * 6;
      ctx.beginPath(); ctx.moveTo(-7, ty); ctx.lineTo(-12, ty + 3); ctx.lineTo(-7, ty + 5.4); ctx.closePath(); ctx.fill();
    }
    // Ремень по диагонали
    ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-5, -69); ctx.lineTo(9, -47); ctx.stroke();
    ctx.strokeStyle = "rgba(150,105,60,.8)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-5, -70.6); ctx.lineTo(9, -48.6); ctx.stroke();
    ctx.save(); ctx.translate(2, -58); ctx.rotate(.98);
    ctx.fillStyle = "#9aa0a8"; ctx.fillRect(-4, -3.2, 8, 6.4);
    ctx.fillStyle = "#3d2716"; ctx.fillRect(-2.2, -1.7, 4.4, 3.4);
    ctx.restore();
    // Ожерелье с клыком
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(3, -72, 9.6, Math.PI * .25, Math.PI * .8); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * (.32 + k * .12);
      ctx.fillStyle = k % 2 ? "#e8dcc0" : "#8a6a44";
      ctx.beginPath(); ctx.arc(3 + Math.cos(a) * 9.6, -72 + Math.sin(a) * 9.6, 1.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = linGrad(ctx, 7, -62, 9, -50, [[0, "#f2e7cc"], [1, "#c9b183"]]);
    ctx.beginPath();
    ctx.moveTo(5.4, -62); ctx.quadraticCurveTo(8, -58, 9.6, -62);
    ctx.quadraticCurveTo(9, -52, 7.6, -48);
    ctx.quadraticCurveTo(6, -53, 5.4, -62);
    ctx.closePath(); ctx.fill();
    // Наплечник с мехом (ближний)
    ctx.fillStyle = linGrad(ctx, -4, -74, 12, -58, [[0, "#7a5c3e"], [1, "#4e3822"]]);
    ctx.beginPath(); ctx.ellipse(3, -68, 12, 7.2, .16, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(3, -63, 11, 5, .16, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#8d939c";
    [[-6, -71], [0, -72.6], [6, -71]].forEach(([ox, oy]) => { ctx.beginPath(); ctx.arc(3 + ox, oy, 1.4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = "#6d5741";
    for (let k = 0; k < 5; k++) {
      const tx = -7 + k * 3.6;
      ctx.beginPath(); ctx.moveTo(tx, -61); ctx.lineTo(tx + 2, -55); ctx.lineTo(tx + 4.4, -61.6); ctx.closePath(); ctx.fill();
    }
    // Пояс, юбка, череп
    ctx.fillStyle = "#3d2716";
    ctx.beginPath(); ctx.moveTo(-7, -47); ctx.lineTo(9, -47); ctx.lineTo(10, -37.6); ctx.lineTo(-6, -37.6); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(220,180,120,.75)"; ctx.lineWidth = 1.3; ctx.setLineDash([3.2, 2.6]);
    ctx.beginPath(); ctx.moveTo(-6, -39.6); ctx.lineTo(9.4, -39.6); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#5a1f1f";
    ctx.beginPath(); ctx.moveTo(-6, -38); ctx.lineTo(-8, -26); ctx.lineTo(-4, -29); ctx.lineTo(-1, -24); ctx.lineTo(2, -30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6d5741";
    ctx.beginPath(); ctx.moveTo(4, -38); ctx.lineTo(3, -27); ctx.lineTo(6.4, -29.4); ctx.lineTo(9, -25); ctx.lineTo(10, -38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = linGrad(ctx, 6, -49, 10, -37, [[0, "#e2d6ba"], [1, "#ac9c7c"]]);
    rrPath(ctx, 4.4, -48.6, 10.4, 11, 4); ctx.fill();
    ctx.fillStyle = "#241a10";
    ctx.beginPath(); ctx.arc(8, -43.4, 1.7, 0, Math.PI * 2); ctx.arc(11.2, -43.4, 1.7, 0, Math.PI * 2); ctx.fill();
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, -5, -72, 11, -30, [[0, "#1e7268"], [.65, "#155049"], [1, "#0e3a37"]]);
    ctx.beginPath();
    ctx.moveTo(-6, -68);
    ctx.quadraticCurveTo(-8, -56, -5, -44);
    ctx.quadraticCurveTo(-11 + swayB * .3, -32, -13 + swayB * .5, -19);
    ctx.lineTo(-8 + swayB * .3, -24); ctx.lineTo(-4, -17); ctx.lineTo(-1, -25);
    ctx.lineTo(4, -19); ctx.lineTo(7, -27);
    ctx.quadraticCurveTo(10, -34, 9, -46);
    ctx.quadraticCurveTo(12, -58, 9, -67);
    ctx.quadraticCurveTo(4, -72, -2, -71);
    ctx.quadraticCurveTo(-5, -70.6, -6, -68);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(216,178,92,.85)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(7, -67);
    ctx.quadraticCurveTo(11, -58, 8.4, -50);
    ctx.quadraticCurveTo(6, -44, 8.6, -38);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(9.4, -56, 3, Math.PI * .3, Math.PI * 1.8); ctx.stroke();
    ctx.beginPath(); ctx.arc(7.6, -44, 2.4, Math.PI * 1.1, Math.PI * 2.7); ctx.stroke();
    ctx.strokeStyle = "rgba(216,178,92,.5)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-3, -52, 5, Math.PI * .2, Math.PI * 1.5); ctx.stroke();
    // Наплечники-слои
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = k % 2 ? "#236b61" : "#1a5a52";
      ctx.beginPath(); ctx.ellipse(3, -69 + k * 4.6, 11 - k * 1.4, 4.6, .14, Math.PI * 1.05, Math.PI * 2.05); ctx.fill();
      ctx.strokeStyle = "rgba(216,178,92,.55)"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.ellipse(3, -69 + k * 4.6, 11 - k * 1.4, 4.6, .14, Math.PI * 1.05, Math.PI * 2.05); ctx.stroke();
    }
    // Диагональный ремень и пояс с пряжкой-узлом
    ctx.strokeStyle = "#4e3520"; ctx.lineWidth = 5.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(8, -67); ctx.lineTo(-3, -48); ctx.stroke();
    ctx.fillStyle = "#3d2716";
    ctx.beginPath(); ctx.moveTo(-6, -46); ctx.lineTo(9, -46); ctx.lineTo(9, -38.6); ctx.lineTo(-6, -38.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#d9a93c";
    ctx.beginPath();
    ctx.moveTo(9.6, -42.4); ctx.lineTo(13, -45.6); ctx.lineTo(15.6, -42.4); ctx.lineTo(13, -39.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#8a5f1e";
    ctx.beginPath(); ctx.arc(13, -42.4, 1.8, 0, Math.PI * 2); ctx.fill();
    // Мешочек на бедре сзади
    ctx.fillStyle = "#5a4028";
    rrPath(ctx, -12.4, -42, 10.4, 11.4, 3.6); ctx.fill();
    ctx.fillStyle = "#6d4e30";
    rrPath(ctx, -12.4, -42, 10.4, 4.6, 3); ctx.fill();
    ctx.fillStyle = "#d9a93c";
    ctx.beginPath(); ctx.arc(-7.2, -38.8, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (fairy) {
    // Юбка-лепестки (задняя прядь — длинный шлейф)
    const skirtCols = ["#f9b8d4", "#f48fc0", "#eda0ca"];
    [[-26, -15, -6, -34], [16, -14, 3, -38], [8, -10, 1, -42]].forEach(([tx2, ty2, mx2, girth], k) => {
      ctx.fillStyle = skirtCols[k];
      ctx.strokeStyle = "rgba(196,90,138,.55)"; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-3 + k * 2, -46);
      ctx.quadraticCurveTo(mx2, -32, tx2, ty2 - 4);
      ctx.quadraticCurveTo(tx2 + 4, ty2 + 4, tx2 + 9, ty2 - 2);
      ctx.quadraticCurveTo(tx2 + 12, ty2 + 5, 4 + k * 2, ty2 + 6);
      ctx.quadraticCurveTo(6, -30, 2 + k * 2, -46);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = "rgba(255,255,255,.75)";
    [[-14, -24], [6, -26], [-4, -18], [10, -20]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 2.6); ctx.lineTo(sx + .9, sy - .9); ctx.lineTo(sx + 2.6, sy); ctx.lineTo(sx + .9, sy + .9);
      ctx.lineTo(sx, sy + 2.6); ctx.lineTo(sx - .9, sy + .9); ctx.lineTo(sx - 2.6, sy); ctx.lineTo(sx - .9, sy - .9);
      ctx.closePath(); ctx.fill();
    });
    // Лиф
    ctx.fillStyle = linGrad(ctx, -3, -70, 10, -44, [[0, "#f6a8c8"], [.6, "#ee7fb4"], [1, "#d95f9c"]]);
    ctx.beginPath();
    ctx.moveTo(-4, -66);
    ctx.quadraticCurveTo(-5, -56, -2, -47);
    ctx.lineTo(6, -45);
    ctx.quadraticCurveTo(11, -54, 9.4, -62);
    ctx.quadraticCurveTo(8, -68, 2, -69);
    ctx.quadraticCurveTo(-3, -69.4, -4, -66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -66);
    ctx.quadraticCurveTo(6, -58, 3, -50);
    ctx.quadraticCurveTo(5.4, -46, 6.4, -45);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(5.6, -58, 2.6, Math.PI * .2, Math.PI * 1.7); ctx.stroke();
    ctx.fillStyle = "#ffc2da";
    [[7, -62], [4, -64.6], [8.4, -58]].forEach(([fx, fy]) => {
      for (let pet = 0; pet < 5; pet++) {
        const a = pet / 5 * Math.PI * 2 + fx;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 1.7, fy + Math.sin(a) * 1.7, 1.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#ffd35c";
      ctx.beginPath(); ctx.arc(fx, fy, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffc2da";
    });
    ctx.strokeStyle = "#f6c453"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(2, -45.4, 5.6, Math.PI * .2, Math.PI * .95); ctx.stroke();
  } else { // русалка
    ctx.fillStyle = linGrad(ctx, -4, -70, 10, -44, [[0, SKIN.light], [.6, SKIN.mid], [1, SKIN.shade]]);
    ctx.beginPath();
    ctx.moveTo(-4, -67);
    ctx.quadraticCurveTo(-5, -56, -2, -47);
    ctx.lineTo(5, -45);
    ctx.quadraticCurveTo(10, -53, 8.6, -61);
    ctx.quadraticCurveTo(7, -67, 2, -68.4);
    ctx.quadraticCurveTo(-3, -69, -4, -67);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(150,80,50,.5)";
    ctx.beginPath(); ctx.arc(4.4, -50, 1.3, 0, Math.PI * 2); ctx.fill(); // пупок
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.beginPath(); ctx.ellipse(4, -62, 3.4, 6, .2, 0, Math.PI * 2); ctx.fill();
    // Панцирь-лиф в профиль
    ctx.fillStyle = linGrad(ctx, 0, -66, 11, -54, [[0, "#a678e8"], [1, "#6e3fc0"]]);
    ctx.beginPath();
    ctx.moveTo(0, -65);
    ctx.quadraticCurveTo(11, -66, 12.4, -60);
    ctx.quadraticCurveTo(12, -55, 7, -54.4);
    ctx.quadraticCurveTo(2, -55, 1, -59);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(7.4, -60.4, 4.8, Math.PI * .15, Math.PI * .92); ctx.stroke();
    ctx.strokeStyle = "rgba(70,35,130,.55)"; ctx.lineWidth = 1.3;
    [2.6, 5.4, 8.2].forEach(ox => {
      ctx.beginPath(); ctx.moveTo(ox + 1.4, -64.6); ctx.quadraticCurveTo(ox + 2.6, -60, ox + 1.6, -55.4); ctx.stroke();
    });
    ctx.fillStyle = "#b18cff";
    ctx.beginPath();
    ctx.moveTo(11.6, -60.4); ctx.lineTo(13.4, -57.6); ctx.lineTo(11.6, -54.8); ctx.lineTo(10, -57.6);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath(); ctx.arc(11.2, -58.4, .9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(232,194,104,.9)"; ctx.lineWidth = 1.3; ctx.setLineDash([2.4, 2]);
    ctx.beginPath(); ctx.moveTo(11.4, -54.6); ctx.quadraticCurveTo(13, -51, 10.4, -48.4); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#e8c268";
    ctx.beginPath(); ctx.arc(10.4, -48, 1.5, 0, Math.PI * 2); ctx.fill();
    // Жемчуг и ракушка на бедре
    ctx.strokeStyle = "rgba(253,246,255,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(2, -69, 7.4, Math.PI * .3, Math.PI * .85); ctx.stroke();
    ctx.fillStyle = "#ffd9ec";
    ctx.beginPath(); ctx.arc(5.6, -44.6, 4.4, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,90,140,.7)"; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(5.6, -44.6); ctx.lineTo(3.4, -47.6);
    ctx.moveTo(5.6, -44.6); ctx.lineTo(5.6, -48.4);
    ctx.moveTo(5.6, -44.6); ctx.lineTo(7.8, -47.6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(217,169,60,.9)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(1, -44, 5.4, Math.PI * .25, Math.PI * .8); ctx.stroke();
  }

  drawLegSide(phase, false);
  const nearArm = drawArmSide(phase + Math.PI, false);

  /* -- Оружие ближней руки -- */
  if (cid === "ork") {
    ctx.save();
    ctx.translate(nearArm.hx, nearArm.hy);
    ctx.rotate(-2.25 + Math.sin(phase + Math.PI) * .22 * mv);
    ctx.fillStyle = linGrad(ctx, -7, 0, 7, 0, [[0, "#7d5533"], [.5, "#5f3f24"], [1, "#422a15"]]);
    ctx.beginPath();
    ctx.moveTo(-4.4, 4);
    ctx.quadraticCurveTo(-6.6, -16, -9, -34);
    ctx.quadraticCurveTo(-9.6, -42, -5, -44);
    ctx.quadraticCurveTo(0, -45.6, 4.6, -44);
    ctx.quadraticCurveTo(9.2, -42, 8.8, -34);
    ctx.quadraticCurveTo(6.4, -16, 4.4, 4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,230,180,.35)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-3.4, -6); ctx.quadraticCurveTo(-5.4, -20, -6.4, -34); ctx.stroke();
    ctx.fillStyle = "#a8aeb6";
    [[-8.6, -26], [8.2, -21], [-7.8, -36], [7.6, -33], [0, -44.4]].forEach(([sx2, sy2]) => {
      ctx.beginPath();
      ctx.moveTo(sx2 - 2.6, sy2);
      ctx.lineTo(sx2 + 1.2, sy2 - 7.6);
      ctx.lineTo(sx2 + 4.6, sy2 + .6);
      ctx.closePath(); ctx.fill();
    });
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.4;
    [[-3.4, -8], [-4.2, -15]].forEach(([yy]) => {
      ctx.beginPath(); ctx.moveTo(-5.6, yy); ctx.lineTo(5.4, yy + 1.2); ctx.stroke();
    });
    ctx.fillStyle = "#9aa0a8";
    ctx.beginPath(); ctx.arc(-5.8, -11, 1.5, 0, Math.PI * 2); ctx.arc(5.6, -18, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2e1c0c"; ctx.lineWidth = 1.6;
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.moveTo(-4.6, 1 + k * 2.2); ctx.lineTo(4.6, 2.4 + k * 2.2); ctx.stroke();
    }
    ctx.restore();
  } else if (cid === "elf") {
    ctx.save();
    ctx.translate(nearArm.hx + 9, nearArm.hy + 1);
    ctx.rotate(.1 + Math.sin(phase + Math.PI) * .07 * mv);
    ctx.strokeStyle = "#6b4a26"; ctx.lineWidth = 4.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -39);
    ctx.quadraticCurveTo(11, 0, 0, 39);
    ctx.stroke();
    ctx.strokeStyle = "#a87c40"; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-1.4, -37);
    ctx.quadraticCurveTo(8.8, 0, -1.4, 37);
    ctx.stroke();
    ctx.strokeStyle = "rgba(245,240,225,.85)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, -39); ctx.lineTo(0, 39); ctx.stroke();
    ctx.fillStyle = "#4e3018";
    ctx.fillRect(-3.4, -6, 6.8, 12);
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.arc(2.6, -35.6, 3.2, Math.PI * .2, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(2.6, 35.6, 3.2, Math.PI * 1.2, Math.PI * 2.7); ctx.stroke();
    ctx.strokeStyle = "rgba(245,240,220,.9)"; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(1, -38.6);
    ctx.quadraticCurveTo(-1.6, 0, 1, 38.6);
    ctx.stroke();
    ctx.restore();
  } else if (fairy) {
    const hx2 = nearArm.hx + 5, hy2 = nearArm.hy;
    const pulse = 1 + Math.sin(t * 4 + seed) * .12;
    const cg = ctx.createRadialGradient(hx2, hy2 - 56, 2, hx2, hy2 - 56, 26);
    cg.addColorStop(0, "rgba(255,170,220,.5)");
    cg.addColorStop(1, "rgba(255,170,220,0)");
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(hx2, hy2 - 56, 26, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c2932f"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(hx2, hy2 + 26); ctx.lineTo(hx2, hy2 - 50); ctx.stroke();
    ctx.strokeStyle = "#f0cd78"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(hx2 - 1.2, hy2 + 24); ctx.lineTo(hx2 - 1.2, hy2 - 48); ctx.stroke();
    ctx.strokeStyle = "#8a6420"; ctx.lineWidth = 1.6;
    for (let k = 0; k < 5; k++) {
      const yy = hy2 - 8 - k * 8;
      ctx.beginPath(); ctx.moveTo(hx2 - 2.6, yy); ctx.lineTo(hx2 + 2.6, yy - 3); ctx.stroke();
    }
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(hx2, hy2 - 50, 4.4, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.translate(hx2, hy2 - 58); ctx.scale(pulse, pulse);
    ctx.fillStyle = linGrad(ctx, -6, -9, 6, 9, [[0, "#ffc2e2"], [.55, "#f27bb8"], [1, "#c94f92"]]);
    ctx.beginPath();
    ctx.moveTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(0, 9); ctx.lineTo(-6, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 9); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "rgba(255,230,170,.95)";
    for (let k = 0; k < 3; k++) {
      const a = t * 3 + k * 2.1 + seed;
      const ox = hx2 + Math.cos(a) * 13, oy = hy2 - 58 + Math.sin(a) * 10;
      ctx.beginPath();
      ctx.moveTo(ox, oy - 2.4); ctx.lineTo(ox + .8, oy - .8); ctx.lineTo(ox + 2.4, oy); ctx.lineTo(ox + .8, oy + .8);
      ctx.lineTo(ox, oy + 2.4); ctx.lineTo(ox - .8, oy + .8); ctx.lineTo(ox - 2.4, oy); ctx.lineTo(ox - .8, oy - .8);
      ctx.closePath(); ctx.fill();
    }
  }

  /* -- Голова в профиль -- */
  const headY = -84 + breathe * .6;
  const hcx = 6;
  // Ухо (рисуем до волос спереди, но после лица покажем поверх контура)
  ctx.fillStyle = radGrad(ctx, hcx - 1, headY - 3, 12, [[0, SKIN.light], [1, SKIN.shade]]);
  ctx.beginPath();
  ctx.moveTo(hcx - 3, headY - 5);
  ctx.quadraticCurveTo(hcx + 8, headY - 10.5, hcx + 10.4, headY - 3.4);
  ctx.quadraticCurveTo(hcx + 13.2, headY - 1, hcx + 9.4, headY + 1.4);
  ctx.quadraticCurveTo(hcx + 13.4, headY + 3.6, hcx + 10.6, headY + 5.2);
  ctx.quadraticCurveTo(hcx + 10.8, headY + 8, hcx + 8.4, headY + 10.4);
  ctx.quadraticCurveTo(hcx + 9.4, headY + 14.6, hcx + 4.6, headY + 15.8);
  ctx.quadraticCurveTo(hcx - 2, headY + 14.4, hcx - 5.6, headY + 8.6);
  ctx.quadraticCurveTo(hcx - 8.6, headY + 1, hcx - 7.4, headY - 5.4);
  ctx.quadraticCurveTo(hcx - 5.8, headY - 9.6, hcx - 3, headY - 5);
  ctx.closePath(); ctx.fill();
  if (cid === "ork") {
    ctx.fillStyle = SKIN.shade;
    ctx.beginPath(); ctx.ellipse(hcx + 3, headY + 10.4, 7.6, 5.4, 0, 0, Math.PI); ctx.fill();
    // Борода-козлик
    ctx.fillStyle = "#241c12";
    ctx.beginPath();
    ctx.moveTo(hcx + 2, headY + 11);
    ctx.quadraticCurveTo(hcx + 8.4, headY + 12, hcx + 8.8, headY + 15.4);
    ctx.lineTo(hcx + 6.6, headY + 14.4);
    ctx.lineTo(hcx + 5.4, headY + 18.6);
    ctx.lineTo(hcx + 3.4, headY + 14.2);
    ctx.lineTo(hcx + 1.6, headY + 12.6);
    ctx.closePath(); ctx.fill();
  }
  // Ухо
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, hcx - 6, headY - 6, hcx - 17, headY - 1, [[0, SKIN.light], [1, SKIN.shade]]);
    ctx.beginPath();
    ctx.moveTo(hcx - 5.4, headY - 5);
    ctx.lineTo(hcx - 16.5, headY - 8.4);
    ctx.lineTo(hcx - 6.2, headY + 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(hcx - 8.2, headY + 5.2, 2.6, 0, Math.PI * 2); ctx.stroke();
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, hcx - 5, headY - 6, hcx - 18, headY - 1, [[0, SKIN.light], [1, SKIN.shade]]);
    ctx.beginPath();
    ctx.moveTo(hcx - 5, headY - 4.6);
    ctx.lineTo(hcx - 18.4, headY - 7.4);
    ctx.lineTo(hcx - 5.2, headY + 2.4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(190,120,95,.6)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(hcx - 6.6, headY - 3.2); ctx.lineTo(hcx - 14.6, headY - 5.6); ctx.stroke();
  } else if (fairy) {
    ctx.fillStyle = SKIN.mid;
    ctx.beginPath();
    ctx.moveTo(hcx - 4.8, headY - 4.4);
    ctx.lineTo(hcx - 13.2, headY - 8.6);
    ctx.lineTo(hcx - 4.6, headY + 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(hcx - 7.4, headY + 3.2); ctx.lineTo(hcx - 7, headY + 7); ctx.stroke();
    ctx.fillStyle = "#f49ad9";
    ctx.beginPath();
    ctx.moveTo(hcx - 8.8, headY + 10);
    ctx.lineTo(hcx - 7, headY + 7.2);
    ctx.lineTo(hcx - 5.2, headY + 10);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = SKIN.mid;
    ctx.beginPath(); ctx.arc(hcx - 5.6, headY + 1, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fdf6ff";
    ctx.beginPath(); ctx.arc(hcx - 5, headY + 4.8, 1.8, 0, Math.PI * 2); ctx.fill();
  }
  // Лицо в профиль
  const irisC = { ork: "#d9941e", elf: "#5f97a3", fairy: "#9a5fd0", mermaid: "#3f9e78" }[cid];
  const ey = headY - 1;
  if (!blink) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(hcx + 4.2, ey, 3.1, 3.5, .12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = irisC;
    ctx.beginPath(); ctx.arc(hcx + 5.6, ey + .2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#140e0a";
    ctx.beginPath(); ctx.arc(hcx + 6, ey + .2, 1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.95)";
    ctx.beginPath(); ctx.arc(hcx + 6.4, ey - .6, .7, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(30,18,12,.85)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(hcx + 4.2, ey - .2, 3.1, Math.PI * 1.1, Math.PI * 1.95); ctx.stroke();
    if (cid !== "ork") {
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(hcx + 1.4, ey - 1.6); ctx.lineTo(hcx - .6, ey - 2.8); ctx.stroke();
    }
  } else {
    ctx.strokeStyle = "rgba(40,24,16,.9)"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(hcx + 1.2, ey); ctx.lineTo(hcx + 7.2, ey + .4); ctx.stroke();
  }
  // Бровь
  ctx.strokeStyle = cid === "ork" ? "#1e2c10" : cid === "elf" ? "#a87f3f" : fairy ? "#b06a8a" : "#8a3b22";
  ctx.lineWidth = cid === "ork" ? 3.2 : 2; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hcx - .4, ey - 5.4 + (cid === "ork" ? 1 : 0));
  ctx.quadraticCurveTo(hcx + 4, ey - 6.4, hcx + 8.8, ey - 4.6 + (cid === "ork" ? 1.6 : 0));
  ctx.stroke();
  // Ноздря и носогубная тень
  ctx.fillStyle = "rgba(90,45,25,.55)";
  ctx.beginPath(); ctx.arc(hcx + 9.6, headY + 5.4, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(120,70,40,.35)"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(hcx + 8.6, headY + 8, 2.4, Math.PI * .3, Math.PI * .85); ctx.stroke();
  // Рот
  const my = headY + 10.6;
  if (cid === "ork") {
    ctx.fillStyle = "#2c1408";
    ctx.beginPath();
    ctx.moveTo(hcx + 5.4, my);
    ctx.quadraticCurveTo(hcx + 9.4, my + 1.2, hcx + 10, my + 2.6);
    ctx.quadraticCurveTo(hcx + 7.4, my + 3.6, hcx + 5.2, my + 2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2e7cc";
    ctx.fillRect(hcx + 6.2, my + .8, 2.8, 1.5);
    ctx.fillStyle = linGrad(ctx, hcx + 8, my + 2, hcx + 9, my - 5, [[0, "#cbb183"], [1, "#f7efda"]]);
    ctx.beginPath();
    ctx.moveTo(hcx + 6.8, my + 2.4);
    ctx.quadraticCurveTo(hcx + 8.6, my - 2.4, hcx + 9.6, my - 5.6);
    ctx.quadraticCurveTo(hcx + 10.6, my - 1.8, hcx + 10.4, my + 2.4);
    ctx.closePath(); ctx.fill();
  } else if (fairy) {
    ctx.fillStyle = "#a83a58";
    ctx.beginPath();
    ctx.moveTo(hcx + 6.4, my);
    ctx.quadraticCurveTo(hcx + 9.6, my + 1.4, hcx + 9.8, my + 3);
    ctx.quadraticCurveTo(hcx + 7.4, my + 3.8, hcx + 6.2, my + 2.2);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e87a9a";
    ctx.beginPath(); ctx.ellipse(hcx + 7.8, my + 3.4, 1.7, 1.1, .4, 0, Math.PI); ctx.fill();
  } else {
    ctx.strokeStyle = cid === "mermaid" ? "#c25a6a" : "#a85a4a"; ctx.lineWidth = 1.9; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hcx + 6, my);
    ctx.quadraticCurveTo(hcx + 9, my + (cid === "mermaid" ? 2 : 1.4), hcx + 10.2, my + 1);
    ctx.stroke();
  }
  if (fairy || mermaid) {
    ctx.fillStyle = fairy ? "rgba(255,130,170,.35)" : "rgba(255,140,120,.28)";
    ctx.beginPath(); ctx.ellipse(hcx + 4.6, ey + 5.6, 2.8, 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(160,90,50,.45)";
    [[2.8, 3.2], [5, 4], [7, 3.4]].forEach(([ox, oy]) => {
      ctx.beginPath(); ctx.arc(hcx + ox, ey + oy, .7, 0, Math.PI * 2); ctx.fill();
    });
  }
  if (cid === "ork") {
    ctx.strokeStyle = "rgba(230,200,160,.55)"; ctx.lineWidth = 1.3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(hcx + 1, ey + 2); ctx.lineTo(hcx + 3.4, ey + 5.4); ctx.stroke();
  }
  // Волосы спереди (профиль)
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, hcx - 6, headY - 16, hcx + 4, headY - 4, [[0, "#2c2a24"], [1, "#100f0c"]]);
    ctx.beginPath();
    ctx.moveTo(hcx - 7.6, headY - 3);
    const spikes = [[-8, -12], [-4.6, -7.4], [-2.6, -14.6], [1.2, -9.4], [3.4, -15.4], [6.4, -10.6], [9.4, -7.6]];
    spikes.forEach(([ox, oy]) => ctx.lineTo(hcx + ox, headY + oy));
    ctx.quadraticCurveTo(hcx + 9, headY - 4.6, hcx + 8.2, headY - 2.6);
    ctx.quadraticCurveTo(hcx + 2, headY - 8.2, hcx - 3, headY - 7);
    ctx.quadraticCurveTo(hcx - 6.4, headY - 6, hcx - 7.6, headY - 3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(165,160,145,.5)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hcx + 1, headY - 13); ctx.lineTo(hcx + 1.6, headY - 6);
    ctx.moveTo(hcx + 5.4, headY - 11); ctx.lineTo(hcx + 6, headY - 5.4);
    ctx.stroke();
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, hcx - 8, headY - 12, hcx + 2, headY + 4, [[0, "#f2d894"], [.6, "#dbb968"], [1, "#bd9440"]]);
    ctx.beginPath();
    ctx.moveTo(hcx - 8.2, headY + 8);
    ctx.bezierCurveTo(hcx - 9.4, headY - 8, hcx - 3, headY - 12.4, hcx + 4, headY - 11.6);
    ctx.quadraticCurveTo(hcx + 9.6, headY - 10.6, hcx + 9.4, headY - 4.4);
    ctx.quadraticCurveTo(hcx + 8.6, headY - 1.4, hcx + 6.4, headY - 2.6);
    ctx.quadraticCurveTo(hcx + 3, headY - 7.6, hcx - 1, headY - 7.4);
    ctx.quadraticCurveTo(hcx - 4.6, headY - 6.6, hcx - 5, headY - 1);
    ctx.quadraticCurveTo(hcx - 5.4, headY + 4, hcx - 8.2, headY + 8);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(140,105,40,.6)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hcx + 2, headY - 11); ctx.quadraticCurveTo(hcx + 5.4, headY - 6, hcx + 4.6, headY - 1);
    ctx.moveTo(hcx - 2.4, headY - 10); ctx.quadraticCurveTo(hcx - 4.6, headY - 4, hcx - 4, headY + 4);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,244,200,.65)";
    ctx.beginPath(); ctx.moveTo(hcx + 5.6, headY - 10.4); ctx.quadraticCurveTo(hcx + 7.4, headY - 6, hcx + 6.6, headY - 1.6); ctx.stroke();
  } else if (fairy) {
    ctx.fillStyle = linGrad(ctx, hcx - 8, headY - 13, hcx + 2, headY + 6, [[0, "#f9c8de"], [1, "#e58bb4"]]);
    ctx.beginPath(); ctx.arc(hcx - 3.4, headY - 13.4, 5.6, 0, Math.PI * 2); ctx.fill(); // пучок
    ctx.strokeStyle = "rgba(190,95,145,.7)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(hcx - 3.4, headY - 13.4, 3.4, Math.PI * .3, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hcx - 8.4, headY + 9);
    ctx.bezierCurveTo(hcx - 9.6, headY - 7, hcx - 3, headY - 11.8, hcx + 4, headY - 11.2);
    ctx.quadraticCurveTo(hcx + 9.8, headY - 10.4, hcx + 9.6, headY - 4.6);
    ctx.lineTo(hcx + 7.4, headY - 6.4);
    ctx.quadraticCurveTo(hcx + 4.6, headY - 3.4, hcx + 2, headY - 7.2);
    ctx.quadraticCurveTo(hcx - .6, headY - 4, hcx - 3, headY - 7.6);
    ctx.quadraticCurveTo(hcx - 5.6, headY - 4.4, hcx - 5.2, headY - 1.4);
    ctx.quadraticCurveTo(hcx - 5, headY + 4, hcx - 8.4, headY + 9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(200,105,155,.65)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(hcx + 1, headY - 1, 3, Math.PI * .2, Math.PI * 1.7);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(hcx - 4.6, headY + 3.4, 2.6, Math.PI * 1.1, Math.PI * 2.6); ctx.stroke();
    // Цветок сбоку головы
    ctx.fillStyle = "#ff7ba9";
    for (let pet = 0; pet < 6; pet++) {
      const a = pet / 6 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(hcx - 8.6 + Math.cos(a) * 3.2, headY - 6.4 + Math.sin(a) * 3.2, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffe28a";
    ctx.beginPath(); ctx.arc(hcx - 8.6, headY - 6.4, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8fce6a";
    ctx.beginPath(); ctx.ellipse(hcx - 11.6, headY - 2.6, 3, 1.6, -.6, 0, Math.PI * 2); ctx.fill();
  } else { // русалка
    ctx.fillStyle = linGrad(ctx, hcx - 9, headY - 13, hcx + 2, headY + 8, [[0, "#ef6a3e"], [.55, "#cf4626"], [1, "#9e2c18"]]);
    ctx.beginPath();
    ctx.moveTo(hcx - 9.4, headY + 12);
    ctx.bezierCurveTo(hcx - 11.4, headY - 8, hcx - 4, headY - 13.4, hcx + 3, headY - 12.8);
    ctx.bezierCurveTo(hcx + 9, headY - 12.2, hcx + 11.6, headY - 6, hcx + 10.4, headY + 10);
    ctx.quadraticCurveTo(hcx + 9.8, headY + 2, hcx + 8.6, headY - 2);
    ctx.quadraticCurveTo(hcx + 5, headY - 8.6, hcx + .4, headY - 8.4);
    ctx.quadraticCurveTo(hcx - 4.6, headY - 8, hcx - 6, headY - 1);
    ctx.quadraticCurveTo(hcx - 6.8, headY + 5, hcx - 9.4, headY + 12);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,160,110,.6)"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(hcx + 4, headY - 11.4); ctx.quadraticCurveTo(hcx + 7.4, headY - 5, hcx + 6.6, headY + 4);
    ctx.moveTo(hcx - 1, headY - 11.8); ctx.quadraticCurveTo(hcx - 3, headY - 5, hcx - 2.2, headY + 3);
    ctx.stroke();
    ctx.strokeStyle = "rgba(130,35,18,.65)";
    ctx.beginPath(); ctx.arc(hcx - 7.8, headY + 8.4, 3, Math.PI * .2, Math.PI * 1.8); ctx.stroke();
    ctx.fillStyle = "#ffd9ec";
    ctx.beginPath(); ctx.arc(hcx + 7, headY - 8.4, 3.2, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,90,140,.7)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(hcx + 7, headY - 8.4); ctx.lineTo(hcx + 5.2, headY - 11); ctx.moveTo(hcx + 7, headY - 8.4); ctx.lineTo(hcx + 8.8, headY - 11); ctx.stroke();
  }
  // Блик по краю контура (контровой свет)
  ctx.strokeStyle = "rgba(255,240,195,.3)"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(hcx + 9.6, headY - 6);
  ctx.quadraticCurveTo(hcx + 12.2, headY, hcx + 9.8, headY + 6);
  ctx.stroke();
  ctx.restore();
}

/* ---- Плавание: персонажи в воде (русалка — как рыба) ---- */
function drawHeroSwim(ctx, p, t, cid, SKIN, seed, phase, mv) {
  const S = 1.12;
  const mermaid = cid === "mermaid";
  const swimT = t * 5.2 + phase * 1.5;
  const bobH = Math.sin(swimT * 2) * 1.5;
  ctx.save();
  ctx.scale((p._face || 1) * S, S);

  /* Подводная часть: ноги с гребком / хвост с волной */
  if (mermaid) {
    const sweep = Math.sin(swimT * 1.7);
    const endX = sweep * 24, endY = 5 - Math.abs(Math.cos(swimT * 1.7)) * 4;
    const cpx = sweep * 9, cpy = -22;
    const qPt = tt => {
      const a = (1 - tt) * (1 - tt), b = 2 * (1 - tt) * tt, c = tt * tt;
      return {
        x: a * 0 + b * cpx + c * endX, y: a * -46 + b * cpy + c * endY,
        dx: 2 * (1 - tt) * cpx + 2 * tt * (endX - cpx),
        dy: 2 * (1 - tt) * (cpy + 46) + 2 * tt * (endY - cpy)
      };
    };
    const tailPath = () => {
      ctx.beginPath();
      for (let i = 0; i <= 10; i++) {
        const tt = i / 10, pt = qPt(tt), dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12 * (1 - tt * .52);
        if (i === 0) ctx.moveTo(pt.x + nx * hw, pt.y + ny * hw); else ctx.lineTo(pt.x + nx * hw, pt.y + ny * hw);
      }
      for (let i = 10; i >= 0; i--) {
        const tt = i / 10, pt = qPt(tt), dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12 * (1 - tt * .52);
        ctx.lineTo(pt.x - nx * hw, pt.y - ny * hw);
      }
      ctx.closePath();
    };
    ctx.globalAlpha = .9;
    ctx.fillStyle = linGrad(ctx, 0, -46, endX, endY, [[0, "#3fc0ae"], [.55, "#1c8a96"], [1, "#11607e"]]);
    tailPath(); ctx.fill();
    ctx.save(); tailPath(); ctx.clip();
    for (let row = 0; row < 8; row++) {
      const yy = -48 + row * 6.5;
      for (let col = -1; col < 4; col++) {
        const xx = -34 + col * 10 + (row % 2 ? 5 : 0) + sweep * 8;
        ctx.strokeStyle = "rgba(8,58,72,.4)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(xx, yy, 4.6, Math.PI * .1, Math.PI * .9); ctx.stroke();
        ctx.strokeStyle = "rgba(170,255,240,.25)";
        ctx.beginPath(); ctx.arc(xx, yy - 1.4, 4.6, Math.PI * .2, Math.PI * .65); ctx.stroke();
      }
    }
    ctx.restore();
    const ept = qPt(1);
    ctx.save(); ctx.translate(endX, endY);
    ctx.rotate(Math.atan2(ept.dy, ept.dx) + Math.PI / 2 + sweep * .35);
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, 30, [[0, "#2fa8a0"], [.6, "#7a6cc8"], [1, "rgba(150,130,230,.8)"]]);
    ctx.strokeStyle = "rgba(205,225,255,.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-16, 4, -25, 12, -24, 21);
    ctx.quadraticCurveTo(-17, 18, -13, 24);
    ctx.quadraticCurveTo(-7, 19, -4, 27);
    ctx.quadraticCurveTo(0, 21, 4, 27);
    ctx.quadraticCurveTo(8, 19, 13, 24);
    ctx.bezierCurveTo(25, 12, 16, 4, 0, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.globalAlpha = 1;
  } else {
    [-1, 1].forEach(sg => {
      const kick = Math.sin(swimT * 2.3 + (sg < 0 ? 0 : Math.PI));
      const kx = sg * 8 + sg * 2, ky = -24;
      const fx = sg * 9 + kick * 3, fy = -3 + Math.cos(swimT * 2.3 + (sg < 0 ? 0 : Math.PI)) * 4;
      limb(ctx, sg * 7, -44, kx, ky, cid === "ork" ? 10.4 : 8.6, SKIN.shade);
      limb(ctx, kx, ky, fx, fy, cid === "ork" ? 8.2 : 7, SKIN.mid);
      ctx.globalAlpha = .85;
      ctx.fillStyle = cid === "elf" ? "#4e3520" : SKIN.shade;
      ctx.beginPath(); ctx.ellipse(fx + 2, fy, cid === "elf" ? 8 : 7, 3.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    });
  }

  /* Волосы/плавники на поверхности за плечами */
  if (cid === "elf" || mermaid) {
    const hCol = mermaid
      ? linGrad(ctx, 0, -70, 0, -34, [[0, "#cf4626"], [1, "#8f2716"]])
      : linGrad(ctx, 0, -70, 0, -36, [[0, "#dbb968"], [1, "#a97f38"]]);
    ctx.fillStyle = hCol;
    ctx.beginPath();
    ctx.ellipse(0, -44, mermaid ? 27 : 22, 10, 0, Math.PI * .15, Math.PI * .95);
    ctx.quadraticCurveTo(0, -30, mermaid ? -27 : -22, -44);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = mermaid ? "rgba(255,150,100,.5)" : "rgba(255,244,200,.5)";
    ctx.lineWidth = 1.8; ctx.lineCap = "round";
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.moveTo(k * 6, -50);
      ctx.quadraticCurveTo(k * 9 + Math.sin(swimT * 2 + k) * 3, -42, k * 11, -37 + Math.abs(k));
      ctx.stroke();
    }
  }

  /* Торс над водой */
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -44, [[0, "#84b34c"], [.6, "#6da344"], [1, "#557a2e"]]);
    ctx.beginPath();
    ctx.moveTo(-19, -66);
    ctx.quadraticCurveTo(-21, -52, -15, -44);
    ctx.lineTo(15, -44);
    ctx.quadraticCurveTo(21, -52, 19, -66);
    ctx.quadraticCurveTo(10, -71, -10, -71);
    ctx.quadraticCurveTo(-17, -70, -19, -66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(30,50,15,.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-8.5, -57, 7.4, Math.PI * .15, Math.PI * .85); ctx.arc(8.5, -57, 7.4, Math.PI * .15, Math.PI * .85); ctx.stroke();
    ctx.fillStyle = "#6d5741";
    [-20, 20].forEach(sx => { ctx.beginPath(); ctx.ellipse(sx, -65, 10, 6.4, sx * .01, 0, Math.PI * 2); ctx.fill(); });
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, -74, 11, Math.PI * .2, Math.PI * .8); ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI * (.26 + k * .096);
      ctx.fillStyle = k % 2 ? "#e8dcc0" : "#8a6a44";
      ctx.beginPath(); ctx.arc(Math.cos(a) * 11, -74 + Math.sin(a) * 11, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = linGrad(ctx, 0, -64, 0, -50, [[0, "#f2e7cc"], [1, "#c9b183"]]);
    ctx.beginPath();
    ctx.moveTo(-3.6, -64); ctx.quadraticCurveTo(0, -61, 3.6, -64);
    ctx.quadraticCurveTo(2.4, -54, 0, -50);
    ctx.quadraticCurveTo(-2.4, -54, -3.6, -64);
    ctx.closePath(); ctx.fill();
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -44, [[0, "#1e7268"], [1, "#11403c"]]);
    ctx.beginPath();
    ctx.moveTo(-15, -66);
    ctx.quadraticCurveTo(-17, -52, -12, -44);
    ctx.lineTo(12, -44);
    ctx.quadraticCurveTo(17, -52, 15, -66);
    ctx.quadraticCurveTo(8, -71, -8, -71);
    ctx.quadraticCurveTo(-13, -70, -15, -66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d8b25c"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-6, -69); ctx.quadraticCurveTo(0, -60, 6, -69); ctx.stroke();
    ctx.strokeStyle = "#4e3520"; ctx.lineWidth = 4.6;
    ctx.beginPath(); ctx.moveTo(-13, -67); ctx.lineTo(9, -48); ctx.stroke();
    ctx.fillStyle = "#d9a93c";
    ctx.beginPath(); ctx.arc(0, -68.6, 2.4, 0, Math.PI * 2); ctx.fill();
  } else { // русалка
    ctx.fillStyle = linGrad(ctx, 0, -70, 0, -44, [[0, SKIN.light], [1, SKIN.shade]]);
    ctx.beginPath();
    ctx.moveTo(-11, -64);
    ctx.quadraticCurveTo(-12, -52, -8, -44);
    ctx.lineTo(8, -44);
    ctx.quadraticCurveTo(12, -52, 11, -64);
    ctx.quadraticCurveTo(6, -69, -6, -69);
    ctx.quadraticCurveTo(-10, -68.4, -11, -64);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = linGrad(ctx, -11, -66, 11, -52, [[0, "#a678e8"], [1, "#6e3fc0"]]);
    [-1, 1].forEach(sg => {
      ctx.beginPath(); ctx.ellipse(sg * 6.4, -59.4, 6.6, 5.4, sg * .18, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#e8c268"; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.ellipse(sg * 6.4, -59.4, 6.6, 5.4, sg * .18, Math.PI * .15, Math.PI * .9); ctx.stroke();
    });
    ctx.fillStyle = "#b18cff";
    ctx.beginPath();
    ctx.moveTo(0, -63.6); ctx.lineTo(3.4, -59.4); ctx.lineTo(0, -55.2); ctx.lineTo(-3.4, -59.4);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(253,246,255,.9)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -68, 8.6, Math.PI * .25, Math.PI * .75); ctx.stroke();
  }

  /* Руки: гребки */
  [-1, 1].forEach(sg => {
    const sx = sg * (cid === "ork" ? 17 : mermaid ? 11 : 14), sy = -63 + bobH * .4;
    const a = mermaid ? swimT * 1.7 : swimT + (sg < 0 ? 0 : Math.PI);
    const bend = mermaid ? 1 : 1;
    const hx = sx + sg * (5 + Math.sin(a) * 6) * bend;
    const hy = sy - 15 * Math.cos(a) - 3;
    const ex = sx + sg * 8, ey = sy - 7 * Math.cos(a) + 3;
    const upCol = cid === "elf" ? "#175751" : SKIN.mid;
    const upW = cid === "ork" ? 10.6 : mermaid ? 6.4 : 7.6;
    limb(ctx, sx, sy, ex, ey, upW, upCol);
    limb(ctx, ex, ey, hx, hy, upW - 1.4, SKIN.mid);
    if (cid === "ork") bandAlong(ctx, hx, hy, ex, ey, .3, upW, 5.4, "#4e3822");
    if (mermaid) {
      bandAlong(ctx, hx, hy, ex, ey, .3, upW + .6, 3, "#d9a93c");
      bandAlong(ctx, hx, hy, ex, ey, .48, upW + .4, 2.6, "#c2932f");
    }
    if (cid === "elf") bandAlong(ctx, hx, hy, ex, ey, .3, upW + .4, 4.6, "#3d2716");
    drawHand(ctx, hx, hy, 4, SKIN.mid, SKIN.line);
    if (Math.cos(a) > .72) { // рука вошла в воду — брызги
      ctx.fillStyle = "rgba(255,255,255,.8)";
      for (let k = 0; k < 4; k++) {
        const bx = hx + (k - 1.5) * 4.2, by = -44 - Math.abs(Math.sin(swimT * 7 + k * 2)) * 5;
        ctx.beginPath(); ctx.arc(bx, by, 1.5 + (k % 2) * .6, 0, Math.PI * 2); ctx.fill();
      }
    }
  });

  /* Голова над водой */
  const headY = -82 + bobH;
  const headR = cid === "ork" ? 11.4 : 10, headRY = cid === "ork" ? 10.6 : 11.4;
  ctx.fillStyle = SKIN.shade;
  ctx.fillRect(-4.2, headY + headRY - 5, 8.4, 9);
  ctx.fillStyle = radGrad(ctx, -3.6, headY - headRY * .75, headR * .4, [[0, SKIN.light], [.62, SKIN.mid], [1, SKIN.shade]]);
  ctx.beginPath(); ctx.ellipse(0, headY, headR, headRY, 0, 0, Math.PI * 2); ctx.fill();
  if (cid === "ork") {
    ctx.fillStyle = SKIN.shade;
    ctx.beginPath(); ctx.ellipse(0, headY + headRY * .42, headR * .94, headRY * .62, 0, 0, Math.PI); ctx.fill();
  }
  // Уши
  if (cid === "elf") {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = SKIN.mid;
      ctx.beginPath();
      ctx.moveTo(sg * (headR - 1.4), headY - 4.6);
      ctx.lineTo(sg * (headR + 11.6), headY - 7.4);
      ctx.lineTo(sg * (headR - 1), headY + 2.6);
      ctx.closePath(); ctx.fill();
    });
  } else if (cid === "ork") {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = SKIN.mid;
      ctx.beginPath();
      ctx.moveTo(sg * (headR - 1), headY - 5);
      ctx.lineTo(sg * (headR + 10.4), headY - 8.6);
      ctx.lineTo(sg * (headR - 1.4), headY + 3.4);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(sg * (headR + 2.2), headY + 5.4, 2.7, 0, Math.PI * 2); ctx.stroke();
    });
  } else {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = SKIN.mid;
      ctx.beginPath(); ctx.arc(sg * headR, headY + 1, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fdf6ff";
      ctx.beginPath(); ctx.arc(sg * (headR + .6), headY + 4.6, 1.7, 0, Math.PI * 2); ctx.fill();
    });
  }
  const ey = headY - 1.2, exOff = cid === "ork" ? 5.3 : 4.9;
  const irisC = { ork: "#d9941e", elf: "#5f97a3", mermaid: "#3f9e78" }[cid] || "#5f97a3";
  [-1, 1].forEach(sg => { drawEye(ctx, sg * exOff, ey, irisC, cid !== "ork", false); });
  // Решительные брови
  drawBrow(ctx, -exOff, ey - 5.2, cid === "ork" ? 7.6 : 6.4, .3, cid === "ork" ? "#1e2c10" : "#7a4a34", cid === "ork" ? 3 : 2.1);
  drawBrow(ctx, exOff, ey - 5.2, cid === "ork" ? 7.6 : 6.4, -.3, cid === "ork" ? "#1e2c10" : "#7a4a34", cid === "ork" ? 3 : 2.1);
  ctx.strokeStyle = "rgba(120,70,40,.4)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(0, ey + 4.4, cid === "ork" ? 3.1 : 2.2, Math.PI * .2, Math.PI * .8); ctx.stroke();
  const my = ey + (cid === "ork" ? 7.2 : 7.6);
  if (cid === "ork") {
    ctx.fillStyle = "#2c1408";
    ctx.beginPath();
    ctx.moveTo(-5.6, my);
    ctx.quadraticCurveTo(0, my + 4.2, 5.6, my);
    ctx.quadraticCurveTo(0, my + 1.6, -5.6, my);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f2e7cc";
    [-1, 1].forEach(sg => {
      ctx.beginPath();
      ctx.moveTo(sg * 5.4 - 1.8, my + 1.4);
      ctx.quadraticCurveTo(sg * 5.6, my - 2.6, sg * 6, my - 5);
      ctx.quadraticCurveTo(sg * 6.8, my - 2, sg * 6.8, my + 1.4);
      ctx.closePath(); ctx.fill();
    });
  } else {
    ctx.strokeStyle = cid === "mermaid" ? "#c25a6a" : "#a85a4a"; ctx.lineWidth = 1.9; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-3, my);
    ctx.quadraticCurveTo(0, my + 1.8, 3, my);
    ctx.stroke();
  }
  // Капли воды на лице
  ctx.fillStyle = "rgba(220,245,255,.9)";
  [[-6.4, ey + 4], [6.8, ey + 3], [-3, ey + 8.6], [4.4, ey + 9.4]].forEach(([dx, dy]) => {
    ctx.beginPath(); ctx.arc(dx, dy, 1.1, 0, Math.PI * 2); ctx.fill();
  });
  // Мокрые волосы
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, 0, headY - headRY - 7, 0, headY - 2, [[0, "#2c2a24"], [1, "#100f0c"]]);
    ctx.beginPath();
    ctx.moveTo(-headR * .92, headY - headRY * .42);
    [[-11, -12], [-6.5, -16.5], [-2.4, -12.6], [1.2, -17.4], [5, -12.2], [8.6, -15.4], [11.4, -8.4]].forEach(([ox, oy]) => ctx.lineTo(ox, headY + oy));
    ctx.quadraticCurveTo(0, headY - headRY * .98, headR * .92, headY - headRY * .42);
    ctx.closePath(); ctx.fill();
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, 0, headY - headRY - 4, 0, headY + 10, [[0, "#e9cd82"], [1, "#a87f38"]]);
    ctx.beginPath();
    ctx.moveTo(-headR * .98, headY + 6);
    ctx.bezierCurveTo(-headR * 1.05, headY - headRY * .8, -headR * .5, headY - headRY - 3.2, 0, headY - headRY - 3.4);
    ctx.bezierCurveTo(headR * .5, headY - headRY - 3.2, headR * 1.05, headY - headRY * .8, headR * .98, headY + 6);
    ctx.quadraticCurveTo(headR * .6, headY - 4, 0, headY - headRY * .74);
    ctx.quadraticCurveTo(-headR * .6, headY - 4, -headR * .98, headY + 6);
    ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = linGrad(ctx, 0, headY - headRY - 6, 0, headY + 12, [[0, "#e05a34"], [1, "#8f2716"]]);
    ctx.beginPath();
    ctx.moveTo(-headR * 1.05, headY + 10);
    ctx.bezierCurveTo(-headR * 1.28, headY - headRY * .7, -headR * .8, headY - headRY - 4.6, -headR * .3, headY - headRY - 5);
    ctx.bezierCurveTo(headR * .3, headY - headRY - 5.4, headR * 1.05, headY - headRY * .9, headR * 1.05, headY + 10);
    ctx.quadraticCurveTo(headR * .7, headY + 2, 0, headY - headRY * .8);
    ctx.quadraticCurveTo(-headR * .7, headY + 2, -headR * 1.05, headY + 10);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,160,110,.55)"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, headY - headRY - 2); ctx.quadraticCurveTo(-7.6, headY - 3, -6.8, headY + 5);
    ctx.moveTo(6, headY - headRY - 2); ctx.quadraticCurveTo(7.6, headY - 3, 6.8, headY + 5);
    ctx.stroke();
  }

  /* Водяная плёнка поверх подводной части + пена и круги */
  const waveTop = wx2 => -45 + Math.sin(wx2 * .28 + swimT * 3) * 2.2;
  ctx.beginPath();
  ctx.moveTo(-64, waveTop(-64));
  for (let x = -64; x <= 64; x += 6) ctx.lineTo(x, waveTop(x));
  ctx.lineTo(70, -28 + Math.sin(swimT * 3) * 2);
  ctx.lineTo(62, -8);
  ctx.lineTo(70, 10);
  ctx.lineTo(60, 18);
  ctx.lineTo(-60, 18);
  ctx.lineTo(-70, 10);
  ctx.lineTo(-62, -8);
  ctx.lineTo(-70, -28 + Math.cos(swimT * 3) * 2);
  ctx.closePath();
  const wg = linGrad(ctx, 0, -46, 0, 18, [[0, "rgba(70,160,215,.30)"], [1, "rgba(14,70,130,.55)"]]);
  ctx.fillStyle = wg; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-64, waveTop(-64));
  for (let x = -64; x <= 64; x += 6) ctx.lineTo(x, waveTop(x));
  ctx.stroke();
  for (let k = 0; k < 2; k++) {
    const rr = (((t * 16 + seed * 9 + k * 11) % 26) + 26) % 26;
    ctx.strokeStyle = "rgba(255,255,255," + (0.42 * (1 - rr / 26)).toFixed(3) + ")";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, -40, 34 + rr, 10 + rr * .34, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.fillStyle = "rgba(240,252,255,.85)";
  for (let k = 0; k < 6; k++) {
    const bx = -44 + k * 17 + Math.sin(swimT * 2 + k * 2.4) * 3;
    const by = waveTop(bx) + 2 + Math.abs(Math.sin(swimT * 3 + k)) * 3;
    ctx.beginPath(); ctx.ellipse(bx, by, 2.6, 1.4, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}


function drawHero(ctx, p, t, isCurrent) {
  const S = 1.12;
  const zi = zoneIndexAtY(p.wy);
  const inWater = inWaterAt(p.wx, p.wy);
  const phase = p._phase || 0;
  const mv = p._moveAmt || 0;
  const backView = (p._dirY || 1) < -0.55;
  const seed = p._seed || 0;
  const cid = p.charId;
  const swimming = inWater && cid !== "fairy";
  const sideView = !swimming && Math.abs(p._dirX || 0) > Math.abs(p._dirY || 0) * 0.8 && Math.abs(p._dirX || 0) > 0.18;
  const blink = ((((t / 3.4 + seed) % 1) + 1) % 1) < .045;

  const SKIN = {
    ork:     { light: "#8fbf54", mid: "#6da344", shade: "#4d742c", line: "#3d5c20" },
    elf:     { light: "#f7dcc0", mid: "#eec39c", shade: "#d3a173", line: "#a97a4e" },
    fairy:   { light: "#ffe3d0", mid: "#ffd3bd", shade: "#f0b79c", line: "#c98a6d" },
    mermaid: { light: "#ffddc4", mid: "#ffc9a8", shade: "#eda87e", line: "#c98a5f" }
  }[cid] || { light: "#f7dcc0", mid: "#eec39c", shade: "#d3a173", line: "#a97a4e" };

  if (isCurrent) {
    ctx.strokeStyle = "rgba(245,200,110,.95)";
    ctx.lineWidth = 3.4;
    ctx.setLineDash([12, 8]);
    ctx.lineDashOffset = -t * 34;
    ctx.beginPath(); ctx.ellipse(p.wx, p.wy + 3, 33, 12, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.save();
  ctx.translate(p.wx, p.wy);
  const fairy = cid === "fairy";
  ctx.fillStyle = "rgba(12,8,20,.32)";
  ctx.beginPath();
  ctx.ellipse(cid === "mermaid" ? -8 : 0, 3, fairy ? 21 : (cid === "ork" ? 30 : 25), fairy ? 6.4 : 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (swimming || sideView) {
    if (swimming) drawHeroSwim(ctx, p, t, cid, SKIN, seed, phase, mv);
    else drawHeroSide(ctx, p, t, cid, SKIN, seed, phase, mv, blink);
    drawHeroPlate(ctx, p, t, isCurrent);
    return;
  }
  const hoverOff = fairy ? -(21 + Math.sin(t * 3 + seed) * 4) : 0;
  const breathe = Math.sin(t * 2 + seed * 7) * 1.2;
  const bobY = -Math.abs(Math.sin(phase)) * (cid === "mermaid" && !inWater ? 13 : 5) * mv + hoverOff;

  ctx.scale((p._face || 1) * S, S);
  ctx.translate(0, bobY);
  ctx.rotate(Math.sin(phase) * 0.035 * mv + (cid === "mermaid" && !inWater ? 0.05 * mv : fairy ? 0.06 * mv : 0));

  const legSwing = Math.sin(phase) * mv;
  const liftL = Math.max(0, -Math.cos(phase)) * 7 * mv;
  const liftR = Math.max(0, Math.cos(phase)) * 7 * mv;
  const hipY = -46;
  let kneeLX = -8 + legSwing * 5, kneeLY = -23 - liftL * .45;
  let kneeRX = 8 - legSwing * 5, kneeRY = -23 - liftR * .45;
  let footLX = -9 + legSwing * 10, footLY = -2 - liftL;
  let footRX = 9 - legSwing * 10, footRY = -2 - liftR;
  if (fairy) { // фея летает: ноги висят вместе, без шага
    const dsw = Math.sin(phase) * 2.2 * mv + Math.sin(t * 2.4 + seed) * 1.6;
    kneeLX = -4 + dsw; kneeRX = 5 - dsw; kneeLY = -22; kneeRY = -22;
    footLX = -4 + dsw * 1.6; footRX = 6 - dsw * 1.6; footLY = -6; footRY = -6;
  }

  /* ===== Слой за телом: крылья феи, плащ эльфа, длинные волосы, хвост русалки ===== */
  if (fairy) {
    const flapA = Math.sin(t * 24 + seed) * .5;
    [-1, 1].forEach(sg => {
      ctx.save(); ctx.translate(sg * 7, -64); ctx.rotate(sg * (.62 + flapA * .16));
      ctx.fillStyle = radGrad(ctx, sg * 8, 0, 26, [[0, "rgba(225,210,250,.85)"], [.6, "rgba(245,185,225,.5)"], [1, "rgba(200,160,240,.22)"]]);
      ctx.strokeStyle = "rgba(240,200,230,.8)"; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(sg * 16, -15, sg * 34, -13, sg * 40, -2);
      ctx.bezierCurveTo(sg * 33, 5, sg * 22, 6, sg * 10, 5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(sg * 36, -3);
      ctx.moveTo(0, 0); ctx.lineTo(sg * 26, -9);
      ctx.moveTo(0, 0); ctx.lineTo(sg * 24, 4);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.85)";
      [[16, -6], [26, -2], [12, 2]].forEach(([sx, sy]) => { ctx.beginPath(); ctx.arc(sg * sx * .9, sy, 1.3, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
      ctx.save(); ctx.translate(sg * 7, -52); ctx.rotate(sg * (1.05 + flapA * .2));
      ctx.fillStyle = radGrad(ctx, sg * 6, 0, 20, [[0, "rgba(220,200,250,.8)"], [1, "rgba(190,150,235,.2)"]]);
      ctx.strokeStyle = "rgba(240,200,230,.7)"; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(sg * 12, -9, sg * 24, -6, sg * 28, 3);
      ctx.bezierCurveTo(sg * 20, 8, sg * 9, 7, 0, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    });
  }
  if (cid === "elf") {
    const swayC = Math.sin(phase * .5) * 4 * mv + Math.sin(t * 2 + seed) * 2;
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -8, [[0, "#1d6a63"], [1, "#0e3f3c"]]);
    ctx.strokeStyle = "rgba(200,170,90,.5)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-13, -70);
    ctx.quadraticCurveTo(-26 + swayC, -34, -21 + swayC * 1.5, -9);
    ctx.lineTo(-9, -16);
    ctx.lineTo(-4, -7);
    ctx.lineTo(1, -15);
    ctx.lineTo(6, -8);
    ctx.lineTo(12, -16);
    ctx.lineTo(20 - swayC * 1.5, -10);
    ctx.quadraticCurveTo(25 - swayC, -34, 13, -70);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(216,178,92,.65)"; ctx.lineWidth = 1.6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-16 + swayC, -20, 4.5, 0, Math.PI * 1.6);
    ctx.moveTo(-17 + swayC, -14); ctx.quadraticCurveTo(-13 + swayC, -11, -15 + swayC, -17);
    ctx.stroke();
  }
  if (cid === "elf" || cid === "fairy" || cid === "mermaid") {
    const isMermaid = cid === "mermaid";
    const hairLight = isMermaid ? "#e85a33" : (fairy ? "#f7bcd8" : "#ecd08a");
    const hairMid = isMermaid ? "#c73e22" : (fairy ? "#eda6c8" : "#dbb968");
    const hairDark = isMermaid ? "#8f2716" : (fairy ? "#d17fa9" : "#b28c3e");
    const swayH = Math.sin(t * 2.2 + seed * 5) * 3 + Math.sin(phase) * 4 * mv;
    const W = isMermaid ? 21 : (fairy ? 15 : 16);
    const botY = isMermaid ? -30 : (fairy ? -50 : -36);
    ctx.fillStyle = linGrad(ctx, 0, -92, 0, botY, [[0, hairLight], [.55, hairMid], [1, hairDark]]);
    ctx.beginPath();
    ctx.moveTo(-W * .62, -88);
    ctx.bezierCurveTo(-W - 3 - swayH * .3, -70, -W + swayH * .5, botY + 16, -W * .72 + swayH, botY);
    ctx.quadraticCurveTo(-W * .3, botY - 7, -3, botY + 3);
    ctx.quadraticCurveTo(W * .3, botY - 7, W * .72 - swayH, botY);
    ctx.bezierCurveTo(W - swayH * .5, botY + 16, W + 3 + swayH * .3, -70, W * .62, -88);
    ctx.quadraticCurveTo(0, -98, -W * .62, -88);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = isMermaid ? "rgba(255,150,100,.55)" : "rgba(255,244,200,.5)";
    ctx.lineWidth = 2; ctx.lineCap = "round";
    [-.75, -.4, 0, .4, .75].forEach(fr => {
      ctx.beginPath();
      ctx.moveTo(fr * W * .55, -84);
      ctx.quadraticCurveTo(fr * W + swayH * .4, -58, fr * W * .8 + swayH, botY + 6);
      ctx.stroke();
    });
    if (isMermaid) { // кудри на концах
      ctx.strokeStyle = "rgba(160,50,30,.8)"; ctx.lineWidth = 2.2;
      [[-W * .8, botY + 4], [W * .25, botY + 2], [W * .8, botY + 4]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(cx + swayH * .5, cy, 3.6, 0, Math.PI * 1.7); ctx.stroke();
      });
    }
  }
  if (cid === "elf") { // колчан за правым плечом
    ctx.save(); ctx.translate(13, -58); ctx.rotate(.5);
    ctx.fillStyle = linGrad(ctx, -4, 0, 5, 0, [[0, "#7a4a24"], [1, "#4e2e14"]]);
    rrPath(ctx, -4.5, -4, 9, 27, 3); ctx.fill();
    ctx.strokeStyle = "rgba(217,169,60,.8)"; ctx.lineWidth = 1.6;
    ctx.strokeRect(-4.5, -4, 9, 27);
    ctx.strokeStyle = "#d9c9a8"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    [-2.4, .6, 3.2].forEach((off, k) => {
      ctx.beginPath(); ctx.moveTo(off, -3); ctx.lineTo(off - 1, -15); ctx.stroke();
      ctx.fillStyle = k === 1 ? "#e8e2d2" : "#e05252";
      ctx.beginPath(); ctx.moveTo(off - 1, -15); ctx.lineTo(off - 4, -19); ctx.lineTo(off + 2, -19); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }
  if (cid === "mermaid") {
    const inSea = inWater;
    const wig = Math.sin(phase * 1.5) * 8 * mv + Math.sin(t * 2 + seed) * 3 * (1 - mv);
    const hopLand = Math.abs(Math.sin(phase)) * mv;
    const endX = inSea ? -38 : -38 + hopLand * 9;
    const endY = inSea ? -18 + Math.sin(t * 3 + seed) * 3 : -2 - hopLand * 13;
    const cpx = -15 + wig * .4, cpy = inSea ? -27 : -17;
    const qPt = tt => {
      const a = (1 - tt) * (1 - tt), b = 2 * (1 - tt) * tt, c = tt * tt;
      return {
        x: a * 0 + b * cpx + c * endX,
        y: a * -46 + b * cpy + c * endY,
        dx: 2 * (1 - tt) * (cpx - 0) + 2 * tt * (endX - cpx),
        dy: 2 * (1 - tt) * (cpy + 46) + 2 * tt * (endY - cpy)
      };
    };
    const tailPath = () => {
      ctx.beginPath();
      const N = 12;
      for (let i = 0; i <= N; i++) {
        const tt = i / N, pt = qPt(tt);
        const dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12.5 * (1 - tt * .5);
        const px = pt.x + nx * hw, py = pt.y + ny * hw;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      for (let i = N; i >= 0; i--) {
        const tt = i / N, pt = qPt(tt);
        const dl = Math.hypot(pt.dx, pt.dy) || 1;
        const nx = -pt.dy / dl, ny = pt.dx / dl, hw = 12.5 * (1 - tt * .5);
        ctx.lineTo(pt.x - nx * hw, pt.y - ny * hw);
      }
      ctx.closePath();
    };
    ctx.fillStyle = linGrad(ctx, 0, -46, endX, endY, [[0, "#3fc0ae"], [.55, "#1c8a96"], [1, "#11607e"]]);
    tailPath(); ctx.fill();
    ctx.save();
    tailPath(); ctx.clip();
    for (let row = 0; row < 9; row++) {
      const yy = -48 + row * 6.5;
      for (let col = -1; col < 4; col++) {
        const xx = -34 + col * 10 + (row % 2 ? 5 : 0);
        ctx.strokeStyle = "rgba(8,58,72,.4)"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(xx, yy, 4.6, Math.PI * .1, Math.PI * .9); ctx.stroke();
        ctx.strokeStyle = "rgba(170,255,240,.22)";
        ctx.beginPath(); ctx.arc(xx, yy - 1.4, 4.6, Math.PI * .2, Math.PI * .65); ctx.stroke();
      }
    }
    ctx.fillStyle = "rgba(255,255,255,.13)";
    ctx.beginPath(); ctx.ellipse(-4, -38, 6, 12, .3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Боковые плавники
    [.42, .72].forEach(tt => {
      const pt = qPt(tt);
      const dl = Math.hypot(pt.dx, pt.dy) || 1;
      [-1, 1].forEach(sg => {
        const nx = -pt.dy / dl * sg, ny = pt.dx / dl * sg;
        const ex = pt.x + nx * 17 - pt.dx / dl * 5, ey = pt.y + ny * 17 - pt.dy / dl * 5;
        ctx.fillStyle = "rgba(165,140,240,.45)";
        ctx.strokeStyle = "rgba(210,190,255,.6)"; ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.quadraticCurveTo(pt.x + nx * 15 - pt.dx / dl * 1, pt.y + ny * 15 - pt.dy / dl * 1, ex, ey);
        ctx.quadraticCurveTo(pt.x - pt.dx / dl * 9, pt.y - pt.dy / dl * 9, pt.x, pt.y);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      });
    });
    // Золотая цепочка вдоль хвоста
    ctx.strokeStyle = "rgba(224,178,92,.9)"; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3.4]);
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const pt = qPt(i / 10);
      const dl = Math.hypot(pt.dx, pt.dy) || 1;
      const px = pt.x - pt.dy / dl * 9, py = pt.y + pt.dx / dl * 9;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);
    // Хвостовой плавник
    const endPt = qPt(1);
    ctx.save();
    ctx.translate(endX, endY);
    ctx.rotate(Math.atan2(endPt.dy, endPt.dx) + Math.PI / 2 + (inSea ? Math.sin(t * 2.4 + seed) * .14 : .5 * Math.sign(-endX)));
    ctx.fillStyle = linGrad(ctx, 0, 0, 0, 30, [[0, "#2fa8a0"], [.6, "#7a6cc8"], [1, "rgba(150,130,230,.75)"]]);
    ctx.strokeStyle = "rgba(205,225,255,.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-16, 4, -25, 12, -24, 21);
    ctx.quadraticCurveTo(-17, 18, -13, 24);
    ctx.quadraticCurveTo(-7, 19, -4, 27);
    ctx.quadraticCurveTo(0, 21, 4, 27);
    ctx.quadraticCurveTo(8, 19, 13, 24);
    ctx.quadraticCurveTo(18, 18, 24, 21);
    ctx.bezierCurveTo(25, 12, 16, 4, 0, 0);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.2;
    [-14, -5, 5, 14].forEach(off => {
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.quadraticCurveTo(off * .5, 12, off, 21); ctx.stroke();
    });
    ctx.restore();
  }

  /* ===== Ноги (кроме русалки) ===== */
  if (cid !== "mermaid") {
    const drawLeg = (hipX, kneeX, kneeY, footX, footY, lift, side) => {
      if (cid === "ork") {
        limb(ctx, hipX, hipY, kneeX, kneeY, 12, SKIN.shade);
        limb(ctx, kneeX, kneeY, footX, footY + 4, 9.4, SKIN.mid);
        ctx.fillStyle = SKIN.light;
        ctx.beginPath(); ctx.arc(kneeX, kneeY, 5.2, 0, Math.PI * 2); ctx.fill();
        bandAlong(ctx, kneeX, kneeY, footX, footY + 4, .38, 12.5, 5, "#5a4632");
        bandAlong(ctx, kneeX, kneeY, footX, footY + 4, .62, 12, 4.4, "#4e3a26");
        ctx.strokeStyle = "rgba(40,26,12,.7)"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(kneeX - side * 5, kneeY + 6); ctx.lineTo(footX - side * 5, footY - 2); ctx.stroke();
        // Босая нога с пальцами и сандалией
        ctx.fillStyle = "#4e3a26";
        ctx.beginPath(); ctx.ellipse(footX + 1, footY + 3.4, 8.4, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = SKIN.mid;
        ctx.beginPath(); ctx.ellipse(footX + 1, footY + .6, 7.6, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = SKIN.light;
        [-4.4, -1.4, 1.8, 4.8].forEach((off, k) => {
          ctx.beginPath(); ctx.arc(footX + off, footY + 2.6, k === 1 ? 2.3 : 1.9, 0, Math.PI * 2); ctx.fill();
        });
        ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(footX - 6, footY - 1); ctx.lineTo(footX + 7, footY - 2.4); ctx.stroke();
      } else if (cid === "elf") {
        limb(ctx, hipX, hipY, kneeX, kneeY, 9, "#2c2f33");
        ctx.strokeStyle = "rgba(255,255,255,.14)"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(hipX - side * 2.6, hipY + 4); ctx.lineTo(kneeX - side * 2.6, kneeY - 2); ctx.stroke();
        limb(ctx, kneeX, kneeY, footX, footY + 3, 8.6, "#5a3d24");
        ctx.strokeStyle = "#8a5f36"; ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(kneeX - 4, kneeY + 5); ctx.lineTo(footX - 2, footY - 2);
        ctx.moveTo(kneeX + 4, kneeY + 5); ctx.lineTo(footX + 3, footY - 2);
        ctx.stroke();
        ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(kneeX - side * 4.4, kneeY + 2); ctx.lineTo(kneeX + side * 4.4, kneeY + 2);
        ctx.stroke();
        ctx.fillStyle = "#4a3018";
        ctx.beginPath(); ctx.ellipse(footX + 1.5, footY + 1.4, 8.2, 4.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#6b4423";
        ctx.beginPath(); ctx.ellipse(footX + 1.5, footY - .4, 7.4, 3.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#d9a93c";
        ctx.beginPath(); ctx.arc(footX + 2.5, footY - 1.6, 1.5, 0, Math.PI * 2); ctx.fill();
      } else { // фея: голые ноги, туфельки на каблуке с лентами
        const dangle = 6 + Math.sin(t * 3 + seed) * 2;
        limb(ctx, hipX, hipY, kneeX, kneeY + dangle * .4, 7.4, SKIN.mid);
        limb(ctx, kneeX, kneeY + dangle * .4, footX, footY + dangle, 6, SKIN.mid);
        ctx.fillStyle = "rgba(255,255,255,.35)";
        ctx.beginPath(); ctx.ellipse(kneeX - side * 1.4, kneeY + dangle * .35 - 2, 2.4, 4.6, side * .15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(footX - 5, footY + dangle - 9); ctx.lineTo(footX + 5, footY + dangle - 4);
        ctx.moveTo(footX + 5, footY + dangle - 9); ctx.lineTo(footX - 5, footY + dangle - 4);
        ctx.stroke();
        const fy = footY + dangle;
        ctx.fillStyle = "#e87aae";
        ctx.beginPath(); ctx.ellipse(footX + 1.5, fy, 7, 3.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#f6a8c8";
        ctx.beginPath(); ctx.ellipse(footX + 1.5, fy - 1.2, 5.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#c45a8a"; ctx.lineWidth = 2.2; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(footX - 3.4, fy + 2); ctx.lineTo(footX - 4.4, fy + 8); ctx.stroke();
        ctx.fillStyle = "#ff8fb3";
        for (let k = 0; k < 5; k++) {
          const a = k / 5 * Math.PI * 2;
          ctx.beginPath(); ctx.arc(footX + Math.cos(a) * 3.2, fy - 7 + Math.sin(a) * 3.2, 2.1, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = "#ffd35c";
        ctx.beginPath(); ctx.arc(footX, fy - 7, 1.7, 0, Math.PI * 2); ctx.fill();
      }
    };
    drawLeg(-8, kneeLX, kneeLY, footLX, footLY, liftL, -1);
    drawLeg(8, kneeRX, kneeRY, footRX, footRY, liftR, 1);
  }

  /* ===== Торс и одежда ===== */
  const shoulderY = -68;
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -42, [[0, "#84b34c"], [.6, "#6da344"], [1, "#557a2e"]]);
    ctx.beginPath();
    ctx.moveTo(-19, -66);
    ctx.quadraticCurveTo(-21, -52, -15, -44);
    ctx.lineTo(15, -44);
    ctx.quadraticCurveTo(21, -52, 19, -66);
    ctx.quadraticCurveTo(10, -71, -10, -71);
    ctx.quadraticCurveTo(-17, -70, -19, -66);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(30,50,15,.5)"; ctx.lineWidth = 2; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(-8.5, -57, 7.4, Math.PI * .15, Math.PI * .85);
    ctx.arc(8.5, -57, 7.4, Math.PI * .15, Math.PI * .85);
    ctx.moveTo(0, -54); ctx.lineTo(0, -45);
    ctx.arc(0, -50, 6.4, Math.PI * .25, Math.PI * .75);
    ctx.stroke();
    // Перекрёстные ремни с пряжками
    ctx.lineCap = "round";
    ctx.strokeStyle = "#4a2f1d"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-16, -68); ctx.lineTo(13, -45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(16, -68); ctx.lineTo(-13, -45); ctx.stroke();
    ctx.strokeStyle = "rgba(150,105,60,.8)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-16, -69.6); ctx.lineTo(13, -46.6); ctx.moveTo(16, -69.6); ctx.lineTo(-13, -46.6); ctx.stroke();
    [[0, -56.5, .78], [-12.5, -63, .78], [12.5, -63, -.78]].forEach(([bx, by, rot]) => {
      ctx.save(); ctx.translate(bx, by); ctx.rotate(rot);
      ctx.fillStyle = "#9aa0a8"; ctx.fillRect(-4.4, -3.4, 8.8, 6.8);
      ctx.fillStyle = "#3d2716"; ctx.fillRect(-2.4, -1.8, 4.8, 3.6);
      ctx.restore();
    });
    // Наплечники с мехом
    [-1, 1].forEach(sg => {
      ctx.fillStyle = linGrad(ctx, sg * 15, -74, sg * 24, -56, [[0, "#7a5c3e"], [1, "#4e3822"]]);
      ctx.beginPath(); ctx.ellipse(sg * 20, -65, 11, 7.4, sg * .18, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(sg * 20, -60.4, 10.4, 5.2, sg * .18, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#8d939c";
      [[-6, -68], [0, -70], [6, -68]].forEach(([off]) => { ctx.beginPath(); ctx.arc(sg * 20 + off, -67 + Math.abs(off) * .2, 1.3, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = "#6d5741";
      for (let k = 0; k < 5; k++) {
        const tx = sg * (13 + k * 3.4);
        ctx.beginPath(); ctx.moveTo(tx, -58); ctx.lineTo(tx + sg * 2.2, -52); ctx.lineTo(tx + sg * 4.6, -58.6); ctx.closePath(); ctx.fill();
      }
    });
    // Меховой воротник через плечи
    for (let k = -3; k <= 3; k++) {
      ctx.fillStyle = k % 2 ? "#5d4832" : "#6d5741";
      ctx.beginPath(); ctx.arc(k * 6.6, -69.4 + Math.abs(k) * 1.5, 7.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "rgba(230,205,165,.35)";
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath(); ctx.arc(k * 8, -72 + Math.abs(k) * 1.8, 3.4, 0, Math.PI * 2); ctx.fill();
    }
    // Ожерелье с клыками
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, -76, 12.4, Math.PI * .18, Math.PI * .82); ctx.stroke();
    for (let k = 0; k <= 6; k++) {
      const a = Math.PI * (.24 + k * .087);
      ctx.fillStyle = k % 2 ? "#e8dcc0" : "#8a6a44";
      ctx.beginPath(); ctx.arc(Math.cos(a) * 12.4, -76 + Math.sin(a) * 12.4, 1.9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = linGrad(ctx, 0, -60, 0, -44, [[0, "#f2e7cc"], [1, "#c9b183"]]);
    ctx.beginPath();
    ctx.moveTo(-4.2, -62);
    ctx.quadraticCurveTo(0, -58, 4.2, -62);
    ctx.quadraticCurveTo(2.6, -51, 0, -46);
    ctx.quadraticCurveTo(-2.6, -51, -4.2, -62);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(120,95,55,.7)"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(0, -48); ctx.stroke();
    [-8.6, 8.6].forEach(tx => {
      ctx.fillStyle = "#e8dcc0";
      ctx.beginPath(); ctx.moveTo(tx - 2.4, -63); ctx.lineTo(tx, -56); ctx.lineTo(tx + 2.4, -63); ctx.closePath(); ctx.fill();
    });
    // Пояс с черепом и юбка из меха с красной тканью
    ctx.fillStyle = "#3d2716";
    rrPath(ctx, -17, -47, 34, 9.4, 3); ctx.fill();
    ctx.strokeStyle = "rgba(220,180,120,.75)"; ctx.lineWidth = 1.3; ctx.setLineDash([3.4, 2.6]);
    ctx.beginPath(); ctx.moveTo(-16, -44.8); ctx.lineTo(16, -44.8); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = linGrad(ctx, 0, -49, 0, -36, [[0, "#e2d6ba"], [1, "#ac9c7c"]]);
    rrPath(ctx, -6.4, -48.6, 12.8, 11.4, 4.6); ctx.fill();
    ctx.fillStyle = "#241a10";
    ctx.beginPath(); ctx.arc(-3.4, -43.4, 2.2, 0, Math.PI * 2); ctx.arc(3.4, -43.4, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -40.6); ctx.lineTo(-1.8, -37.8); ctx.lineTo(1.8, -37.8); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(60,45,25,.8)"; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-3.4, -38.6); ctx.lineTo(-3.4, -36.6);
    ctx.moveTo(0, -38.4); ctx.lineTo(0, -36.4);
    ctx.moveTo(3.4, -38.6); ctx.lineTo(3.4, -36.6);
    ctx.stroke();
    [-1, 1].forEach(sg => {
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(sg * 15.4, -42.6, 2.8, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.fillStyle = linGrad(ctx, 0, -38, 0, -16, [[0, "#8a2c3a"], [1, "#5e1a26"]]);
    ctx.beginPath();
    ctx.moveTo(-8.4, -38);
    ctx.lineTo(8.4, -38);
    ctx.lineTo(11, -20);
    ctx.lineTo(7, -24); ctx.lineTo(4.4, -16.4); ctx.lineTo(1.6, -23); ctx.lineTo(-1.6, -15.6); ctx.lineTo(-4.4, -23); ctx.lineTo(-7.4, -17);
    ctx.lineTo(-11, -20);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(40,10,16,.45)";
    ctx.fillRect(3.4, -30, 5, 6);
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.moveTo(-11, -39); ctx.lineTo(0, -26); ctx.lineTo(11, -39); ctx.stroke();
    ctx.fillStyle = "#6d5741";
    [-1, 1].forEach(sg => {
      for (let k = 0; k < 4; k++) {
        const tx = sg * (9 + k * 2.6);
        ctx.beginPath(); ctx.moveTo(tx, -39); ctx.lineTo(tx + sg * 2, -29); ctx.lineTo(tx + sg * 4.4, -39.6); ctx.closePath(); ctx.fill();
      }
    });
  } else if (cid === "elf") {
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -30, [[0, "#24837c"], [.6, "#18655e"], [1, "#10423e"]]);
    ctx.beginPath();
    ctx.moveTo(-13, -68);
    ctx.quadraticCurveTo(-13.6, -54, -11.4, -44);
    ctx.lineTo(11.4, -44);
    ctx.quadraticCurveTo(13.6, -54, 13, -68);
    ctx.quadraticCurveTo(0, -73, -13, -68);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f4a46";
    rrPath(ctx, -6.4, -73, 12.8, 7.4, 3); ctx.fill();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-6.4, -66.4); ctx.lineTo(6.4, -66.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, -72); ctx.lineTo(0, -64); ctx.lineTo(5, -72); ctx.stroke();
    [-1, 1].forEach(sg => { // слоистые наплечники-пластины
      ctx.fillStyle = "#175f59";
      ctx.beginPath();
      ctx.moveTo(sg * 8, -70);
      ctx.quadraticCurveTo(sg * 20, -72, sg * 21, -60);
      ctx.quadraticCurveTo(sg * 15, -57, sg * 12, -62);
      ctx.quadraticCurveTo(sg * 11, -66, sg * 8, -70);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#c9a24a"; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(sg * 9.4, -68.6);
      ctx.quadraticCurveTo(sg * 19, -70, sg * 20, -60.6);
      ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sg * 9.4, -68.6); ctx.quadraticCurveTo(sg * 14, -64, sg * 12.4, -60); ctx.stroke();
    });
    ctx.strokeStyle = "#5a3d22"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-12, -67); ctx.lineTo(10, -47); ctx.stroke();
    ctx.strokeStyle = "rgba(200,150,90,.8)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(-12, -68.4); ctx.lineTo(10, -48.4); ctx.stroke();
    ctx.save(); ctx.translate(-1, -57); ctx.rotate(.72);
    ctx.fillStyle = "#c9a24a"; ctx.fillRect(-4.6, -3.4, 9.2, 6.8);
    ctx.fillStyle = "#3d2716"; ctx.fillRect(-2.2, -1.6, 4.4, 3.2);
    ctx.restore();
    ctx.strokeStyle = "#d9b45c"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -66);
    ctx.bezierCurveTo(-3, -60, 3, -56, 0, -50);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -54, 3.2, Math.PI * .2, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4.4, -60, 2.4, 0, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(4.4, -60, 2.4, Math.PI * .4, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#5a3d22";
    rrPath(ctx, -12.4, -47.4, 24.8, 8.4, 3); ctx.fill();
    ctx.save(); ctx.translate(0, -43.2); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = linGrad(ctx, -5, -5, 5, 5, [[0, "#f0d488"], [1, "#b8862e"]]);
    ctx.fillRect(-5, -5, 10, 10);
    ctx.fillStyle = "#5a3d22"; ctx.fillRect(-2.2, -2.2, 4.4, 4.4);
    ctx.restore();
    ctx.fillStyle = "#6b4423";
    rrPath(ctx, -19, -44, 11, 13, 3); ctx.fill();
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-19, -39); ctx.lineTo(-8, -39); ctx.stroke();
    ctx.fillStyle = "#d9a93c";
    ctx.beginPath(); ctx.arc(-13.5, -37.6, 1.7, 0, Math.PI * 2); ctx.fill();
    [-1, 1].forEach(sg => { // полы туники спереди
      ctx.fillStyle = linGrad(ctx, 0, -44, 0, -24, [[0, "#1c6b64"], [1, "#0e3f3c"]]);
      ctx.beginPath();
      ctx.moveTo(sg * 1.2, -44);
      ctx.lineTo(sg * 11, -44);
      ctx.quadraticCurveTo(sg * 10.4, -34, sg * 7.4, -25);
      ctx.lineTo(sg * 2.6, -30);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(217,169,60,.75)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sg * 9.8, -43);
      ctx.quadraticCurveTo(sg * 9.4, -34, sg * 7.2, -26.4);
      ctx.stroke();
    });
  } else if (cid === "fairy") {
    ctx.fillStyle = linGrad(ctx, 0, -72, 0, -16, [[0, "#f9c2da"], [.5, "#f096bc"], [1, "#e58bb4"]]);
    ctx.beginPath();
    ctx.moveTo(-11, -68);
    ctx.quadraticCurveTo(-13, -56, -8.4, -48);
    ctx.lineTo(-20, -22);
    ctx.quadraticCurveTo(-11, -27, -5, -24);
    ctx.quadraticCurveTo(0, -29, 6, -23);
    ctx.quadraticCurveTo(13, -28, 20, -22);
    ctx.lineTo(8.4, -48);
    ctx.quadraticCurveTo(13, -56, 11, -68);
    ctx.quadraticCurveTo(5, -61, 0, -62.4);
    ctx.quadraticCurveTo(-5, -61, -11, -68);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(190,160,240,.42)";
    ctx.beginPath();
    ctx.moveTo(-9, -48);
    ctx.bezierCurveTo(-24, -40, -27, -18, -23, -5);
    ctx.quadraticCurveTo(-16, -12, -13, -6);
    ctx.quadraticCurveTo(-10, -14, -11, -24);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(9, -48);
    ctx.bezierCurveTo(24, -40, 27, -18, 23, -5);
    ctx.quadraticCurveTo(16, -12, 13, -6);
    ctx.quadraticCurveTo(10, -14, 11, -24);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,190,218,.9)";
    for (let k = 0; k < 5; k++) {
      ctx.beginPath(); ctx.arc(-14.4 + k * 7.2, -23.4, 4.8, 0, Math.PI); ctx.fill();
    }
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-8, -49);
    ctx.bezierCurveTo(-4, -45, 4, -45, 8, -49);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -55, 3.4, Math.PI * .1, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(-5.6, -60, 2.4, 0, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(5.6, -60, 2.4, Math.PI * .4, Math.PI * 2); ctx.stroke();
    [[0, -61], [-6, -60], [6, -60]].forEach(([fx, fy], k) => {
      ctx.fillStyle = k === 0 ? "#ff7ba9" : "#ffb3d4";
      for (let pet = 0; pet < 5; pet++) {
        const a = pet / 5 * Math.PI * 2;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2.2, fy + Math.sin(a) * 2.2, 1.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#ffd35c";
      ctx.beginPath(); ctx.arc(fx, fy, 1.4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#fff0f6";
    ctx.beginPath(); ctx.moveTo(8.4, -47); ctx.lineTo(16, -52); ctx.lineTo(16, -42); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(8.4, -47); ctx.lineTo(2, -52); ctx.lineTo(2, -42); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd35c";
    ctx.beginPath(); ctx.arc(8.4, -47, 1.8, 0, Math.PI * 2); ctx.fill();
  } else { // русалка
    ctx.fillStyle = radGrad(ctx, -3, -62, 26, [[0, SKIN.light], [.6, SKIN.mid], [1, SKIN.shade]]);
    ctx.beginPath();
    ctx.moveTo(-11, -67);
    ctx.quadraticCurveTo(-12.4, -54, -9.4, -45);
    ctx.quadraticCurveTo(0, -41.6, 9.4, -45);
    ctx.quadraticCurveTo(12.4, -54, 11, -67);
    ctx.quadraticCurveTo(0, -71.4, -11, -67);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,100,60,.4)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, -46.6, 2.3, Math.PI * .2, Math.PI * .8); ctx.stroke();
    [-1, 1].forEach(sg => { // ракушки лифа
      const cx = sg * 6.2, cy = -59.4;
      ctx.fillStyle = linGrad(ctx, cx - 8, cy - 8, cx + 8, cy + 6, [[0, "#cdb2f2"], [1, "#7d5fc4"]]);
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.2, Math.PI * .98, Math.PI * 2.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = "rgba(70,45,130,.55)"; ctx.lineWidth = 1.4;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(cx + k * 1.4, cy + 5.6);
        ctx.quadraticCurveTo(cx + k * 4.6, cy - 1, cx + k * 6.4, cy - 6.4);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(255,255,255,.5)";
      ctx.beginPath(); ctx.arc(cx - sg * 1.4, cy - 1.6, 6.4, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
    });
    ctx.fillStyle = "#e8c86a";
    ctx.beginPath(); ctx.arc(0, -55.4, 2.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#9a5fe8";
    ctx.beginPath();
    ctx.moveTo(0, -48.6); ctx.lineTo(2.6, -52); ctx.lineTo(0, -57.6); ctx.lineTo(-2.6, -52);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(-9, -46, -10.6, -44.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -54); ctx.quadraticCurveTo(9, -46, 10.6, -44.4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -68, 8.4, Math.PI * .18, Math.PI * .82); ctx.stroke();
    ctx.fillStyle = "#9a5fe8";
    ctx.save(); ctx.translate(0, -58.6); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.4, -2.4, 4.8, 4.8);
    ctx.restore();
    ctx.fillStyle = "#fdf6ff";
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath(); ctx.arc(k * 5.4, -66.4 + Math.abs(k) * 1.5, 1.9, 0, Math.PI * 2); ctx.fill();
    }
    // Ракушка на бедре с цепочками
    ctx.fillStyle = linGrad(ctx, -14, -48, -6, -38, [[0, "#cdb2f2"], [1, "#7d5fc4"]]);
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-10.4, -44, 6, Math.PI * .9, Math.PI * 2.05); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(224,178,92,.9)"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-6, -46);
    ctx.quadraticCurveTo(-13, -38, -15, -31);
    ctx.moveTo(-4, -44);
    ctx.quadraticCurveTo(-9, -37, -9, -31);
    ctx.stroke();
  }

  /* ===== Объём торса ===== */
  ctx.save();
  rrPath(ctx, -21, -72, 42, 54, 10);
  ctx.clip();
  ctx.fillStyle = "rgba(0,0,0,.13)";
  ctx.beginPath(); ctx.ellipse(10, -52, 10, 20, .12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,.10)";
  ctx.beginPath(); ctx.ellipse(-10, -56, 7, 14, -.15, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  /* ===== Руки с аксессуарами ===== */
  const shX = cid === "ork" ? 18 : (cid === "elf" ? 12.4 : 10.6);
  const armSwing = Math.sin(phase + Math.PI) * 6 * mv;
  const armSwing2 = Math.sin(phase) * 6 * mv;
  let handLX = -shX - 5.4, handLY = -38 + armSwing;
  let handRX = shX + 5.4, handRY = -38 + armSwing2;
  if (cid === "mermaid" && inWater) {
    const strokeA = phase * 1.5;
    handLX = -shX - 6 + Math.cos(strokeA) * 4; handLY = -40 + Math.sin(strokeA) * 10 * mv;
    handRX = shX + 6 + Math.cos(strokeA + Math.PI) * 4; handRY = -40 + Math.sin(strokeA + Math.PI) * 10 * mv;
  }
  const elbLX = -shX + (handLX + shX) * .42 - 3.2, elbLY = -64 + (handLY + 64) * .5 + 3.4;
  const elbRX = shX + (handRX - shX) * .42 + 3.2, elbRY = -64 + (handRY + 64) * .5 + 3.4;

  const drawArm = (sx, ex, ey, hx, hy, upperCol, foreCol, upperW, foreW, side) => {
    limb(ctx, sx, -64, ex, ey, upperW, upperCol);
    limb(ctx, ex, ey, hx, hy, foreW, foreCol);
    ctx.strokeStyle = "rgba(0,0,0,.16)"; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx + side * upperW * .28, -60);
    ctx.lineTo(ex + side * foreW * .28, ey + 2);
    ctx.stroke();
  };
  if (cid === "ork") {
    [-1, 1].forEach(sg => {
      const hx = sg < 0 ? handLX : handRX, hy = sg < 0 ? handLY : handRY;
      const ex = sg < 0 ? elbLX : elbRX, ey = sg < 0 ? elbLY : elbRY;
      drawArm(sg * shX, ex, ey, hx, hy, SKIN.mid, "#5a3d24", 11, 10.4, sg);
      bandAlong(ctx, sg * shX, -64, ex, ey, .34, 13, 4, "#4e3822");
      const fa = Math.atan2(hy - ey, hx - ex);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(fa);
      ctx.fillStyle = "#7a6248";
      ctx.beginPath(); ctx.ellipse(2, 0, 7.4, 5.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#8d7660";
      [[7.6, -3], [8.4, 0], [7.6, 3]].forEach(([off, oy]) => {
        ctx.beginPath(); ctx.moveTo(off - 2.4, oy - 2); ctx.lineTo(off + 1, oy); ctx.lineTo(off - 2.4, oy + 2); ctx.closePath(); ctx.fill();
      });
      ctx.restore();
      bandAlong(ctx, ex, ey, hx, hy, .55, 12, 3, "#3d2716");
      bandAlong(ctx, ex, ey, hx, hy, .8, 12, 3, "#3d2716");
      ctx.fillStyle = "#9aa0a8";
      [[ex + (hx - ex) * .4, ey + (hy - ey) * .4 - 4.6], [ex + (hx - ex) * .75, ey + (hy - ey) * .75 - 4.6]].forEach(([dx, dy]) => {
        ctx.beginPath(); ctx.arc(dx, dy, 1.3, 0, Math.PI * 2); ctx.fill();
      });
      drawHand(ctx, hx, hy, 5.2, SKIN.mid, SKIN.line);
    });
    // Шипастая дубина в правой (на экране — дальней) руке
    ctx.save();
    ctx.translate(handRX, handRY);
    ctx.rotate(.42 + Math.sin(phase) * .4 * mv);
    ctx.fillStyle = linGrad(ctx, -7, 0, 7, 0, [[0, "#9a6a3e"], [.5, "#6e4a26"], [1, "#4e3018"]]);
    ctx.beginPath();
    ctx.moveTo(-4.6, -2);
    ctx.quadraticCurveTo(-8, 22, -7, 42);
    ctx.quadraticCurveTo(-3, 48, 1, 47);
    ctx.quadraticCurveTo(6, 46, 7, 40);
    ctx.quadraticCurveTo(8, 20, 4.6, -2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(40,22,8,.6)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-3, 4); ctx.quadraticCurveTo(-2, 24, -3.4, 42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(3.4, 6); ctx.quadraticCurveTo(2.6, 24, 3.6, 40); ctx.stroke();
    ctx.fillStyle = "#7d838c";
    ctx.fillRect(-6.4, 10, 13, 4.6);
    ctx.fillRect(-7, 30, 14, 5);
    [[11.5, 14], [12.5, 26], [11.5, 37]].forEach(([len, yy]) => {
      ctx.beginPath(); ctx.moveTo(5, yy - 3); ctx.lineTo(5 + len * .62, yy + 1); ctx.lineTo(5, yy + 5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-5, yy - 3); ctx.lineTo(-5 - len * .62, yy + 1); ctx.lineTo(-5, yy + 5); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = "#aab0b8";
    ctx.beginPath(); ctx.arc(-2, 16, 1.4, 0, Math.PI * 2); ctx.arc(3, 36, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (cid === "elf") {
    [-1, 1].forEach(sg => {
      const hx = sg < 0 ? handLX : handRX, hy = sg < 0 ? handLY : handRY;
      const ex = sg < 0 ? elbLX : elbRX, ey = sg < 0 ? elbLY : elbRY;
      drawArm(sg * shX, ex, ey, hx, hy, "#1c6b64", "#5a3d24", 8, 8.4, sg);
      bandAlong(ctx, ex, ey, hx, hy, .3, 9.6, 3.4, "#d9a93c");
      ctx.strokeStyle = "rgba(217,169,60,.75)"; ctx.lineWidth = 1.5;
      const mx = ex + (hx - ex) * .55, my = ey + (hy - ey) * .55;
      ctx.beginPath(); ctx.arc(mx, my, 3.4, Math.PI * .2, Math.PI * 1.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx - 3, my + 3); ctx.quadraticCurveTo(mx, my + 6, mx + 3, my + 3); ctx.stroke();
      drawHand(ctx, hx, hy, 4.4, SKIN.mid, SKIN.line);
    });
    // Длинный лук в левой руке
    ctx.save();
    ctx.translate(handLX, handLY);
    ctx.rotate(-.22 + Math.sin(phase + Math.PI) * .3 * mv);
    ctx.lineCap = "round";
    ctx.strokeStyle = linGrad(ctx, 0, -34, 0, 34, [[0, "#a87b45"], [.5, "#6e4a26"], [1, "#a87b45"]]);
    ctx.lineWidth = 4.2;
    ctx.beginPath(); ctx.arc(-27, 0, 31, -1.28, 1.28); ctx.stroke();
    ctx.strokeStyle = "#3d2716"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(-25.4, 0, 31, -1.1, 1.1); ctx.stroke();
    const tipX = -27 + Math.cos(1.28) * 31, tipY = Math.sin(1.28) * 31;
    ctx.strokeStyle = "rgba(245,240,220,.9)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tipX, -tipY);
    ctx.quadraticCurveTo(tipX - 3.4, 0, tipX, tipY);
    ctx.stroke();
    ctx.fillStyle = "#4e3018";
    ctx.save(); ctx.translate(4, 0); ctx.rotate(Math.PI / 2);
    ctx.fillRect(-3.4, -6, 6.8, 12);
    ctx.restore();
    ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(tipX, -tipY + 2, 3, 0, Math.PI * 1.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(tipX, tipY - 2, 3, Math.PI, Math.PI * 2.6); ctx.stroke();
    ctx.restore();
  } else if (fairy) {
    [-1, 1].forEach(sg => {
      const hx = sg < 0 ? handLX : handRX, hy = sg < 0 ? handLY : handRY;
      const ex = sg < 0 ? elbLX : elbRX, ey = sg < 0 ? elbLY : elbRY;
      ctx.fillStyle = linGrad(ctx, sg * shX - 6, -70, sg * shX + 6, -58, [[0, "#f9c2da"], [1, "#e58bb4"]]);
      ctx.beginPath(); ctx.arc(sg * shX, -64, 6.4, 0, Math.PI * 2); ctx.fill();
      drawArm(sg * shX, ex, ey, hx, hy, SKIN.mid, SKIN.mid, 6.2, 5.4, sg);
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(ex + (hx - ex) * .72, ey + (hy - ey) * .72, 4.6, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#8fce6a";
      [[-4, -2], [0, -4.4], [4, -2]].forEach(([off, oy]) => {
        ctx.beginPath(); ctx.ellipse(ex + (hx - ex) * .72 + off, ey + (hy - ey) * .72 + oy, 2.2, 1.4, off * .3, 0, Math.PI * 2); ctx.fill();
      });
      drawHand(ctx, hx, hy, 4.2, SKIN.mid, SKIN.line);
    });
    // Посох с розовым кристаллом
    ctx.save();
    ctx.translate(handRX, handRY);
    ctx.rotate(-.3 + Math.sin(t * 5 + seed) * .07);
    ctx.fillStyle = linGrad(ctx, -3, 0, 3, 0, [[0, "#e8c86a"], [1, "#9a742e"]]);
    ctx.fillRect(-2.4, -30, 4.8, 44);
    ctx.strokeStyle = "rgba(120,85,30,.85)"; ctx.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) {
      ctx.beginPath(); ctx.moveTo(-2.4, -24 + k * 8); ctx.lineTo(2.4, -19 + k * 8); ctx.stroke();
    }
    const pulse = .8 + Math.sin(t * 3.4 + seed) * .2;
    ctx.fillStyle = radGrad(ctx, 0, -36, 24, [[0, `rgba(255,205,245,${.65 * pulse})`], [1, "rgba(255,160,230,0)"]]);
    ctx.beginPath(); ctx.arc(0, -36, 24, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.translate(0, -36); ctx.rotate(Math.sin(t * 2 + seed) * .12);
    ctx.fillStyle = linGrad(ctx, 0, -13, 0, 9, [[0, "#ffe9fa"], [.55, "#f49ad9"], [1, "#c95fb4"]]);
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -13); ctx.lineTo(6.4, -3); ctx.lineTo(4.4, 8); ctx.lineTo(0, 11); ctx.lineTo(-4.4, 8); ctx.lineTo(-6.4, -3);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(0, 9); ctx.moveTo(-6.4, -3); ctx.lineTo(6.4, -3); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = "rgba(255,210,245,.95)";
    for (let k = 0; k < 5; k++) {
      const a = t * 1.4 + k * 2.4 + seed;
      const rr = 13 + Math.sin(t * 2.6 + k * 1.7) * 3.4;
      ctx.globalAlpha = .45 + Math.sin(t * 4 + k * 2.1) * .4;
      ctx.beginPath(); ctx.arc(Math.cos(a) * rr, -36 + Math.sin(a) * rr * .8, 1.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  } else { // русалка: золотые браслеты и цепочки
    [-1, 1].forEach(sg => {
      const hx = sg < 0 ? handLX : handRX, hy = sg < 0 ? handLY : handRY;
      const ex = sg < 0 ? elbLX : elbRX, ey = sg < 0 ? elbLY : elbRY;
      drawArm(sg * shX, ex, ey, hx, hy, SKIN.mid, SKIN.mid, 6.8, 5.8, sg);
      [.3, .48].forEach(tt => {
        const bx = sg * shX + (ex - sg * shX) * tt, by = -64 + (ey + 64) * tt;
        ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(bx, by, 5.6, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.strokeStyle = "rgba(224,178,92,.95)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ex + (hx - ex) * .78, ey + (hy - ey) * .78);
      ctx.quadraticCurveTo(hx, hy - 2, hx + sg * 1.5, hy + 5);
      ctx.stroke();
      drawHand(ctx, hx, hy, 4.2, SKIN.mid, SKIN.line);
    });
    ctx.fillStyle = "#9a5fe8";
    ctx.save(); ctx.translate(handRX + 1.5, handRY + 8); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-2.2, -2.2, 4.4, 4.4);
    ctx.restore();
  }

  /* ===== Голова: лицо, уши, волосы ===== */
  const headY = -84 + breathe * .6;
  const headR = cid === "ork" ? 11.4 : 10;
  const headRY = cid === "ork" ? 10.6 : 11.4;
  ctx.fillStyle = SKIN.shade;
  ctx.fillRect(-4.2, headY + headRY - 5, 8.4, 9);
  ctx.fillStyle = "rgba(0,0,0,.18)";
  ctx.beginPath(); ctx.ellipse(0, headY + headRY - 3.4, 5.4, 2.6, 0, 0, Math.PI); ctx.fill();
  // Уши
  if (cid === "ork") {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = linGrad(ctx, sg * 10, headY - 6, sg * 22, headY + 2, [[0, SKIN.light], [1, SKIN.shade]]);
      ctx.beginPath();
      ctx.moveTo(sg * (headR - 1), headY - 5);
      ctx.lineTo(sg * (headR + 10.4), headY - 8.6);
      ctx.lineTo(sg * (headR - 1.4), headY + 3.4);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(190,110,90,.55)";
      ctx.beginPath();
      ctx.moveTo(sg * (headR + 1.4), headY - 4.4);
      ctx.lineTo(sg * (headR + 7.6), headY - 6.8);
      ctx.lineTo(sg * (headR + 1.8), headY + 1);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.9;
      ctx.beginPath(); ctx.arc(sg * (headR + 2.2), headY + 5.4, 2.7, 0, Math.PI * 2); ctx.stroke();
    });
  } else if (cid === "elf") {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = linGrad(ctx, sg * 9, headY - 6, sg * 21, headY, [[0, SKIN.light], [1, SKIN.shade]]);
      ctx.beginPath();
      ctx.moveTo(sg * (headR - 1.4), headY - 4.6);
      ctx.lineTo(sg * (headR + 11.6), headY - 7.4);
      ctx.lineTo(sg * (headR - 1), headY + 2.6);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(190,120,95,.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sg * (headR + 1.8), headY - 3.4);
      ctx.lineTo(sg * (headR + 8.4), headY - 5.8);
      ctx.stroke();
    });
  } else if (fairy) {
    [-1, 1].forEach(sg => {
      ctx.fillStyle = SKIN.mid;
      ctx.beginPath();
      ctx.moveTo(sg * (headR - 1.2), headY - 4.4);
      ctx.lineTo(sg * (headR + 7.6), headY - 8.4);
      ctx.lineTo(sg * (headR - .8), headY + 2.2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#d9a93c"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(sg * (headR + 1.4), headY + 3.6); ctx.lineTo(sg * (headR + 1.8), headY + 7.4); ctx.stroke();
      ctx.fillStyle = "#f49ad9";
      ctx.beginPath();
      ctx.moveTo(sg * (headR + 1.8), headY + 10.6);
      ctx.lineTo(sg * (headR + 3.6), headY + 7.4);
      ctx.lineTo(sg * (headR + 5.4), headY + 10.6);
      ctx.closePath(); ctx.fill();
    });
  } else { // русалка: маленькие уши с жемчугом
    [-1, 1].forEach(sg => {
      ctx.fillStyle = SKIN.mid;
      ctx.beginPath(); ctx.arc(sg * headR, headY + 1, 3.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fdf6ff";
      ctx.beginPath(); ctx.arc(sg * (headR + .6), headY + 4.6, 1.7, 0, Math.PI * 2); ctx.fill();
    });
  }
  // Лицо (овал с градиентом кожи)
  ctx.fillStyle = radGrad(ctx, -3.6, headY - headRY * .75, headR * .4, [[0, SKIN.light], [.62, SKIN.mid], [1, SKIN.shade]]);
  ctx.beginPath(); ctx.ellipse(0, headY, headR, headRY, 0, 0, Math.PI * 2); ctx.fill();
  if (cid === "ork") { // широкая челюсть
    ctx.fillStyle = SKIN.shade;
    ctx.beginPath(); ctx.ellipse(0, headY + headRY * .42, headR * .94, headRY * .62, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = SKIN.mid;
    ctx.beginPath(); ctx.ellipse(0, headY + headRY * .34, headR * .88, headRY * .55, 0, Math.PI * .15, Math.PI * .85); ctx.fill();
  }
  if (!backView) {
    const ey = headY - 1.2;
    const exOff = cid === "ork" ? 5.3 : 4.9;
    // Румянец и веснушки
    if (cid === "fairy" || cid === "mermaid") {
      ctx.fillStyle = cid === "fairy" ? "rgba(255,130,170,.38)" : "rgba(255,140,120,.3)";
      ctx.beginPath(); ctx.ellipse(-6.6, ey + 3.8, 2.7, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(6.6, ey + 3.8, 2.7, 1.8, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (cid === "mermaid" || cid === "fairy") {
      ctx.fillStyle = "rgba(160,90,50,.45)";
      [[-3.4, 3.4], [-1.4, 4.1], [1.6, 4.1], [3.6, 3.3], [-5.4, 2.8], [5.6, 2.8]].forEach(([fx, fy]) => {
        if (cid === "fairy" && Math.abs(fx) > 3) return;
        ctx.beginPath(); ctx.arc(fx, ey + fy, .72, 0, Math.PI * 2); ctx.fill();
      });
    }
    // Брови
    if (cid === "ork") {
      drawBrow(ctx, -exOff, ey - 5.6, 7.6, .42, "#1e2c10", 3.1);
      drawBrow(ctx, exOff, ey - 5.6, 7.6, -.42, "#1e2c10", 3.1);
      ctx.fillStyle = "rgba(20,35,10,.28)";
      ctx.fillRect(-headR * .8, ey - 6.4, headR * 1.6, 3.4);
    } else if (cid === "elf") {
      drawBrow(ctx, -exOff, ey - 5.4, 6.6, .14, "#a87f3f", 2);
      drawBrow(ctx, exOff, ey - 5.4, 6.6, -.14, "#a87f3f", 2);
    } else if (fairy) {
      drawBrow(ctx, -exOff, ey - 5.2, 6.2, .1, "#b06a8a", 2);
      drawBrow(ctx, exOff, ey - 5.2, 6.2, -.1, "#b06a8a", 2);
    } else {
      drawBrow(ctx, -exOff, ey - 5.3, 6.4, .12, "#8a3b22", 2.1);
      drawBrow(ctx, exOff, ey - 5.3, 6.4, -.12, "#8a3b22", 2.1);
    }
    // Глаза
    const iris = { ork: "#d9941e", elf: "#5f97a3", fairy: "#9a5fd0", mermaid: "#3f9e78" }[cid];
    const lash = cid !== "ork";
    drawEye(ctx, -exOff, ey, iris, lash, blink);
    drawEye(ctx, exOff, ey, iris, lash, blink);
    // Нос
    ctx.strokeStyle = "rgba(120,70,40,.4)"; ctx.lineWidth = 1.4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, ey + 1); ctx.lineTo(-.8, ey + 4); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, ey + 4.4, cid === "ork" ? 3.1 : 2.2, Math.PI * .2, Math.PI * .8); ctx.stroke();
    if (cid === "ork") {
      ctx.fillStyle = "#33501a";
      ctx.beginPath(); ctx.arc(-2.7, ey + 5.4, 1.15, 0, Math.PI * 2); ctx.arc(2.7, ey + 5.4, 1.15, 0, Math.PI * 2); ctx.fill();
    }
    // Рот
    const my = ey + (cid === "ork" ? 7.2 : 7.6);
    if (cid === "ork") {
      ctx.fillStyle = "#2c1408";
      ctx.beginPath();
      ctx.moveTo(-5.6, my);
      ctx.quadraticCurveTo(0, my + 4.6, 5.6, my);
      ctx.quadraticCurveTo(0, my + 1.6, -5.6, my);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#f2e7cc";
      [-3.4, 0, 3.4].forEach(tx2 => ctx.fillRect(tx2 - 1.5, my + .4, 3, 1.9));
      [-1, 1].forEach(sg => {
        ctx.fillStyle = linGrad(ctx, sg * 5.4, my + 2, sg * 5.4, my - 5, [[0, "#cbb183"], [1, "#f7efda"]]);
        ctx.beginPath();
        ctx.moveTo(sg * 5.4 - 2.1, my + 1.6);
        ctx.quadraticCurveTo(sg * 5.4, my - 3.4, sg * 5.8, my - 6.2);
        ctx.quadraticCurveTo(sg * 6.6, my - 2.6, sg * 7.2, my + 1.6);
        ctx.closePath(); ctx.fill();
      });
      ctx.fillStyle = "rgba(18,26,8,.6)";
      ctx.beginPath(); ctx.ellipse(0, my + 5.2, 4.6, 2.6, 0, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = "rgba(230,200,160,.5)"; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-7.4, ey - 2.6); ctx.lineTo(-5.2, ey + 1.4); ctx.stroke();
    } else if (fairy) {
      ctx.fillStyle = "#8a3049";
      ctx.beginPath();
      ctx.moveTo(-3.1, my);
      ctx.quadraticCurveTo(0, my + 4.4, 3.1, my);
      ctx.quadraticCurveTo(0, my + 1.4, -3.1, my);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#e87a9a";
      ctx.beginPath(); ctx.ellipse(0, my + 2.4, 1.9, 1.15, 0, 0, Math.PI); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-2.4, my + .2, 4.8, 1.3);
      ctx.strokeStyle = "#c45a78"; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, my + .4, 3.2, Math.PI * .12, Math.PI * .88); ctx.stroke();
    } else {
      const lipC = cid === "mermaid" ? "#c25a6a" : "#b06a5a";
      ctx.strokeStyle = lipC; ctx.lineWidth = 1.9; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-3.2, my);
      ctx.quadraticCurveTo(0, my + (cid === "mermaid" ? 2.4 : 1.7), 3.2, my);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-1.6, my + 2); ctx.lineTo(1.6, my + 2); ctx.stroke();
    }
  }

  /* --- Волосы спереди --- */
  if (cid === "ork") {
    ctx.fillStyle = linGrad(ctx, 0, headY - headRY - 8, 0, headY - 2, [[0, "#2c2a24"], [1, "#100f0c"]]);
    ctx.beginPath();
    ctx.moveTo(-headR * .92, headY - headRY * .42);
    const spikes = [[-11, -13], [-6.5, -17.5], [-2.4, -13.5], [1.2, -18.4], [5, -13], [8.6, -16.4], [11.4, -9]];
    spikes.forEach(([sx2, sy2]) => ctx.lineTo(sx2, headY + sy2));
    ctx.quadraticCurveTo(0, headY - headRY * .98, headR * .92, headY - headRY * .42);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,155,140,.5)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-2, headY - headRY - 6); ctx.lineTo(-.6, headY - headRY + 3);
    ctx.moveTo(4.4, headY - headRY - 5); ctx.lineTo(5.2, headY - headRY + 4);
    ctx.stroke();
    ctx.fillStyle = "rgba(10,10,8,.35)";
    ctx.beginPath(); ctx.ellipse(-headR * .94, headY - 2, 2.2, 6.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(headR * .94, headY - 2, 2.2, 6.4, 0, 0, Math.PI * 2); ctx.fill();
  } else if (cid === "elf") {
    const hg = linGrad(ctx, 0, headY - headRY - 4, 0, headY + 16, [[0, "#f2d894"], [.6, "#dbb968"], [1, "#bd9440"]]);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-headR * .98, headY + 13);
    ctx.bezierCurveTo(-headR * 1.06, headY - headRY * .8, -headR * .5, headY - headRY - 3.2, 0, headY - headRY - 3.4);
    ctx.bezierCurveTo(headR * .5, headY - headRY - 3.2, headR * 1.06, headY - headRY * .8, headR * .98, headY + 13);
    ctx.quadraticCurveTo(headR * .72, headY + 7, headR * .68, headY - 2);
    ctx.quadraticCurveTo(headR * .3, headY - headRY * .86, 0, headY - headRY * .8);
    ctx.quadraticCurveTo(-headR * .3, headY - headRY * .86, -headR * .68, headY - 2);
    ctx.quadraticCurveTo(-headR * .72, headY + 7, -headR * .98, headY + 13);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(140,105,40,.6)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, headY - headRY - 2.6); ctx.lineTo(0, headY - headRY * .62);
    ctx.moveTo(-5.4, headY - headRY - 1); ctx.quadraticCurveTo(-7.4, headY - 4, -7, headY + 6);
    ctx.moveTo(5.4, headY - headRY - 1); ctx.quadraticCurveTo(7.4, headY - 4, 7, headY + 6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,244,200,.65)"; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-3.4, headY - headRY - 1.6); ctx.quadraticCurveTo(-5, headY - 5, -4.4, headY + 4);
    ctx.moveTo(3.4, headY - headRY - 1.6); ctx.quadraticCurveTo(5, headY - 5, 4.4, headY + 4);
    ctx.stroke();
  } else if (fairy) {
    ctx.fillStyle = linGrad(ctx, 0, headY - headRY - 6, 0, headY + 12, [[0, "#f9c8de"], [1, "#e58bb4"]]);
    ctx.beginPath(); ctx.arc(7.4, headY - headRY - 3.4, 5.6, 0, Math.PI * 2); ctx.fill(); // пучок
    ctx.strokeStyle = "rgba(190,95,145,.7)"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(7.4, headY - headRY - 3.4, 3.4, Math.PI * .3, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-headR * .98, headY + 11);
    ctx.bezierCurveTo(-headR * 1.06, headY - headRY * .85, -headR * .45, headY - headRY - 2.8, 0, headY - headRY - 2.6);
    ctx.bezierCurveTo(headR * .45, headY - headRY - 2.8, headR * 1.06, headY - headRY * .85, headR * .98, headY + 11);
    ctx.lineTo(headR * .8, headY - 6.2);
    for (let k = 0; k < 5; k++) {
      const endX = headR * .8 - (k + 1) * headR * .32;
      ctx.quadraticCurveTo(endX + headR * .16, headY - 4 + (k % 2) * 1.2, endX, headY - 6.8);
    }
    ctx.lineTo(-headR * .98, headY + 11);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(200,105,155,.65)"; ctx.lineWidth = 1.5; ctx.lineCap = "round";
    [-1, 1].forEach(sg => {
      ctx.beginPath();
      ctx.arc(sg * 9.6, headY + 4.4, 3.6, Math.PI * .2, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(sg * 9.2, headY + 10.6, 2.7, Math.PI * 1.1, Math.PI * 2.6);
      ctx.stroke();
    });
    // Венок из цветов и листьев с большим цветком сбоку
    [[-8, -12.4], [-4.6, -14.2], [-.8, -14.8], [3, -14.4], [6.6, -13.4]].forEach(([fx, fy], k) => {
      ctx.fillStyle = k % 2 ? "#ff9ec4" : "#ffc2da";
      for (let pet = 0; pet < 5; pet++) {
        const a = pet / 5 * Math.PI * 2 + k;
        ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 2, headY + fy + Math.sin(a) * 2, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = "#ffd35c";
      ctx.beginPath(); ctx.arc(fx, headY + fy, 1.4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#8fce6a";
    [[-10.4, -8.6], [9.8, -9.4]].forEach(([fx, fy]) => {
      ctx.beginPath(); ctx.ellipse(fx, headY + fy, 3.2, 1.7, fx * .08, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#ff7ba9";
    for (let pet = 0; pet < 6; pet++) {
      const a = pet / 6 * Math.PI * 2;
      ctx.beginPath(); ctx.arc(-8.8 + Math.cos(a) * 3.4, headY - 7.6 + Math.sin(a) * 3.4, 2.7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#ffe28a";
    ctx.beginPath(); ctx.arc(-8.8, headY - 7.6, 2.2, 0, Math.PI * 2); ctx.fill();
  } else { // русалка: объёмная рыжая волна
    const hg = linGrad(ctx, 0, headY - headRY - 6, 0, headY + 18, [[0, "#ef6a3e"], [.55, "#cf4626"], [1, "#9e2c18"]]);
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(-headR * 1.02, headY + 15);
    ctx.bezierCurveTo(-headR * 1.3, headY - headRY * .7, -headR * .8, headY - headRY - 4.4, -headR * .3, headY - headRY - 4.8);
    ctx.bezierCurveTo(headR * .3, headY - headRY - 5.2, headR * 1.05, headY - headRY * .9, headR * 1.02, headY + 15);
    ctx.quadraticCurveTo(headR * .8, headY + 8, headR * .74, headY - 1);
    ctx.quadraticCurveTo(headR * .42, headY - headRY * .92, 0, headY - headRY * .86);
    ctx.quadraticCurveTo(-headR * .5, headY - headRY * .7, -headR * .8, headY - 2);
    ctx.quadraticCurveTo(-headR * .86, headY + 8, -headR * 1.02, headY + 15);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,160,110,.6)"; ctx.lineWidth = 1.8; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-7.6, headY - headRY - 1); ctx.quadraticCurveTo(-9.4, headY - 4, -8.4, headY + 8);
    ctx.moveTo(7.6, headY - headRY - 1); ctx.quadraticCurveTo(9.4, headY - 4, 8.4, headY + 8);
    ctx.moveTo(-3.6, headY - headRY - 3); ctx.quadraticCurveTo(-4.6, headY - 6, -3.8, headY + 2);
    ctx.stroke();
    ctx.strokeStyle = "rgba(130,35,18,.65)";
    ctx.beginPath();
    ctx.arc(-8.8, headY + 11, 3.1, Math.PI * .2, Math.PI * 1.8);
    ctx.stroke();
    ctx.beginPath(); ctx.arc(8.8, headY + 11, 3.1, Math.PI * 1.1, Math.PI * 2.7); ctx.stroke();
    ctx.fillStyle = "#ffd9ec"; // ракушка-заколка
    ctx.beginPath(); ctx.arc(8.4, headY - headRY * .62, 3.4, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(160,90,140,.7)"; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(8.4, headY - headRY * .62); ctx.lineTo(6.4, headY - headRY * .62 - 2.6); ctx.moveTo(8.4, headY - headRY * .62); ctx.lineTo(10.4, headY - headRY * .62 - 2.6); ctx.stroke();
  }

  /* --- Микро-детали: блики, текстуры, контровой свет --- */
  ctx.lineCap = "round";
  ctx.strokeStyle = "rgba(255,240,195,.30)"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, headY, headR, headRY, 0, -1.15, .75); ctx.stroke();
  ctx.beginPath(); ctx.arc(15, -56, 10, -.8, .9); ctx.stroke();
  if (cid === "ork") {
    ctx.strokeStyle = "rgba(205,255,170,.30)"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(-8.5, -57, 7.4, Math.PI * .2, Math.PI * .55);
    ctx.arc(8.5, -57, 7.4, Math.PI * .45, Math.PI * .8);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.16)";
    ctx.beginPath(); ctx.ellipse(-9, -63, 4, 2.2, .4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -60, 3.4, 2, -.3, 0, Math.PI * 2); ctx.fill();
    if (!backView) {
      ctx.strokeStyle = "rgba(235,225,190,.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-headR * .5, headY + 1); ctx.lineTo(-headR * .22, headY + 4.6); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(70,50,28,.45)"; ctx.lineWidth = 1.4;
    ctx.beginPath();
    [-24, -19, -14].forEach(px => { ctx.moveTo(px, -60); ctx.lineTo(px - 1.6, -54); });
    [14, 19, 24].forEach(px => { ctx.moveTo(px, -60); ctx.lineTo(px + 1.6, -54); });
    ctx.stroke();
  } else if (cid === "elf") {
    ctx.fillStyle = "#d8b25c";
    for (let dx = -14; dx <= 14; dx += 7) { ctx.beginPath(); ctx.arc(dx, -40.6, 1.3, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = "rgba(255,244,200,.4)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-3, headY - headRY - 1); ctx.lineTo(-3.4, headY - 4); ctx.stroke();
  } else if (fairy) {
    const gl = (.5 + Math.sin(t * 4 + seed) * .3).toFixed(2);
    ctx.fillStyle = "rgba(255,255,255," + gl + ")";
    [[-12, -30], [10, -24], [0, -36], [-6, -17]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.moveTo(sx, sy - 3); ctx.lineTo(sx + 1, sy - 1); ctx.lineTo(sx + 3, sy); ctx.lineTo(sx + 1, sy + 1);
      ctx.lineTo(sx, sy + 3); ctx.lineTo(sx - 1, sy + 1); ctx.lineTo(sx - 3, sy); ctx.lineTo(sx - 1, sy - 1);
      ctx.closePath(); ctx.fill();
    });
  } else {
    ctx.strokeStyle = "rgba(200,255,240,.5)"; ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-16, -30, 5, Math.PI * .15, Math.PI * .7);
    ctx.arc(-24, -15, 4.4, Math.PI * .2, Math.PI * .75);
    ctx.arc(-9, -40, 5.4, Math.PI * .1, Math.PI * .6);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.25)";
    ctx.beginPath(); ctx.arc(-11, -60, 6, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke();
  }
  ctx.restore();

  drawHeroPlate(ctx, p, t, isCurrent);
}


/* ---- Свет, частицы, HUD и главный цикл мира ---- */
function drawAdditiveLights(ctx, vr, t) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.scale(vr.scale, vr.scale);
  ctx.translate(-vr.l, -vr.t);
  const glow = (x, y, r, color, a) => {
    if (x < vr.l - r || x > vr.l + vr.w + r || y < vr.t - r || y > vr.t + vr.h + r) return;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color + a + ")");
    g.addColorStop(1, color + "0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  for (const pr of worldProps) {
    if (pr.type === "campfire") glow(pr.x, pr.y - 14, 165, "rgba(255,160,60,", .30 + Math.sin(t * 9 + pr.phase) * .05);
    else if (pr.type === "brazier") glow(pr.x, pr.y - 18, 115, "rgba(255,140,55,", .24 + Math.sin(t * 11 + pr.phase) * .04);
    else if (pr.type === "crystal") glow(pr.x, pr.y - 18, 72, pr.seed > .5 ? "rgba(110,220,255," : "rgba(255,130,200,", .16 + Math.sin(t * 2.2 + pr.phase) * .05);
    else if (pr.type === "portal") glow(pr.x, pr.y - 72, 230, "rgba(170,110,255,", .3 + Math.sin(t * 2.4) * .06);
    else if (pr.type === "runestone") glow(pr.x, pr.y - 36, 84, "rgba(190,130,255,", .15 + Math.sin(t * 2 + pr.phase) * .04);
    else if (pr.type === "cabin") glow(pr.x + 28 * pr.scale, pr.y - 30 * pr.scale, 90, "rgba(255,190,90,", .16);
  }
  // Волшебный свет Феи
  for (const p of players) {
    if (p.charId === "fairy" && p.wx !== undefined) {
      glow(p.wx + 14 * (p._face || 1), p.wy - 44, 58, "rgba(255,220,140,", .13 + Math.sin(t * 5) * .03);
    }
  }
  ctx.restore();
}
function drawWorldParticles(ctx, t) {
  for (const p of ambPartsW) {
    const glowP = p.color && (p.color.includes("255,160,85") || p.color.includes("216,170,255"));
    ctx.globalCompositeOperation = glowP ? "lighter" : "source-over";
    const a = (p.alpha != null ? p.alpha : .7) * Math.sin(Math.PI * Math.min(1, p.life / p.max));
    ctx.fillStyle = (p.color || "rgba(255,255,255,") + a.toFixed(3) + ")";
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  for (const p of wfx) {
    const frac = Math.min(1, p.life / p.max);
    const a = 1 - frac;
    if (p.type === "ring") {
      const r = p.size + (p.grow || 60) * frac;
      ctx.strokeStyle = p.color + (a * .95).toFixed(3) + ")";
      ctx.lineWidth = 3.4 * (1 - frac * .5);
      ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * .42, 0, 0, Math.PI * 2); ctx.stroke();
    } else if (p.type === "dust") {
      const r = p.size + (p.grow || 20) * frac;
      ctx.fillStyle = p.color + (a * .55).toFixed(3) + ")";
      ctx.beginPath(); ctx.ellipse(p.x, p.y - frac * 7, r, r * .62, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = p.color + a.toFixed(3) + ")";
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - frac * .4), 0, Math.PI * 2); ctx.fill();
    }
  }
}
function drawQuestChip(ctx, cssW) {
  if (!pendingQuest || !players.length) return;
  const p = pendingQuest.player;
  if (p.wx === undefined) return;
  const tp = worldPointForPos(pendingQuest.pos);
  const dist = Math.hypot(tp.x - p.wx, tp.y - p.wy);
  const z = getZone(pendingQuest.pos);
  const text = `🎯 Камень ${pendingQuest.pos} · ${z.icon} ${z.name} · ${Math.round(dist / 10)} м`;
  ctx.font = "700 15px system-ui, sans-serif";
  const tw = ctx.measureText(text).width + 30;
  const x = cssW / 2 - tw / 2, y = 88;
  ctx.fillStyle = "rgba(16,6,32,.82)";
  rrPath(ctx, x, y, tw, 34, 17); ctx.fill();
  ctx.strokeStyle = "rgba(245,200,110,.85)"; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = "#ffe9b8";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, cssW / 2, y + 18);
}

function viewRect() {
  const canvas = $("worldCanvas");
  const cssW = (canvas && canvas._cssW) || 360, cssH = (canvas && canvas._cssH) || 600;
  const baseH = cssW < 560 ? 640 : 760;
  const vh = baseH / (camZoom || 1);
  const scale = cssH / vh;
  const vw = cssW / scale;
  let l, tp;
  if (vw < WORLD_W) l = Math.max(-130, Math.min(WORLD_W - vw + 130, camFocus.x - vw / 2));
  else l = (WORLD_W - vw) / 2;
  if (vh < WORLD_H) tp = Math.max(-130, Math.min(WORLD_H - vh + 130, camFocus.y - vh / 2));
  else tp = (WORLD_H - vh) / 2;
  return { l, t: tp, w: vw, h: vh, scale };
}
function defaultZoomLevel() { return 1; }

function worldFrame(tms) {
  requestAnimationFrame(worldFrame);
  const canvas = $("worldCanvas"), panel = $("mapViewport");
  if (!canvas || !panel) return;
  if ($("gameScreen").classList.contains("hidden")) { lastWorldT = tms; return; }
  if (canvas._cssW !== panel.clientWidth || canvas._cssH !== panel.clientHeight) resizeCanvasWorld();
  const dt = Math.min(.05, lastWorldT ? (tms - lastWorldT) / 1000 : .016);
  lastWorldT = tms;
  worldT = tms / 1000;
  const t = worldT;

  updatePlayerControl(dt);
  updateCreatures(dt);
  updateSkyLife(dt);

  // Камера: след за игроком или переход к цели
  const cur = players[current];
  const desired = (editMode || camMode === "goto") ? camGoal : (cur && cur.wx !== undefined ? { x: cur.wx, y: cur.wy } : camGoal);
  const rate = camMode === "goto" ? 3.0 : 7.5;
  const k = 1 - Math.exp(-rate * dt);
  camFocus.x += (desired.x - camFocus.x) * k;
  camFocus.y += (desired.y - camFocus.y) * k;
  if (camMode === "goto" && Math.hypot(camGoal.x - camFocus.x, camGoal.y - camFocus.y) < 8) camMode = "follow";
  camZoom += (zoomTarget - camZoom) * (1 - Math.exp(-dt * 8));

  const vr = viewRect();
  updateParticles(dt, vr);

  /* --- Рендер --- */
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const dpr = canvas._dpr || 1;
  const cssW = canvas._cssW, cssH = canvas._cssH;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = "#170a2e";
  ctx.fillRect(0, 0, cssW, cssH);

  ctx.save();
  ctx.scale(vr.scale, vr.scale);
  ctx.translate(-vr.l, -vr.t);

  drawGround(ctx, vr);
  drawPath(ctx, vr);
  drawGroundDetails(ctx, vr);
  drawWaterSurface(ctx, vr, t);
  drawCloudShadows(ctx, vr);

  const items = [];
  CELL_POINTS.forEach((pt, i) => {
    if (pt[0] < vr.l - 90 || pt[0] > vr.l + vr.w + 90 || pt[1] < vr.t - 120 || pt[1] > vr.t + vr.h + 120) return;
    items.push({ y: pt[1] + 16, fn: () => drawStone(ctx, i, pt[0], pt[1], t) });
  });
  for (const pr of worldProps) {
    if (pr.x < vr.l - 170 || pr.x > vr.l + vr.w + 170 || pr.y < vr.t - 220 || pr.y > vr.t + vr.h + 170) continue;
    items.push({ y: pr.y, fn: () => drawProp(ctx, pr, t) });
  }
  for (const c of worldCreatures) {
    if (c.x < vr.l - 110 || c.x > vr.l + vr.w + 110 || c.y < vr.t - 130 || c.y > vr.t + vr.h + 110) continue;
    items.push({ y: c.y + 8, fn: () => drawCreature(ctx, c, t) });
  }
  players.forEach((p, idx) => {
    if (p.wx === undefined) return;
    if (p.wx < vr.l - 130 || p.wx > vr.l + vr.w + 130 || p.wy < vr.t - 170 || p.wy > vr.t + vr.h + 130) return;
    items.push({ y: p.wy, fn: () => drawHero(ctx, p, t, idx === current && !gameOver) });
  });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.fn();

  drawSkyBirds(ctx, vr, t);
  drawWorldParticles(ctx, t);
  ctx.restore();

  // Экранный свет по зоне игрока: темнота пещеры с «фонариком», виньетка
  const focusP = cur && cur.wx !== undefined ? cur : null;
  if (focusP) {
    const zi = zoneIndexAtY(focusP.wy);
    const px = (focusP.wx - vr.l) * vr.scale, py = (focusP.wy - vr.t) * vr.scale;
    if (zi === 2) {
      const g = ctx.createRadialGradient(px, py, 70, px, py, Math.max(cssW, cssH) * .72);
      g.addColorStop(0, "rgba(4,2,12,0)");
      g.addColorStop(1, "rgba(4,2,12,.66)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);
    } else if (zi === 4) {
      const g = ctx.createRadialGradient(px, py, 120, px, py, Math.max(cssW, cssH) * .8);
      g.addColorStop(0, "rgba(30,8,60,0)");
      g.addColorStop(1, "rgba(24,6,50,.42)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cssW, cssH);
    }
    if (zi === 0 || zi === 1 || zi === 3) {
      const sg = ctx.createRadialGradient(px - 90, py - 130, 40, px - 90, py - 130, 460);
      sg.addColorStop(0, "rgba(255,224,160,.12)");
      sg.addColorStop(1, "rgba(255,224,160,0)");
      ctx.fillStyle = sg;
      ctx.fillRect(0, 0, cssW, cssH);
    }
    if (zi === 3 && inWaterAt(focusP.wx, focusP.wy)) {
      ctx.fillStyle = "rgba(18,110,155,.16)";
      ctx.fillRect(0, 0, cssW, cssH);
    }
  }
  const vg = ctx.createRadialGradient(cssW / 2, cssH / 2, Math.min(cssW, cssH) * .55, cssW / 2, cssH / 2, Math.max(cssW, cssH) * .78);
  vg.addColorStop(0, "rgba(8,2,18,0)");
  vg.addColorStop(1, "rgba(8,2,18,.34)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, cssW, cssH);

  drawAdditiveLights(ctx, vr, t);
  drawQuestChip(ctx, cssW);
}
function startWorldLoop() {
  if (worldLoopStarted) return;
  worldLoopStarted = true;
  requestAnimationFrame(worldFrame);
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

function cellElByPos(pos) { return null; }

/* Камень на карте — мировая точка */
function worldPointForPos(pos) {
  if (!pos || pos <= 0) {
    const s1 = CELL_POINTS[0] || [240, 5076];
    return { x: s1[0] - 150, y: s1[1] - 120 };
  }
  const pt = CELL_POINTS[pos - 1] || [WORLD_W / 2, WORLD_H / 2];
  return { x: pt[0], y: pt[1] };
}

/* Камера мира: плавный переход к точке и следование за игроком */
function setCameraToPoint(pt) {
  camFocus = { x: pt.x, y: pt.y };
  camGoal = { x: pt.x, y: pt.y };
  camMode = "follow";
}
function animateCameraToPoint(pt) {
  camGoal = { x: pt.x, y: pt.y };
  camMode = "goto";
}
function zoomCamera(factor) {
  zoomTarget = Math.max(.65, Math.min(1.9, zoomTarget * factor));
}
function scrollToCell(pos) {
  animateCameraToPoint(worldPointForPos(pos));
}

/* Баннер зоны при входе в новую зону */
let lastZoneAnnounced = -1, zoneBannerTimer = null;
function announceZoneIdx(idx, force = false) {
  if (idx === lastZoneAnnounced && !force) return;
  lastZoneAnnounced = idx;
  const b = $("zoneBanner");
  if (!b) return;
  const z = ZONES[idx];
  b.innerHTML = `<span>${z.icon} ${z.name}</span><small>клетки ${z.from}–${z.to}</small>`;
  b.classList.add("show");
  clearTimeout(zoneBannerTimer);
  zoneBannerTimer = setTimeout(() => b.classList.remove("show"), 2400);
}
function announceZoneAtPoint(pt, force = false) {
  if (!pt) return;
  announceZoneIdx(zoneIndexAtY(pt.y), force);
}

/* ================= ЦЕЛЬ ХОДА: дойти до камня самому ================= */
let pendingQuest = null;
function setPendingQuest(player, pos, kind = "move", resolveCb = null) {
  pendingQuest = { player, pos, kind, resolve: resolveCb };
  tapTarget = null;
}
function awaitManualArrival(player, pos) {
  return new Promise(res => setPendingQuest(player, pos, "trap", res));
}
function checkQuestArrival(p) {
  if (!pendingQuest || pendingQuest.player !== p) return;
  const q = pendingQuest;
  const tp = worldPointForPos(q.pos);
  const d = Math.hypot(tp.x - p.wx, tp.y - p.wy);
  if (d >= 54) return;
  pendingQuest = null;
  spawnArrivalFx(tp, p.color);
  tone(880, .14, "sine", .1);
  tone(1318, .2, "sine", .09, .09);
  p.pos = q.pos;
  renderAll();
  announceZoneAtPoint(tp);
  if (q.kind === "trap") {
    if (q.resolve) q.resolve();
  } else {
    (async () => {
      await wait(520);
      await resolveLanding(p);
    })();
  }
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
  $("rollResult").textContent = `Ход игрока ${players[current].name}. Идите куда хотите и нажмите кубик!`;
  renderAll();
  // Камера плавно летит к физическому месту следующего игрока
  const np = players[current];
  if (np.wx !== undefined) {
    camGoal = { x: np.wx, y: np.wy };
    camMode = "goto";
    announceZoneAtPoint({ x: np.wx, y: np.wy });
  }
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
    $("rollResult").textContent = `🪤 Ловушка! ${player.name}, иди обратно к камню ${trap.target}!`;
    await awaitManualArrival(player, trap.target);
    addLog(`↩️ ${player.name} теперь на клетке ${trap.target} (эффекты этой клетки не срабатывают).`, "");
    await wait(450);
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
  setPendingQuest(player, target, "move");
  const zoneT = getZone(target);
  $("rollResult").textContent = target === 150
    ? `🏆 Финиш близко! ${player.name}, идите к камню 150 — Пучине разврата!`
    : `🎲 ${player.name}: выпало ${roll}. Дойдите до камня ${target} — ${zoneT.icon} ${zoneT.name}!`;
  playGood();
  // busy остаётся true: кубик заблокирован, пока игрок сам не дойдёт до камня
});

/* ================= СТАРТ / РЕСТАРТ ================= */

$("startBtn").addEventListener("click", () => {
  ensureAudio();
  startAmbience();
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
    facing: 1,
    wx: WORLD_W / 2, wy: 4960,
    _phase: 0, _moveAmt: 0, _face: 1, _dirX: 0, _dirY: 1,
    _stepAcc: 0, _trailAcc: 0, _seed: 0
  }));
  current = 0;
  gameOver = false;
  busy = false;
  generateTraps();
  buildBoard();
  players.forEach((p, i) => {
    const sp = spawnPointFor(i);
    p.wx = sp.x; p.wy = sp.y; p._seed = i * 1.73;
  });
  $("setupScreen").classList.add("hidden");
  $("gameScreen").classList.remove("hidden");
  const gameLogEl = $("gameLog"); if (gameLogEl) gameLogEl.innerHTML = "";
  setDice(6);
  $("rollBtn").disabled = false;
  $("rollResult").textContent = `Ход игрока ${players[0].name}. Осмотритесь в мире и нажмите кубик!`;
  renderAll();
  setCameraToPoint(worldPointForPos(1));
  announceZoneAtPoint(worldPointForPos(1), true);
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
  resizeCanvasWorld();
  if (players.length && !$("gameScreen").classList.contains("hidden")) {
    const p = players[current];
    if (p && p.wx !== undefined && camMode === "follow") setCameraToPoint({ x: p.wx, y: p.wy });
  }
});

/* ================= РЕДАКТОР РАСПОЛОЖЕНИЯ КАМНЕЙ В МИРЕ ================= */
let editMode = false, editNext = 1, editHistory = [];

function saveCustomPoints() {
  try { localStorage.setItem(CELLS_KEY, JSON.stringify(customPoints)); } catch (_) {}
}
function applyCellPosition(pos) { /* камни рисует канвас из CELL_POINTS каждый кадр */ }
function applyAllCellPositions() { /* то же */ }

function updateEditHint() {
  const h = $("editHint");
  if (h) h.textContent = editNext > 150
    ? "Все 150 камней расставлены ✓ Нажмите «Готово»."
    : `Кликайте по миру: ставим камень №${editNext} из 150. Ошибка — кнопка «Отменить».`;
  const g = $("editGhost");
  if (g) g.textContent = editNext > 150 ? "✓" : editNext;
}
function setEditMode(on) {
  editMode = on;
  $("mapEditorBar").classList.toggle("hidden", !on);
  $("editMapBtn").textContent = on ? "✏️ Редактирование..." : "✏️ Камни на карте";
  const ghost = $("editGhost");
  if (ghost) ghost.classList.toggle("hidden", !on);
  if (on) {
    editNext = 1;
    editHistory = [];
    updateEditHint();
    $("rollBtn").disabled = true;
    const pt = worldPointForPos(1);
    camGoal = { x: pt.x, y: pt.y };
    camMode = "goto";
  } else {
    // Мир перестраивается с учётом новых позиций камней
    worldProps = genProps(CELL_POINTS);
    worldCreatures = genCreatures(CELL_POINTS);
    if (!gameOver && !pendingQuest) $("rollBtn").disabled = false;
  }
}
const pct2 = v => +v.toFixed(1);
function placeCellAt(clientX, clientY) {
  if (editNext > 150 || busy) return;
  const pt = clientToWorldPoint(clientX, clientY);
  const wx = Math.max(60, Math.min(WORLD_W - 60, pt.x));
  const wy = Math.max(60, Math.min(WORLD_H - 60, pt.y));
  const idx = editNext - 1;
  editHistory.push({ idx, prev: CELL_POINTS[idx] ? CELL_POINTS[idx].slice() : null, prevCustom: customPoints[idx] ? customPoints[idx].slice() : null });
  customPoints[idx] = [pct2(wx / WORLD_W * 100), pct2(wy / WORLD_H * 100)];
  CELL_POINTS[idx] = [wx, wy];
  saveCustomPoints();
  tone(660 + (editNext % 6) * 70, .06, "sine", .05);
  editNext++;
  updateEditHint();
}
function onMapPointerDown(e) {
  if (editMode) {
    e.preventDefault();
    placeCellAt(e.clientX, e.clientY);
    return;
  }
  // Клик/тап по миру — идти туда
  if (players.length && !modalIsOpen()) {
    tapTarget = clientToWorldPoint(e.clientX, e.clientY);
  }
}
function onMapPointerMove(e) {
  if (!editMode) return;
  const panel = $("mapViewport"), g = $("editGhost");
  if (!panel || !g) return;
  const r = panel.getBoundingClientRect();
  g.style.left = (e.clientX - r.left) + "px";
  g.style.top = (e.clientY - r.top) + "px";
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
  if (last.prev) CELL_POINTS[last.idx] = last.prev;
  saveCustomPoints();
  editNext = last.idx + 1;
  updateEditHint();
});
$("editResetBtn").addEventListener("click", () => {
  if (!confirm("Сбросить все свои позиции камней к исходным?")) return;
  customPoints = Array(150).fill(null);
  CELL_POINTS = defaultStoneWorld();
  editHistory = [];
  editNext = 1;
  saveCustomPoints();
  updateEditHint();
});
$("editExportBtn").addEventListener("click", () => {
  const payload = {
    app: "igry-razuma", version: 2,
    points: CELL_POINTS.map(p => [pct2(p[0] / WORLD_W * 100), pct2(p[1] / WORLD_H * 100)])
  };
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
    const pcts = arr.map(p => {
      if (!Array.isArray(p) || p.length < 2 || !isFinite(p[0]) || !isFinite(p[1])) throw new Error("неверная точка в файле");
      return [Math.max(0, Math.min(100, +p[0])), Math.max(0, Math.min(100, +p[1]))];
    });
    customPoints = pcts.map(p => p.slice());
    CELL_POINTS = pcts.map(p => [p[0] / 100 * WORLD_W, p[1] / 100 * WORLD_H]);
    editHistory = [];
    editNext = 151;
    saveCustomPoints();
    updateEditHint();
  } catch (err) {
    alert("Не удалось импортировать: " + err.message);
  }
  e.target.value = "";
});
document.querySelectorAll(".edit-jump").forEach(btn => {
  btn.addEventListener("click", () => {
    const zi = ZONES.findIndex(z => z.taskKey === btn.dataset.zone);
    if (zi < 0) return;
    const pt = { x: WORLD_W / 2, y: ZONE_TOP(zi) + ZONE_H / 2 };
    camGoal = pt;
    camMode = "goto";
  });
});
