extends Node2D
## Персонаж на карте. Обычные герои — спрайт-вырезка с покачиванием.
## Орк — живой 3D-орк из orc_barbarian.gd: рендерится в SubViewport
## (своё 3D-окно со светом и камерой) и ходит по-настоящему, по скелету.

const ORC_SCRIPT = preload("res://scripts/orc_barbarian.gd")

var phase: float = 0.0
var move_amt: float = 0.0
var face: int = 1
var char_id: String = "ork"
var seed: float = 0.0
var swimming: bool = false

var orc: Node3D = null
var orc_yaw: float = -0.3
var orc_pitch: float = 0.0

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


## Включить живого 3D-орка вместо картинки (вызывается из main.gd для char == "ork").
func setup_orc_view() -> void:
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

	orc = Node3D.new()
	orc.set_script(ORC_SCRIPT)
	orc.rotation.y = orc_yaw
	vp.add_child(orc)

	var cam := Camera3D.new()
	var cam_pos := Vector3(1.15, 2.5, -3.6)
	cam.position = cam_pos
	cam.basis = Basis.looking_at((Vector3(0, 2.0, 0) - cam_pos).normalized(), Vector3.UP)
	vp.add_child(cam)
	cam.current = true

	sprite.texture = vp.get_texture()
	sprite.scale = Vector2(0.5, 0.5)
	sprite.position.y = -69.0
	sprite.flip_h = false


func _process(delta: float) -> void:
	if sprite == null:
		return
	var t: float = Time.get_ticks_msec() / 1000.0
	var bob: float = -abs(sin(phase)) * 5.0 * move_amt + sin(t * 2.0 + seed) * 1.2
	var hover: float = 0.0
	if char_id == "fairy":
		hover = -(16.0 + sin(t * 3.0 + seed) * 3.0)
	sprite.offset = Vector2(0, bob + hover)

	if orc != null:
		# Идёт только когда персонаж реально движется по карте;
		# поворачивается мордой туда, куда идёт; в воде ложится «плавать».
		orc.set("auto_walk", move_amt > 0.08)
		var target_yaw: float = 0.55 if face < 0 else -0.3
		orc_yaw = lerp_angle(orc_yaw, target_yaw, minf(1.0, delta * 7.0))
		var target_pitch: float = -1.05 if swimming else 0.0
		orc_pitch = lerpf(orc_pitch, target_pitch, minf(1.0, delta * 5.0))
		orc.rotation = Vector3(orc_pitch, orc_yaw, 0.0)
		sprite.flip_h = false
	else:
		sprite.flip_h = face < 0
