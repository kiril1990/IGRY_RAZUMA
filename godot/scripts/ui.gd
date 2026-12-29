extends CanvasLayer
## Мобильный интерфейс телефона:
## - экран выбора: только карточки персонажей, «Настройки», «Правила», «Начать игру»;
## - в игре: сверху компактные статусы игроков, снизу большой кубик + маленький кубик результата;
## - кнопка «Назад» телефона: закрыть настройки/правила -> вернуться к выбору -> выйти.

signal start_pressed(configs: Array)
signal dice_pressed
signal modal_choice(choice: String)
signal back_to_setup

const CHAR_LIST := [
	{"id": "ork", "name": "Орк", "gender": "male"},
	{"id": "elf", "name": "Эльф", "gender": "male"},
	{"id": "mermaid", "name": "Русалка", "gender": "female"},
	{"id": "fairy", "name": "Фея", "gender": "female"},
]
const ZONE_NAMES := [
	"Пустыня забвения", "Горы стиснения", "Пещера страсти",
	"Море удовольствия", "Пучина разврата"
]
const ZONE_ICONS := ["🏜️", "🏔️", "🔥", "🌊", "🌌"]
const DICE_DOTS := {
	1: [4],
	2: [0, 8],
	3: [0, 4, 8],
	4: [0, 2, 6, 8],
	5: [0, 2, 4, 6, 8],
	6: [0, 2, 3, 5, 6, 8],
}
const SETTINGS_PATH := "user://settings.cfg"

var setup_panel: PanelContainer
var cards_box: GridContainer
var hud: Control
var status_box: HBoxContainer
var hint_panel: PanelContainer
var hint_label: Label
var dice_button: Button
var joy_base: Panel
var joy_knob: Panel
var dice_dots: Array = []
var dice_empty_label: Label
var _dice_timer: Timer
var _dice_ticks: int = 0
var _dice_final: int = 0
var modal_root: Control
var modal_text: Label
var modal_buttons: VBoxContainer
var settings_root: Control
var settings_name_box: VBoxContainer
var hints_check: CheckBox
var rules_root: Control

var name_edits: Array = []
var count_buttons: Array = []
var char_panels: Array = []

var player_count: int = 2
var player_names: Array = ["", "", "", ""]
var player_genders: Array = [0, 0, 0, 0]
var player_chars: Array = ["ork", "ork", "ork", "ork"]
var settings_show_hints: bool = true
var _last_back_msec: int = 0


func _ready() -> void:
	_load_settings()
	_build_setup()
	get_viewport().size_changed.connect(_on_viewport_resized)
	_build_hud()
	_build_modal()
	_build_settings()
	_build_rules()
	hud.visible = false


# ==========================================
# СТИЛИ И КНОПКИ
# ==========================================

func _style(bg: Color, border: Color, border_w: int, radius: int, margin: int) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.set_content_margin_all(margin)
	return sb


func _panel_style() -> StyleBoxFlat:
	return _style(Color(0.13, 0.07, 0.24, 0.96), Color(0.96, 0.78, 0.43, 0.85), 2, 16, 16)


func _card_style() -> StyleBoxFlat:
	return _style(Color(0.08, 0.04, 0.16, 0.90), Color(1, 1, 1, 0.16), 1, 14, 10)


func _choice_style(selected: bool) -> StyleBoxFlat:
	if selected:
		return _style(Color(0.38, 0.16, 0.48, 0.62), Color(0.96, 0.78, 0.43, 1.0), 3, 12, 8)
	return _style(Color(0, 0, 0, 0.18), Color(1, 1, 1, 0.12), 1, 12, 8)


func _chip_style(active: bool) -> StyleBoxFlat:
	if active:
		return _style(Color(0.48, 0.18, 0.55, 0.94), Color(0.96, 0.78, 0.43, 1.0), 2, 12, 7)
	return _style(Color(0.05, 0.03, 0.10, 0.74), Color(1, 1, 1, 0.18), 1, 12, 7)


