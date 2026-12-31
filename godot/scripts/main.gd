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
var props: Array = []
var creatures: Array = []
var solid_circles: Array = []


func _ready() -> void:
	rng.randomize()
	font = ThemeDB.fallback_font
	_build_stones()
	camp = _camp_point()
	pyr = Vector2(clampf(stones[0].x - 108.0, 110.0, WORLD_W - 110.0), clampf(stones[0].y - 72.0, 120.0, WORLD_H - 120.0))
	for b in range(0, 150, 20):
		traps[b + rng.randi_range(1, 20)] = true
	_build_scenery()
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
			# Верхняя зона: змейка продолжается от камня 120 справа —
			# 121 стоит над ним, счёт дальше идёт влево.
			if (r % 2 == 1) != (zi == 4):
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
		node.setup_3d_view(String(cfg["char"]))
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
	for c in solid_circles:
		var dx2: float = c[0] - x
		var dy2: float = c[1] - y
		var rr2: float = c[2] + 14.0
		if dx2 * dx2 + dy2 * dy2 < rr2 * rr2:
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
	_update_creatures(delta)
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

	# Неактивные герои не должны продолжать идти/прыгать/лететь на месте
	# после смены хода или возврата в меню.
	if not players.is_empty():
		var active_node: Node2D = null
		if started:
			active_node = players[current]["node"]
		for pl in players:
			var other_node: Node2D = pl["node"]
			if other_node != active_node:
				other_node.move_amt = lerpf(other_node.move_amt, 0.0, minf(1.0, delta * 9.0))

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



func _vgrad(rect: Rect2, c_top: Color, c_bot: Color, bands: int = 14) -> void:
	for b in range(bands):
		var f0: float = float(b) / float(bands)
		var fh: float = rect.size.y / float(bands)
		draw_rect(Rect2(rect.position.x, rect.position.y + fh * float(b), rect.size.x, fh + 1.0), c_top.lerp(c_bot, f0))


func _wave_fill(base_y: float, amp: float, wavelength: float, phase: float, bottom_y: float, col: Color) -> void:
	var pts := PackedVector2Array()
	var x: float = -40.0
	while x <= WORLD_W + 40.0:
		var y: float = base_y + sin(x / wavelength * TAU + phase) * amp + sin(x / (wavelength * 0.37) + phase * 1.7) * amp * 0.35
		pts.append(Vector2(x, y))
		x += 60.0
	pts.append(Vector2(WORLD_W + 40.0, bottom_y))
	pts.append(Vector2(-40.0, bottom_y))
	draw_colored_polygon(pts, col)


func _peak_range(base_y: float, min_h: float, max_h: float, seedv: float, col: Color) -> void:
	var pts := PackedVector2Array()
	var x: float = -40.0
	pts.append(Vector2(x, base_y))
	var i: int = 0
	while x <= WORLD_W + 40.0:
		var hh: float = min_h + _hash01(seedv + float(i) * 3.71) * (max_h - min_h)
		pts.append(Vector2(x, base_y - hh))
		x += 150.0
		i += 1
	pts.append(Vector2(WORLD_W + 40.0, base_y))
	draw_colored_polygon(pts, col)


func _sun_glow(c: Vector2, r: float) -> void:
	for i in range(4):
		var rr: float = r * (1.0 + float(i) * 0.55)
		draw_circle(c, rr, Color(1.0, 0.82, 0.45, 0.10 - float(i) * 0.02))
	draw_circle(c, r, Color(1.0, 0.95, 0.75, 0.95))


func _clouds(top_y: float, height: float, col: Color, count: int, seedv: float, t: float, speed: float) -> void:
	for i in range(count):
		var h1: float = _hash01(seedv + float(i) * 3.3)
		var h2: float = _hash01(seedv + float(i) * 7.9 + 20.0)
		var h3: float = _hash01(seedv + float(i) * 1.9 + 50.0)
		var cx: float = fposmod(h1 * (WORLD_W + 400.0) + t * speed * (0.6 + h2 * 0.7), WORLD_W + 400.0) - 200.0
		var cy: float = top_y + h2 * height
		var cw: float = 90.0 + h3 * 170.0
		_ellipse(Vector2(cx, cy), cw, cw * 0.22, col)
		_ellipse(Vector2(cx + cw * 0.4, cy + 6.0), cw * 0.62, cw * 0.18, col)


func _paint_desert(t: float) -> void:
	var top: float = zone_top(0)
	_vgrad(Rect2(0, top, WORLD_W, ZONE_H), Color("#dfae6e"), Color("#c98f4c"))
	_wave_fill(top + 150, 26.0, 1000.0, 0.7, top + 330, Color("#eebd7d"))
	_wave_fill(top + 330, 30.0, 900.0, 2.1, top + 540, Color("#e3aa5e"))
	_wave_fill(top + 540, 34.0, 800.0, 4.0, top + 760, Color("#d69c52"))
	_wave_fill(top + 760, 30.0, 850.0, 5.3, top + ZONE_H, Color("#c98f4c"))
	for i in range(36):
		var h1: float = _hash01(500.0 + float(i) * 4.3)
		var h2: float = _hash01(520.0 + float(i) * 8.1)
		var h3: float = _hash01(540.0 + float(i) * 2.9)
		var gcol: Color = Color(0.72, 0.5, 0.26, 0.10) if i % 2 == 0 else Color(1, 0.9, 0.65, 0.08)
		_ellipse(Vector2(h1 * WORLD_W, top + 120.0 + h2 * 860.0), 30.0 + h3 * 70.0, 8.0 + h3 * 14.0, gcol)
	_ellipse(Vector2(1180, top + 640), 470.0, 108.0, Color("#2e8fa3"))
	_ellipse(Vector2(1120, top + 622), 360.0, 76.0, Color(0.4, 0.75, 0.8, 0.8))


func _mountain_list() -> Array:
	# Пики горной зоны: [x, y, радиус коллизии, радиус рисунка].
	# Центры — строго между рядами и колонками камней (y 218/416/624/832 —
	# середины между рядами змейки). Прямые отрезки камень->камень идут вдоль
	# рядов и у поворотов; дистанция от центров до них 87-108 px, поэтому
	# радиусы коллизии <=68 (плюс 14 запаса игрока в _collides) оставляют
	# каждую прямую тропу свободной: минимальный просвет 13 px (проверено
	# геометрией по фактическим координатам камней с джиттером).
	# Рисунок пика крупнее коллизии, но треугольник целиком в полосе между
	# соседними рядами: апекс и основание не достают до троп (см. _paint_mountains).
	var top: float = zone_top(1)
	return [
		[432.0, top + 218.0, 60.0, 148.0], [1200.0, top + 218.0, 62.0, 158.0], [1968.0, top + 218.0, 60.0, 146.0],
		[816.0, top + 416.0, 66.0, 142.0], [1584.0, top + 416.0, 68.0, 152.0],
		[1200.0, top + 624.0, 68.0, 150.0], [1968.0, top + 624.0, 68.0, 140.0],
		[432.0, top + 832.0, 68.0, 146.0], [1200.0, top + 832.0, 68.0, 154.0], [1968.0, top + 832.0, 68.0, 138.0],
	]


func _paint_mountains(t: float) -> void:
	var top: float = zone_top(1)
	_vgrad(Rect2(0, top, WORLD_W, ZONE_H), Color("#7d7fa3"), Color("#46455f"))
	for i in range(9):
		var h1: float = _hash01(300.0 + float(i) * 5.1)
		var h2: float = _hash01(310.0 + float(i) * 9.3)
		var h3: float = _hash01(320.0 + float(i) * 2.7)
		_ellipse(Vector2(h1 * WORLD_W, top + 60.0 + h2 * 220.0), 120.0 + h3 * 160.0, 16.0 + h3 * 20.0, Color(0.9, 0.92, 1.0, 0.10))
	# Объёмные пики: грани с затенением, снежные шапки, тень у подножия.
	# Рисуем сверху вниз по экрану, чтобы нижние ряды перекрывали основания верхних.
	for m in _mountain_list():
		var cx: float = float(m[0])
		var cy: float = float(m[1])
		var r: float = float(m[2])
		var vr: float = float(m[3]) if m.size() > 3 else r * 2.2
		# Геометрия рисунка: треугольник вписан в полосу между рядами камней
		# (ряды в ±87 px от центра): основание +0.52*vr, апекс -0.50*vr.
		var half_w: float = vr * 1.30
		var base_y: float = cy + vr * 0.52
		var apex_h: float = vr * 1.02
		var lean: float = (_hash01(cx * 0.37 + cy * 0.11) - 0.5) * 56.0
		var apex := Vector2(cx + lean, base_y - apex_h)
		# Вершина не должна уходить под озеро у подножия (пик слева внизу):
		# опускаем апекс, пока он внутри эллипса озера с запасом.
		var lake_c := Vector2(560, top + 640.0)
		var guard: int = 0
		while guard < 40 and pow((apex.x - lake_c.x) / 380.0, 2.0) + pow((apex.y - lake_c.y) / 100.0, 2.0) < 1.0:
			apex.y += 8.0
			guard += 1
		var left := Vector2(cx - half_w, base_y)
		var right := Vector2(cx + half_w, base_y)
		var mid := Vector2(cx + half_w * 0.10, base_y)
		_ellipse(Vector2(cx, base_y + 8.0), half_w * 1.04, half_w * 0.13, Color(0, 0, 0, 0.18))
		_poly([left, apex, mid], Color("#46527a"))
		_poly([mid, apex, right], Color("#6d7fa8"))
		_poly([apex, mid, Vector2(cx - half_w * 0.18, base_y)], Color(0.23, 0.27, 0.42, 0.55))
		_thick_line(apex, mid, 3.0, Color(0.85, 0.90, 1.0, 0.35))
		var cap_l: Vector2 = apex.lerp(left, 0.36)
		var cap_m: Vector2 = apex.lerp(mid, 0.32) + Vector2(0, 9.0)
		var cap_r: Vector2 = apex.lerp(right, 0.36)
		_poly([apex, cap_l, cap_m, cap_r], Color(0.95, 0.97, 1.0, 0.95))
		for k in range(3):
			var scx: float = cx - half_w * 0.45 + float(k) * half_w * 0.45 + _hash01(cx + float(k) * 7.0) * 24.0
			_ellipse(Vector2(scx, base_y - 6.0), 15.0 + _hash01(cy + float(k) * 3.0) * 18.0, 7.0, Color(0.85, 0.88, 0.95, 0.18))
	# Холмы у подножий (декоративные, проходимые).
	for i in range(10):
		var hx: float = _hash01(910.0 + float(i) * 7.7) * WORLD_W
		var hy: float = top + 170.0 + _hash01(930.0 + float(i) * 5.3) * 720.0
		var hrx: float = 55.0 + _hash01(950.0 + float(i) * 3.1) * 70.0
		_ellipse(Vector2(hx, hy), hrx, hrx * 0.42, Color(0.40, 0.46, 0.64, 0.45))
		_ellipse(Vector2(hx, hy - hrx * 0.18), hrx * 0.55, hrx * 0.22, Color(0.62, 0.68, 0.85, 0.35))
	_ellipse(Vector2(560, top + 640), 370.0, 92.0, Color("#5468a8"))
	_ellipse(Vector2(520, top + 624), 260.0, 62.0, Color(0.62, 0.68, 0.9, 0.75))
	for i in range(12):
		var h1c: float = _hash01(640.0 + float(i) * 6.3)
		var h2c: float = _hash01(660.0 + float(i) * 4.1)
		var h3c: float = _hash01(680.0 + float(i) * 3.3)
		_ellipse(Vector2(h1c * WORLD_W, top + 480.0 + h2c * 480.0), 30.0 + h3c * 70.0, 8.0 + h3c * 14.0, Color(0.95, 0.96, 1.0, 0.14))
	for i in range(30):
		var h1b: float = _hash01(600.0 + float(i) * 4.7)
		var h2b: float = _hash01(620.0 + float(i) * 8.3)
		var h3b: float = _hash01(640.0 + float(i) * 3.1)
		var scol: Color = Color(0.95, 0.96, 1.0, 0.10) if i % 3 == 0 else Color(0.2, 0.2, 0.3, 0.12)
		_ellipse(Vector2(h1b * WORLD_W, top + 400.0 + h2b * 560.0), 26.0 + h3b * 60.0, 7.0 + h3b * 12.0, scol)

