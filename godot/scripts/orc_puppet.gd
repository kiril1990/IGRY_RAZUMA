extends Node2D
## 2D кукла-орк со скелетом: кадр f0 спрайт-листа разрезан на 5 частей
## (торс с головой, 2 руки, 2 ноги), у каждой — пивот в суставе.
## Ходьба и плавание считаются процедурой от фазы — в отличие от ИИ-кадров
## листа, аксессуары не пропадают между кадрами и картинка не скачет:
## наплечник/ремни всегда на месте, рук всегда ровно две.

const PART_DIR := "res://assets/models/orc/parts/"
const HIP := Vector2(125, 168)
## Таз в координатах ячейки 360x340 относительно якоря (180, 326).
const BODY_POS := Vector2(19, -104)
const JOINTS := {
	"far_leg": Vector2(158, 168),
	"near_leg": Vector2(92, 168),
	"torso": Vector2(125, 168),
	"far_arm": Vector2(178, 82),
	"near_arm": Vector2(62, 78),
}
const ORDER := ["far_leg", "near_leg", "torso", "far_arm", "near_arm"]

var _body: Node2D
var _pivots: Dictionary = {}
var _walk_phase: float = 0.0
var _swim_phase: float = 0.0
var _amount: float = 0.0
var _swim_amt: float = 0.0
var _time: float = 0.0


func _ready() -> void:
	_body = Node2D.new()
	_body.position = BODY_POS
	add_child(_body)
	var zi := 0
	for part_name in ORDER:
		var joint: Vector2 = JOINTS[part_name]
		var pivot := Node2D.new()
		pivot.position = joint - HIP
		pivot.z_index = zi
		zi += 1
		var spr := Sprite2D.new()
		spr.texture = load(PART_DIR + String(part_name) + ".png") as Texture2D
		spr.centered = false
		spr.position = -joint
		pivot.add_child(spr)
		_body.add_child(pivot)
		_pivots[part_name] = pivot


func _set_rot(part_name: String, angle: float) -> void:
	(_pivots[part_name] as Node2D).rotation = angle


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

	# Ходьба: ноги в противофазе, руки против одноимённой ноги.
	var w_near_leg: float = 0.35 * sin(wp) * amt
	var w_far_leg: float = -0.35 * sin(wp) * amt
	var w_near_arm: float = -0.28 * sin(wp) * amt
	var w_far_arm: float = 0.21 * sin(wp) * amt
	var w_torso: float = 0.035 * sin(wp) * amt

	# Плавание: корпус наклонён вперёд, гребки руками попеременно (±42°),
	# ноги работают «велосипедом». Полного круга рукой нет — лицо не закрывается.
	var s_near_arm: float = 0.73 * sin(sp)
	var s_far_arm: float = 0.73 * sin(sp + PI)
	var s_near_leg: float = 0.26 * sin(sp * 2.0)
	var s_far_leg: float = 0.26 * sin(sp * 2.0 + PI)
	var s_torso: float = -0.12

	_set_rot("near_leg", lerpf(w_near_leg, s_near_leg, s))
	_set_rot("far_leg", lerpf(w_far_leg, s_far_leg, s))
	_set_rot("near_arm", lerpf(w_near_arm, s_near_arm, s))
	_set_rot("far_arm", lerpf(w_far_arm, s_far_arm, s))
	_set_rot("torso", lerpf(w_torso, s_torso, s))

	_body.rotation = lerpf(0.0, 0.66, s)
	var bob: float = -3.0 * absf(sin(wp)) * amt
	bob += sin(_time * 2.0) * 1.1 * (1.0 - amt) * (1.0 - s)
	bob += 2.0 * sin(sp * 2.0) * s + 8.0 * s
	_body.position = BODY_POS + Vector2(0, bob)