func _btn(text: String, font_size: int = 20) -> Button:
	var b := Button.new()
	b.text = text
	b.focus_mode = Control.FOCUS_NONE
	b.add_theme_font_size_override("font_size", font_size)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.48, 0.18, 0.55, 1.0)
	sb.set_corner_radius_all(14)
	sb.set_content_margin_all(12)
	b.add_theme_stylebox_override("normal", sb)
	var sbp := sb.duplicate() as StyleBoxFlat
	sbp.bg_color = Color(0.62, 0.24, 0.70, 1.0)
	b.add_theme_stylebox_override("hover", sbp)
	b.add_theme_stylebox_override("pressed", sbp)
	return b


func _gold_pressed_style() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.96, 0.78, 0.43, 1.0)
	sb.set_corner_radius_all(14)
	sb.set_content_margin_all(12)
	return sb


func _label(text: String, size: int, color: Color = Color.WHITE) -> Label:
	var l := Label.new()
	l.text = text
	l.add_theme_font_size_override("font_size", size)
	l.add_theme_color_override("font_color", color)
	return l


func _panel_text_width() -> float:
	var w: float = get_viewport().get_visible_rect().size.x
	if w <= 0.0:
		w = 720.0
	return clampf(w * 0.84, 300.0, 640.0)


func _make_overlay() -> Dictionary:
	var root := Control.new()
	root.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.mouse_filter = Control.MOUSE_FILTER_STOP
	root.visible = false
	add_child(root)
	var dim := ColorRect.new()
	dim.color = Color(0, 0, 0, 0.58)
	dim.set_anchors_preset(Control.PRESET_FULL_RECT)
	root.add_child(dim)
	var center := CenterContainer.new()
	center.set_anchors_preset(Control.PRESET_FULL_RECT)
	center.mouse_filter = Control.MOUSE_FILTER_IGNORE
	root.add_child(center)
	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 14)
	margin.add_theme_constant_override("margin_right", 14)
	margin.add_theme_constant_override("margin_top", 20)
	margin.add_theme_constant_override("margin_bottom", 20)
	center.add_child(margin)
	var panel := PanelContainer.new()
	panel.add_theme_stylebox_override("panel", _panel_style())
	margin.add_child(panel)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 12)
	panel.add_child(vb)
	return {"root": root, "box": vb}


func _clear_box(box: Container) -> void:
	for c in box.get_children():
		box.remove_child(c)
		c.free()


# ==========================================
# НАСТРОЙКИ (сохранение)
# ==========================================

func _default_char(gender: int) -> String:
	return "ork" if gender == 0 else "mermaid"


func _display_name(i: int) -> String:
	var nm: String = String(player_names[i]).strip_edges()
	return nm if nm != "" else "Игрок %d" % (i + 1)


func _load_settings() -> void:
	var cfg := ConfigFile.new()
	if cfg.load(SETTINGS_PATH) == OK:
		player_count = clampi(int(cfg.get_value("players", "count", 2)), 2, 4)
		var names_cfg: Variant = cfg.get_value("players", "names", [])
		if names_cfg is Array:
			for i in range(mini((names_cfg as Array).size(), 4)):
				player_names[i] = String((names_cfg as Array)[i])
		var genders_cfg: Variant = cfg.get_value("players", "genders", [])
		if genders_cfg is Array:
			for i in range(mini((genders_cfg as Array).size(), 4)):
				player_genders[i] = clampi(int((genders_cfg as Array)[i]), 0, 1)
		settings_show_hints = bool(cfg.get_value("ui", "show_hints", true))
	for i in range(4):
		player_chars[i] = _default_char(int(player_genders[i]))


func _save_settings() -> void:
	var cfg := ConfigFile.new()
	cfg.set_value("players", "count", player_count)
	cfg.set_value("players", "names", player_names)
	cfg.set_value("players", "genders", player_genders)
	cfg.set_value("ui", "show_hints", settings_show_hints)
	cfg.save(SETTINGS_PATH)


# ==========================================
# ЭКРАН ВЫБОРА ИГРОКОВ
# ==========================================