func _paint_cave(t: float) -> void:
	var top: float = zone_top(2)
	_vgrad(Rect2(0, top, WORLD_W, ZONE_H), Color("#241a2e"), Color("#3d2c4a"))
	_ellipse(Vector2(450, top + 520), 270.0, 310.0, Color(1.0, 0.62, 0.25, 0.10))
	_ellipse(Vector2(1950, top + 500), 270.0, 310.0, Color(1.0, 0.62, 0.25, 0.09))
	_ellipse(Vector2(1200, top + 560), 540.0, 330.0, Color(0.45, 0.5, 1.0, 0.10))
	for i in range(30):
		var h1: float = _hash01(700.0 + float(i) * 4.9)
		var h2: float = _hash01(720.0 + float(i) * 8.7)
		var h3: float = _hash01(740.0 + float(i) * 3.3)
		_ellipse(Vector2(h1 * WORLD_W, top + 500.0 + h2 * 440.0), 30.0 + h3 * 80.0, 8.0 + h3 * 16.0, Color(0.12, 0.09, 0.16, 0.16))
	_ellipse(Vector2(1200, top + 680), 630.0, 175.0, Color("#2c3f8f"))
	_ellipse(Vector2(1140, top + 656), 470.0, 128.0, Color(0.42, 0.5, 0.9, 0.8))
	for i in range(26):
		var hx: float = _hash01(800.0 + float(i) * 6.1) * WORLD_W
		var hl: float = 70.0 + _hash01(820.0 + float(i) * 9.7) * 200.0
		var hw: float = 15.0 + _hash01(840.0 + float(i) * 3.9) * 30.0
		var hcol: Color = Color("#3c2c4c").lerp(Color("#715c8c"), _hash01(860.0 + float(i) * 5.3))
		_poly([Vector2(hx - hw, top - 6.0), Vector2(hx + hw, top - 6.0), Vector2(hx, top + hl)], hcol)


func _paint_sea(t: float) -> void:
	var top: float = zone_top(3)
	_vgrad(Rect2(0, top, WORLD_W, ZONE_H), Color("#2a7fa8"), Color("#1893ad"))
	for i in range(16):
		var wy: float = top + 45.0 + float(i) * 30.0
		for j in range(6):
			var h1: float = _hash01(900.0 + float(i) * 13.0 + float(j) * 3.7)
			var wx: float = -40.0 + h1 * (WORLD_W + 80.0) + fposmod(t * 14.0, 240.0)
			if wx > WORLD_W - 60.0:
				wx -= WORLD_W + 80.0
			_thick_line(Vector2(wx, wy + sin(wx * 0.02 + t * 1.5) * 3.0), Vector2(wx + 70.0, wy + sin((wx + 70.0) * 0.02 + t * 1.5) * 3.0), 2.2, Color(1, 1, 1, 0.20))
	var shore_lim: float = shore_y(1900.0) - 14.0
	var ry: float = top + 45.0
	var ri: int = 0
	while ry < shore_lim:
		var rh: float = _hash01(950.0 + float(ri) * 4.1)
		var rlen: float = 50.0 + rh * 150.0
		_thick_line(Vector2(1900.0 - rlen * 0.5, ry), Vector2(1900.0 + rlen * 0.5, ry), 2.6, Color(1.0, 0.9, 0.6, 0.38 - rh * 0.16))
		ry += 24.0
		ri += 1
	var beach_pts := PackedVector2Array()
	var xb: float = -40.0
	while xb <= WORLD_W + 40.0:
		beach_pts.append(Vector2(xb, shore_y(xb)))
		xb += 60.0
	beach_pts.append(Vector2(WORLD_W + 40.0, top + ZONE_H))
	beach_pts.append(Vector2(-40.0, top + ZONE_H))
	draw_colored_polygon(beach_pts, Color("#ecc98f"))
	var xf: float = -40.0
	var prev_f: Vector2 = Vector2(xf, shore_y(xf) + sin(t * 1.5 + xf * 0.02) * 3.0)
	while xf <= WORLD_W + 40.0:
		var pf: Vector2 = Vector2(xf, shore_y(xf) + sin(t * 1.5 + xf * 0.02) * 3.0)
		_thick_line(prev_f, pf, 5.0, Color(1, 1, 1, 0.45))
		prev_f = pf
		xf += 60.0


func _paint_abyss(t: float) -> void:
	var top: float = zone_top(4)
	_vgrad(Rect2(0, top, WORLD_W, ZONE_H), Color("#160a33"), Color("#32135c"))
	for i in range(8):
		var h1: float = _hash01(1100.0 + float(i) * 6.3)
		var h2: float = _hash01(1120.0 + float(i) * 9.9)
		var h3: float = _hash01(1140.0 + float(i) * 3.7)
		var ncol: Color = Color(0.9, 0.45, 0.85, 0.10) if i % 2 == 0 else Color(0.45, 0.5, 1.0, 0.10)
		_ellipse(Vector2(h1 * WORLD_W, top + 80.0 + h2 * 700.0), 280.0 + h3 * 260.0, 70.0 + h3 * 80.0, ncol)
	for i in range(80):
		var sx: float = _hash01(1200.0 + float(i) * 4.3) * WORLD_W
		var sy: float = top + _hash01(1220.0 + float(i) * 8.9) * ZONE_H
		var sr: float = 0.9 + _hash01(1240.0 + float(i) * 2.9) * 1.5
		var sa: float = 0.25 + 0.65 * absf(sin(t * (1.0 + sr) + float(i) * 1.3))
		draw_circle(Vector2(sx, sy), sr, Color(1, 1, 1, sa))
	var vc := Vector2(1220, top + 845)
	for ring in range(5):
		var rr: float = 90.0 + float(ring) * 68.0
		var a0: float = t * 0.7 + float(ring) * 0.9
		draw_arc(vc, rr, a0, a0 + 4.2, 36, Color(0.85, 0.6, 1.0, 0.34 - float(ring) * 0.045), 11.0 - float(ring) * 1.4)
	_ellipse(vc, 120.0, 46.0, Color(0.75, 0.55, 1.0, 0.20))
	var ic := Vector2(1200, top + 300)
	_ellipse(ic, 440.0, 86.0, Color("#3d6b4c"))
	_ellipse(ic + Vector2(-60, -16), 300.0, 60.0, Color("#4c8259"))
	_poly([ic + Vector2(-400, 30), ic + Vector2(-180, 190), ic + Vector2(0, 300), ic + Vector2(190, 180), ic + Vector2(400, 26)], Color("#3a2a4c"))
	for i in range(9):
		var wx2: float = 1152.0 + float(i) * 12.0
		_thick_line(Vector2(wx2, top + 500), Vector2(wx2 + sin(t * 3.0 + float(i)) * 4.0, top + 805), 3.0, Color(0.8, 0.85, 1.0, 0.5))
	_ellipse(Vector2(1200, top + 812), 95.0, 22.0, Color(1, 1, 1, 0.45))
	for i in range(3):
		var tx: float = 980.0 + float(i) * 220.0
		_thick_line(Vector2(tx, top + 252), Vector2(tx, top + 210), 8.0, Color("#2c1e3e"))
		_ellipse(Vector2(tx, top + 196), 46.0, 34.0, Color("#5a3a6e"))
		_ellipse(Vector2(tx - 26, top + 212), 30.0, 24.0, Color("#6e4a86"))


func _draw_zone_background(zi: int) -> void:
	var t: float = Time.get_ticks_msec() / 1000.0
	match zi:
		0:
			_paint_desert(t)
		1:
			_paint_mountains(t)
		2:
			_paint_cave(t)
		3:
			_paint_sea(t)
		_:
			_paint_abyss(t)


func _hash01(n: float) -> float:
	return fposmod(sin(n * 127.1 + 311.7) * 43758.5453, 1.0)


func _draw_sparkles(rect: Rect2, col: Color, count: int, t: float, seedv: float) -> void:
	for i in range(count):
		var h1: float = _hash01(seedv + float(i) * 3.17)
		var h2: float = _hash01(seedv + float(i) * 7.31 + 40.0)
		var h3: float = _hash01(seedv + float(i) * 1.73 + 90.0)
		var drift: float = t * (5.0 + h3 * 11.0) * (1.0 if i % 2 == 0 else -1.0)
		var px: float = rect.position.x + fposmod(h1 * rect.size.x + drift, rect.size.x)
		var py: float = rect.position.y + h2 * rect.size.y
		var tw: float = 0.30 + 0.70 * absf(sin(t * (1.4 + h3 * 2.2) + seedv + float(i) * 1.7))
		var c: Color = col
		c.a = col.a * tw
		var r: float = 1.8 + h3 * 2.4
		draw_circle(Vector2(px, py), r, c)
		if tw > 0.75:
			var ln: float = r * 2.6
			draw_line(Vector2(px - ln, py), Vector2(px + ln, py), c, 1.2, true)
			draw_line(Vector2(px, py - ln), Vector2(px, py + ln), c, 1.2, true)


