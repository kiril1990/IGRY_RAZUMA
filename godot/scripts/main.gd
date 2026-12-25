extends Node2D
## «Игры разума» — порт веб-версии на Godot 4 (Android).
## Мир 2400x5200, 5 зон, камни 1-150, ходьба джойстиком/WASD, кубик -> камень назначения.

const WORLD_W := 2400.0
const WORLD_H := 5200.0
const ZONE_H := 1040.0
const ZONE_NAMES := [
	"Пустыня забвения", "Горы стиснения", "Пещера страсти",
	"Море удовольствия", "Пучина разврата"
]
const ZONE_COLORS := [
	Color("#dcb26e"), Color("#7e93a8"), Color("#382f42"),
	Color("#d9bd85"), Color("#2a1550")
]
const SPEED_MOD := {"ork": 0.97, "elf": 1.06, "fairy": 1.09, "mermaid": 0.78}
const PlayerScript := preload("res://scripts/player.gd")

var stones: Array = []
var camp := Vector2.ZERO
var pyr := Vector2.ZERO
var traps: Dictionary = {}
var players: Array = []
var current: int = 0
var cam_center := Vector2.ZERO
var zoom: float = 1.15
var pending_pos: int = -1
var pending_silent: bool = false
var started: bool = false
var cam_init: bool = false

var joy_active: bool = false
var joy_index: int = -1
var joy_origin := Vector2.ZERO
var joy_vec := Vector2.ZERO

var font: Font
var rng := RandomNumberGenerator.new()


func _ready() -> void:
	rng.randomize()
	font = ThemeDB.fallback_font
	_build_stones()
	camp = _camp_point()
	pyr = camp + Vector2(0, -110)
	for b in range(0, 150, 20):
		traps[b + rng.randi_range(1, 20)] = true
	$UILayer.start_pressed.connect(_on_start)
	$UILayer.dice_pressed.connect(_on_dice)
	$UILayer.modal_choice.connect(_on_modal_choice)
	$UILayer.back_to_setup.connect(_back_to_setup)
	cam_center = camp


func zone_top(zi: int) -> float:
	return float(4 - zi) * ZONE_H


func zone_index_at(y: float) -> int:
	return clampi(int(floor((WORLD_H - y) / ZONE_H)), 0, 4)


func shore_y(x: float) -> float:
	return zone_top(3) + ZONE_H * 0.70 + sin(x * 0.008) * 22.0 + sin(x * 0.021) * 8.0


func in_water_at(x: float, y: float) -> bool:
	return zone_index_at(y) == 3 and y < shore_y(x)


func _build_stones() -> void:
	stones.clear()
	var row_frac := [0.10, 0.30, 0.50, 0.70, 0.88]
	var col_frac := [0.10, 0.26, 0.42, 0.58, 0.74, 0.90]
	for zi in range(5):
		var bot: float = zone_top(zi) + ZONE_H
		for r in range(5):
			var y: float = bot - row_frac[r] * ZONE_H
			var xs: Array = []
			for f in col_frac:
				xs.append(f * WORLD_W)
			if r % 2 == 1:
				xs.reverse()
			for x in xs:
				var idx: int = stones.size()
				stones.append(Vector2(
					clampf(x + cos(float(idx) * 2.1) * 18.0, 90.0, WORLD_W - 90.0),
					clampf(y + sin(float(idx) * 1.9) * 14.0, 80.0, WORLD_H - 80.0)))


func _camp_point() -> Vector2:
	var s1: Vector2 = stones[0]
	return Vector2(clampf(s1.x - 120.0, 110.0, WORLD_W - 110.0),
		clampf(s1.y - 40.0, 120.0, WORLD_H - 120.0))


func cell_kind(pos: int) -> String:
	if pos == 150:
		return "finish"
	if traps.has(pos):
		return "trap"
	if pos % 10 == 8:
		return "choice"
	if pos % 5 == 0:
		return "task"
	return "move"


func _on_start(configs: Array) -> void:
	started = true
	pending_pos = -1
	pending_silent = false
	for old in players:
		var old_node: Node2D = old["node"]
		if is_instance_valid(old_node):
			old_node.free()
	players.clear()
	var offs := [Vector2(-78, 46), Vector2(78, 54), Vector2(-104, -16), Vector2(104, -8)]
	for i in range(configs.size()):
		var cfg: Dictionary = configs[i]
		var node := Node2D.new()
		node.set_script(PlayerScript)
		var spr := Sprite2D.new()
		spr.name = "Sprite"
		node.add_child(spr)
		add_child(node)
		node.position = camp + offs[i % offs.size()] + Vector2(rng.randf_range(-6, 6), rng.randf_range(-6, 6))
		node.set_character(String(cfg["char"]))
		if String(cfg["char"]) == "ork":
			node.setup_orc_view()
		players.append({
			"node": node, "name": String(cfg["name"]),
			"char": String(cfg["char"]), "pos": 0, "face": 1,
		})
	current = 0
	cam_center = (players[0]["node"] as Node2D).position
	cam_init = true
	$UILayer.show_hud(true)
	$UILayer.set_dice_roll(0)
	_refresh_hud()


