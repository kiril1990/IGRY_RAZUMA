extends Node3D
## Живой GLB-герой: загружает готовую ригнутую модель (пилот — фея),
## нормализует размер/ориентацию и анимирует её процедурно по костям:
## взмахи крыльев, дыхание, покачивание рук/ног, взгляд головы, моргание
## (морфы, если есть), плюс покачивание корпуса. Если в GLB есть свои
## анимационные клипы (полёт/idle) — играет их и добавляет только боб и моргание.
## Модель: Cute Fairy by NABEel619 (Sketchfab), CC BY 4.0 — см. CREDITS в репозитории.

const MODEL_PATH := "res://assets/models/fairy.glb"
const TARGET_H := 2.5
const TARGET_W := 2.7

var auto_walk: bool = false
var controllable: bool = false
var species: String = "fairy"
var move_amount: float = 0.0
var swimming: bool = false

var _time: float = 0.0
var _rig: Node3D = null
var _model: Node3D = null
var _skel: Skeleton3D = null
var _player: AnimationPlayer = null
var _clip_mode: bool = false

var _b_hips: int = -1
var _b_spine: int = -1
var _b_chest: int = -1
var _b_neck: int = -1
var _b_head: int = -1
var _b_arm_l: int = -1
var _b_arm_r: int = -1
var _b_fore_l: int = -1
var _b_fore_r: int = -1
var _b_hand_l: int = -1
var _b_hand_r: int = -1
var _b_leg_l: int = -1
var _b_leg_r: int = -1
var _b_shin_l: int = -1
var _b_shin_r: int = -1
var _b_foot_l: int = -1
var _b_foot_r: int = -1
var _wing_bones: Array = []  # [bone_index, side_sign, depth_factor]
var _blink_morphs: Array = []  # [MeshInstance3D, blend_index]
var _smile_morphs: Array = []


func _ready() -> void:
	_seed_time()
	_rig = Node3D.new()
	_rig.name = "Rig"
	add_child(_rig)
	if not ResourceLoader.exists(MODEL_PATH):
		push_warning("GLB hero: model not found at " + MODEL_PATH)
		visible = false
		return
	var packed: PackedScene = load(MODEL_PATH)
	if packed == null:
		push_warning("GLB hero: failed to load " + MODEL_PATH)
		visible = false
		return
	_model = packed.instantiate() as Node3D
	if _model == null:
		visible = false
		return
	_rig.add_child(_model)
	_find_parts()
	# Нормализация после кадра: глобальные трансформы валидны только в дереве.
	_normalize.call_deferred()


func _seed_time() -> void:
	_time = randf() * 10.0


func _norm_name(n: String) -> String:
	var out: String = ""
	var low: String = n.to_lower()
	for i in range(low.length()):
		var c: String = low.substr(i, 1)
		if (c >= "a" and c <= "z") or (c >= "0" and c <= "9"):
			out += c
	return out


func _bone_by(pred) -> int:
	if _skel == null:
		return -1
	for i in range(_skel.get_bone_count()):
		if pred.call(_norm_name(_skel.get_bone_name(i))):
			return i
	return -1