func _build_setup() -> void:
	setup_panel = PanelContainer.new()
	setup_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	setup_panel.add_theme_stylebox_override(
		"panel", _style(Color(0.10, 0.05, 0.20, 0.98), Color(0, 0, 0, 0), 0, 0, 0))
	add_child(setup_panel)

	var margin := MarginContainer.new()
	margin.add_theme_constant_override("margin_left", 16)
	margin.add_theme_constant_override("margin_right", 16)
	margin.add_theme_constant_override("margin_top", 14)
	margin.add_theme_constant_override("margin_bottom", 16)
	setup_panel.add_child(margin)

	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 12)
	margin.add_child(vb)

	var title := _label("🎲 Игры разума", 28, Color(0.98, 0.85, 0.55))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(title)

	var scroll := ScrollContainer.new()
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	vb.add_child(scroll)
	# Сетка карточек центрируется в доступной области и при нехватке места
	# уезжает в скролл — так раскладка всегда на весь экран, а не в углу.
	var center := CenterContainer.new()
	center.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	center.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.add_child(center)
	cards_box = GridContainer.new()
	cards_box.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	cards_box.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	cards_box.add_theme_constant_override("h_separation", 12)
	cards_box.add_theme_constant_override("v_separation", 12)
	center.add_child(cards_box)

	var row_btns := HBoxContainer.new()
	row_btns.add_theme_constant_override("separation", 12)
	vb.add_child(row_btns)
	var settings_btn := _btn("⚙ Настройки", 18)
	settings_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	settings_btn.custom_minimum_size = Vector2(0, 56)
	settings_btn.pressed.connect(_open_settings)
	row_btns.add_child(settings_btn)
	var rules_btn := _btn("📖 Правила", 18)
	rules_btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	rules_btn.custom_minimum_size = Vector2(0, 56)
	rules_btn.pressed.connect(func() -> void: rules_root.visible = true)
	row_btns.add_child(rules_btn)

	var start_btn := _btn("▶ Начать игру", 24)
	start_btn.custom_minimum_size = Vector2(0, 64)
	start_btn.pressed.connect(_on_start_pressed)
	vb.add_child(start_btn)

	_rebuild_player_cards()


func _on_viewport_resized() -> void:
	# Поворот / ресайз окна: раскладка карточек подгоняется под новый экран.
	call_deferred("_rebuild_player_cards")


