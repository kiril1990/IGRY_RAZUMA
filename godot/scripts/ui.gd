extends CanvasLayer
## Интерфейс: экран выбора игроков, HUD (кубик, подсказка, джойстик), модалки событий.

signal start_pressed(configs: Array)
signal dice_pressed
signal modal_choice(choice: String)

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

var setup_panel: PanelContainer
var hud: Control
var hud_label: Label
var hud_avatar: TextureRect
var hint_label: Label
var dice_button: Button
var modal: PanelContainer
var modal_text: Label
var modal_buttons: HBoxContainer
var joy_base: ColorRect
var joy_knob: ColorRect
var name_edits: Array = []
var gender_opts: Array = []
var char_opts: Array = []
var portrait_views: Array = []


func _ready() -> void:
	_build_setup()
	_build_hud()
	_build_modal()
	hud.visible = false
	modal.visible = false


func _panel_style() -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.13, 0.07, 0.24, 0.94)
	sb.border_color = Color(0.96, 0.78, 0.43, 0.8)
	sb.set_border_width_all(2)
	sb.set_corner_radius_all(14)
	sb.set_content_margin_all(18)
	return sb


func _btn(text: String, font_size: int = 20) -> Button:
	var b := Button.new()
	b.text = text
	b.add_theme_font_size_override("font_size", font_size)
	var sb := StyleBoxFlat.new()
	sb.bg_color = Color(0.48, 0.18, 0.55, 1.0)
	sb.set_corner_radius_all(12)
	sb.set_content_margin_all(12)
	b.add_theme_stylebox_override("normal", sb)
	var sbp := sb.duplicate() as StyleBoxFlat
	sbp.bg_color = Color(0.62, 0.24, 0.70, 1.0)
	b.add_theme_stylebox_override("hover", sbp)
	b.add_theme_stylebox_override("pressed", sbp)
	return b


func _build_setup() -> void:
	setup_panel = PanelContainer.new()
	setup_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
	setup_panel.add_theme_stylebox_override("panel", _panel_style())
	add_child(setup_panel)

	var scroll := ScrollContainer.new()
	setup_panel.add_child(scroll)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 14)
	scroll.add_child(vb)

	var title := Label.new()
	title.text = "🎲 Игры разума"
	title.add_theme_font_size_override("font_size", 36)
	vb.add_child(title)
	var sub := Label.new()
	sub.text = "Ходилка 18+ для компании из 2–4 игроков на одном телефоне.\nПарни выбирают Орка или Эльфа, девушки — Русалку или Фею."
	sub.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vb.add_child(sub)
	var consent := Label.new()
	consent.text = "🔞 Только для взрослых и по согласию. Любое задание можно пропустить или заменить. «Стоп» — мгновенный стоп."
	consent.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	vb.add_child(consent)

	for i in range(2):
		var row := HBoxContainer.new()
		row.add_theme_constant_override("separation", 10)
		vb.add_child(row)
		var le := LineEdit.new()
		le.placeholder_text = "Игрок %d" % (i + 1)
		le.custom_minimum_size = Vector2(150, 44)
		row.add_child(le)
		name_edits.append(le)
		var gender := OptionButton.new()
		gender.add_item("Парень", 0)
		gender.add_item("Девушка", 1)
		row.add_child(gender)
		gender_opts.append(gender)
		var ch := OptionButton.new()
		row.add_child(ch)
		char_opts.append(ch)
		var portrait := TextureRect.new()
		portrait.custom_minimum_size = Vector2(64, 64)
		portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
		row.add_child(portrait)
		portrait_views.append(portrait)
		var idx := i
		gender.item_selected.connect(func(_id: int) -> void: _fill_chars(idx))
		ch.item_selected.connect(func(_id: int) -> void: _refresh_portrait(idx))
		_fill_chars(i)

	var start_btn := _btn("Начать игру", 24)
	start_btn.pressed.connect(_on_start_pressed)
	vb.add_child(start_btn)


func _fill_chars(player_idx: int) -> void:
	var gender: OptionButton = gender_opts[player_idx]
	var ch: OptionButton = char_opts[player_idx]
	var want: String = "male" if gender.selected == 0 else "female"
	ch.clear()
	for c in CHAR_LIST:
		if String(c["gender"]) == want:
			ch.add_item(String(c["name"]))
	_refresh_portrait(player_idx)


