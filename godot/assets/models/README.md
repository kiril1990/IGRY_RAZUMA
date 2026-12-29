# GLB heroes (pilot)

`fairy.glb` — готовая бесплатная модель для пилота феи:

- **Choral Star Girl** из набора Pengcut (npm: `pengcut-models-1`, файл `glb/choral-star-girl-base.glb`)
- Лицензия: **CC BY 4.0** (Pengcut, https://pengcut.com) — указание авторства обязательно, этот файл и есть credits.
- Что это: ригнутый гуманоид (кости Hips/Spine/Spine1/Spine2/Neck/Head/...), ~4.9k треугольников,
  вершинные цвета, анимации Idle/Walk/Run, лицо с глазами. Своих крыльев у модели нет —
  крылья добавляет код (`glb_hero.gd`): два полупрозрачных крыла с золотыми прожилками
  на кости Spine2, взмахи в полёте.

Как интегрируется: `player.gd` ищет `res://assets/models/fairy.glb`; если файл есть —
фея берётся из GLB (`glb_hero.gd`), если нет — автоматически процедурная фея из `hero3d.gd`.

Альтернативы на будущее (тот же интерфейс `move_amount`/`swimming`):
- Cute Fairy _ Rigged _ Free by NABEEL619 (Sketchfab, CC BY, риг ReadyPlayerMe, свои крылья):
  https://sketchfab.com/3d-models/cute-fairy---rigged---free-47989df411d542ca81d3eaf7698bbe87
- Cartoon/Forest Fairy (Mint, CC0, статичные меши без рига):
  https://mint.gg/free-3d-models/collection/elves-and-fairies

## Elf pilot (image-to-3D style, generated locally)

`elf.glb` — пилот «сгенерированного из портрета» эльфа для сравнения с феей:

- Меш построен из нашего портрета `godot/assets/elf-cutout.png`: силуэт -> рельефная
  сетка с текстурой портрета (front/back + боковые стенки), ~6.2k треугольников.
- Риг и анимации Idle/Walk/Run взяты от Pengcut **Mirwen** (CC BY 4.0, тот же пакет
  `pengcut-models-3`): кости Hips/Spine/.../Head, веса расставлены по анатомическим
  зонам портрета (руки/ноги/торс/голова), клипы подходят без ретаргета.
- Ограничение пилота: модель плоская сбоку (рельеф ~0.19 ед. толщиной) — в профиль
  при плавании виден «картон». Настоящий нейросетевой image-to-3D (Meshy/Tripo)
  из песочницы недоступен; тот же интерфейс `move_amount`/`swimming` подхватит
  любой GLB по этому пути. Чтобы вернуть процедурного эльфа — удали файл.

## Orc pilot (ready-made 2D sprite sheet)

`orc/hero.png` (+ `hero.json`) — готовый спрайт-лист орка-варвара из каталога
`orc_hero/` в корне репозитория (предоставлен пользователем): 2 ряда по 6 кадров
360x340, анимации `walk` (10 fps) и `swim` (8 fps), idle заменён первым кадром.
В `player.gd` SpriteFrames собирается кодом из rect в `hero.json` (без .tres),
якорь — точка между сапогами (offset 0,-156, масштаб 0.58). Если файла нет —
остаётся процедурный 3D-орк из `orc_barbarian.gd`.

### Orc puppet (2D skeletal)

Вместо ИИ-кадров листа движение орка теперь делает кукла из одного кадра f0:
`parts/` — 5 прозрачных PNG (torso, near/far arm, near/far leg), нарезаны
полигонами с перекрытиями корней под торсом. `scripts/orc_puppet.gd` ставит
каждой части пивот в суставе (плечи/таз) и процедурой крутит конечности:
ходьба в противофазе + bob, плавание — наклон корпуса, попеременные гребки
и «велосипед» ногами. Так наплечник/ремни не пропадают между кадрами,
а рук всегда ровно две. Если `parts/` нет — fallback на спрайт-лист, затем 3D.