func _rebuild_player_cards() -> void:
	if cards_box == null:
		return
	_clear_box(cards_box)
	char_panels.clear()
	# Квадратные карточки на весь экран: 2 игрока — рядом в ряд, 4 — второй ряд
	# ниже первых двух. В ландшафте (ширина > высоты) все игроки — в один ряд,
	# чтобы сетка заполняла ширину, а не скучивалась слева.
	var vp_size: Vector2 = get_viewport().get_visible_rect().size
	if vp_size.x <= 0.0 or vp_size.y <= 0.0:
		vp_size = Vector2(720, 1280)
	var sep := 12.0
	var aspect: float = vp_size.x / maxf(vp_size.y, 1.0)
	var cols: int = 2
	if player_count > 2 and aspect >= 1.05:
		cols = player_count
	cards_box.columns = cols
	var rows: int = int(ceil(float(player_count) / float(cols)))
	# Доступная область: экран минус поля (16+16) и хром сверху/снизу
	# (заголовок, отступы, ряд кнопок 56, кнопка старта 64 — суммарно ~240).
	var avail_w: float = maxf(vp_size.x - 32.0, 240.0)
	var avail_h: float = maxf(vp_size.y - 240.0, 200.0)
	var cell_w: float = (avail_w - sep * float(cols - 1)) / float(cols)
	var cell_h: float = (avail_h - sep * float(rows - 1)) / float(rows)
	var side: float = clampf(minf(cell_w, cell_h), 150.0, 1200.0)
	var fs: float = clampf(side / 340.0, 0.85, 1.8)
	var tex_h: float = clampf(side * 0.40, 72.0, 360.0)
	for i in range(player_count):
		var gender: int = int(player_genders[i])
		var card := PanelContainer.new()
		card.custom_minimum_size = Vector2(side, side)
		card.add_theme_stylebox_override("panel", _card_style())
		card.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
		card.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		cards_box.add_child(card)
		var vb := VBoxContainer.new()
		vb.add_theme_constant_override("separation", 6)
		card.add_child(vb)

		vb.add_child(_label(_display_name(i), int(19.0 * fs), Color(0.98, 0.85, 0.55)))

		var gender_row := HBoxContainer.new()
		gender_row.add_theme_constant_override("separation", 10)
		vb.add_child(gender_row)
		var grp := ButtonGroup.new()
		for g in [0, 1]:
			var gb := _btn("Парень" if g == 0 else "Девушка", int(17.0 * fs))
			gb.toggle_mode = true
			gb.button_group = grp
			gb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			gb.custom_minimum_size = Vector2(0, clampf(42.0 * fs, 38.0, 68.0))
			gb.add_theme_stylebox_override("pressed", _gold_pressed_style())
			gb.add_theme_color_override("font_pressed_color", Color(0.16, 0.08, 0.05))
			gb.set_pressed_no_signal(gender == g)
			gb.pressed.connect(Callable(self, "_on_gender_selected").bind(i, g))
			gender_row.add_child(gb)

		var choices := HBoxContainer.new()
		choices.size_flags_vertical = Control.SIZE_EXPAND_FILL
		choices.add_theme_constant_override("separation", 10)
		vb.add_child(choices)
		var panel_map: Dictionary = {}
		for c in CHAR_LIST:
			if String(c["gender"]) != ("male" if gender == 0 else "female"):
				continue
			var cid: String = String(c["id"])
			var panel := PanelContainer.new()
			panel.custom_minimum_size = Vector2(maxf(side * 0.34, 80.0), tex_h + 40.0 * fs)
			panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			panel.size_flags_vertical = Control.SIZE_EXPAND_FILL
			panel.add_theme_stylebox_override("panel", _choice_style(cid == String(player_chars[i])))
			choices.add_child(panel)
			var inner := VBoxContainer.new()
			inner.add_theme_constant_override("separation", 4)
			panel.add_child(inner)
			var tex := TextureRect.new()
			# Портрет обязателен: если JPG не загрузился — кат-аут персонажа.
			var img: Texture2D = load("res://assets/%s.jpg" % cid) as Texture2D
			if img == null or img.get_height() <= 0:
				img = load("res://assets/%s-cutout.png" % cid) as Texture2D
			tex.texture = img
			tex.custom_minimum_size = Vector2(maxf(side * 0.30, 40.0), tex_h)
			tex.size_flags_horizontal = Control.SIZE_EXPAND_FILL
			tex.size_flags_vertical = Control.SIZE_EXPAND_FILL
			tex.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
			tex.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
			tex.mouse_filter = Control.MOUSE_FILTER_IGNORE
			inner.add_child(tex)
			var click := Button.new()
			click.flat = true
			click.focus_mode = Control.FOCUS_NONE
			# Прозрачная кнопка поверх портрета: не перекрывает картинку героя.
			var clear_sb := _style(Color(0, 0, 0, 0), Color(0, 0, 0, 0), 0, 0, 0)
			for st_name in ["normal", "hover", "pressed", "focus", "disabled"]:
				click.add_theme_stylebox_override(st_name, clear_sb)
			click.pressed.connect(Callable(self, "_on_char_selected").bind(i, cid))
			panel.add_child(click)
			var nm := _label(String(c["name"]), int(17.0 * fs))
			nm.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
			inner.add_child(nm)
			panel_map[cid] = panel
		char_panels.append(panel_map)


func _on_gender_selected(i: int, g: int) -> void:
	player_genders[i] = g
	player_chars[i] = _default_char(g)
	_save_settings()
	call_deferred("_rebuild_player_cards")


func _on_char_selected(i: int, cid: String) -> void:
	player_chars[i] = cid
	var panel_map: Dictionary = char_panels[i]
	for key in panel_map.keys():
		(panel_map[key] as PanelContainer).add_theme_stylebox_override(
			"panel", _choice_style(String(key) == cid))


func _on_start_pressed() -> void:
	var configs: Array = []
	for i in range(player_count):
		configs.append({"name": _display_name(i), "char": String(player_chars[i])})
	setup_panel.visible = false
	start_pressed.emit(configs)


