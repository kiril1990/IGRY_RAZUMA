extends Node2D
## 2D кукла-орк со скелетом (v2): кадр f0 спрайт-листа разрезан на 10 частей —
## торс, голова, плечи+предплечья, бёдра+голени. Пивоты во всех суставах,
## корни конечностей с перекрытиями под торсом. Ходьба/плавание — процедура
## от фазы: колени подгибаются в переносе ноги, локти держат сгиб, голова
## качается в противофазе. Пиксели — исходный арт ИИ 1:1, без перерисовок.

const PART_DIR := "res://assets/models/orc/parts/"
const HIP := Vector2(125, 168)
const BODY_POS := Vector2(19, -104)
const FAR_HIP := Vector2(158, 168)
const FAR_KNEE := Vector2(172, 208)
const NEAR_HIP := Vector2(92, 168)
const NEAR_KNEE := Vector2(78, 206)
const NECK := Vector2(128, 62)
const FAR_SHOULDER := Vector2(178, 82)
const FAR_ELBOW := Vector2(194, 118)
const NEAR_SHOULDER := Vector2(62, 78)
const NEAR_ELBOW := Vector2(42, 116)

var _body: Node2D
var _shadow: Sprite2D
var _far_thigh: Node2D
var _far_shin: Node2D
var _near_thigh: Node2D
var _near_shin: Node2D
var _torso: Node2D
var _head: Node2D
var _far_upper: Node2D
var _far_forearm: Node2D
var _near_upper: Node2D
var _near_forearm: Node2D
var _walk_phase: float = 0.0
var _swim_phase: float = 0.0
var _amount: float = 0.0
var _swim_amt: float = 0.0
var _time: float = 0.0


func _make_shadow() -> void:
	_shadow = Sprite2D.new()
	var img := Image.create(128, 32, false, Image.FORMAT_RGBA8)
	for y in range(32):
		for x in range(128):
			var dx: float = float(x - 64) / 62.0
			var dy: float = float(y - 16) / 14.0
			var d: float = dx * dx + dy * dy
			var a: float = clampf(1.0 - d, 0.0, 1.0)
			img.set_pixel(x, y, Color(0, 0, 0, a * a * 0.85))
	_shadow.texture = ImageTexture.create_from_image(img)
	_shadow.position = Vector2(0, 3)
	_shadow.scale = Vector2(1.3, 1.3)
	_shadow.z_index = -5
	add_child(_shadow)


func _limb(parent: Node2D, part_name: String, joint: Vector2, pos: Vector2, z: int) -> Node2D:
	var pivot := Node2D.new()
	pivot.position = pos
	pivot.z_index = z
	var spr := Sprite2D.new()
	spr.texture = load(PART_DIR + part_name + ".png") as Texture2D
	spr.centered = false
	spr.position = -joint
	pivot.add_child(spr)
	parent.add_child(pivot)
	return pivot


func _ready() -> void:
	_make_shadow()
	_body = Node2D.new()
	_body.position = BODY_POS
	add_child(_body)
	_far_thigh = _limb(_body, "far_thigh", FAR_HIP, FAR_HIP - HIP, 0)
	_far_shin = _limb(_far_thigh, "far_shin", FAR_KNEE, FAR_KNEE - FAR_HIP, 0)
	_near_thigh = _limb(_body, "near_thigh", NEAR_HIP, NEAR_HIP - HIP, 1)
	_near_shin = _limb(_near_thigh, "near_shin", NEAR_KNEE, NEAR_KNEE - NEAR_HIP, 0)
	_torso = _limb(_body, "torso", HIP, Vector2.ZERO, 2)
	_head = _limb(_torso, "head", NECK, NECK - HIP, 1)
	_far_upper = _limb(_body, "far_upper", FAR_SHOULDER, FAR_SHOULDER - HIP, 3)
	_far_forearm = _limb(_far_upper, "far_forearm", FAR_ELBOW, FAR_ELBOW - FAR_SHOULDER, 0)
	_near_upper = _limb(_body, "near_upper", NEAR_SHOULDER, NEAR_SHOULDER - HIP, 4)
	_near_forearm = _limb(_near_upper, "near_forearm", NEAR_ELBOW, NEAR_ELBOW - NEAR_SHOULDER, 0)