func _refresh_hud() -> void:
	if players.is_empty():
		return
	$UILayer.set_players_status(players, current)
	$UILayer.set_dice_enabled(pending_pos <= 0)


func _roll_dice() -> int:
	var weights := [10, 28, 28, 16, 10, 8]
	var total := 0
	for w in weights:
		total += w
	var r: int = rng.randi_range(1, total)
	var acc := 0
	for i in range(6):
		acc += weights[i]
		if r <= acc:
			return i + 1
	return 3


func _on_dice() -> void:
	if not started or pending_pos > 0 or players.is_empty():
		return
	var p: Dictionary = players[current]
	var roll: int = _roll_dice()
	var dest: int = int(p["pos"]) + roll
	if dest > 150:
		dest = 150 - (dest - 150)
	pending_pos = dest
	pending_silent = false
	$UILayer.animate_dice_roll(roll)
	$UILayer.set_dice_enabled(false)
	$UILayer.set_hint("Выпало %d · камень %d — идите к нему пешком" % [roll, dest])


func _advance_turn() -> void:
	pending_pos = -1
	pending_silent = false
	current = (current + 1) % players.size()
	_refresh_hud()
	$UILayer.set_hint("Ход игрока %s — идите джойстиком слева, кубик внизу." % String(players[current]["name"]))


func _back_to_setup() -> void:
	started = false
	pending_pos = -1
	pending_silent = false
	joy_index = -1
	joy_active = false
	joy_vec = Vector2.ZERO
	$UILayer.set_joystick(Vector2.ZERO, Vector2.ZERO, false)
	for p in players:
		(p["node"] as Node2D).hide()
	current = 0
	cam_center = camp
	cam_init = true
	queue_redraw()


func _on_modal_choice(choice: String) -> void:
	var p: Dictionary = players[current]
	if choice == "task_done" or choice == "skip":
		p["pos"] = pending_pos
		_advance_turn()
	elif choice == "task_now":
		$UILayer.show_event("task", pending_pos, String(p["char"]))
	elif choice == "trap_back":
		var prev_task: int = (pending_pos - 1) / 5 * 5
		var dest: int = maxi(0, prev_task - rng.randi_range(2, 3))
		pending_pos = dest
		pending_silent = true
	elif choice == "finish":
		p["pos"] = 150
		_advance_turn()


func _check_arrival() -> void:
	if pending_pos <= 0 or players.is_empty():
		return
	var p: Dictionary = players[current]
	var node: Node2D = p["node"]
	var target: Vector2 = stones[pending_pos - 1]
	if node.position.distance_to(target) > 54.0:
		return
	if pending_silent:
		p["pos"] = pending_pos
		_advance_turn()
		return
	var kind: String = cell_kind(pending_pos)
	if kind == "move":
		p["pos"] = pending_pos
		_advance_turn()
	else:
		$UILayer.show_event(kind, pending_pos, String(p["char"]))


func _input(event: InputEvent) -> void:
	if event is InputEventScreenTouch:
		var t := event as InputEventScreenTouch
		var vp: Vector2 = get_viewport_rect().size
		var in_top_bar: bool = t.position.y < 84.0
		var in_bottom_bar: bool = t.position.y > vp.y - 118.0
		if t.pressed and not in_top_bar and not in_bottom_bar and t.position.x < vp.x * 0.45 and joy_index == -1:
			joy_index = t.index
			joy_origin = t.position
			joy_active = true
			joy_vec = Vector2.ZERO
		elif not t.pressed and t.index == joy_index:
			joy_index = -1
			joy_active = false
			joy_vec = Vector2.ZERO
			$UILayer.set_joystick(Vector2.ZERO, Vector2.ZERO, false)
	elif event is InputEventScreenDrag:
		var d := event as InputEventScreenDrag
		if d.index == joy_index:
			joy_vec = (d.position - joy_origin) / 60.0
			if joy_vec.length() > 1.0:
				joy_vec = joy_vec.normalized()
			$UILayer.set_joystick(joy_origin, joy_vec, true)