func _find_parts() -> void:
	var skels: Array = find_children("*", "Skeleton3D", true, false)
	if not skels.is_empty():
		_skel = skels[0]
	var players: Array = find_children("*", "AnimationPlayer", true, false)
	if not players.is_empty():
		_player = players[0]

	_b_hips = _bone_by(func(nm: String) -> bool: return nm.contains("hips") or nm.contains("pelvis"))
	_b_spine = _bone_by(func(nm: String) -> bool: return nm.contains("spine") and not nm.contains("spine1") and not nm.contains("spine2"))
	_b_chest = _bone_by(func(nm: String) -> bool: return nm.contains("spine1") or nm.contains("spine2") or nm.contains("chest") or nm.contains("upperchest"))
	_b_neck = _bone_by(func(nm: String) -> bool: return nm == "neck" or nm.endswith("neck"))
	_b_head = _bone_by(func(nm: String) -> bool: return nm == "head" or nm.endswith("head"))
	_b_arm_l = _bone_by(func(nm: String) -> bool: return (nm.contains("upperarm") or nm.contains("leftarm")) and nm.contains("left"))
	_b_arm_r = _bone_by(func(nm: String) -> bool: return (nm.contains("upperarm") or nm.contains("rightarm")) and nm.contains("right"))
	_b_fore_l = _bone_by(func(nm: String) -> bool: return nm.contains("forearm") and nm.contains("left"))
	_b_fore_r = _bone_by(func(nm: String) -> bool: return nm.contains("forearm") and nm.contains("right"))
	_b_hand_l = _bone_by(func(nm: String) -> bool: return nm.contains("left") and nm.contains("hand") and not nm.contains("finger") and not nm.contains("thumb"))
	_b_hand_r = _bone_by(func(nm: String) -> bool: return nm.contains("right") and nm.contains("hand") and not nm.contains("finger") and not nm.contains("thumb"))
	_b_leg_l = _bone_by(func(nm: String) -> bool: return nm.contains("left") and (nm.contains("upleg") or nm.contains("thigh")))
	_b_leg_r = _bone_by(func(nm: String) -> bool: return nm.contains("right") and (nm.contains("upleg") or nm.contains("thigh")))
	_b_shin_l = _bone_by(func(nm: String) -> bool: return nm.contains("left") and nm.contains("leg") and not nm.contains("upleg") and not nm.contains("foot"))
	_b_shin_r = _bone_by(func(nm: String) -> bool: return nm.contains("right") and nm.contains("leg") and not nm.contains("upleg") and not nm.contains("foot"))
	_b_foot_l = _bone_by(func(nm: String) -> bool: return nm.contains("left") and nm.contains("foot"))
	_b_foot_r = _bone_by(func(nm: String) -> bool: return nm.contains("right") and nm.contains("foot"))

	if _skel != null:
		for i in range(_skel.get_bone_count()):
			var nm: String = _norm_name(_skel.get_bone_name(i))
			if nm.contains("wing"):
				var origin: Vector3 = _skel.get_bone_global_rest(i).origin
				var side_sign: float = 1.0 if origin.x >= 0.0 else -1.0
				if nm.contains("left"):
					side_sign = -1.0
				elif nm.contains("right"):
					side_sign = 1.0
				# Глубина кости в цепочке крыла: корневая — полная амплитуда.
				var depth: float = 1.0
				var parent: int = _skel.get_bone_parent(i)
				var hops: int = 0
				while parent >= 0 and hops < 6:
					hops += 1
					depth += 0.35
					parent = _skel.get_bone_parent(parent)
				_wing_bones.append([i, side_sign, depth])

	# Морфы моргания/улыбки (имена blend shape'ов после импорта glTF).
	for node in find_children("*", "MeshInstance3D", true, false):
		var mi := node as MeshInstance3D
		if mi == null or mi.mesh == null:
			continue
		var names = mi.mesh.get("blend_shape_names")
		if names == null:
			continue
		for bi in range(names.size()):
			var bname: String = str(names[bi]).to_lower()
			if bname.contains("blink"):
				_blink_morphs.append([mi, bi])
			elif bname.contains("smile"):
				_smile_morphs.append([mi, bi])


func _face_yaw() -> float:
	# Крылья крепятся к спине: вектор голова→крылья — «назад». Разворачиваем
	# модель так, чтобы спина смотрела от камеры (+Z в пространстве SubViewport).
	if _skel == null or _b_head < 0 or _wing_bones.is_empty():
		return PI  # glTF-модель смотрит в +Z; камере нужна морда в -Z.
	var head_pos: Vector3 = _skel.get_bone_global_rest(_b_head).origin
	var wing_avg := Vector3.ZERO
	for wb in _wing_bones:
		wing_avg += _skel.get_bone_global_rest(wb[0]).origin
	wing_avg /= float(_wing_bones.size())
	var back: Vector3 = wing_avg - head_pos
	back.y = 0.0
	if back.length() < 0.01:
		return PI
	return atan2(-back.x, back.z)


func _normalize() -> void:
	if _model == null or not is_inside_tree():
		return
	_model.rotation.y = _face_yaw()
	await get_tree().process_frame
	if not is_instance_valid(_model):
		return
	var box := AABB()
	var first: bool = true
	for node in find_children("*", "MeshInstance3D", true, false):
		var mi := node as MeshInstance3D
		if mi == null:
			continue
		var a: AABB = mi.global_transform * mi.get_aabb()
		if first:
			box = a
			first = false
		else:
			box = box.merge(a)
	if first or box.size.y <= 0.001:
		return
	var s: float = minf(TARGET_H / box.size.y, TARGET_W / maxf(box.size.x, 0.001))
	_rig.scale = Vector3.ONE * s
	var center: Vector3 = box.get_center()
	_base_y = -box.position.y * s
	_rig.position = Vector3(-center.x * s, _base_y, -center.z * s)
	_setup_clip()


func _setup_clip() -> void:
	if _player == null:
		return
	var anims: PackedStringArray = _player.get_animation_list()
	var chosen: String = ""
	for want in ["fly", "hover", "float", "idle", "ring"]:
		for a in anims:
			if a.to_lower().contains(want):
				chosen = a
				break
		if chosen != "":
			break
	if chosen == "":
		return
	var anim: Animation = _player.get_animation(chosen)
	if anim != null:
		anim.loop_mode = Animation.LOOP_LINEAR
	_player.play(chosen)
	_clip_mode = true


func _pose_bone(idx: int, axis: Vector3, angle: float) -> void:
	if _skel == null or idx < 0 or absf(angle) < 0.0001:
		return
	var rest_q: Quaternion = _skel.get_bone_global_rest(idx).basis.get_rotation_quaternion()
	var delta := Quaternion(axis, angle)
	var q: Quaternion = rest_q.inverse() * delta * rest_q
	var cur: Quaternion = _skel.get_bone_pose_rotation(idx)
	_skel.set_bone_pose_rotation(idx, cur * q)