func _draw_zone_seams(t: float) -> void:
	# Плавный рельеф между зонами: у каждого стыка две градиентные вуали —
	# цвет соседней зоны растворяется в текущей (полоса 340px), силуэты
	# дюн/пиков/берега перетекают друг в друга вместо жёсткой линии.
	# Плюс дрейфующая дымка тумана.
	var band: float = 340.0
	var strips: int = 18
	var lower_cols: Array[Color] = [Color("#dfae6e"), Color("#7d7fa3"), Color("#241a2e"), Color("#2a7fa8")]
	var upper_cols: Array[Color] = [Color("#46455f"), Color("#3d2c4a"), Color("#ecc98f"), Color("#32135c")]
	for zi in range(4):
		var seam_y: float = zone_top(zi)
		var lc: Color = lower_cols[zi]
		var uc: Color = upper_cols[zi]
		for k in range(strips):
			var f0: float = float(k) / float(strips)
			var f1: float = float(k + 1) / float(strips)
			var mid: float = (f0 + f1) * 0.5
			var a: float = 0.82 * pow(1.0 - mid, 1.7)
			var cu: Color = lc
			cu.a = a
			draw_rect(Rect2(0, seam_y - band * f1, WORLD_W, band * (f1 - f0) + 1.0), cu)
			var cd: Color = uc
			cd.a = a
			draw_rect(Rect2(0, seam_y + band * f0, WORLD_W, band * (f1 - f0) + 1.0), cd)
		var bridge: Color = lc.lerp(uc, 0.5)
		bridge.a = 0.8
		draw_rect(Rect2(0, seam_y - band * 0.09, WORLD_W, band * 0.18), bridge)
		for j in range(4):
			var h1: float = _hash01(float(zi + 1) * 31.0 + float(j) * 7.7)
			var speed: float = (9.0 + float(j) * 4.0) * (1.0 if j % 2 == 0 else -1.0)
			var mx: float = fposmod(h1 * WORLD_W + t * speed, WORLD_W)
			var my: float = seam_y + (h1 - 0.5) * 130.0 + sin(t * 0.35 + float(j) * 1.9 + float(zi)) * 9.0
			_ellipse(Vector2(mx, my), 230.0, 24.0, Color(1, 1, 1, 0.055))
			_ellipse(Vector2(mx + 120.0, my + 14.0), 150.0, 17.0, Color(1, 1, 1, 0.04))


func _draw_zone_glints(t: float) -> void:
	# Анимированные блики там, где на картинах вода и свечение.
	var glints := [
		[Rect2(800, zone_top(0) + 560, 760, 170), Color(1, 0.9, 0.6, 0.8), 18, 11.0],
		[Rect2(260, zone_top(1) + 570, 600, 150), Color(1, 0.75, 0.85, 0.75), 16, 23.0],
		[Rect2(450, zone_top(2) + 480, 1500, 330), Color(0.75, 0.65, 1.0, 0.85), 26, 37.0],
		[Rect2(150, zone_top(3) + 330, 2150, 380), Color(1, 0.95, 0.75, 0.8), 22, 53.0],
		[Rect2(720, zone_top(4) + 640, 1000, 340), Color(0.9, 0.7, 1.0, 0.85), 26, 71.0],
	]
	for g in glints:
		var rect: Rect2 = g[0]
		var col: Color = g[1]
		_draw_sparkles(rect, col, int(g[2]), t, float(g[3]))


func _draw() -> void:
	# Фоны зон: первые живописные картины мира (cover-кадрирование) поверх — блики и дымка.
	for zi in range(5):
		_draw_zone_background(zi)
	# Море: вода поверх картины моря (ниже горизонта, небо и солнце не закрашиваем) до линии берега
	var top3: float = zone_top(3) + 330.0
	var pts := PackedVector2Array()
	pts.append(Vector2(-40, top3))
	pts.append(Vector2(WORLD_W + 40, top3))
	var x: float = WORLD_W + 40.0
	while x >= -40.0:
		pts.append(Vector2(x, shore_y(x) + sin(x * 0.02 + Time.get_ticks_msec() / 1000.0 * 1.5) * 3.0))
		x -= 60.0
	draw_colored_polygon(pts, Color(0.10, 0.45, 0.68, 0.20))
	# Тропа лагерь -> камни
	var t: float = Time.get_ticks_msec() / 1000.0
	_draw_zone_seams(t)
	_draw_zone_glints(t)
	var prev: Vector2 = camp
	for i in range(stones.size()):
		var sp2: Vector2 = stones[i]
		draw_line(prev, sp2, Color(0.55, 0.42, 0.28, 0.35), 15.0)
		prev = sp2
	# Горная зона: тропа камень->камень (31..60 + вход/выход) — широкая светлая,
	# пики стоят между рядами и её не перекрывают, маршрут читается сразу.
	var mprev: Vector2 = stones[29]
	for i in range(30, 61):
		var msp: Vector2 = stones[i]
		draw_line(mprev, msp, Color(0.80, 0.70, 0.50, 0.50), 26.0)
		draw_line(mprev, msp, Color(0.93, 0.84, 0.62, 0.85), 11.0)
		mprev = msp
	# Растения, постройки и живые существа (между землёй и камнями)
	for pr in props:
		_draw_prop(pr, t)
	var sorted_creatures: Array = creatures.duplicate()
	sorted_creatures.sort_custom(_pos_less)
	for cr in sorted_creatures:
		_draw_creature(cr, t)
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


func _pos_less(a, b) -> bool:
	return Vector2(a["pos"]).y < Vector2(b["pos"]).y


func _dist_to_segment(pp: Vector2, a: Vector2, b: Vector2) -> float:
	var ab := b - a
	var tt: float = 0.0
	if ab.length_squared() > 0.001:
		tt = clampf((pp - a).dot(ab) / ab.length_squared(), 0.0, 1.0)
	return pp.distance_to(a + ab * tt)


func _scenery_pos_ok(pos: Vector2, min_prop_dist: float) -> bool:
	if pos.x < 60.0 or pos.x > WORLD_W - 60.0 or pos.y < 60.0 or pos.y > WORLD_H - 60.0:
		return false
	if pos.distance_to(camp) < 240.0:
		return false
	for st in stones:
		if pos.distance_to(st) < 140.0:
			return false
	for m in _mountain_list():
		var mr: float = float(m[2])
		if m.size() > 3:
			mr = float(m[3]) * 1.30
		if pos.distance_to(Vector2(float(m[0]), float(m[1]))) < mr + 18.0:
			return false
	var prev: Vector2 = camp
	for i in range(stones.size()):
		var sp2: Vector2 = stones[i]
		if _dist_to_segment(pos, prev, sp2) < 72.0:
			return false
		prev = sp2
	for pr in props:
		if pos.distance_to(Vector2(pr["pos"])) < min_prop_dist:
			return false
	return true


func _add_prop(ptype: String, pos: Vector2, sc: float, rot: float, srng: RandomNumberGenerator) -> void:
	props.append({"type": ptype, "pos": pos, "scale": sc, "rot": rot, "seed": srng.randf() * 100.0})
	var solid_r := 0.0
	match ptype:
		"pine":
			solid_r = 24.0
		"rock":
			solid_r = 28.0
		"crystal", "voidcrystal":
			solid_r = 22.0
		"stalagmite", "twistedtree":
			solid_r = 24.0
		"ruin":
			solid_r = 26.0
		"cactus", "palm":
			solid_r = 18.0
		"cabin":
			solid_r = 62.0
		"hut":
			solid_r = 52.0
	if solid_r > 0.0:
		solid_circles.append([pos.x, pos.y - 6.0, solid_r * sc])


func _build_scenery() -> void:
	var srng := RandomNumberGenerator.new()
	srng.seed = 20261223
	props.clear()
	creatures.clear()
	solid_circles.clear()
	_add_prop("cabin", Vector2(1580, zone_top(1) + 700), 1.05, 0.0, srng)
	_add_prop("hut", Vector2(2254, shore_y(2254) + 304), 1.0, 0.0, srng)
	_add_prop("sailboat", Vector2(1520, shore_y(1520) - 320), 1.1, 0.0, srng)
	_add_prop("island", Vector2(430, zone_top(4) + 330), 0.95, 0.0, srng)
	_add_prop("island", Vector2(1980, zone_top(4) + 260), 1.2, 0.0, srng)
	_add_prop("island", Vector2(1720, zone_top(4) + 560), 0.8, 0.0, srng)
	for si in [66, 74, 82, 88]:
		var sp2: Vector2 = stones[si - 1]
		for ang_i in range(8):
			var a: float = float(ang_i) * TAU / 8.0 + 0.4
			var cand: Vector2 = sp2 + Vector2(cos(a), sin(a)) * 150.0
			if _scenery_pos_ok(cand, 60.0):
				_add_prop("brazier", cand, 1.0, 0.0, srng)
				break
	for m in _mountain_list():
		solid_circles.append([float(m[0]), float(m[1]), float(m[2])])
	var zone_types := [
		["cactus", "drybush", "rock", "grass", "flower", "ruin"],
		["pine", "rock", "bush", "grass", "flower"],
		["crystal", "stalagmite", "mushroom", "rock", "glowmushroom", "candles"],
		["palm", "coral", "seaweed", "shell", "grass"],
		["voidcrystal", "darkmushroom", "rock", "glowflower", "twistedtree"],
	]
	var zone_counts := [22, 26, 24, 24, 20]
	for zi in range(5):
		var types: Array = zone_types[zi]
		for n in range(int(zone_counts[zi])):
			for attempt in range(40):
				var ptype: String = String(types[srng.randi_range(0, types.size() - 1)])
				var pos := Vector2(srng.randf_range(70.0, WORLD_W - 70.0), zone_top(zi) + srng.randf_range(80.0, ZONE_H - 80.0))
				if ptype == "coral" or ptype == "seaweed":
					var sy: float = shore_y(pos.x) - srng.randf_range(40.0, 280.0)
					if sy > zone_top(zi) + 60.0:
						pos.y = sy
				if _scenery_pos_ok(pos, 64.0):
					_add_prop(ptype, pos, srng.randf_range(0.85, 1.25), srng.randf_range(0.0, TAU), srng)
					break
	props.sort_custom(_pos_less)
	_spawn_creatures(srng)


func _spawn_creatures(srng: RandomNumberGenerator) -> void:
	var census := [
		["camel", 2, 0, 55.0], ["scorpion", 3, 0, 30.0], ["rabbit", 3, 0, 85.0],
		["goat", 3, 1, 60.0], ["deer", 2, 1, 75.0],
		["bat", 4, 2, 95.0], ["spider", 3, 2, 40.0],
		["crab", 3, 3, 45.0], ["gull", 3, 3, 110.0], ["fish", 5, 3, 70.0],
		["wisp", 3, 4, 38.0],
	]
	for entry in census:
		var ctype: String = String(entry[0])
		var count: int = int(entry[1])
		var zi: int = int(entry[2])
		var speed: float = float(entry[3])
		for k in range(count):
			var home := _random_home(ctype, zi, srng)
			creatures.append({
				"type": ctype, "pos": home, "home": home, "target": home,
				"speed": speed, "zone": zi, "wait": srng.randf_range(0.0, 1.5),
				"phase": srng.randf_range(0.0, TAU), "dirx": 1.0, "seed": srng.randf() * 100.0,
			})


