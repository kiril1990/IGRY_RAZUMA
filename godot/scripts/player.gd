extends Node2D
## Персонаж на карте: живой 3D-персонаж в SubViewport (своё 3D-окно со светом
## и камерой) поверх 2D-мира. Орк — orc_barbarian.gd, остальные — hero3d.gd:
## эльф ходит, фея летает, русалка прыгает/плавает.

const ORC_SCRIPT = preload("res://scripts/orc_barbarian.gd")
const HERO_SCRIPT = preload("res://scripts/hero3d.gd")
const GLB_HERO_SCRIPT = preload("res://scripts/glb_hero.gd")
## Пилот готовой GLB-модели феи (Pengcut, CC BY). Если файла нет — процедурная фея.
const FAIRY_GLB_PATH := "res://assets/models/fairy.glb"
## Пилот эльфа, сгенерированного из нашего портрета (рельеф + риг + клипы Pengcut).
const ELF_GLB_PATH := "res://assets/models/elf.glb"

var phase: float = 0.0
var move_amt: float = 0.0
var face: int = 1
var char_id: String = "ork"
var seed: float = 0.0
var swimming: bool = false

var hero: Node3D = null
var hero_wrap: Node3D = null
var hero_yaw: float = -0.3
var hero_pitch: float = 0.0
var hero_wrap_x: float = 0.0
var hero_wrap_y: float = 0.0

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
func setup_3d_view(cid: String) -> void:
	char_id = cid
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
	if cid == "ork":
		hero.set_script(ORC_SCRIPT)
	elif cid == "fairy" and ResourceLoader.exists(FAIRY_GLB_PATH):
		hero.set_script(GLB_HERO_SCRIPT)
		hero.set("species", cid)
	elif cid == "elf" and ResourceLoader.exists(ELF_GLB_PATH):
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

	if hero != null:
		# Скорость ходьбы/полёта/прыжков — от реального движения по карте.
		hero.set("move_amount", move_amt * 1.6)
		if char_id != "ork":
			hero.set("swimming", swimming)
		# Морда всегда к камере (лёгкий разворот в сторону движения), спиной не стоят.
		var target_yaw: float = 0.32 if face < 0 else -0.32
		if char_id == "fairy":
			target_yaw = 0.5 if face < 0 else -0.5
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