# ==========================================
# HUD В ИГРЕ
# ==========================================

func _build_hud() -> void:
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(hud)

	# Верх: компактные статусы всех игроков
	var top := PanelContainer.new()
	top.add_theme_stylebox_override(
		"panel", _style(Color(0.06, 0.03, 0.11, 0.72), Color(1, 1, 1, 0.10), 1, 14, 8))
	top.set_anchors_preset(Control.PRESET_TOP_WIDE)
	top.offset_left = 8
	top.offset_right = -8
	top.offset_top = 8
	top.offset_bottom = 72
	hud.add_child(top)
	status_box = HBoxContainer.new()
	status_box.add_theme_constant_override("separation", 6)
	top.add_child(status_box)

	# Подсказка о цели — небольшой плашкой под статусами
	hint_panel = PanelContainer.new()
	hint_panel.add_theme_stylebox_override(
		"panel", _style(Color(0, 0, 0, 0.45), Color(1, 1, 1, 0.12), 1, 12, 8))
	hint_panel.set_anchors_preset(Control.PRESET_TOP_WIDE)
	hint_panel.offset_left = 14
	hint_panel.offset_right = -14
	hint_panel.offset_top = 78
	hint_panel.offset_bottom = 122
	hud.add_child(hint_panel)
	hint_label = _label("", 15)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	hint_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	hint_label.clip_text = true
	hint_panel.add_child(hint_label)
	hint_panel.visible = false

	# Низ: маленький кубик результата + большая кнопка броска
	var bottom := PanelContainer.new()
	bottom.add_theme_stylebox_override(
		"panel", _style(Color(0.06, 0.03, 0.11, 0.72), Color(1, 1, 1, 0.10), 1, 16, 10))
	bottom.set_anchors_preset(Control.PRESET_BOTTOM_WIDE)
	bottom.offset_left = 10
	bottom.offset_right = -10
	bottom.offset_top = -104
	bottom.offset_bottom = -10
	hud.add_child(bottom)
	var hb := HBoxContainer.new()
	hb.alignment = BoxContainer.ALIGNMENT_CENTER
	hb.add_theme_constant_override("separation", 14)
	bottom.add_child(hb)

	_build_dice_face(hb)

	dice_button = _btn("Бросить кубик", 24)
	dice_button.custom_minimum_size = Vector2(200, 72)
	dice_button.pressed.connect(func() -> void: dice_pressed.emit())
	hb.add_child(dice_button)

	joy_base = Panel.new()
	joy_base.size = Vector2(120, 120)
	joy_base.mouse_filter = Control.MOUSE_FILTER_IGNORE
	joy_base.add_theme_stylebox_override(
		"panel", _style(Color(1, 1, 1, 0.10), Color(1, 1, 1, 0.35), 2, 60, 0))
	joy_base.visible = false
	hud.add_child(joy_base)
	joy_knob = Panel.new()
	joy_knob.size = Vector2(48, 48)
	joy_knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
	joy_knob.add_theme_stylebox_override(
		"panel", _style(Color(1, 1, 1, 0.35), Color(1, 1, 1, 0.6), 2, 24, 0))
	joy_knob.visible = false
	hud.add_child(joy_knob)


func _build_dice_face(parent: Container) -> void:
	var face := Panel.new()
	face.custom_minimum_size = Vector2(66, 66)
	face.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	face.mouse_filter = Control.MOUSE_FILTER_IGNORE
	face.add_theme_stylebox_override(
		"panel", _style(Color(0.96, 0.93, 0.85, 1.0), Color(0.16, 0.08, 0.05, 1.0), 2, 13, 0))
	parent.add_child(face)

	var dot_style := _style(Color(0.16, 0.08, 0.20, 1.0), Color(0, 0, 0, 0), 0, 7, 0)
	dice_dots.clear()
	for gy in range(3):
		for gx in range(3):
			var dot := Panel.new()
			dot.size = Vector2(13, 13)
			dot.position = Vector2(14 + gx * 19, 14 + gy * 19) - Vector2(6.5, 6.5)
			dot.mouse_filter = Control.MOUSE_FILTER_IGNORE
			dot.add_theme_stylebox_override("panel", dot_style)
			dot.visible = false
			face.add_child(dot)
			dice_dots.append(dot)

	dice_empty_label = _label("?", 30, Color(0.45, 0.40, 0.35))
	dice_empty_label.set_anchors_preset(Control.PRESET_FULL_RECT)
	dice_empty_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	dice_empty_label.vertical_alignment = VERTICAL_ALIGNMENT_CENTER
	face.add_child(dice_empty_label)

	_dice_timer = Timer.new()
	_dice_timer.wait_time = 0.07
	_dice_timer.timeout.connect(_on_dice_anim_tick)
	add_child(_dice_timer)


