extends Node2D
## Персонаж на карте: живой 3D-персонаж в SubViewport (своё 3D-окно со светом
## и камерой) поверх 2D-мира. Орк — orc_barbarian.gd, остальные — hero3d.gd:
## эльф ходит, фея летает, русалка прыгает/плавает.

const ORC_SCRIPT = preload("res://scripts/orc_barbarian.gd")
const HERO_SCRIPT = preload("res://scripts/hero3d.gd")
const GLB_HERO_SCRIPT = preload("res://scripts/glb_hero.gd")
## Пилот готовой GLB-модели феи (Pengcut, CC BY). Если файла нет — процедурная фея.
const FAIRY_GLB_PATH := "res://assets/models/fairy.glb"
## Готовая GLB-модель эльфа Pengcut (Elf carrying presents, CC BY, рестайл в README).
const ELF_GLB_PATH := "res://assets/models/elf.glb"
const ORK_GLB_PATH := "res://assets/models/ork.glb"
const MERMAID_GLB_PATH := "res://assets/models/mermaid.glb"
## Рисованные кадры орка (walk/swim, img2img-правки исходного кадра листа).
const ORC_FRAMES_DIR := "res://assets/models/orc/frames/"
## Кукла-орк со скелетом из одного кадра листа (orc_puppet.gd + parts/).
## Если частей нет — спрайт-лист, если и его нет — процедурный 3D-орк.
const ORC_PUPPET_SCRIPT = preload("res://scripts/orc_puppet.gd")
const ORC_PART_TORSO := "res://assets/models/orc/parts/torso.png"
## Готовый 2D спрайт-лист орка (walk/swim, см. orc_hero/). Если файла нет — 3D-орк.
const ORC_SHEET_PATH := "res://assets/models/orc/hero.png"
const ORC_WALK_RECTS := [Rect2(74, 54, 228, 272), Rect2(440, 54, 218, 272), Rect2(798, 54, 229, 272), Rect2(1152, 54, 224, 272), Rect2(1520, 54, 214, 272), Rect2(1876, 54, 229, 272)]
const ORC_SWIM_RECTS := [Rect2(23, 493, 300, 173), Rect2(382, 494, 300, 172), Rect2(746, 496, 300, 170), Rect2(1096, 485, 300, 181), Rect2(1440, 470, 300, 196), Rect2(1806, 475, 300, 191)]

var phase: float = 0.0
var move_amt: float = 0.0
var face: int = 1
var char_id: String = "ork"
var seed: float = 0.0
var swimming: bool = false

var orc_sprite: AnimatedSprite2D = null
var orc_puppet: Node2D = null
var orc_frames_sprite: AnimatedSprite2D = null
var orc_foam: Sprite2D = null
var orc_shadow: Sprite2D = null
var hero: Node3D = null
var hero_wrap: Node3D = null
var hero_yaw: float = -0.3
var hero_pitch: float = 0.0
var hero_wrap_x: float = 0.0
var hero_wrap_y: float = 0.0
var _prev_pos: Vector2 = Vector2.ZERO
var _pos_init: bool = false
var _fairy_heading_yaw: float = 0.0
var _hero_heading_yaw: float = 0.0

@onready var sprite: Sprite2D = $Sprite


func _ready() -> void:
	seed = randf() * 10.0


func set_character(cid: String) -> void:
	char_id = cid
	var tex: Texture2D = load("res://assets/%s-cutout.png" % cid)
	if tex:
		sprite.texture = tex
		var h: float = float(tex.get_height())
		if h > 0.0:
			var s: float = 118.0 / h
			sprite.scale = Vector2(s, s)
			sprite.position.y = -h * sprite.scale.y * 0.5 + 6.0


## Включить живого 3D-персонажа вместо картинки (вызывается из main.gd для всех героев).
func _add_orc_anim(frames: SpriteFrames, tex: Texture2D, anim: StringName, rects: Array, fps: float) -> void:
	frames.add_animation(anim)
	frames.set_animation_speed(anim, fps)
	frames.set_animation_loop(anim, true)
	for r in rects:
		var at := AtlasTexture.new()
		at.atlas = tex
		at.region = r
		frames.add_frame(anim, at)