func _random_home(ctype: String, zi: int, srng: RandomNumberGenerator) -> Vector2:
	for attempt in range(30):
		var pos := Vector2.ZERO
		if ctype == "fish":
			var fx: float = srng.randf_range(150.0, WORLD_W - 150.0)
			pos = Vector2(fx, srng.randf_range(zone_top(3) + 90.0, shore_y(fx) - 90.0))
		else:
			pos = Vector2(srng.randf_range(150.0, WORLD_W - 150.0), zone_top(zi) + srng.randf_range(130.0, ZONE_H - 130.0))
		var ok := true
		for st in stones:
			if pos.distance_to(st) < 120.0:
				ok = false
				break
		if ok and zi == 1:
			for m in _mountain_list():
				var mr: float = float(m[2])
				if m.size() > 3:
					mr = float(m[3]) * 1.30
				if pos.distance_to(Vector2(float(m[0]), float(m[1]))) < mr + 12.0:
					ok = false
					break
		if ok and ctype != "fish" and _in_water(ctype, pos):
			ok = false
		if ok:
			return pos
	return _push_out_of_water(ctype, Vector2(1200, zone_top(zi) + ZONE_H * 0.5))


func _water_ellipses() -> Array:
	return [
		[Vector2(1180, zone_top(0) + 640), 470.0, 108.0],
		[Vector2(560, zone_top(1) + 640), 370.0, 92.0],
		[Vector2(1200, zone_top(2) + 680), 630.0, 175.0],
	]


func _is_flyer(ctype: String) -> bool:
	return ctype == "bat" or ctype == "gull" or ctype == "wisp"


func _in_water(ctype: String, p: Vector2) -> bool:
	if ctype == "fish" or _is_flyer(ctype):
		return false
	for e in _water_ellipses():
		var c: Vector2 = e[0]
		var rx: float = float(e[1]) + 26.0
		var ry: float = float(e[2]) + 22.0
		var dx: float = (p.x - c.x) / rx
		var dy: float = (p.y - c.y) / ry
		if dx * dx + dy * dy < 1.0:
			return true
	if p.y > zone_top(3) - 10.0 and p.y < zone_top(3) + ZONE_H + 10.0:
		if p.y < shore_y(p.x) + 16.0:
			return true
	return false


func _push_out_of_water(ctype: String, p: Vector2) -> Vector2:
	if ctype == "fish" or _is_flyer(ctype):
		return p
	var out: Vector2 = p
	for e in _water_ellipses():
		var c: Vector2 = e[0]
		var rx: float = float(e[1]) + 26.0
		var ry: float = float(e[2]) + 22.0
		var dx: float = (out.x - c.x) / rx
		var dy: float = (out.y - c.y) / ry
		var d2: float = dx * dx + dy * dy
		if d2 < 1.0:
			var f: float = 1.06 / sqrt(maxf(d2, 0.0001))
			out = Vector2(c.x + dx * rx * f, c.y + dy * ry * f)
	if out.y > zone_top(3) - 10.0 and out.y < zone_top(3) + ZONE_H + 10.0:
		var sy: float = shore_y(out.x) + 24.0
		if out.y < sy:
			out.y = sy
	return out


func _clamp_creature_target(ctype: String, zi: int, target: Vector2) -> Vector2:
	var t := target
	t.x = clampf(t.x, 50.0, WORLD_W - 50.0)
	if ctype == "fish":
		t.y = clampf(t.y, zone_top(3) + 50.0, shore_y(t.x) - 40.0)
	else:
		t.y = clampf(t.y, zone_top(zi) + 50.0, zone_top(zi) + ZONE_H - 50.0)
	if ctype != "fish":
		t = _push_out_of_water(ctype, t)
		t.x = clampf(t.x, 50.0, WORLD_W - 50.0)
		t.y = clampf(t.y, zone_top(zi) + 50.0, zone_top(zi) + ZONE_H - 50.0)
	return t


func _update_creatures(delta: float) -> void:
	if creatures.is_empty():
		return
	var player_pos := Vector2(999999.0, 999999.0)
	if started and not players.is_empty():
		player_pos = (players[current]["node"] as Node2D).position
	for cr in creatures:
		var pos: Vector2 = cr["pos"]
		var target: Vector2 = cr["target"]
		var home: Vector2 = cr["home"]
		var ctype: String = String(cr["type"])
		var zi: int = int(cr["zone"])
		var speed: float = float(cr["speed"])
		var wait: float = float(cr["wait"])
		var phase: float = float(cr["phase"])
		var dirx: float = float(cr["dirx"])
		if ctype != "fish" and started and pos.distance_to(player_pos) < 125.0:
			var away: Vector2 = pos - player_pos
			if away.length() > 0.01:
				target = _clamp_creature_target(ctype, zi, pos + away.normalized() * 230.0)
				wait = 0.0
		if wait > 0.0:
			wait -= delta
		else:
			var to: Vector2 = target - pos
			var dist: float = to.length()
			if dist < 14.0:
				wait = rng.randf_range(0.2, 1.8)
				var ang: float = rng.randf_range(0.0, TAU)
				var rad: float = rng.randf_range(90.0, 320.0)
				target = _clamp_creature_target(ctype, zi, home + Vector2(cos(ang), sin(ang)) * rad)
			else:
				var step: Vector2 = to / dist * speed * delta
				var moved: bool = false
				var nx: float = pos.x + step.x
				if not _collides(nx, pos.y) and not _in_water(ctype, Vector2(nx, pos.y)):
					pos.x = nx
					moved = true
				var ny: float = pos.y + step.y
				if not _collides(pos.x, ny) and not _in_water(ctype, Vector2(pos.x, ny)):
					pos.y = ny
					moved = true
				if not moved:
					wait = rng.randf_range(0.1, 0.6)
					target = _clamp_creature_target(ctype, zi, home)
				if absf(step.x) > 0.001:
					dirx = 1.0 if step.x > 0.0 else -1.0
				phase += delta * speed * 0.085
		cr["pos"] = pos
		cr["target"] = target
		cr["wait"] = wait
		cr["phase"] = phase
		cr["dirx"] = dirx


func _ellipse(c: Vector2, rx: float, ry: float, col: Color) -> void:
	draw_set_transform(c, 0.0, Vector2(1.0, ry / maxf(rx, 0.01)))
	draw_circle(Vector2.ZERO, rx, col)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


func _thick_line(a: Vector2, b: Vector2, w: float, col: Color) -> void:
	draw_line(a, b, col, w, true)


func _poly(points: Array, col: Color) -> void:
	var pts := PackedVector2Array()
	for pp in points:
		pts.append(pp)
	draw_colored_polygon(pts, col)