func _current_char_id(player_idx: int) -> String:
	var gender: OptionButton = gender_opts[player_idx]
	var want: String = "male" if gender.selected == 0 else "female"
	var sel: int = char_opts[player_idx].selected
	var k := 0
	for c in CHAR_LIST:
		if String(c["gender"]) == want:
			if k == sel:
				return String(c["id"])
			k += 1
	return "ork"


func _refresh_portrait(player_idx: int) -> void:
	var tex: Texture2D = load("res://assets/%s.jpg" % _current_char_id(player_idx))
	(portrait_views[player_idx] as TextureRect).texture = tex


func _on_start_pressed() -> void:
	var configs: Array = []
	for i in range(name_edits.size()):
		var nm: String = (name_edits[i] as LineEdit).text.strip_edges()
		if nm == "":
			nm = "Игрок %d" % (i + 1)
		configs.append({"name": nm, "char": _current_char_id(i)})
	setup_panel.visible = false
	start_pressed.emit(configs)


func _build_hud() -> void:
	hud = Control.new()
	hud.set_anchors_preset(Control.PRESET_FULL_RECT)
	hud.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(hud)

	var top := PanelContainer.new()
	top.add_theme_stylebox_override("panel", _panel_style())
	top.set_anchors_preset(Control.PRESET_TOP_WIDE)
	top.offset_bottom = 64
	hud.add_child(top)
	var hb := HBoxContainer.new()
	top.add_child(hb)
	hud_avatar = TextureRect.new()
	hud_avatar.custom_minimum_size = Vector2(48, 48)
	hud_avatar.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	hb.add_child(hud_avatar)
	hud_label = Label.new()
	hud_label.add_theme_font_size_override("font_size", 20)
	hb.add_child(hud_label)

	hint_label = Label.new()
	hint_label.add_theme_font_size_override("font_size", 17)
	hint_label.set_anchors_preset(Control.PRESET_CENTER_TOP)
	hint_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	hint_label.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.8))
	hint_label.add_theme_constant_override("shadow_offset_x", 2)
	hint_label.add_theme_constant_override("shadow_offset_y", 2)
	hud.add_child(hint_label)

	dice_button = _btn("🎲 Кубик", 26)
	dice_button.custom_minimum_size = Vector2(150, 76)
	dice_button.set_anchors_preset(Control.PRESET_BOTTOM_RIGHT)
	dice_button.position = Vector2(-170, -96)
	dice_button.size = Vector2(150, 76)
	dice_button.pressed.connect(func() -> void: dice_pressed.emit())
	hud.add_child(dice_button)

	joy_base = ColorRect.new()
	joy_base.color = Color(1, 1, 1, 0.15)
	joy_base.size = Vector2(110, 110)
	joy_base.visible = false
	hud.add_child(joy_base)
	joy_knob = ColorRect.new()
	joy_knob.color = Color(1, 1, 1, 0.45)
	joy_knob.size = Vector2(46, 46)
	joy_knob.visible = false
	hud.add_child(joy_knob)


func _build_modal() -> void:
	modal = PanelContainer.new()
	modal.add_theme_stylebox_override("panel", _panel_style())
	modal.set_anchors_preset(Control.PRESET_CENTER)
	modal.custom_minimum_size = Vector2(520, 0)
	add_child(modal)
	var vb := VBoxContainer.new()
	vb.add_theme_constant_override("separation", 14)
	modal.add_child(vb)
	modal_text = Label.new()
	modal_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	modal_text.add_theme_font_size_override("font_size", 20)
	vb.add_child(modal_text)
	modal_buttons = HBoxContainer.new()
	modal_buttons.add_theme_constant_override("separation", 12)
	vb.add_child(modal_buttons)


func show_hud(v: bool) -> void:
	hud.visible = v


func set_current(pname: String, cid: String) -> void:
	hud_label.text = pname
	hud_avatar.texture = load("res://assets/%s-cutout.png" % cid)


func set_hint(text: String) -> void:
	hint_label.text = text


func set_joystick(origin: Vector2, vec: Vector2, active: bool) -> void:
	joy_base.visible = active
	joy_knob.visible = active
	if active:
		joy_base.position = origin - joy_base.size * 0.5
		joy_knob.position = origin + vec.clamp(Vector2(-1, -1), Vector2(1, 1)) * 32.0 - joy_knob.size * 0.5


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
	for c in modal_buttons.get_children():
		c.queue_free()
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
	modal.visible = true


func _add_modal_button(text: String, choice: String) -> void:
	var b := _btn(text, 19)
	b.pressed.connect(func() -> void:
		modal.visible = false
		modal_choice.emit(choice))
	modal_buttons.add_child(b)