## moving: 0..1 интенсивность движения по земле; swimming: в воде.
func set_pose(delta: float, moving: float, swimming: bool) -> void:
	if _body == null:
		return
	_time += delta
	var k_amount: float = 1.0 - exp(-7.0 * delta)
	_amount = lerpf(_amount, clampf(moving, 0.0, 1.0), k_amount)
	var k_swim: float = 1.0 - exp(-5.0 * delta)
	_swim_amt = lerpf(_swim_amt, 1.0 if swimming else 0.0, k_swim)
	if _amount > 0.02:
		_walk_phase += delta * (5.0 + 6.0 * _amount)
	_swim_phase += delta * 5.2

	var s: float = _swim_amt
	var amt: float = _amount * (1.0 - s)
	var wp: float = _walk_phase
	var sp: float = _swim_phase

	# Ходьба: бедро качается, голень подгибается в переносе (колено вперёд —
	# обратный знак), предплечье держит сгиб в локте.
	var w_nthigh: float = -0.26 * sin(wp) * amt
	var w_nknee: float = (0.08 + 0.55 * pow(maxf(cos(wp), 0.0), 1.5)) * amt
	var w_fthigh: float = -0.26 * sin(wp + PI) * amt
	var w_fknee: float = (0.08 + 0.55 * pow(maxf(cos(wp + PI), 0.0), 1.5)) * amt
	var w_nsh: float = -0.26 * sin(wp + PI) * amt
	var w_nel: float = -(0.15 + 0.30 * maxf(sin(wp + PI - 0.6), 0.0)) * amt
	var w_fsh: float = -0.22 * sin(wp) * amt
	var w_fel: float = -(0.15 + 0.30 * maxf(sin(wp - 0.6), 0.0)) * amt
	var w_torso: float = 0.03 * sin(wp) * amt
	var w_head: float = 0.05 * sin(wp * 2.0 + 0.6) * amt + 0.02 * sin(_time * 0.7) * (1.0 - amt)

	# Плавание: наклон корпуса, гребки с подгибом локтя, ноги «велосипедом».
	var s_nthigh: float = 0.20 * sin(sp * 2.0)
	var s_nknee: float = 0.45 + 0.30 * sin(sp * 2.0 + 1.2)
	var s_fthigh: float = 0.20 * sin(sp * 2.0 + PI)
	var s_fknee: float = 0.45 + 0.30 * sin(sp * 2.0 + PI + 1.2)
	var s_nsh: float = 0.75 * sin(sp)
	var s_nel: float = -(0.35 + 0.35 * maxf(sin(sp + 0.8), 0.0))
	var s_fsh: float = 0.75 * sin(sp + PI)
	var s_fel: float = -(0.35 + 0.35 * maxf(sin(sp + PI + 0.8), 0.0))
	var s_torso: float = -0.10
	var s_head: float = -0.22 + 0.05 * sin(sp * 2.0)

	_near_thigh.rotation = lerpf(w_nthigh, s_nthigh, s)
	_near_shin.rotation = lerpf(w_nknee, s_nknee, s)
	_far_thigh.rotation = lerpf(w_fthigh, s_fthigh, s)
	_far_shin.rotation = lerpf(w_fknee, s_fknee, s)
	_near_upper.rotation = lerpf(w_nsh, s_nsh, s)
	_near_forearm.rotation = lerpf(w_nel, s_nel, s)
	_far_upper.rotation = lerpf(w_fsh, s_fsh, s)
	_far_forearm.rotation = lerpf(w_fel, s_fel, s)
	_torso.rotation = lerpf(w_torso, s_torso, s)
	_head.rotation = lerpf(w_head, s_head, s)

	_body.rotation = lerpf(0.02 * sin(wp) * amt, 0.55, s)
	var bob: float = -3.5 * absf(sin(wp)) * amt
	bob += sin(_time * 2.0) * 1.1 * (1.0 - amt) * (1.0 - s)
	bob += (2.0 * sin(sp * 2.0) + 8.0) * s
	_body.position = BODY_POS + Vector2(0, bob)

	var breath: float = 1.0 + 0.012 * sin(_time * 2.2) * (1.0 - amt) * (1.0 - s)
	_torso.scale = Vector2(breath, breath)

	if _shadow != null:
		var lift: float = absf(sin(wp)) * amt
		var shs: float = 1.3 * (1.0 - 0.15 * lift)
		_shadow.scale = Vector2(shs, shs)
		_shadow.modulate.a = (1.0 - s) * (0.9 - 0.35 * lift)