func _draw_prop(pr, t: float) -> void:
	var ptype: String = String(pr["type"])
	var pos: Vector2 = pr["pos"]
	var sc: float = float(pr["scale"])
	var rot: float = float(pr["rot"])
	var sd: float = float(pr["seed"])
	var sway: float = sin(t * 1.6 + sd) * 0.03
	var pulse: float = 0.88 + 0.12 * sin(t * 2.4 + sd * 2.0)
	match ptype:
		"pine":
			_ellipse(pos + Vector2(0, 6) * sc, 42.0 * sc, 10.0 * sc, Color(0, 0, 0, 0.22))
			var trunk_top: Vector2 = pos + Vector2(sin(sway) * 12.0, -62.0) * sc
			_thick_line(pos + Vector2(0, 4) * sc, trunk_top, 9.0 * sc, Color(0.36, 0.23, 0.13))
			_thick_line(trunk_top, trunk_top + Vector2(-18, -16) * sc, 5.0 * sc, Color(0.36, 0.23, 0.13))
			_thick_line(trunk_top, trunk_top + Vector2(18, -12) * sc, 5.0 * sc, Color(0.36, 0.23, 0.13))
			var tiers := [[0.0, 64.0, 58.0], [1.0, 42.0, 48.0], [2.0, 22.0, 40.0]]
			for tier in tiers:
				var ly: float = float(tier[0]) * -26.0
				var lw: float = float(tier[2])
				var bx: float = pos.x + sin(sway) * (12.0 - float(tier[0]) * 4.0) * sc
				var base_y: float = pos.y + ly * sc + 6.0 * sc - 42.0 * sc
				_poly([Vector2(bx - lw, base_y), Vector2(bx + lw, base_y), Vector2(bx, base_y - 62.0 * sc)], Color(0.13, 0.32, 0.19))
				_poly([Vector2(bx - lw * 0.55, base_y - 28.0 * sc), Vector2(bx + lw * 0.55, base_y - 28.0 * sc), Vector2(bx, base_y - 62.0 * sc)], Color(0.2, 0.45, 0.26))
		"cactus":
			_ellipse(pos + Vector2(0, 6) * sc, 26.0 * sc, 7.0 * sc, Color(0, 0, 0, 0.18))
			var swayx: float = sin(sway) * 60.0 * sc
			_thick_line(pos + Vector2(0, 4) * sc, pos + Vector2(swayx, -72.0) * sc, 15.0 * sc, Color(0.24, 0.52, 0.3))
			_thick_line(pos + Vector2(swayx * 0.4, -34.0) * sc, pos + Vector2(swayx * 0.4 - 20.0, -34.0) * sc, 10.0 * sc, Color(0.24, 0.52, 0.3))
			_thick_line(pos + Vector2(swayx * 0.4 - 20.0, -34.0) * sc, pos + Vector2(swayx * 0.4 - 20.0, -58.0) * sc, 10.0 * sc, Color(0.24, 0.52, 0.3))
			_thick_line(pos + Vector2(swayx * 0.6, -44.0) * sc, pos + Vector2(swayx * 0.6 + 18.0, -44.0) * sc, 10.0 * sc, Color(0.24, 0.52, 0.3))
			_thick_line(pos + Vector2(swayx * 0.6 + 18.0, -44.0) * sc, pos + Vector2(swayx * 0.6 + 18.0, -64.0) * sc, 10.0 * sc, Color(0.24, 0.52, 0.3))
			draw_circle(pos + Vector2(swayx, -74.0) * sc, 5.0 * sc, Color(0.95, 0.45, 0.55))
		"drybush":
			_ellipse(pos + Vector2(0, 4) * sc, 24.0 * sc, 6.0 * sc, Color(0, 0, 0, 0.15))
			for i in range(5):
				var a: float = -1.2 + float(i) * 0.6 + sin(sway + float(i)) * 0.06
				var tip: Vector2 = pos + Vector2(sin(a), -cos(a)) * 30.0 * sc
				_thick_line(pos, tip, 2.5 * sc, Color(0.55, 0.42, 0.25))
		"palm":
			_ellipse(pos + Vector2(0, 6) * sc, 44.0 * sc, 10.0 * sc, Color(0, 0, 0, 0.2))
			var lean: float = sin(rot) * 0.35
			var top: Vector2 = pos + Vector2(lean * 46.0, -88.0) * sc
			_thick_line(pos, top, 10.0 * sc, Color(0.5, 0.36, 0.22))
			for i in range(6):
				var a: float = float(i) * TAU / 6.0 + rot + sway
				var endp: Vector2 = top + Vector2(cos(a), sin(a) * 0.55 + 0.35) * 52.0 * sc
				var midp: Vector2 = top + Vector2(cos(a), sin(a) * 0.55 - 0.3) * 30.0 * sc
				_thick_line(top, midp, 4.0 * sc, Color(0.25, 0.55, 0.28))
				_thick_line(midp, endp, 3.0 * sc, Color(0.25, 0.55, 0.28))
			draw_circle(top + Vector2(-6, 4) * sc, 5.0 * sc, Color(0.45, 0.32, 0.18))
			draw_circle(top + Vector2(6, 6) * sc, 5.0 * sc, Color(0.45, 0.32, 0.18))
		"coral":
			_ellipse(pos + Vector2(0, 6) * sc, 28.0 * sc, 8.0 * sc, Color(0, 0, 0, 0.2))
			var wig: float = sin(t * 2.0 + sd) * 4.0 * sc
			_thick_line(pos, pos + Vector2(wig, -34.0) * sc, 8.0 * sc, Color(0.95, 0.45, 0.4))
			_thick_line(pos + Vector2(wig * 0.4, -18.0) * sc, pos + Vector2(-16.0 + wig, -38.0) * sc, 6.0 * sc, Color(0.95, 0.45, 0.4))
			_thick_line(pos + Vector2(wig * 0.4, -22.0) * sc, pos + Vector2(16.0 + wig, -42.0) * sc, 6.0 * sc, Color(0.98, 0.58, 0.45))
			draw_circle(pos + Vector2(-16.0 + wig, -38.0) * sc, 4.0 * sc, Color(0.98, 0.65, 0.55))
			draw_circle(pos + Vector2(16.0 + wig, -42.0) * sc, 4.0 * sc, Color(0.98, 0.65, 0.55))
		"seaweed":
			var wig2: float = sin(t * 1.8 + sd) * 10.0 * sc
			var basep: Vector2 = pos + Vector2(0, 8) * sc
			_thick_line(basep, basep + Vector2(wig2 * 0.4, -26.0) * sc, 6.0 * sc, Color(0.2, 0.6, 0.4))
			_thick_line(basep + Vector2(wig2 * 0.4, -26.0) * sc, basep + Vector2(wig2, -50.0) * sc, 4.0 * sc, Color(0.25, 0.7, 0.45))
			_thick_line(basep + Vector2(8, 0) * sc, basep + Vector2(12.0 + wig2 * 0.5, -34.0) * sc, 4.0 * sc, Color(0.2, 0.62, 0.42))
		"shell":
			_ellipse(pos + Vector2(0, 2) * sc, 14.0 * sc, 9.0 * sc, Color(0.95, 0.85, 0.7))
			draw_arc(pos, 13.0 * sc, PI, TAU, 16, Color(0.8, 0.6, 0.45), 2.0 * sc)
			draw_arc(pos, 8.0 * sc, PI, TAU, 12, Color(0.8, 0.6, 0.45), 1.5 * sc)
		"crystal":
			_ellipse(pos + Vector2(0, 5) * sc, 26.0 * sc, 7.0 * sc, Color(0, 0, 0, 0.3))
			var cc: Color = Color(0.55, 0.85, 1.0, pulse)
			_poly([pos + Vector2(-16, 4) * sc, pos + Vector2(-4, -58) * sc, pos + Vector2(8, 4) * sc], cc)
			_poly([pos + Vector2(4, 4) * sc, pos + Vector2(16, -40) * sc, pos + Vector2(24, 4) * sc], Color(0.45, 0.75, 1.0, pulse))
			_thick_line(pos + Vector2(-4, -58) * sc, pos + Vector2(-4, -20) * sc, 2.0 * sc, Color(1, 1, 1, 0.6 * pulse))
		"voidcrystal":
			_ellipse(pos + Vector2(0, 5) * sc, 26.0 * sc, 7.0 * sc, Color(0, 0, 0, 0.35))
			_poly([pos + Vector2(-15, 4) * sc, pos + Vector2(-3, -52) * sc, pos + Vector2(9, 4) * sc], Color(0.65, 0.4, 0.95, pulse))
			_poly([pos + Vector2(5, 4) * sc, pos + Vector2(15, -36) * sc, pos + Vector2(23, 4) * sc], Color(0.45, 0.3, 0.85, pulse))
			draw_circle(pos + Vector2(-3, -30) * sc, 5.0 * sc * pulse, Color(1, 0.9, 1, 0.8))
		"stalagmite":
			_poly([pos + Vector2(-20, 6) * sc, pos + Vector2(-6, -56) * sc, pos + Vector2(8, 6) * sc], Color(0.42, 0.4, 0.46))
			_poly([pos + Vector2(4, 6) * sc, pos + Vector2(13, -38) * sc, pos + Vector2(22, 6) * sc], Color(0.5, 0.48, 0.54))
			_poly([pos + Vector2(-6, -56) * sc, pos + Vector2(-2, -30) * sc, pos + Vector2(2, 6) * sc], Color(0.58, 0.56, 0.62))
		"mushroom":
			_ellipse(pos + Vector2(0, 5) * sc, 22.0 * sc, 6.0 * sc, Color(0, 0, 0, 0.2))
			_thick_line(pos, pos + Vector2(0, -26) * sc, 10.0 * sc, Color(0.9, 0.85, 0.75))
			_poly([pos + Vector2(-24, -24) * sc, pos + Vector2(24, -24) * sc, pos + Vector2(0, -48) * sc], Color(0.85, 0.35, 0.3))
			draw_circle(pos + Vector2(-10, -34) * sc, 4.0 * sc, Color(1, 0.95, 0.9))
			draw_circle(pos + Vector2(8, -30) * sc, 3.0 * sc, Color(1, 0.95, 0.9))
		"glowmushroom":
			_ellipse(pos + Vector2(0, 5) * sc, 20.0 * sc, 6.0 * sc, Color(0, 0, 0, 0.25))
			_thick_line(pos, pos + Vector2(0, -22) * sc, 8.0 * sc, Color(0.75, 0.8, 0.9))
			_ellipse(pos + Vector2(0, -26) * sc, 20.0 * sc, 12.0 * sc, Color(0.4, 0.9, 0.9, pulse))
			draw_circle(pos + Vector2(0, -26) * sc, 5.0 * sc * pulse, Color(0.9, 1, 1, 0.9))
		"darkmushroom":
			_ellipse(pos + Vector2(0, 5) * sc, 22.0 * sc, 6.0 * sc, Color(0, 0, 0, 0.3))
			_thick_line(pos, pos + Vector2(sin(sway) * 8.0, -30) * sc, 9.0 * sc, Color(0.35, 0.28, 0.45))
			var capc: Vector2 = pos + Vector2(sin(sway) * 10.0, -34) * sc
			_ellipse(capc, 26.0 * sc, 14.0 * sc, Color(0.4, 0.25, 0.6, pulse))
			draw_circle(capc + Vector2(0, -4) * sc, 4.0 * sc * pulse, Color(0.85, 0.6, 1.0, 0.85))
		"glowflower":
			for i in range(4):
				var a2: float = float(i) * TAU / 4.0 + sd
				var tp: Vector2 = pos + Vector2(cos(a2), sin(a2)) * 16.0 * sc
				_thick_line(pos, tp + Vector2(0, -18) * sc, 2.5 * sc, Color(0.3, 0.7, 0.5))
				draw_circle(tp + Vector2(sin(t * 2.0 + sd + float(i)) * 3.0, -20) * sc, 4.5 * sc * pulse, Color(0.75, 0.6, 1.0, 0.9))
		"twistedtree":
			_ellipse(pos + Vector2(0, 6) * sc, 34.0 * sc, 8.0 * sc, Color(0, 0, 0, 0.3))
			var bend: float = sin(t * 0.9 + sd) * 5.0 * sc
			var mid1: Vector2 = pos + Vector2(6, -50) * sc
			var mid2: Vector2 = pos + Vector2(-8 + bend, -92) * sc
			_thick_line(pos, mid1, 13.0 * sc, Color(0.22, 0.16, 0.26))
			_thick_line(mid1, mid2, 9.0 * sc, Color(0.22, 0.16, 0.26))
			_thick_line(mid2, mid2 + Vector2(-28, -22) * sc, 5.0 * sc, Color(0.22, 0.16, 0.26))
			_thick_line(mid2, mid2 + Vector2(26, -18) * sc, 5.0 * sc, Color(0.22, 0.16, 0.26))
			_thick_line(mid2, mid2 + Vector2(bend, -26) * sc, 5.0 * sc, Color(0.22, 0.16, 0.26))
			draw_circle(mid2 + Vector2(-28, -22) * sc, 4.0 * sc * pulse, Color(0.7, 0.5, 1.0, 0.9))
			draw_circle(mid2 + Vector2(26, -18) * sc, 4.0 * sc * pulse, Color(0.7, 0.5, 1.0, 0.9))
		"rock":
			_ellipse(pos + Vector2(0, 5) * sc, 30.0 * sc, 8.0 * sc, Color(0, 0, 0, 0.25))
			_poly([pos + Vector2(-28, 4) * sc, pos + Vector2(-14, -24) * sc, pos + Vector2(8, -30) * sc, pos + Vector2(26, -6) * sc, pos + Vector2(28, 4) * sc], Color(0.5, 0.47, 0.42))
			_poly([pos + Vector2(-14, -24) * sc, pos + Vector2(8, -30) * sc, pos + Vector2(6, -8) * sc], Color(0.62, 0.58, 0.52))
		"bush":
			_ellipse(pos + Vector2(0, 5) * sc, 26.0 * sc, 7.0 * sc, Color(0, 0, 0, 0.2))
			for i in range(6):
				var a3: float = float(i) * TAU / 6.0 + sd
				var cc2: Vector2 = pos + Vector2(cos(a3) * 14.0, -12.0 + sin(a3) * 6.0) * sc
				draw_circle(cc2, 12.0 * sc, Color(0.25, 0.5, 0.25))
			draw_circle(pos + Vector2(0, -18) * sc, 13.0 * sc, Color(0.3, 0.58, 0.3))
			draw_circle(pos + Vector2(-8, -22) * sc, 3.0 * sc, Color(0.95, 0.4, 0.4))
			draw_circle(pos + Vector2(9, -14) * sc, 3.0 * sc, Color(0.95, 0.4, 0.4))
		"grass":
			var wig3: float = sin(t * 2.2 + sd) * 5.0 * sc
			_thick_line(pos, pos + Vector2(wig3 - 8.0, -22) * sc, 2.5 * sc, Color(0.4, 0.65, 0.3))
			_thick_line(pos, pos + Vector2(wig3, -28) * sc, 2.5 * sc, Color(0.48, 0.72, 0.35))
			_thick_line(pos, pos + Vector2(wig3 + 8.0, -20) * sc, 2.5 * sc, Color(0.36, 0.6, 0.28))
		"flower":
			_thick_line(pos, pos + Vector2(sin(sway) * 6.0, -20) * sc, 2.5 * sc, Color(0.3, 0.6, 0.32))
			var hc: Vector2 = pos + Vector2(sin(sway) * 8.0, -22) * sc
			for i in range(5):
				var a4: float = float(i) * TAU / 5.0
				draw_circle(hc + Vector2(cos(a4), sin(a4)) * 6.0 * sc, 4.0 * sc, Color(0.98, 0.75, 0.35))
			draw_circle(hc, 3.5 * sc, Color(0.95, 0.5, 0.3))
		"brazier":
			_ellipse(pos + Vector2(0, 5) * sc, 20.0 * sc, 6.0 * sc, Color(0, 0, 0, 0.3))
			_thick_line(pos, pos + Vector2(0, -26) * sc, 6.0 * sc, Color(0.3, 0.28, 0.3))
			_poly([pos + Vector2(-16, -26) * sc, pos + Vector2(16, -26) * sc, pos + Vector2(10, -36) * sc, pos + Vector2(-10, -36) * sc], Color(0.35, 0.32, 0.35))
			var fh: float = (0.9 + 0.25 * sin(t * 9.0 + sd)) * sc
			_poly([pos + Vector2(-8, -36) * sc, pos + Vector2(0, -36 - 22 * fh) * sc, pos + Vector2(8, -36) * sc], Color(1.0, 0.6, 0.2, 0.95))
			_poly([pos + Vector2(-4, -36) * sc, pos + Vector2(0, -36 - 12 * fh) * sc, pos + Vector2(4, -36) * sc], Color(1.0, 0.85, 0.4, 0.95))
		"cabin":
			_ellipse(pos + Vector2(0, 10) * sc, 92.0 * sc, 18.0 * sc, Color(0, 0, 0, 0.25))
			var wall := Rect2(pos + Vector2(-70, -58) * sc, Vector2(140, 66) * sc)
			draw_rect(wall, Color(0.48, 0.33, 0.2))
			for i in range(4):
				draw_line(pos + Vector2(-70, -44 + float(i) * 16.0) * sc, pos + Vector2(70, -44 + float(i) * 16.0) * sc, Color(0.38, 0.25, 0.15), 2.0 * sc)
			var chim := Rect2(pos + Vector2(38, -96) * sc, Vector2(18, 40) * sc)
			draw_rect(chim, Color(0.45, 0.42, 0.4))
			var smokec: Vector2 = pos + Vector2(47, -100) * sc
			for i in range(3):
				var rise: float = fmod(t * 14.0 + sd + float(i) * 22.0, 66.0)
				var sr: float = (5.0 + rise * 0.18) * sc
				draw_circle(smokec + Vector2(sin(t * 1.5 + float(i)) * 5.0, -rise) * sc, sr, Color(0.9, 0.9, 0.92, 0.35 * (1.0 - rise / 66.0)))
			_poly([pos + Vector2(-84, -54) * sc, pos + Vector2(0, -118) * sc, pos + Vector2(84, -54) * sc], Color(0.3, 0.42, 0.3))
			_poly([pos + Vector2(-84, -54) * sc, pos + Vector2(0, -118) * sc, pos + Vector2(0, -54) * sc], Color(0.36, 0.5, 0.36))
			var door := Rect2(pos + Vector2(-14, -34) * sc, Vector2(28, 42) * sc)
			draw_rect(door, Color(0.32, 0.2, 0.12))
			draw_rect(Rect2(pos + Vector2(-52, -42) * sc, Vector2(24, 22) * sc), Color(1.0, 0.8, 0.4))
			draw_rect(Rect2(pos + Vector2(28, -42) * sc, Vector2(24, 22) * sc), Color(1.0, 0.8, 0.4))
			draw_rect(Rect2(pos + Vector2(-52, -42) * sc, Vector2(24, 3) * sc), Color(0.4, 0.28, 0.16))
			draw_rect(Rect2(pos + Vector2(28, -42) * sc, Vector2(24, 3) * sc), Color(0.4, 0.28, 0.16))
		"hut":
			_ellipse(pos + Vector2(0, 8) * sc, 66.0 * sc, 14.0 * sc, Color(0, 0, 0, 0.25))
			var wall2 := Rect2(pos + Vector2(-52, -44) * sc, Vector2(104, 52) * sc)
			draw_rect(wall2, Color(0.62, 0.5, 0.34))
			_poly([pos + Vector2(-66, -42) * sc, pos + Vector2(0, -82) * sc, pos + Vector2(66, -42) * sc], Color(0.78, 0.66, 0.4))
			for i in range(5):
				var lx: float = -48.0 + float(i) * 24.0
				_thick_line(pos + Vector2(lx, -44) * sc, pos + Vector2(lx * 0.4, -76) * sc, 2.0 * sc, Color(0.6, 0.48, 0.3))
			var door2 := Rect2(pos + Vector2(-11, -26) * sc, Vector2(22, 34) * sc)
			draw_rect(door2, Color(0.4, 0.28, 0.18))
			draw_circle(pos + Vector2(-34, -30) * sc, 5.0 * sc, Color(1.0, 0.82, 0.42))
		"ruin":
			_ellipse(pos + Vector2(0, 8) * sc, 70.0 * sc, 14.0 * sc, Color(0, 0, 0, 0.22))
			var heights := [86.0, 128.0, 64.0]
			for ci in range(3):
				var cx2: float = pos.x + (-52.0 + float(ci) * 52.0) * sc
				var chh: float = float(heights[ci]) * sc
				draw_rect(Rect2(cx2 - 11.0 * sc, pos.y - chh, 22.0 * sc, chh), Color(0.71, 0.6, 0.42))
				draw_rect(Rect2(cx2 - 15.0 * sc, pos.y - chh - 12.0 * sc, 30.0 * sc, 12.0 * sc), Color(0.8, 0.69, 0.5))
				draw_line(Vector2(cx2 - 6.0 * sc, pos.y - chh + 10.0 * sc), Vector2(cx2 - 6.0 * sc, pos.y - 6.0), Color(0.55, 0.45, 0.32), 2.0 * sc)
				_poly([Vector2(cx2 - 11.0 * sc, pos.y - chh - 12.0 * sc), Vector2(cx2 + 4.0 * sc, pos.y - chh - 26.0 * sc), Vector2(cx2 + 15.0 * sc, pos.y - chh - 12.0 * sc)], Color(0.74, 0.62, 0.44))
			var base_rect := Rect2(pos + Vector2(-72, -14) * sc, Vector2(144, 16) * sc)
			draw_rect(base_rect, Color(0.62, 0.52, 0.38))
		"sailboat":
			var bob2: float = sin(t * 1.4 + sd) * 4.0
			var bp2: Vector2 = pos + Vector2(sin(t * 0.23 + sd) * 26.0, bob2)
			_ellipse(bp2 + Vector2(0, 26) * sc, 62.0 * sc, 10.0 * sc, Color(0, 0, 0, 0.18))
			_thick_line(bp2, bp2 + Vector2(0, -72) * sc, 4.0 * sc, Color(0.4, 0.28, 0.16))
			_poly([bp2 + Vector2(-4, -70) * sc, bp2 + Vector2(52, -8) * sc, bp2 + Vector2(-4, -8) * sc], Color(0.97, 0.94, 0.88, 0.96))
			_poly([bp2 + Vector2(-4, -62) * sc, bp2 + Vector2(-44, -10) * sc, bp2 + Vector2(-4, -10) * sc], Color(0.93, 0.88, 0.8, 0.96))
			var flag_tip: Vector2 = bp2 + Vector2(16.0 + sin(t * 6.0 + sd) * 3.0, -76.0) * sc
			_poly([bp2 + Vector2(0, -72) * sc, flag_tip, bp2 + Vector2(0, -60) * sc], Color(0.95, 0.45, 0.55))
			_poly([bp2 + Vector2(-58, 8) * sc, bp2 + Vector2(58, 8) * sc, bp2 + Vector2(40, 26) * sc, bp2 + Vector2(-40, 26) * sc], Color(0.52, 0.36, 0.22))
			_poly([bp2 + Vector2(-58, 8) * sc, bp2 + Vector2(58, 8) * sc, bp2 + Vector2(52, 16) * sc, bp2 + Vector2(-52, 16) * sc], Color(0.65, 0.47, 0.3))
		"island":
			var bob3: float = sin(t * 0.8 + sd) * 6.0
			var ip: Vector2 = pos + Vector2(0, bob3)
			_ellipse(ip + Vector2(0, -70) * sc, 60.0 * sc, 12.0 * sc, Color(0.7, 0.5, 1.0, 0.10))
			_poly([ip + Vector2(-66, -8) * sc, ip + Vector2(-30, 52) * sc, ip + Vector2(0, 78) * sc, ip + Vector2(34, 48) * sc, ip + Vector2(66, -8) * sc], Color(0.29, 0.23, 0.38))
			_ellipse(ip + Vector2(0, -10) * sc, 70.0 * sc, 20.0 * sc, Color(0.25, 0.48, 0.29))
			_thick_line(ip + Vector2(-16, -14) * sc, ip + Vector2(-16, -38) * sc, 5.0 * sc, Color(0.3, 0.22, 0.3))
			draw_circle(ip + Vector2(-16, -46) * sc, 13.0 * sc, Color(0.42, 0.28, 0.55))
			_poly([ip + Vector2(24, -12) * sc, ip + Vector2(34, -38) * sc, ip + Vector2(44, -12) * sc], Color(0.65, 0.45, 0.95, 0.9 * pulse))
		"candles":
			_ellipse(pos + Vector2(0, 6) * sc, 30.0 * sc, 8.0 * sc, Color(0, 0, 0, 0.25))
			_poly([pos + Vector2(-26, 4) * sc, pos + Vector2(26, 4) * sc, pos + Vector2(14, -10) * sc, pos + Vector2(-14, -10) * sc], Color(0.42, 0.4, 0.44))
			for cnd_i in range(3):
				var cxx: float = pos.x + (-14.0 + float(cnd_i) * 14.0) * sc
				var chh2: float = (16.0 + float(cnd_i % 2) * 9.0) * sc
				draw_rect(Rect2(cxx - 3.5 * sc, pos.y - 8.0 * sc - chh2, 7.0 * sc, chh2), Color(0.96, 0.9, 0.78))
				var fl: float = (0.85 + 0.3 * sin(t * 9.0 + sd + float(cnd_i) * 2.0)) * sc
				_ellipse(Vector2(cxx, pos.y - 12.0 * sc - chh2 - 5.0 * fl), 3.2 * fl, 5.5 * fl, Color(1.0, 0.72, 0.3, 0.95))
				_ellipse(Vector2(cxx, pos.y - 12.0 * sc - chh2 - 4.0 * fl), 1.6 * fl, 3.0 * fl, Color(1.0, 0.92, 0.6, 0.95))
		_:
			pass