func _input_vector() -> Vector2:
	var v := joy_vec
	if Input.is_physical_key_pressed(KEY_A) or Input.is_physical_key_pressed(KEY_LEFT):
		v.x -= 1.0
	if Input.is_physical_key_pressed(KEY_D) or Input.is_physical_key_pressed(KEY_RIGHT):
		v.x += 1.0
	if Input.is_physical_key_pressed(KEY_W) or Input.is_physical_key_pressed(KEY_UP):
		v.y -= 1.0
	if Input.is_physical_key_pressed(KEY_S) or Input.is_physical_key_pressed(KEY_DOWN):
		v.y += 1.0
	if v.length() > 1.0:
		v = v.normalized()
	return v


func _collides(x: float, y: float) -> bool:
	if x < 26.0 or x > WORLD_W - 26.0 or y < 26.0 or y > WORLD_H - 26.0:
		return true
	var circles := [
		[pyr.x, pyr.y, 72.0],
		[pyr.x - 62.0, pyr.y + 42.0, 12.0], [pyr.x + 62.0, pyr.y + 42.0, 12.0],
	]
	for c in circles:
		var dx: float = c[0] - x
		var dy: float = c[1] - y
		var rr: float = c[2] + 16.0
		if dx * dx + dy * dy < rr * rr:
			return true
	return false


func _hero_speed(p: Dictionary) -> float:
	var node: Node2D = p["node"]
	var cid: String = String(p["char"])
	var s: float = 338.0 * float(SPEED_MOD.get(cid, 1.0))
	if zone_index_at(node.position.y) == 3 and in_water_at(node.position.x, node.position.y):
		if cid == "mermaid":
			s *= 1.38
		elif cid == "fairy":
			s *= 1.0
		else:
			var depth: float = shore_y(node.position.x) - node.position.y
			s *= maxf(0.62, 0.92 - depth / 900.0 * 0.3)
	if zone_index_at(node.position.y) == 2:
		s *= 0.96
	if zone_index_at(node.position.y) == 4:
		s *= 0.93
	return s


func _process(delta: float) -> void:
	var goal: Vector2 = camp
	if not players.is_empty():
		goal = (players[current]["node"] as Node2D).position
	if not cam_init:
		cam_center = goal
		cam_init = true
	else:
		cam_center = cam_center.lerp(goal, minf(1.0, delta * 6.0))

	var vp: Vector2 = get_viewport_rect().size
	zoom = clampf(vp.x / 850.0, 0.6, 1.5)
	var view_size: Vector2 = vp / zoom
	var render_center: Vector2 = cam_center
	var half_view: Vector2 = view_size * 0.5
	if view_size.x >= WORLD_W:
		render_center.x = WORLD_W * 0.5
	else:
		render_center.x = clampf(render_center.x, half_view.x, WORLD_W - half_view.x)
	if view_size.y >= WORLD_H:
		render_center.y = WORLD_H * 0.5
	else:
		render_center.y = clampf(render_center.y, half_view.y, WORLD_H - half_view.y)
	transform = Transform2D(0.0, Vector2(zoom, zoom), 0.0, vp * 0.5 - render_center * zoom)

	if started and not players.is_empty() and pending_pos != -2:
		var p: Dictionary = players[current]
		var node: Node2D = p["node"]
		var v: Vector2 = _input_vector()
		var moved: float = 0.0
		if v.length() > 0.14:
			var sp: float = _hero_speed(p)
			var nx: float = node.position.x + v.x * sp * delta
			if not _collides(nx, node.position.y):
				moved += absf(nx - node.position.x)
				node.position.x = nx
			var ny: float = node.position.y + v.y * sp * delta
			if not _collides(node.position.x, ny):
				moved += absf(ny - node.position.y)
				node.position.y = ny
			if absf(v.x) > 0.12:
				p["face"] = -1 if v.x < 0.0 else 1
		node.phase += moved * 0.052
		node.move_amt = lerpf(node.move_amt, 1.0 if moved > 0.01 else 0.0, minf(1.0, delta * 9.0))
		node.face = int(p["face"])
		node.swimming = in_water_at(node.position.x, node.position.y) and String(p["char"]) != "fairy"
		_check_arrival()
	queue_redraw()


