extends Node2D
## Персонаж на карте: спрайт-вырезка + покачивание при ходьбе (как веб-версия).

var phase: float = 0.0
var move_amt: float = 0.0
var face: int = 1
var char_id: String = "ork"
var seed: float = 0.0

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


func _process(_delta: float) -> void:
	if sprite == null:
		return
	var t: float = Time.get_ticks_msec() / 1000.0
	var bob: float = -abs(sin(phase)) * 5.0 * move_amt + sin(t * 2.0 + seed) * 1.2
	var hover: float = 0.0
	if char_id == "fairy":
		hover = -(16.0 + sin(t * 3.0 + seed) * 3.0)
	sprite.offset = Vector2(0, bob + hover)
	sprite.flip_h = face < 0
