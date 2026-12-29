extends Node2D
## Demo hero with two animations: walk on land, swim in water.
## Press Space to enter or leave the water. The node origin is the ground point
## between the boots; for the swim frames it is the lowest point of the body.

@export var walk_speed: float = 220.0
@export var swim_speed: float = 130.0
@export var ground_y: float = 500.0
@export var water_y: float = 560.0
@export var min_x: float = 80.0
@export var max_x: float = 1070.0

@onready var sprite: AnimatedSprite2D = $Sprite

var _in_water := false


func _ready() -> void:
	sprite.play("walk")


func _process(delta: float) -> void:
	if Input.is_action_just_pressed("swim"):
		_in_water = not _in_water
		position.y = water_y if _in_water else ground_y

	var direction := Input.get_axis("move_left", "move_right")
	var speed := swim_speed if _in_water else walk_speed
	if absf(direction) > 0.1:
		position.x = clampf(position.x + direction * speed * delta, min_x, max_x)
		sprite.flip_h = direction < 0.0

	_animate(direction)


func _animate(direction: float) -> void:
	var want := "swim" if _in_water else "walk"
	if sprite.animation != want:
		sprite.play(want)

	# In water the hero keeps stroking. On land he stands still on the first frame.
	if _in_water:
		sprite.speed_scale = 1.0
	elif absf(direction) > 0.1:
		sprite.speed_scale = 1.0
	else:
		sprite.speed_scale = 0.0
		sprite.frame = 0