func _hash1(n: float) -> float:
	var v: float = sin(n * 127.1 + 311.7) * 43758.5453
	return v - floor(v)


func _make_shadow_texture() -> Texture2D:
	var img := Image.create(128, 32, false, Image.FORMAT_RGBA8)
	for y in range(32):
		for x in range(128):
			var dx: float = float(x - 64) / 62.0
			var dy: float = float(y - 16) / 14.0
			var d: float = dx * dx + dy * dy
			var a: float = clampf(1.0 - d, 0.0, 1.0)
			img.set_pixel(x, y, Color(0, 0, 0, a * a * 0.8))
	return ImageTexture.create_from_image(img)


## Пена из отдельных пятен-кружков с разрывами (не кольцо-обруч), передняя
## дуга ярче задней — так линия воды читается объёмнее.
func _make_foam_texture() -> Texture2D:
	var img := Image.create(180, 44, false, Image.FORMAT_RGBA8)
	for k in range(40):
		var fk: float = float(k)
		if _hash1(fk) < 0.30:
			continue
		var ang: float = TAU * fk / 40.0
		var cx: float = 90.0 + cos(ang) * 82.0
		var cy: float = 22.0 + sin(ang) * 17.0
		var rad: float = 3.0 + 5.0 * _hash1(fk + 50.0)
		var base_a: float = (0.30 + 0.70 * maxf(sin(ang), 0.0)) * (0.45 + 0.55 * _hash1(fk + 90.0))
		var x0: int = maxi(int(cx - rad - 2.0), 0)
		var x1: int = mini(int(cx + rad + 2.0), 179)
		var y0: int = maxi(int(cy - rad - 2.0), 0)
		var y1: int = mini(int(cy + rad + 2.0), 43)
		for y in range(y0, y1 + 1):
			for x in range(x0, x1 + 1):
				var ddx: float = float(x) - cx
				var ddy: float = float(y) - cy
				var dd: float = sqrt(ddx * ddx + ddy * ddy) / rad
				if dd >= 1.0:
					continue
				var al: float = base_a * (1.0 - dd)
				var cur: Color = img.get_pixel(x, y)
				if al > cur.a:
					img.set_pixel(x, y, Color(0.93, 0.97, 1.0, al))
	return ImageTexture.create_from_image(img)


func _setup_frames_orc() -> bool:
	if orc_frames_sprite != null:
		return true
	if not ResourceLoader.exists(ORC_FRAMES_DIR + "walk0.png"):
		return false
	var frames := SpriteFrames.new()
	frames.add_animation(&"walk")
	frames.set_animation_speed(&"walk", 8.0)
	frames.set_animation_loop(&"walk", true)
	for i in range(4):
		frames.add_frame(&"walk", load(ORC_FRAMES_DIR + "walk%d.png" % i) as Texture2D)
	frames.add_animation(&"swim")
	frames.set_animation_speed(&"swim", 7.0)
	frames.set_animation_loop(&"swim", true)
	for i in range(4):
		frames.add_frame(&"swim", load(ORC_FRAMES_DIR + "swim%d.png" % i) as Texture2D)
	orc_shadow = Sprite2D.new()
	orc_shadow.texture = _make_shadow_texture()
	orc_shadow.position = Vector2(0, 3)
	orc_shadow.scale = Vector2(0.95, 0.62)
	orc_shadow.z_index = -1
	add_child(orc_shadow)
	orc_frames_sprite = AnimatedSprite2D.new()
	orc_frames_sprite.sprite_frames = frames
	orc_frames_sprite.offset = Vector2(0, -136)
	# Рост как у остальных героев (канон кат-аута 118px): 272*0.44 ≈ 120px.
	orc_frames_sprite.scale = Vector2(0.44, 0.44)
	add_child(orc_frames_sprite)
	orc_frames_sprite.play(&"walk")
	orc_frames_sprite.speed_scale = 0.0
	orc_frames_sprite.frame = 0
	orc_foam = Sprite2D.new()
	orc_foam.texture = _make_foam_texture()
	orc_foam.position = Vector2(0, 14)
	orc_foam.scale = Vector2(0.85, 0.85)
	orc_foam.visible = false
	add_child(orc_foam)
	sprite.visible = false
	return true


