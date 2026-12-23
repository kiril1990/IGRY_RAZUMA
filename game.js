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
let busy = false;
let gameOver = false;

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
      b.innerHTML = `<span class="emoji">${c.emoji}</span><span class="cname">${c.name}</span><span class="cdesc">${c.desc}</span>`;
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

function buildBoard() {
  const board = $("board");
  board.innerHTML = "";
  ZONES.forEach(zone => {
    const banner = document.createElement("div");
    banner.className = "zone-banner " + zone.banner;
    banner.innerHTML = `<span>${zone.icon} ${zone.name}</span><span>клетки ${zone.from}–${zone.to}</span>`;
    board.appendChild(banner);

    for (let decadeStart = zone.from; decadeStart <= zone.to; decadeStart += 10) {
      const rowIndex = Math.floor((decadeStart - 1) / 10);
      const row = document.createElement("div");
      row.className = "board-row";
      const numbers = [];
      for (let pos = decadeStart; pos < Math.min(decadeStart + 10, zone.to + 1); pos++) numbers.push(pos);
      if (rowIndex % 2 === 1) numbers.reverse(); // «змейка»: ряд идёт справа налево
      numbers.forEach(pos => {
        const kind = cellKind(pos);
        const cell = document.createElement("div");
        cell.className = `cell ${zone.cls}` +
          (kind === "task" ? " task-cell" : "") +
          (kind === "choice" ? " choice-cell" : "") +
          (kind === "trap" ? " trap-cell" : "") +
          (kind === "finish" ? " finish-cell" : "");
        cell.dataset.pos = pos;
        cell.title = cellTitle(pos);
        cell.innerHTML = `<span class="cell-num">${pos}</span><span class="cell-icon">${cellIcon(kind)}</span><div class="tokens" id="tokens-${pos}"></div>`;
        row.appendChild(cell);
      });
      board.appendChild(row);
    }
  });
}

/* ================= РЕНДЕР ================= */

function renderTokens() {
  document.querySelectorAll(".tokens").forEach(el => { el.innerHTML = ""; });
  players.forEach((p, idx) => {
    const box = $(`tokens-${p.pos}`);
    if (!box) return;
    const t = document.createElement("span");
    t.className = "token" + (idx === current ? " active" : "");
    t.style.background = p.color;
    t.textContent = p.char.emoji;
    t.title = `${p.name} — ${p.char.name} (клетка ${p.pos})`;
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
      `<span class="sc-emoji">${p.char.emoji}</span><span>${escapeHtml(p.name)}</span>` +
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
  $("currentAvatar").textContent = p.char.emoji;
  $("currentAvatar").style.borderColor = p.color;
  $("currentName").textContent = p.name;
  const zone = getZone(p.pos);
  $("currentMeta").textContent = `${p.char.name} • клетка ${p.pos}${p.pos > 0 ? " • " + zone.icon + " " + zone.name : " • старт"}`;
}

function renderAll() { renderTokens(); renderStatus(); updateCurrentUI(); }

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function addLog(text, cls = "") {
  const log = $("gameLog");
  const entry = document.createElement("div");
  entry.className = "log-entry " + cls;
  entry.textContent = text;
  log.prepend(entry);
  while (log.children.length > 60) log.lastChild.remove();
}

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
    if (choice === "done") addLog(`♥ ${player.name} выполнил(а) задание на клетке ${player.pos}.`, "good");
    else addLog(`${player.name} пропустил(а) задание (это всегда можно).`, "");
    return;
  }
}

/* ================= ХОД ================= */

function setDice(v) { $("dice").dataset.value = v; }

async function animateMove(player, targetPos) {
  const dir = targetPos >= player.pos ? 1 : -1;
  while (player.pos !== targetPos) {
    player.pos += dir;
    renderAll();
    await wait(240);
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
  $("rollResult").textContent = `Ход игрока ${players[current].name}. Нажмите кубик!`;
  renderAll();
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
    $("winModal").classList.remove("hidden");
    addLog(`🏆 ${player.name} победил(а), достигнув клетки 150!`, "gold");
    renderAll();
    return;
  }

  const kind = cellKind(player.pos);

  if (kind === "trap") {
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
  const cell = document.querySelector(`.cell[data-pos="${pos}"]`);
  if (cell) cell.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
}

$("rollBtn").addEventListener("click", async () => {
  if (busy || gameOver) return;
  busy = true;
  $("rollBtn").disabled = true;
  const player = players[current];
  const diceEl = $("dice");
  diceEl.classList.add("rolling");
  const timer = setInterval(() => setDice(1 + rand(6)), 80);
  await wait(720);
  clearInterval(timer);
  diceEl.classList.remove("rolling");

  const roll = 1 + rand(6);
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
    lastTask: null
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