func _process(delta: float) -> void:
	_time += delta
	var t: float = _time
	if _rig == null:
		return
	var k: float = clampf(move_amount, 0.0, 1.0)

	# Целый корпус: парение, крен и наклон в полёте.
	_rig.position.y = sin(t * 2.4) * 0.045 + absf(sin(t * 5.2)) * 0.05 * k + _rig_base_y()
	_rig.rotation.z = sin(t * 1.7) * 0.035 + sin(t * 5.2 + 0.6) * 0.05 * k
	_rig.rotation.x = -0.07 - 0.1 * k + sin(t * 2.4 + 0.4) * 0.02

	if not _clip_mode and _skel != null:
		_skel.reset_bone_poses()
		var breath: float = sin(t * 1.6)
		_pose_bone(_b_spine, Vector3.RIGHT, breath * 0.03)
		_pose_bone(_b_chest, Vector3.RIGHT, breath * 0.035 - 0.05 * k)
		# Голова: лёгкие осмотры вокруг + кивок в такт дыханию, морда к камере.
		_pose_bone(_b_neck, Vector3.UP, sin(t * 0.45) * 0.09)
		_pose_bone(_b_head, Vector3.UP, sin(t * 0.33 + 1.3) * 0.14)
		_pose_bone(_b_head, Vector3.RIGHT, sin(t * 0.8) * 0.04 + breath * 0.02)
		# Руки парят: взмахи в такт крыльям, чуть шире при движении.
		var flap_ph: float = t * (9.0 + 5.0 * k)
		var arm_swing: float = sin(flap_ph) * (0.16 + 0.14 * k)
		_pose_bone(_b_arm_l, Vector3.RIGHT, arm_swing)
		_pose_bone(_b_arm_r, Vector3.RIGHT, -arm_swing)
		_pose_bone(_b_arm_l, Vector3.BACK, 0.12 + sin(flap_ph + 0.4) * 0.05)
		_pose_bone(_b_arm_r, Vector3.BACK, -0.12 - sin(flap_ph + 0.4) * 0.05)
		_pose_bone(_b_fore_l, Vector3.RIGHT, sin(flap_ph + 0.7) * 0.12 - 0.18)
		_pose_bone(_b_fore_r, Vector3.RIGHT, -sin(flap_ph + 0.7) * 0.12 - 0.18)
		_pose_bone(_b_hand_l, Vector3.RIGHT, sin(flap_ph + 1.1) * 0.1)
		_pose_bone(_b_hand_r, Vector3.RIGHT, -sin(flap_ph + 1.1) * 0.1)
		# Ноги болтаются в полёте, при движении поджаты чуть назад.
		var leg_sway: float = sin(t * 2.2) * 0.1 + k * 0.18
		_pose_bone(_b_leg_l, Vector3.RIGHT, leg_sway + sin(t * 2.2 + 0.9) * 0.05)
		_pose_bone(_b_leg_r, Vector3.RIGHT, leg_sway * 0.9 - sin(t * 2.2 + 0.9) * 0.05)
		_pose_bone(_b_shin_l, Vector3.RIGHT, 0.16 + sin(t * 2.6 + 1.4) * 0.09)
		_pose_bone(_b_shin_r, Vector3.RIGHT, 0.16 + sin(t * 2.6 + 2.2) * 0.09)
		_pose_bone(_b_foot_l, Vector3.RIGHT, sin(t * 2.6 + 1.8) * 0.07)
		_pose_bone(_b_foot_r, Vector3.RIGHT, sin(t * 2.6 + 2.6) * 0.07)
		# Крылья: быстрый взмах вокруг продольной оси (Z в пространстве скелета),
		# знак — по стороне кости, чтобы оба крыла махали синхронно вверх-вниз.
		var flap: float = sin(flap_ph) * (0.5 + 0.25 * k)
		for wb in _wing_bones:
			_pose_bone(int(wb[0]), Vector3.BACK, flap * float(wb[1]) * float(wb[2]))

	# Моргание и лёгкая улыбка морфов (если модель их поддерживает).
	var blink_t: float = fposmod(t + 1.7, 3.7)
	var blink_v: float = 0.0
	if blink_t < 0.16:
		blink_v = sin(blink_t / 0.16 * PI)
	for bm in _blink_morphs:
		var mi3: MeshInstance3D = bm[0]
		if is_instance_valid(mi3):
			mi3.set_blend_shape_value(int(bm[1]), blink_v)
	for sm in _smile_morphs:
		var mi4: MeshInstance3D = sm[0]
		if is_instance_valid(mi4):
			mi4.set_blend_shape_value(int(sm[1]), 0.18)


func _rig_base_y() -> float:
	# Базовая высота из нормализации (min.y модели на земле) — храним после _normalize.
	return _base_y


var _base_y: float = 0.0