func _setup_puppet_orc() -> bool:
	if orc_puppet != null:
		return true
	if not ResourceLoader.exists(ORC_PART_TORSO):
		return false
	orc_puppet = Node2D.new()
	orc_puppet.set_script(ORC_PUPPET_SCRIPT)
	orc_puppet.scale = Vector2(0.58, 0.58)
	add_child(orc_puppet)
	sprite.visible = false
	return true


func _setup_sprite_orc() -> bool:
	if orc_sprite != null:
		return true
	var tex: Texture2D = load(ORC_SHEET_PATH) as Texture2D
	if tex == null:
		return false
	var frames := SpriteFrames.new()
	_add_orc_anim(frames, tex, &"walk", ORC_WALK_RECTS, 10.0)
	_add_orc_anim(frames, tex, &"swim", ORC_SWIM_RECTS, 8.0)
	orc_sprite = AnimatedSprite2D.new()
	orc_sprite.sprite_frames = frames
	orc_sprite.offset = Vector2(0, -156)
	orc_sprite.scale = Vector2(0.58, 0.58)
	add_child(orc_sprite)
	orc_sprite.play(&"walk")
	orc_sprite.speed_scale = 0.0
	orc_sprite.frame = 0
	sprite.visible = false
	return true


func setup_3d_view(cid: String) -> void:
	char_id = cid
	if cid == "ork" and not ResourceLoader.exists(ORK_GLB_PATH) and _setup_frames_orc():
		return
	if cid == "ork" and not ResourceLoader.exists(ORK_GLB_PATH) and _setup_puppet_orc():
		return
	if cid == "ork" and not ResourceLoader.exists(ORK_GLB_PATH) and ResourceLoader.exists(ORC_SHEET_PATH) and _setup_sprite_orc():
		return
	var vp := SubViewport.new()
	vp.size = Vector2i(300, 300)
	vp.transparent_bg = true
	vp.own_world_3d = true
	add_child(vp)

	var env_node := WorldEnvironment.new()
	var env := Environment.new()
	env.background_mode = Environment.BG_CLEAR_COLOR
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color(0.62, 0.66, 0.78)
	env.ambient_light_energy = 0.65
	env_node.environment = env
	vp.add_child(env_node)

	var light := DirectionalLight3D.new()
	light.rotation_degrees = Vector3(-52, 28, 0)
	light.light_energy = 1.25
	light.shadow_enabled = false
	vp.add_child(light)

	hero_wrap = Node3D.new()
	vp.add_child(hero_wrap)

	hero = Node3D.new()
	if cid == "ork" and not ResourceLoader.exists(ORK_GLB_PATH):
		hero.set_script(ORC_SCRIPT)
	elif cid == "fairy" and ResourceLoader.exists(FAIRY_GLB_PATH):
		hero.set_script(GLB_HERO_SCRIPT)
		hero.set("species", cid)
	elif cid == "elf" and ResourceLoader.exists(ELF_GLB_PATH):
		hero.set_script(GLB_HERO_SCRIPT)
		hero.set("species", cid)
	elif cid == "ork" and ResourceLoader.exists(ORK_GLB_PATH):
		hero.set_script(GLB_HERO_SCRIPT)
		hero.set("species", cid)
	elif cid == "mermaid" and ResourceLoader.exists(MERMAID_GLB_PATH):
		hero.set_script(GLB_HERO_SCRIPT)
		hero.set("species", cid)
	else:
		hero.set_script(HERO_SCRIPT)
		hero.set("species", cid)
	# Сразу внешнее управление: иначе до первого _process игрока герой
	# успел бы пойти от auto_walk по умолчанию.
	hero.set("auto_walk", false)
	hero.set("controllable", false)
	hero.set("move_amount", 0.0)
	var hero_scale: float = 1.0
	match cid:
		"ork":
			hero_scale = 1.0
		"elf":
			hero_scale = 0.98
		"fairy":
			hero_scale = 0.95
		"mermaid":
			hero_scale = 1.0
	hero.scale = Vector3(hero_scale, hero_scale, hero_scale)
	hero_wrap.add_child(hero)

	var cam_pos := Vector3(0.95, 1.95, -3.05)
	var cam_tgt := Vector3(0, 2.1, 0)
	if cid == "fairy":
		cam_pos = Vector3(0.5, 1.35, -1.85)
		cam_tgt = Vector3(0, 1.35, 0)
	var cam := Camera3D.new()
	cam.position = cam_pos
	cam.basis = Basis.looking_at((cam_tgt - cam_pos).normalized(), Vector3.UP)
	vp.add_child(cam)
	cam.current = true

	sprite.texture = vp.get_texture()
	sprite.scale = Vector2(0.58, 0.58)
	sprite.position.y = -58.0
	sprite.flip_h = false