func _build_modal() -> void:
	var o := _make_overlay()
	modal_root = o["root"] as Control
	var vb := o["box"] as VBoxContainer
	modal_text = _label("", 18)
	modal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	modal_text.custom_minimum_size.x = _panel_text_width()
	vb.add_child(modal_text)
	modal_buttons = VBoxContainer.new()
	modal_buttons.add_theme_constant_override("separation", 10)
	vb.add_child(modal_buttons)


func show_hud(v: bool) -> void:
	hud.visible = v


func show_setup() -> void:
	hud.visible = false
	settings_root.visible = false
	rules_root.visible = false
	modal_root.visible = false
	set_dice_roll(0)
	set_hint("")
	setup_panel.visible = true


func set_players_status(players_data: Array, current_idx: int) -> void:
	if status_box == null:
		return
	_clear_box(status_box)
	for i in range(players_data.size()):
		var p: Dictionary = players_data[i]
		var chip := PanelContainer.new()
		chip.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		chip.size_flags_vertical = Control.SIZE_EXPAND_FILL
		chip.add_theme_stylebox_override("panel", _chip_style(i == current_idx))
		status_box.add_child(chip)
		var hb := HBoxContainer.new()
		hb.add_theme_constant_override("separation", 7)
		chip.add_child(hb)
		var avatar := TextureRect.new()
		avatar.texture = load("res://assets/%s-cutout.png" % String(p.get("char", "ork"))) as Texture2D
		avatar.custom_minimum_size = Vector2(34, 34)
		avatar.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		avatar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		avatar.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
		avatar.mouse_filter = Control.MOUSE_FILTER_IGNORE
		hb.add_child(avatar)
		var vb := VBoxContainer.new()
		vb.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		vb.size_flags_vertical = Control.SIZE_SHRINK_CENTER
		hb.add_child(vb)
		var nm := _label(String(p.get("name", "Игрок")), 14)
		nm.clip_text = true
		nm.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		vb.add_child(nm)
		var pos: int = int(p.get("pos", 0))
		var ps := _label("старт" if pos == 0 else "клетка %d" % pos, 12,
			Color(0.96, 0.78, 0.43) if i == current_idx else Color(0.80, 0.80, 0.88))
		vb.add_child(ps)


func set_current(_pname: String, _cid: String) -> void:
	# Совместимость со старым API: актуальный статус рисует set_players_status().
	pass


func set_hint(text: String) -> void:
	if hint_label == null:
		return
	hint_label.text = text
	hint_panel.visible = settings_show_hints and text != ""


func set_dice_roll(value: int) -> void:
	if dice_dots.is_empty():
		return
	var active: Array = DICE_DOTS.get(value, [])
	for idx in range(dice_dots.size()):
		(dice_dots[idx] as Control).visible = idx in active
	dice_empty_label.visible = active.is_empty()


func animate_dice_roll(final_value: int) -> void:
	_dice_final = final_value
	_dice_ticks = 7
	if _dice_timer != null:
		_dice_timer.start()


func _on_dice_anim_tick() -> void:
	if _dice_ticks > 0:
		_dice_ticks -= 1
		set_dice_roll(randi_range(1, 6))
	else:
		set_dice_roll(_dice_final)
		_dice_timer.stop()


func set_dice_enabled(v: bool) -> void:
	if dice_button != null:
		dice_button.disabled = not v


func _zone_of(pos: int) -> int:
	return clampi((pos - 1) / 30, 0, 4)


