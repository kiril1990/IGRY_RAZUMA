extends Node3D
## Живой GLB-герой: загружает готовую ригнутую модель (пилот — фея),
## нормализует размер/ориентацию и анимирует её процедурно по костям:
## взмахи крыльев, дыхание, покачивание рук/ног, взгляд головы, моргание
## (морфы, если есть), плюс покачивание корпуса. Если в GLB есть свои
## анимационные клипы (полёт/idle) — играет их и добавляет только боб и моргание.
## Модель пилота: Choral Star Girl (Pengcut, CC BY 4.0) + процедурные крылья
## на кости Spine2 (у модели своих крыльев нет) — см. assets/models/README.md.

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
var _clip_idle: String = ""
var _clip_walk: String = ""
var _wing_pivot_l: Node3D = null
var _wing_pivot_r: Node3D = null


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
	_b_neck = _bone_by(func(nm: String) -> bool: return nm == "neck" or nm.ends_with("neck"))
	_b_head = _bone_by(func(nm: String) -> bool: return nm == "head" or nm.ends_with("head"))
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

	if _wing_bones.is_empty() and species == "fairy":
		_add_procedural_wings()


func _face_yaw() -> float:
	# Крылья крепятся к спине: вектор голова→крылья — «назад». Разворачиваем
	# модель так, чтобы спина смотрела от камеры (+Z в пространстве SubViewport).
	if _skel == null or _b_head < 0 or _wing_bones.is_empty():
		return PI  # Импортёр сохраняет оси glTF: модель смотрит в +Z, разворачиваем к камере (-Z).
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
	for a in _player.get_animation_list():
		var low: String = a.to_lower()
		if _clip_idle == "" and (low.contains("idle") or low.contains("hover") or low.contains("float") or low.contains("fly")):
			_clip_idle = a
		if _clip_walk == "" and low.contains("walk"):
			_clip_walk = a
	if _clip_idle == "" and _clip_walk == "":
		return
	var anim: Animation = _player.get_animation(_clip_idle if _clip_idle != "" else _clip_walk)
	if anim != null:
		anim.loop_mode = Animation.LOOP_LINEAR
	_player.play(_clip_idle if _clip_idle != "" else _clip_walk)
	_clip_mode = true


func _wing_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.72, 0.9, 1.0, 0.5)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 0.25
	m.metallic = 0.1
	return m


func _gold_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.95, 0.78, 0.3)
	m.roughness = 0.35
	m.metallic = 0.8
	return m


func _make_wing(side: float, pivot: Node3D, mat: Material, gold: Material) -> void:
	var sm := SphereMesh.new()
	sm.radius = 0.5
	sm.height = 1.0
	sm.radial_segments = 20
	sm.rings = 10
	var upper := MeshInstance3D.new()
	upper.mesh = sm
	upper.material_override = mat
	upper.position = Vector3(side * 0.82, 0.3, 0.05)
	upper.scale = Vector3(1.55, 0.72, 0.07)
	upper.rotation.z = side * 0.32
	pivot.add_child(upper)
	var lower := MeshInstance3D.new()
	lower.mesh = sm
	lower.material_override = mat
	lower.position = Vector3(side * 0.58, -0.22, 0.07)
	lower.scale = Vector3(1.0, 0.5, 0.07)
	lower.rotation.z = -side * 0.38
	pivot.add_child(lower)
	var cm := CapsuleMesh.new()
	cm.radius = 0.014
	cm.height = 1.5
	var vein1 := MeshInstance3D.new()
	vein1.mesh = cm
	vein1.material_override = gold
	vein1.position = Vector3(side * 0.75, 0.3, 0.09)
	vein1.rotation.z = -side * 1.25
	pivot.add_child(vein1)
	var cm2 := CapsuleMesh.new()
	cm2.radius = 0.011
	cm2.height = 1.0
	var vein2 := MeshInstance3D.new()
	vein2.mesh = cm2
	vein2.material_override = gold
	vein2.position = Vector3(side * 0.52, -0.2, 0.11)
	vein2.rotation.z = -side * 1.95
	pivot.add_child(vein2)


func _add_procedural_wings() -> void:
	if _skel == null:
		return
	var bi: int = _b_chest if _b_chest >= 0 else _b_spine
	if bi < 0:
		return
	var attach := BoneAttachment3D.new()
	_skel.add_child(attach)
	attach.bone_name = StringName(_skel.get_bone_name(bi))
	var rest: Transform3D = _skel.get_bone_global_rest(bi)
	# В пространстве скелета модель смотрит в +Z (как в glTF), спина — в -Z.
	var desired := Transform3D(Basis(), rest.origin + Vector3(0.0, 0.07, -0.17))
	attach.transform = rest.affine_inverse() * desired
	var mat: Material = _wing_material()
	var gold: Material = _gold_material()
	_wing_pivot_l = Node3D.new()
	_wing_pivot_l.position = Vector3(-0.09, 0.0, 0.0)
	attach.add_child(_wing_pivot_l)
	_make_wing(-1.0, _wing_pivot_l, mat, gold)
	_wing_pivot_r = Node3D.new()
	_wing_pivot_r.position = Vector3(0.09, 0.0, 0.0)
	attach.add_child(_wing_pivot_r)
	_make_wing(1.0, _wing_pivot_r, mat, gold)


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

	# Наземные герои (не фея): ходьба по клипу при движении, idle на месте.
	if _player != null and _clip_mode and species != "fairy":
		var want: String = _clip_walk if (k > 0.15 and _clip_walk != "") else _clip_idle
		if want != "" and _player.current_animation != want:
			_player.play(want, 0.25)

	# Взмахи процедурных крыльев (узлы, не кости — работают и поверх клипов).
	if _wing_pivot_l != null and _wing_pivot_r != null:
		var flap: float = sin(t * (10.0 + 6.0 * k)) * 0.5
		_wing_pivot_r.rotation.z = flap
		_wing_pivot_l.rotation.z = -flap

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