func _process(delta: float) -> void:
	if sprite == null:
		return
	var t: float = Time.get_ticks_msec() / 1000.0
	var bob: float = -abs(sin(phase)) * 5.0 * move_amt + sin(t * 2.0 + seed) * 1.2
	var hover: float = 0.0
	if char_id == "fairy":
		hover = -(26.0 + sin(t * 3.0 + seed) * 3.0)
	sprite.offset = Vector2(0, bob + hover)

	if orc_frames_sprite != null:
		# Рисованные кадры: walk по земле, swim в воде; offset якорит стопы/тело.
		orc_frames_sprite.offset = Vector2(0, (12.0 if swimming else -136.0) + bob)
		orc_frames_sprite.flip_h = face < 0
		orc_frames_sprite.rotation = 0.0 if swimming else 0.022 * sin(phase) * move_amt
		if orc_shadow != null:
			var lift: float = absf(sin(phase)) * move_amt
			var ssc: float = 1.0 - 0.12 * lift
			orc_shadow.scale = Vector2(0.95 * ssc, 0.62 * ssc)
			orc_shadow.modulate.a = 0.85 - 0.3 * lift
			orc_shadow.visible = not swimming
		if swimming:
			if orc_frames_sprite.animation != &"swim":
				orc_frames_sprite.play(&"swim")
			orc_frames_sprite.speed_scale = 0.75 + 0.45 * move_amt
		elif move_amt > 0.05:
			if orc_frames_sprite.animation != &"walk":
				orc_frames_sprite.play(&"walk")
			orc_frames_sprite.speed_scale = 0.45 + 0.85 * move_amt
		else:
			if orc_frames_sprite.animation != &"walk":
				orc_frames_sprite.play(&"walk")
			orc_frames_sprite.speed_scale = 0.0
			orc_frames_sprite.frame = 0
		if orc_foam != null:
			orc_foam.visible = swimming
			if swimming:
				orc_foam.position = Vector2(0, 14.0 + sin(t * 5.3 + seed) * 2.0)
				var fscale: float = 0.85 + 0.07 * sin(t * 7.0 + seed)
				orc_foam.scale = Vector2(fscale, 0.85)

	if orc_puppet != null:
		# Кукла-орк: поза считается от фазы скорости/воды в orc_puppet.gd.
		var sink_p: float = 42.0 if swimming else 0.0
		orc_puppet.position = Vector2(0, bob + sink_p)
		var sx: float = -0.58 if face < 0 else 0.58
		orc_puppet.scale = Vector2(sx, 0.58)
		orc_puppet.call("set_pose", delta, move_amt, swimming)

	if orc_sprite != null:
		# Спрайт-орк: walk на земле (на месте — первый кадр), swim в воде всегда.
		var sink: float = 70.0 if swimming else 0.0
		orc_sprite.offset = Vector2(0, -156.0 + bob + sink)
		orc_sprite.flip_h = face < 0
		if swimming:
			if orc_sprite.animation != &"swim":
				orc_sprite.play(&"swim")
			orc_sprite.speed_scale = 0.7 + 0.5 * move_amt
		elif move_amt > 0.05:
			if orc_sprite.animation != &"walk":
				orc_sprite.play(&"walk")
			orc_sprite.speed_scale = 0.55 + 0.75 * move_amt
		else:
			if orc_sprite.animation != &"walk":
				orc_sprite.play(&"walk")
			orc_sprite.speed_scale = 0.0
			orc_sprite.frame = 0

	if hero != null:
		# Скорость ходьбы/полёта/прыжков — от реального движения по карте.
		hero.set("move_amount", move_amt * 1.6)
		if char_id != "ork":
			hero.set("swimming", swimming)
		# Направление по карте — из фактического сдвига позиции за кадр
		# (узел двигает main.gd), а не только по знаку face влево/вправо.
		var pos_delta := Vector2.ZERO
		if not _pos_init:
			_prev_pos = position
			_pos_init = true
		else:
			pos_delta = position - _prev_pos
			_prev_pos = position
		var moving_on_map: bool = pos_delta.length() > 0.05 and move_amt > 0.05
		if char_id == "fairy" and pos_delta.length() > 0.05:
			# Знак «+»: камера SubViewport смотрит с -Z, поэтому экранное
			# вправо — это -X мира; с минусом фея летела спиной вперёд влево/вправо.
			_fairy_heading_yaw = atan2(pos_delta.x, pos_delta.y)
		elif (char_id == "elf" or char_id == "ork" or char_id == "mermaid") and pos_delta.length() > 0.05:
			# Эльф и орк, как фея, разворачиваются по вектору движения: иначе
			# боком идут влево/вправо и спиной — вверх карты.
			_hero_heading_yaw = atan2(pos_delta.x, pos_delta.y)
		# Прочие герои: морда к камере с лёгким разворотом в сторону движения.
		# Фея в движении разворачивается лицом по вектору полёта, иначе на
		# вертикальных отрезках летит спиной вперёд; на месте — снова к камере.
		var target_yaw: float = 0.32 if face < 0 else -0.32
		if char_id == "fairy":
			target_yaw = _fairy_heading_yaw if (moving_on_map or move_amt > 0.25) else (0.5 if face < 0 else -0.5)
		elif char_id == "elf" or char_id == "ork" or char_id == "mermaid":
			target_yaw = _hero_heading_yaw if (moving_on_map or move_amt > 0.25) else (0.32 if face < 0 else -0.32)
		var target_wrap_x: float = 0.0
		var target_wrap_y: float = 0.0
		if swimming and char_id != "fairy":
			# Плавание показываем в профиль: тело лежит поперёк кадра,
			# голова — в сторону движения, хвост/ноги остаются в кадре.
			target_yaw = 1.35 if face < 0 else -1.35
			target_wrap_x = -1.55 * float(face)
			target_wrap_y = 0.75
		hero_yaw = lerp_angle(hero_yaw, target_yaw, minf(1.0, delta * 7.0))
		hero_wrap_x = lerpf(hero_wrap_x, target_wrap_x, minf(1.0, delta * 5.0))
		hero_wrap_y = lerpf(hero_wrap_y, target_wrap_y, minf(1.0, delta * 5.0))
		# В воде человекоподобные герои и орк ложатся плавать; русалка и фея
		# ориентируются внутри своих скриптов.
		var target_pitch: float = 0.0
		if swimming and (char_id == "ork" or char_id == "elf"):
			target_pitch = -1.05
		hero_pitch = lerpf(hero_pitch, target_pitch, minf(1.0, delta * 5.0))
		if hero_wrap != null:
			hero_wrap.rotation = Vector3(hero_pitch, hero_yaw, 0.0)
			hero_wrap.position = Vector3(hero_wrap_x, hero_wrap_y, 0.0)
		sprite.flip_h = false
	else:
		sprite.flip_h = face < 0