func _task_line(zi: int) -> String:
	var lines := [
		"Снять одну вещь и описать свои фантазии — по согласию, можно заменить лёгким заданием.",
		"Массаж плеч партнёру в течение минуты, глядя в глаза.",
		"Сказать шёпотом, что нравится в этом месте, и изобразить жар пещеры.",
		"Намочить губы водой и оставить след на коже партнёра (по желанию).",
		"Признаться в одном тайном желании, которое можно выполнить позже.",
	]
	return lines[zi]


func show_event(kind: String, pos: int, _cid: String) -> void:
	_clear_box(modal_buttons)
	var zi: int = _zone_of(pos)
	var title: String = "%s Клетка %d · %s" % [ZONE_ICONS[zi], pos, ZONE_NAMES[zi]]
	if kind == "task":
		modal_text.text = title + "\n\n📜 Задание:\n" + _task_line(zi) + "\n\nМожно пропустить в любой момент; «Стоп» — сразу стоп."
		_add_modal_button("Выполнено", "task_done")
		_add_modal_button("Пропустить", "skip")
	elif kind == "choice":
		modal_text.text = title + "\n\n🎭 Выбор:\nПропустить следующий ход — или выполнить задание прямо сейчас?"
		_add_modal_button("Задание сейчас", "task_now")
		_add_modal_button("Пропустить ход", "skip")
	elif kind == "trap":
		modal_text.text = title + "\n\n🪤 Ловушка! Идите назад на 2–3 клетки раньше предыдущей клетки с заданием."
		_add_modal_button("Идти назад", "trap_back")
	elif kind == "finish":
		modal_text.text = title + "\n\n🏆 Финиш! Вы прошли все 150 клеток."
		_add_modal_button("Далее", "finish")
	modal_root.visible = true


func _add_modal_button(text: String, choice: String) -> void:
	var b := _btn(text, 20)
	b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	b.custom_minimum_size = Vector2(0, 56)
	b.pressed.connect(func() -> void:
		modal_root.visible = false
		modal_choice.emit(choice))
	modal_buttons.add_child(b)


func set_joystick(origin: Vector2, vec: Vector2, active: bool) -> void:
	if joy_base == null or joy_knob == null:
		return
	joy_base.visible = active
	joy_knob.visible = active
	if active:
		joy_base.position = origin - joy_base.size * 0.5
		joy_knob.position = origin + vec.clamp(Vector2(-1, -1), Vector2(1, 1)) * 34.0 - joy_knob.size * 0.5


# ==========================================
# НАСТРОЙКИ И ПРАВИЛА (панели)
# ==========================================

func _build_settings() -> void:
	var o := _make_overlay()
	settings_root = o["root"] as Control
	var vb := o["box"] as VBoxContainer

	var title := _label("⚙ Настройки", 24, Color(0.98, 0.85, 0.55))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(title)

	vb.add_child(_label("Количество игроков", 17))
	var count_row := HBoxContainer.new()
	count_row.add_theme_constant_override("separation", 10)
	vb.add_child(count_row)
	var grp := ButtonGroup.new()
	count_buttons.clear()
	for n in [2, 3, 4]:
		var b := _btn(str(n), 20)
		b.toggle_mode = true
		b.button_group = grp
		b.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		b.custom_minimum_size = Vector2(0, 52)
		b.add_theme_stylebox_override("pressed", _gold_pressed_style())
		b.add_theme_color_override("font_pressed_color", Color(0.16, 0.08, 0.05))
		b.pressed.connect(Callable(self, "_on_player_count_selected").bind(n))
		count_row.add_child(b)
		count_buttons.append(b)

	vb.add_child(_label("Имена игроков", 17))
	settings_name_box = VBoxContainer.new()
	settings_name_box.add_theme_constant_override("separation", 8)
	vb.add_child(settings_name_box)
	name_edits.clear()
	for i in range(4):
		var le := LineEdit.new()
		le.placeholder_text = "Игрок %d" % (i + 1)
		le.custom_minimum_size = Vector2(_panel_text_width(), 48)
		le.add_theme_font_size_override("font_size", 18)
		le.text_changed.connect(Callable(self, "_on_name_changed").bind(i))
		settings_name_box.add_child(le)
		name_edits.append(le)

	hints_check = CheckBox.new()
	hints_check.text = "Показывать подсказку о цели"
	hints_check.add_theme_font_size_override("font_size", 17)
	hints_check.button_pressed = settings_show_hints
	hints_check.toggled.connect(func(v: bool) -> void:
		settings_show_hints = v
		_save_settings()
		set_hint(hint_label.text if hint_label != null else ""))
	vb.add_child(hints_check)

	var done := _btn("Готово", 20)
	done.custom_minimum_size = Vector2(0, 56)
	done.pressed.connect(_close_settings)
	vb.add_child(done)

	_refresh_settings_panel()