func _mirr(p: Vector2, c: Vector2, dirx: float) -> Vector2:
	return c + Vector2(p.x * dirx, p.y)


func _draw_leg(a: Vector2, b: Vector2, w: float, col: Color) -> void:
	_thick_line(a, b, w, col)


func _draw_creature(cr, t: float) -> void:
	var ctype: String = String(cr["type"])
	var pos: Vector2 = cr["pos"]
	var ph: float = float(cr["phase"])
	var dirx: float = float(cr["dirx"])
	var sd: float = float(cr["seed"])
	var moving: bool = float(cr["wait"]) <= 0.0 and pos.distance_to(Vector2(cr["target"])) > 6.0
	var sw: float = sin(ph) if moving else 0.0
	var sw2: float = sin(ph + PI) if moving else 0.0
	var bob: float = -absf(sin(ph)) * 3.0 if moving else sin(t * 2.0 + sd) * 1.0
	var base: Vector2 = pos + Vector2(0, bob)
	match ctype:
		"camel":
			_ellipse(pos + Vector2(0, 6), 44.0, 9.0, Color(0, 0, 0, 0.2))
			var topy: float = -34.0
			var hip: Vector2 = _mirr(Vector2(-24, topy), base, dirx)
			var sh: Vector2 = _mirr(Vector2(24, topy), base, dirx)
			_thick_line(hip, sh, 24.0, Color(0.8, 0.62, 0.38))
			_ellipse(base + Vector2(0, topy - 10), 20.0, 13.0, Color(0.85, 0.68, 0.44))
			_ellipse(_mirr(Vector2(23, topy + 1), base, dirx), 13.0, 15.0, Color(0.8, 0.62, 0.38))
			var neck_base: Vector2 = _mirr(Vector2(22, topy - 3), base, dirx)
			var neck_mid: Vector2 = _mirr(Vector2(34, topy - 19), base, dirx)
			var neck_top: Vector2 = _mirr(Vector2(44, topy - 33), base, dirx)
			_thick_line(neck_base, neck_mid, 15.0, Color(0.8, 0.62, 0.38))
			_thick_line(neck_mid, neck_top, 12.0, Color(0.8, 0.62, 0.38))
			var head: Vector2 = _mirr(Vector2(52, topy - 36), base, dirx)
			_ellipse(head, 10.0, 7.0, Color(0.85, 0.68, 0.44))
			var ear: Vector2 = _mirr(Vector2(46, topy - 44), base, dirx)
			draw_circle(ear, 3.5, Color(0.75, 0.58, 0.36))
			var eye: Vector2 = _mirr(Vector2(54, topy - 38), base, dirx)
			draw_circle(eye, 2.0, Color(0.15, 0.1, 0.06))
			var tail_tip: Vector2 = _mirr(Vector2(-36, topy + 16 + sin(t * 3.0 + sd) * 4.0), base, dirx)
			_thick_line(hip, tail_tip, 4.0, Color(0.75, 0.58, 0.36))
			draw_circle(tail_tip, 3.5, Color(0.4, 0.3, 0.18))
			for lx in [-20.0, 20.0]:
				var phoff: float = sw if lx > 0.0 else sw2
				var knee: Vector2 = _mirr(Vector2(lx + phoff * 6.0, -16), base, dirx)
				var foot: Vector2 = _mirr(Vector2(lx + phoff * 14.0, 0), base, dirx)
				_thick_line(sh + Vector2(0, -2), knee, 7.0, Color(0.78, 0.6, 0.37))
				_draw_leg(knee, foot, 6.0, Color(0.78, 0.6, 0.37))
			for lx2 in [-26.0, 16.0]:
				var phoff2: float = sw2 if lx2 > 20.0 else sw
				var knee2: Vector2 = _mirr(Vector2(lx2 + phoff2 * 6.0, -16), base, dirx)
				var foot2: Vector2 = _mirr(Vector2(lx2 + phoff2 * 14.0, 0), base, dirx)
				_thick_line(hip + Vector2(0, -2), knee2, 8.0, Color(0.7, 0.54, 0.33))
				_draw_leg(knee2, foot2, 6.0, Color(0.7, 0.54, 0.33))
		"scorpion":
			_ellipse(pos + Vector2(0, 8), 26.0, 6.0, Color(0, 0, 0, 0.25))
			_ellipse(base + Vector2(0, -12), 20.0, 11.0, Color(0.62, 0.42, 0.2))
			var hd: Vector2 = _mirr(Vector2(20, -12), base, dirx)
			_ellipse(hd, 9.0, 7.0, Color(0.7, 0.48, 0.24))
			draw_circle(_mirr(Vector2(23, -14), base, dirx), 2.0, Color(0.1, 0.06, 0.03))
			for sgn in [1.0, -1.0]:
				var claw: Vector2 = _mirr(Vector2(32, -10 + sgn * 6.0), base, dirx)
				_ellipse(claw, 7.0, 5.0, Color(0.72, 0.5, 0.26))
			var seg1: Vector2 = _mirr(Vector2(-18, -18), base, dirx)
			var seg2: Vector2 = _mirr(Vector2(-30, -30), base, dirx)
			var seg3: Vector2 = _mirr(Vector2(-24, -44), base, dirx)
			var sting: Vector2 = _mirr(Vector2(-32, -50), base, dirx)
			_thick_line(_mirr(Vector2(-16, -14), base, dirx), seg1, 8.0, Color(0.62, 0.42, 0.2))
			_thick_line(seg1, seg2, 7.0, Color(0.66, 0.45, 0.22))
			_thick_line(seg2, seg3, 6.0, Color(0.7, 0.48, 0.24))
			_thick_line(seg3, sting, 5.0, Color(0.72, 0.5, 0.26))
			draw_circle(sting, 4.0, Color(0.85, 0.35, 0.25))
			for li in range(3):
				var lx3: float = -10.0 + float(li) * 10.0
				var phoff3: float = sw if li % 2 == 0 else sw2
				var knee3: Vector2 = _mirr(Vector2(lx3 + phoff3 * 4.0, -6), base, dirx)
				var foot3: Vector2 = _mirr(Vector2(lx3 + phoff3 * 8.0, 2), base, dirx)
				_thick_line(base + Vector2(lx3 * dirx, -10), knee3, 3.0, Color(0.55, 0.37, 0.18))
				_draw_leg(knee3, foot3, 2.5, Color(0.55, 0.37, 0.18))
		"rabbit":
			_ellipse(pos + Vector2(0, 5), 20.0, 5.0, Color(0, 0, 0, 0.18))
			_ellipse(base + Vector2(0, -12), 15.0, 11.0, Color(0.92, 0.9, 0.88))
			var hd2: Vector2 = _mirr(Vector2(13, -20), base, dirx)
			_ellipse(hd2, 8.0, 7.0, Color(0.95, 0.93, 0.9))
			draw_circle(_mirr(Vector2(16, -21), base, dirx), 1.8, Color(0.12, 0.1, 0.1))
			draw_circle(_mirr(Vector2(20, -19), base, dirx), 2.0, Color(0.95, 0.6, 0.65))
			for sgn2 in [1.0, -1.0]:
				var ear_tip: Vector2 = _mirr(Vector2(10 + sgn2 * 2.0, -44 + (4.0 if moving else 0.0)), base, dirx)
				var ear_base: Vector2 = _mirr(Vector2(12, -26), base, dirx)
				_thick_line(ear_base, ear_tip, 5.0, Color(0.92, 0.9, 0.88))
				var inner: Vector2 = (ear_base + ear_tip) * 0.5
				draw_circle(inner, 2.0, Color(0.95, 0.7, 0.72))
			var tail2: Vector2 = _mirr(Vector2(-15, -14), base, dirx)
			draw_circle(tail2, 5.0, Color(1, 1, 1))
			for lx4 in [-8.0, 8.0]:
				var phoff4: float = sw if lx4 > 0.0 else sw2
				var foot4: Vector2 = _mirr(Vector2(lx4 + phoff4 * 10.0, 0), base, dirx)
				_thick_line(base + Vector2(lx4 * dirx, -6), foot4, 4.0, Color(0.88, 0.86, 0.84))
		"goat":
			_ellipse(pos + Vector2(0, 6), 32.0, 8.0, Color(0, 0, 0, 0.2))
			var body_y: float = -26.0
			_thick_line(_mirr(Vector2(-18, body_y), base, dirx), _mirr(Vector2(18, body_y), base, dirx), 19.0, Color(0.88, 0.84, 0.78))
			_ellipse(_mirr(Vector2(0, body_y), base, dirx), 19.0, 12.0, Color(0.88, 0.84, 0.78))
			var hd3: Vector2 = _mirr(Vector2(24, body_y - 12), base, dirx)
			_ellipse(hd3, 9.0, 8.0, Color(0.9, 0.86, 0.8))
			var muzzle: Vector2 = _mirr(Vector2(31, body_y - 8), base, dirx)
			_ellipse(muzzle, 5.0, 4.0, Color(0.82, 0.76, 0.68))
			draw_circle(_mirr(Vector2(26, body_y - 14), base, dirx), 2.0, Color(0.12, 0.1, 0.08))
			for sgn3 in [1.0, -1.0]:
				var horn: Vector2 = _mirr(Vector2(20, body_y - 22), base, dirx)
				_thick_line(hd3 + Vector2(0, -6), horn, 3.0, Color(0.7, 0.62, 0.5))
			var beard: Vector2 = _mirr(Vector2(27, body_y - 2), base, dirx)
			_thick_line(hd3 + Vector2(2, 4), beard, 4.0, Color(0.8, 0.75, 0.68))
			var tail3: Vector2 = _mirr(Vector2(-20, body_y - 4 + sin(t * 6.0 + sd) * 2.0), base, dirx)
			_thick_line(_mirr(Vector2(-18, body_y), base, dirx), tail3, 4.0, Color(0.85, 0.8, 0.72))
			for lx5 in [-14.0, -6.0, 10.0, 18.0]:
				var phoff5: float = sw if lx5 > 0.0 else sw2
				var knee5: Vector2 = _mirr(Vector2(lx5 + phoff5 * 5.0, -12), base, dirx)
				var foot5: Vector2 = _mirr(Vector2(lx5 + phoff5 * 11.0, 0), base, dirx)
				_thick_line(base + Vector2(lx5 * dirx, body_y + 4), knee5, 5.0, Color(0.85, 0.8, 0.72))
				_draw_leg(knee5, foot5, 4.0, Color(0.85, 0.8, 0.72))
		"deer":
			_ellipse(pos + Vector2(0, 6), 36.0, 8.0, Color(0, 0, 0, 0.2))
			var body_y2: float = -34.0
			_thick_line(_mirr(Vector2(-22, body_y2), base, dirx), _mirr(Vector2(22, body_y2), base, dirx), 20.0, Color(0.72, 0.48, 0.3))
			_ellipse(_mirr(Vector2(0, body_y2), base, dirx), 22.0, 14.0, Color(0.72, 0.48, 0.3))
			draw_circle(_mirr(Vector2(-4, body_y2 - 4), base, dirx), 4.0, Color(0.95, 0.88, 0.75))
			draw_circle(_mirr(Vector2(8, body_y2 + 2), base, dirx), 3.0, Color(0.95, 0.88, 0.75))
			var neck4: Vector2 = _mirr(Vector2(26, body_y2 - 6), base, dirx)
			var hd4: Vector2 = _mirr(Vector2(34, body_y2 - 26), base, dirx)
			_thick_line(_mirr(Vector2(20, body_y2), base, dirx), neck4, 11.0, Color(0.72, 0.48, 0.3))
			_thick_line(neck4, hd4, 9.0, Color(0.75, 0.52, 0.33))
			_ellipse(hd4, 9.0, 7.0, Color(0.78, 0.55, 0.36))
			draw_circle(_mirr(Vector2(38, body_y2 - 28), base, dirx), 2.0, Color(0.12, 0.08, 0.05))
			var nose4: Vector2 = _mirr(Vector2(42, body_y2 - 24), base, dirx)
			draw_circle(nose4, 2.5, Color(0.2, 0.12, 0.08))
			for sgn4 in [1.0, -1.0]:
				var ant1: Vector2 = _mirr(Vector2(30, body_y2 - 40), base, dirx)
				var ant2: Vector2 = _mirr(Vector2(38, body_y2 - 48), base, dirx)
				_thick_line(hd4 + Vector2(-2 * dirx * sgn4, -6), ant1, 2.5, Color(0.6, 0.48, 0.34))
				_thick_line(ant1, ant2, 2.0, Color(0.6, 0.48, 0.34))
			var tail4: Vector2 = _mirr(Vector2(-26, body_y2 - 6), base, dirx)
			draw_circle(tail4, 4.5, Color(0.95, 0.9, 0.8))
			for lx6 in [-16.0, -8.0, 12.0, 20.0]:
				var phoff6: float = sw if lx6 > 0.0 else sw2
				var knee6: Vector2 = _mirr(Vector2(lx6 + phoff6 * 5.0, -16), base, dirx)
				var foot6: Vector2 = _mirr(Vector2(lx6 + phoff6 * 12.0, 0), base, dirx)
				_thick_line(base + Vector2(lx6 * dirx, body_y2 + 6), knee6, 5.0, Color(0.68, 0.45, 0.28))
				_draw_leg(knee6, foot6, 4.0, Color(0.68, 0.45, 0.28))
		"bat":
			var flap: float = sin(ph * 2.4 + t * 6.0) * 10.0
			var hover_y: float = -46.0 + sin(t * 2.6 + sd) * 6.0
			var bc: Vector2 = pos + Vector2(0, hover_y)
			for sgn5 in [1.0, -1.0]:
				var wingtip: Vector2 = bc + Vector2(sgn5 * 34.0, -6.0 + flap * 0.6)
				var wingmid: Vector2 = bc + Vector2(sgn5 * 18.0, -12.0 + flap)
				var wingbase: Vector2 = bc + Vector2(sgn5 * 6.0, 0)
				_poly([wingbase, wingmid, wingtip, bc + Vector2(sgn5 * 16.0, 8.0)], Color(0.32, 0.24, 0.42, 0.95))
			_ellipse(bc, 11.0, 9.0, Color(0.42, 0.32, 0.52))
			_ellipse(bc + Vector2(0, -8), 8.0, 6.0, Color(0.48, 0.38, 0.58))
			for sgn6 in [1.0, -1.0]:
				draw_circle(bc + Vector2(sgn6 * 4.0, -10), 2.2, Color(0.95, 0.3, 0.3))
				_poly([bc + Vector2(sgn6 * 6.0, -14), bc + Vector2(sgn6 * 9.0, -20), bc + Vector2(sgn6 * 4.0, -18)], Color(0.42, 0.32, 0.52))
			_thick_line(bc + Vector2(-4, 6), bc + Vector2(-6, 12 + sin(t * 8.0 + sd) * 2.0), 2.5, Color(0.35, 0.28, 0.45))
			_thick_line(bc + Vector2(4, 6), bc + Vector2(6, 12 + cos(t * 8.0 + sd) * 2.0), 2.5, Color(0.35, 0.28, 0.45))
		"spider":
			_ellipse(pos + Vector2(0, 6), 26.0, 6.0, Color(0, 0, 0, 0.25))
			var ab: Vector2 = _mirr(Vector2(-12, -16), base, dirx)
			_ellipse(ab, 13.0, 11.0, Color(0.3, 0.24, 0.34))
			draw_circle(ab + Vector2(-4, -4), 3.5, Color(0.55, 0.3, 0.5))
			var hd5: Vector2 = _mirr(Vector2(8, -12), base, dirx)
			_ellipse(hd5, 9.0, 7.0, Color(0.36, 0.3, 0.42))
			for sgn7 in [1.0, -1.0]:
				draw_circle(hd5 + Vector2(sgn7 * 3.0, -2), 1.8, Color(1, 0.25, 0.3))
			for li2 in range(4):
				var lx7: float = -8.0 + float(li2) * 6.0
				for side in [1.0, -1.0]:
					var phoff7: float = sw if (li2 % 2 == 0) == (side > 0.0) else sw2
					var knee7: Vector2 = base + Vector2(lx7 * dirx + phoff7 * 4.0, -14.0)
					knee7.x += side * 16.0 * dirx
					knee7.y -= 6.0
					var foot7: Vector2 = base + Vector2(lx7 * dirx + phoff7 * 9.0, 2.0)
					foot7.x += side * 22.0 * dirx
					_thick_line(base + Vector2(lx7 * dirx, -8), knee7, 3.0, Color(0.28, 0.22, 0.36))
					_draw_leg(knee7, foot7, 2.5, Color(0.28, 0.22, 0.36))
		"crab":
			_ellipse(pos + Vector2(0, 6), 24.0, 5.0, Color(0, 0, 0, 0.2))
			_ellipse(base + Vector2(0, -10), 16.0, 10.0, Color(0.9, 0.42, 0.3))
			for sgn8 in [1.0, -1.0]:
				var claw2: Vector2 = _mirr(Vector2(18, -14 + sgn8 * 4.0), base, dirx)
				_ellipse(claw2, 8.0, 6.0, Color(0.95, 0.5, 0.36))
				_thick_line(base + Vector2(sgn8 * 8.0 * dirx, -8), claw2, 4.0, Color(0.85, 0.38, 0.28))
			for li3 in range(3):
				var lx8: float = -10.0 + float(li3) * 10.0
				for side2 in [1.0, -1.0]:
					var phoff8: float = sw if (li3 % 2 == 0) == (side2 > 0.0) else sw2
					var knee8: Vector2 = base + Vector2((lx8 + phoff8 * 4.0) * dirx, -4.0)
					knee8.x += side2 * 14.0
					var foot8: Vector2 = base + Vector2((lx8 + phoff8 * 8.0) * dirx, 4.0)
					foot8.x += side2 * 20.0
					_thick_line(base + Vector2(lx8 * dirx, -6), knee8, 3.0, Color(0.8, 0.36, 0.26))
					_draw_leg(knee8, foot8, 2.5, Color(0.8, 0.36, 0.26))
			for sgn9 in [1.0, -1.0]:
				draw_circle(base + Vector2(sgn9 * 5.0, -20), 2.5, Color(0.15, 0.1, 0.08))
				_thick_line(base + Vector2(sgn9 * 5.0, -14), base + Vector2(sgn9 * 5.0, -18), 2.0, Color(0.85, 0.38, 0.28))
		"gull":
			var gy: float = -58.0 + sin(t * 2.2 + sd) * 7.0
			var gpos: Vector2 = pos + Vector2(0, gy)
			var flap2: float = sin(t * 7.0 + sd) * 14.0
			for sgn10 in [1.0, -1.0]:
				var wingtip2: Vector2 = gpos + Vector2(sgn10 * 30.0, -4.0 + flap2 * 0.5)
				var wingmid2: Vector2 = gpos + Vector2(sgn10 * 16.0, -8.0 + flap2)
				_thick_line(gpos, wingmid2, 6.0, Color(0.95, 0.95, 0.97))
				_thick_line(wingmid2, wingtip2, 4.0, Color(0.9, 0.9, 0.93))
			_ellipse(gpos, 12.0, 8.0, Color(0.97, 0.97, 0.99))
			var gh: Vector2 = gpos + Vector2(10 * dirx, -4)
			_ellipse(gh, 7.0, 6.0, Color(0.97, 0.97, 0.99))
			var bk: Vector2 = gh + Vector2(8 * dirx, 1)
			_poly([gh + Vector2(5 * dirx, -1), bk + Vector2(2 * dirx, 1), gh + Vector2(5 * dirx, 3)], Color(1.0, 0.65, 0.2))
			draw_circle(gh + Vector2(2 * dirx, -2), 1.8, Color(0.12, 0.12, 0.14))
			var tail5: Vector2 = gpos + Vector2(-14 * dirx, 2)
			_thick_line(gpos, tail5, 5.0, Color(0.9, 0.9, 0.93))
		"fish":
			var wig4: float = sin(ph * 4.0) * 8.0 * dirx
			_ellipse(pos + Vector2(0, 8), 20.0, 5.0, Color(0, 0, 0, 0.2))
			_ellipse(pos, 16.0, 9.0, Color(0.95, 0.55, 0.25))
			_ellipse(pos + Vector2(-4 * dirx, -2), 10.0, 6.0, Color(1.0, 0.65, 0.35))
			var tail6: Vector2 = pos + Vector2(-18 * dirx, wig4 * 0.4)
			_poly([pos + Vector2(-14 * dirx, 0), tail6 + Vector2(-8 * dirx, -8), tail6 + Vector2(-8 * dirx, 8)], Color(1.0, 0.6, 0.3))
			var fin6: Vector2 = pos + Vector2(-2 * dirx, -8 + wig4 * 0.3)
			_poly([pos + Vector2(-8 * dirx, -5), fin6, pos + Vector2(4 * dirx, -5)], Color(1.0, 0.7, 0.4))
			draw_circle(pos + Vector2(9 * dirx, -2), 2.5, Color(0.12, 0.1, 0.1))
			draw_circle(pos + Vector2(10 * dirx, -3), 0.9, Color(1, 1, 1))
			var bubx: float = pos.x + 14.0 * dirx + sin(t * 2.0 + sd) * 4.0
			var buby: float = pos.y - 12.0 - fmod(t * 18.0 + sd * 10.0, 24.0)
			draw_circle(Vector2(bubx, buby), 2.5, Color(1, 1, 1, 0.5))
		"wisp":
			var wy: float = -20.0 + sin(t * 2.8 + sd) * 6.0
			var wpos: Vector2 = pos + Vector2(0, wy)
			var wr: float = 13.0 + sin(t * 3.5 + sd) * 2.5
			draw_circle(wpos, wr + 8.0, Color(0.7, 0.55, 1.0, 0.18))
			draw_circle(wpos, wr, Color(0.8, 0.68, 1.0, 0.85))
			draw_circle(wpos + Vector2(-3, -3), 4.5, Color(1, 0.98, 1, 0.9))
			draw_circle(wpos + Vector2(-4 * dirx, -1), 2.0, Color(0.25, 0.18, 0.45))
			draw_circle(wpos + Vector2(4 * dirx, -1), 2.0, Color(0.25, 0.18, 0.45))
			var wtail: Vector2 = wpos + Vector2(-dirx * 8.0, 12 + sin(t * 5.0 + sd) * 4.0)
			_poly([wpos + Vector2(-6, 8), wtail, wpos + Vector2(6, 8)], Color(0.8, 0.68, 1.0, 0.7))
		_:
			pass