func _draw() -> void:
	# Зоны (несколько полос — мягкий градиент, как на вебе)
	for zi in range(5):
		var top: float = zone_top(zi)
		var c0: Color = ZONE_COLORS[zi]
		var c1: Color = c0.darkened(0.22)
		if zi == 3:
			c1 = Color("#2c7ea8")
		var bands := 10
		for b in range(bands):
			var f: float = float(b) / float(bands)
			draw_rect(Rect2(0, top + ZONE_H * f, WORLD_W, ZONE_H / float(bands) + 1.0),
				c0.lerp(c1, f))
	# Море: вода поверх песка до линии берега
	var top3: float = zone_top(3) - 30.0
	var pts := PackedVector2Array()
	pts.append(Vector2(-40, top3))
	pts.append(Vector2(WORLD_W + 40, top3))
	var x: float = WORLD_W + 40.0
	while x >= -40.0:
		pts.append(Vector2(x, shore_y(x) + sin(x * 0.02 + Time.get_ticks_msec() / 1000.0 * 1.5) * 3.0))
		x -= 60.0
	draw_colored_polygon(pts, Color(0.10, 0.45, 0.68, 0.42))
	# Тропа лагерь -> камни
	var t: float = Time.get_ticks_msec() / 1000.0
	var prev: Vector2 = camp
	for i in range(stones.size()):
		var sp2: Vector2 = stones[i]
		draw_line(prev, sp2, Color(0.55, 0.42, 0.28, 0.35), 15.0)
		prev = sp2
	# Пирамида у старта
	_draw_pyramid(pyr + Vector2(0, 6), t)
	# Камни
	for i in range(stones.size()):
		_draw_stone(i, stones[i], t)


func _draw_pyramid(base: Vector2, _t: float) -> void:
	var W2: float = 135.0
	var H: float = 190.0
	var apex := base + Vector2(-16, -H)
	var bl := base + Vector2(-W2, 0)
	var br := base + Vector2(W2, 0)
	var bc := base + Vector2(26, 0)
	draw_colored_polygon(PackedVector2Array([apex, bl, bc]), Color("#d9ae66"))
	draw_colored_polygon(PackedVector2Array([apex, bc, br]), Color("#a87c3e"))
	for i in range(1, 6):
		var f: float = float(i) / 6.0
		draw_line(apex.lerp(bl, f), apex.lerp(bc, f), Color(0.43, 0.31, 0.14, 0.4), 1.6)
		draw_line(apex.lerp(bc, f), apex.lerp(br, f), Color(0.43, 0.31, 0.14, 0.4), 1.6)
	# Вход
	var door := PackedVector2Array([
		base + Vector2(-20, 0), base + Vector2(-14, -52),
		base + Vector2(14, -52), base + Vector2(20, 0)])
	draw_colored_polygon(door, Color("#241608"))
	draw_rect(Rect2(base.x - 13, base.y - 10, 26, 8), Color(1.0, 0.66, 0.31, 0.35))
	draw_line(base + Vector2(-19, -58), base + Vector2(19, -58), Color("#f0d296"), 2.0)
	draw_rect(Rect2(base.x - 38, base.y + 4, 76, 5), Color("#b98d4c"))
	# Золотая верхушка
	draw_colored_polygon(PackedVector2Array([
		apex + Vector2(-11, 16), apex + Vector2(0, -2), apex + Vector2(11, 16)]), Color("#e9c85e"))


func _draw_stone(i: int, pos: Vector2, t: float) -> void:
	var n: int = i + 1
	var kind: String = cell_kind(n)
	var zi: int = clampi(i / 30, 0, 4)
	var fill: Color = Color("#e8d9b0").lerp(Color("#b9c6d8"), float(zi) / 4.0)
	draw_circle(pos + Vector2(3, 12), 30.0, Color(0.06, 0.03, 0.02, 0.35))
	draw_circle(pos, 27.0, fill)
	var ring: Color = Color(0.25, 0.16, 0.05, 0.7)
	if kind == "task":
		ring = Color("#e03c3c")
	elif kind == "choice":
		ring = Color("#101018")
	elif kind == "trap":
		ring = Color("#2ea043")
	draw_arc(pos, 30.0, 0.0, TAU, 40, ring, 3.5)
	if n == pending_pos:
		var ph: float = fmod(t * 0.85 + float(i) * 0.13, 1.0)
		draw_arc(pos, 30.0 + ph * 46.0, 0.0, TAU, 40, Color(0.96, 0.78, 0.43, 1.0 - ph), 4.0)
		draw_line(pos + Vector2(0, -24), pos + Vector2(0, -190), Color(1.0, 0.82, 0.35, 0.35), 10.0)
	var label: String = str(n)
	draw_string(font, pos + Vector2(0, 7), label, HORIZONTAL_ALIGNMENT_CENTER, -1, 21, Color(0.16, 0.10, 0.04))