func _refresh_settings_panel() -> void:
	for idx in range(count_buttons.size()):
		(count_buttons[idx] as Button).set_pressed_no_signal(player_count == idx + 2)
	for i in range(name_edits.size()):
		var le := name_edits[i] as LineEdit
		le.visible = i < player_count
		le.text = String(player_names[i])
	if hints_check != null:
		hints_check.button_pressed = settings_show_hints


func _open_settings() -> void:
	_refresh_settings_panel()
	settings_root.visible = true


func _close_settings() -> void:
	settings_root.visible = false
	_save_settings()
	_rebuild_player_cards()


func _on_player_count_selected(n: int) -> void:
	if player_count == n:
		return
	player_count = n
	_save_settings()
	_refresh_settings_panel()
	call_deferred("_rebuild_player_cards")


func _on_name_changed(text: String, i: int) -> void:
	player_names[i] = text
	_save_settings()


func _build_rules() -> void:
	var o := _make_overlay()
	rules_root = o["root"] as Control
	var vb := o["box"] as VBoxContainer

	var title := _label("📖 Правила", 24, Color(0.98, 0.85, 0.55))
	title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(title)

	var vp: Vector2 = get_viewport().get_visible_rect().size
	var w: float = _panel_text_width()
	var h: float = clampf(vp.y * 0.42, 260.0, 430.0) if vp.y > 0.0 else 400.0
	var scroll := ScrollContainer.new()
	scroll.custom_minimum_size = Vector2(w, h)
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	vb.add_child(scroll)
	var text := _label(
		"Как играть\n"
		+ "• Игроки ходят по очереди и бросают кубик кнопкой внизу экрана.\n"
		+ "• После броска нужно довести персонажа пешком до подсвеченного камня.\n"
		+ "• Красные клетки — задания (каждая 5-я клетка).\n"
		+ "• Чёрные клетки (8, 18, 28…) — выбор: пропустить ход или выполнить задание сейчас.\n"
		+ "• Зелёные ловушки откатывают назад перед предыдущей клеткой с заданием.\n"
		+ "• Переброс за финиш отскакивает назад от клетки 150.\n\n"
		+ "Все задания — только по согласию: любое можно пропустить или заменить. "
		+ "«Стоп» прекращает всё сразу.\n\n"
		+ "Управление: виртуальный джойстик слева или WASD/стрелки.", 17)
	text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(text)

	var ok := _btn("Понятно", 20)
	ok.custom_minimum_size = Vector2(0, 56)
	ok.pressed.connect(func() -> void: rules_root.visible = false)
	vb.add_child(ok)


# ==========================================
# СИСТЕМНАЯ КНОПКА «НАЗАД»
# ==========================================

func _input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		_handle_back()
		get_viewport().set_input_as_handled()


func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_GO_BACK_REQUEST:
		_handle_back()


func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		get_viewport().set_input_as_handled()


func _handle_back() -> bool:
	var now: int = Time.get_ticks_msec()
	if now - _last_back_msec < 350:
		return false
	_last_back_msec = now
	if rules_root != null and rules_root.visible:
		rules_root.visible = false
		return true
	if settings_root != null and settings_root.visible:
		_close_settings()
		return true
	if modal_root != null and modal_root.visible:
		# Событие требует выбора кнопки — «Назад» его не закрывает.
		return true
	if hud != null and hud.visible:
		show_setup()
		back_to_setup.emit()
		return true
	get_tree().quit()
	return true
