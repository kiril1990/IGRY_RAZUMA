extends Node3D
## Живой GLB-герой: загружает готовую ригнутую модель (пилот — фея),
## нормализует размер/ориентацию и анимирует её процедурно по костям:
## взмахи крыльев, дыхание, покачивание рук/ног, взгляд головы, моргание
## (морфы, если есть), плюс покачивание корпуса. Если в GLB есть свои
## анимационные клипы (полёт/idle) — играет их и добавляет только боб и моргание.
## Модель пилота: Choral Star Girl (Pengcut, CC BY 4.0) + процедурные крылья
## на кости Spine2 (у модели своих крыльев нет) — см. assets/models/README.md.

const MODEL_PATH := "res://assets/models/fairy.glb"
const ELF_MODEL_PATH := "res://assets/models/elf.glb"
const ORK_MODEL_PATH := "res://assets/models/ork.glb"
const MERMAID_MODEL_PATH := "res://assets/models/mermaid.glb"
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
var _sparkles: Array = []  # [node, phase, base_scale] — мерцающие искры феи
var _wing_pivot_l: Node3D = null
var _wing_pivot_r: Node3D = null


func _ready() -> void:
	_seed_time()
	_rig = Node3D.new()
	_rig.name = "Rig"
	add_child(_rig)
	var model_path: String = ELF_MODEL_PATH if species == "elf" else (ORK_MODEL_PATH if species == "ork" else (MERMAID_MODEL_PATH if species == "mermaid" else MODEL_PATH))
	if not ResourceLoader.exists(model_path):
		push_warning("GLB hero: model not found at " + model_path)
		visible = false
		return
	var packed: PackedScene = load(model_path)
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
	if species == "fairy":
		_add_fairy_accessories()
	if species == "elf":
		# Лук в правой руке и колчан на спине поверх плаща (геометрия плаща/
		# волос/ремня уже в самой модели elf.glb).
		_add_elf_accessories()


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
		if mi == null or not mi.visible:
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
	# Розовая мембрана: прозрачность 90% (alpha 0.10); розовое свечение нужно,
	# чтобы почти невидимые крылья всё же читались на любом фоне зоны.
	m.albedo_color = Color(1.0, 0.55, 0.78, 0.10)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.cull_mode = BaseMaterial3D.CULL_DISABLED
	m.roughness = 0.18
	m.metallic = 0.25
	m.emission_enabled = true
	m.emission = Color(1.0, 0.55, 0.78)
	m.emission_energy_multiplier = 0.45
	return m


func _gold_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(1.0, 0.80, 0.55, 0.5)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.roughness = 0.35
	m.metallic = 0.6
	return m


func _wing_lobe(parent: Node3D, side: float, outline: Array, center: Vector3, mat: Material) -> void:
	# Контур сглаживается тремя проходами Чаикина — круглый силуэт без углов,
	# веер из центра доли. Раньше крылья были сплющенными сферами («пластинки»).
	var pts: Array = outline.duplicate()
	for it in range(3):
		var smoothed: Array = []
		var n: int = pts.size()
		for i in range(n):
			var p1: Vector3 = pts[i]
			var p2: Vector3 = pts[(i + 1) % n]
			smoothed.append(p1 * 0.75 + p2 * 0.25)
			smoothed.append(p1 * 0.25 + p2 * 0.75)
		pts = smoothed
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var c := Vector3(side * center.x, center.y, center.z)
	for i in range(pts.size()):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[(i + 1) % pts.size()]
		verts.append(c)
		verts.append(Vector3(side * a.x, a.y, a.z))
		verts.append(Vector3(side * b.x, b.y, b.z))
		for k in range(3):
			norms.append(Vector3(0, 0, 1))
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var mi := MeshInstance3D.new()
	mi.mesh = am
	mi.material_override = mat
	parent.add_child(mi)


func _wing_vein(parent: Node3D, side: float, end: Vector3, radius: float, mat: Material) -> void:
	var start := Vector3(side * 0.04, 0.02, -0.04)
	var e := Vector3(side * end.x, end.y, end.z)
	var dir: Vector3 = e - start
	var vlen: float = dir.length()
	var cm := CapsuleMesh.new()
	cm.radius = radius
	cm.height = vlen * 0.92
	var vein := MeshInstance3D.new()
	vein.mesh = cm
	vein.material_override = mat
	vein.position = (start + e) * 0.5 + Vector3(0, 0, -0.012)
	vein.rotation.z = atan2(dir.y, dir.x) - PI * 0.5
	parent.add_child(vein)


func _make_wing(side: float, pivot: Node3D, mat: Material, gold: Material) -> void:
	var upper: Array = [
		Vector3(0.00, 0.02, -0.02), Vector3(0.22, 0.21, -0.04), Vector3(0.52, 0.37, -0.08),
		Vector3(0.84, 0.44, -0.12), Vector3(1.08, 0.34, -0.16), Vector3(1.10, 0.18, -0.16),
		Vector3(0.86, 0.05, -0.12), Vector3(0.54, -0.02, -0.08), Vector3(0.24, -0.03, -0.04),
	]
	var lower: Array = [
		Vector3(0.02, -0.05, -0.02), Vector3(0.26, -0.16, -0.06), Vector3(0.50, -0.24, -0.09),
		Vector3(0.70, -0.21, -0.11), Vector3(0.72, -0.10, -0.10), Vector3(0.48, -0.04, -0.07),
		Vector3(0.24, -0.02, -0.04),
	]
	_wing_lobe(pivot, side, upper, Vector3(0.18, 0.08, -0.05), mat)
	_wing_lobe(pivot, side, lower, Vector3(0.22, -0.12, -0.06), mat)
	_wing_vein(pivot, side, Vector3(1.00, 0.36, -0.15), 0.0075, gold)
	_wing_vein(pivot, side, Vector3(1.04, 0.16, -0.15), 0.006, gold)
	_wing_vein(pivot, side, Vector3(0.66, -0.20, -0.10), 0.006, gold)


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


func _hash1(n: float) -> float:
	var v: float = sin(n * 127.1 + 311.7) * 43758.5453
	return v - floor(v)


func _crystal_material() -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.albedo_color = Color(0.72, 0.90, 1.0, 0.92)
	m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	m.roughness = 0.12
	m.metallic = 0.85
	m.emission_enabled = true
	m.emission = Color(0.55, 0.82, 1.0)
	m.emission_energy_multiplier = 0.5
	return m


func _bone_attach_desired(bone_idx: int, desired: Transform3D) -> BoneAttachment3D:
	var att := BoneAttachment3D.new()
	_skel.add_child(att)
	att.bone_name = StringName(_skel.get_bone_name(bone_idx))
	var rest: Transform3D = _skel.get_bone_global_rest(bone_idx)
	att.transform = rest.affine_inverse() * desired
	return att


func _star_mesh() -> ArrayMesh:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var pts: Array = []
	for i in range(10):
		var ang: float = PI * 0.5 + float(i) * PI / 5.0
		var rad: float = 0.062 if i % 2 == 0 else 0.027
		pts.append(Vector3(cos(ang) * rad, sin(ang) * rad, 0.0))
	for i in range(10):
		var a: Vector3 = pts[i]
		var b: Vector3 = pts[(i + 1) % 10]
		verts.append(Vector3(0, 0, 0))
		verts.append(a)
		verts.append(b)
		for k in range(3):
			norms.append(Vector3(0, 0, 1))
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return am


func _add_fairy_accessories() -> void:
	if _skel == null:
		return
	var cm: Material = _crystal_material()
	# Хрустальные кристаллы на туфельках (у носка, модель смотрит в +Z).
	for foot_idx in [_b_foot_l, _b_foot_r]:
		if foot_idx < 0:
			continue
		var rest: Transform3D = _skel.get_bone_global_rest(foot_idx)
		# Стеклянная оболочка туфельки полностью накрывает стопу и пальцы.
		var shell_desired := Transform3D(Basis(), rest.origin + Vector3(0.0, -0.03, 0.095))
		var shell_att: BoneAttachment3D = _bone_attach_desired(foot_idx, shell_desired)
		var shell := MeshInstance3D.new()
		var shm := SphereMesh.new()
		shm.radius = 0.046
		shm.height = 0.092
		shm.radial_segments = 14
		shm.rings = 7
		shell.mesh = shm
		shell.material_override = cm
		shell.scale = Vector3(0.62, 0.62, 2.0)
		shell.rotation.x = 0.18
		shell_att.add_child(shell)
		var desired := Transform3D(Basis(), rest.origin + Vector3(0.0, 0.045, 0.15))
		var att: BoneAttachment3D = _bone_attach_desired(foot_idx, desired)
		var gem := MeshInstance3D.new()
		var sm := SphereMesh.new()
		sm.radius = 0.028
		sm.height = 0.08
		sm.radial_segments = 5
		sm.rings = 3
		gem.mesh = sm
		gem.material_override = cm
		gem.scale = Vector3(1.0, 1.5, 1.0)
		gem.rotation.x = 0.45
		att.add_child(gem)
	# Волшебная палочка в правой руке. Локальный трансформ кости посчитан по
	# клипу Idle (t=1.25): в покое палочка смотрит вверх-вперёд из кулака.
	if _b_hand_r >= 0:
		var att2 := BoneAttachment3D.new()
		_skel.add_child(att2)
		att2.bone_name = StringName(_skel.get_bone_name(_b_hand_r))
		att2.transform = Transform3D(
			Basis(Vector3(-0.0582, -0.9975, -0.0408), Vector3(0.7606, -0.0708, 0.6453), Vector3(-0.6466, 0.0065, 0.7628)),
			Vector3(-0.0073, -0.0001, 0.0131))
		var star_mat := StandardMaterial3D.new()
		star_mat.albedo_color = Color(1.0, 0.78, 0.45)
		star_mat.roughness = 0.25
		star_mat.metallic = 0.8
		star_mat.cull_mode = BaseMaterial3D.CULL_DISABLED
		star_mat.emission_enabled = true
		star_mat.emission = Color(1.0, 0.72, 0.35)
		star_mat.emission_energy_multiplier = 0.7
		# Короткая золотая ручка почти вся в кулаке: длинная прозрачная
		# ручка с тором-«гардом» читалась висячим колчаном у руки.
		var handle_mi := MeshInstance3D.new()
		var cyl := CylinderMesh.new()
		cyl.top_radius = 0.007
		cyl.bottom_radius = 0.009
		cyl.height = 0.10
		handle_mi.mesh = cyl
		handle_mi.material_override = star_mat
		handle_mi.position = Vector3(0, 0.045, 0)
		att2.add_child(handle_mi)
		var star_mi := MeshInstance3D.new()
		star_mi.mesh = _star_mesh()
		star_mi.material_override = star_mat
		star_mi.position = Vector3(0, 0.16, 0)
		att2.add_child(star_mi)
		var core := MeshInstance3D.new()
		var csm := SphereMesh.new()
		csm.radius = 0.016
		csm.height = 0.032
		csm.radial_segments = 10
		csm.rings = 6
		core.mesh = csm
		var core_mat := StandardMaterial3D.new()
		core_mat.albedo_color = Color(1.0, 0.62, 0.80, 0.9)
		core_mat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		core_mat.roughness = 0.2
		core_mat.metallic = 0.3
		core_mat.emission_enabled = true
		core_mat.emission = Color(1.0, 0.62, 0.80)
		core_mat.emission_energy_multiplier = 0.8
		core.material_override = core_mat
		core.position = Vector3(0, 0.16, 0)
		att2.add_child(core)


	# Мерцающие звёздочки-искры вокруг корпуса (билборды, пульс в _process).
	var spark_parent: Node3D = _rig if _rig != null else _skel
	if spark_parent != null:
		var smat := StandardMaterial3D.new()
		smat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
		smat.albedo_color = Color(1.0, 0.92, 0.96, 0.9)
		smat.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
		smat.billboard_mode = BaseMaterial3D.BILLBOARD_ENABLED
		var star_mesh: ArrayMesh = _star_mesh()
		for i in range(10):
			var sp := MeshInstance3D.new()
			sp.mesh = star_mesh
			sp.material_override = smat
			var ang: float = float(i) * 2.39996
			var rad: float = 0.24 + 0.08 * _hash1(float(i) * 3.1)
			sp.position = Vector3(cos(ang) * rad, 0.55 + 0.42 * _hash1(float(i) * 7.7), sin(ang) * 0.17)
			sp.scale = Vector3.ONE * 0.45
			spark_parent.add_child(sp)
			_sparkles.append([sp, float(i) * 1.37, 0.45])


func _tube_mesh(points: Array, radius: float, sides: int = 6) -> ArrayMesh:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var indices := PackedInt32Array()
	var n: int = points.size()
	for i in range(n):
		var p: Vector3 = points[i]
		var p_prev: Vector3 = points[maxi(i - 1, 0)]
		var p_next: Vector3 = points[mini(i + 1, n - 1)]
		var tangent: Vector3 = (p_next - p_prev).normalized()
		var side_vec: Vector3 = Vector3.RIGHT
		if absf(tangent.dot(side_vec)) > 0.9:
			side_vec = Vector3.UP
		var normal_vec: Vector3 = tangent.cross(side_vec).normalized()
		side_vec = normal_vec.cross(tangent).normalized()
		for j in range(sides):
			var ang: float = TAU * float(j) / float(sides)
			var dir: Vector3 = side_vec * cos(ang) + normal_vec * sin(ang)
			verts.append(p + dir * radius)
			norms.append(dir)
	for i in range(n - 1):
		for j in range(sides):
			var j2: int = (j + 1) % sides
			var a0: int = i * sides + j
			var b0: int = i * sides + j2
			var a1: int = (i + 1) * sides + j
			var b1: int = (i + 1) * sides + j2
			indices.append_array([a0, a1, b0, b0, a1, b1])
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_INDEX] = indices
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return am


func _bow_mesh() -> ArrayMesh:
	var pts: Array = []
	var p0 := Vector3(0, -0.52, -0.075)
	var pc := Vector3(0, 0, 0.17)
	var p2 := Vector3(0, 0.52, -0.075)
	for i in range(15):
		var t: float = float(i) / 14.0
		var a: float = (1.0 - t) * (1.0 - t)
		var b: float = 2.0 * (1.0 - t) * t
		var c: float = t * t
		pts.append(p0 * a + pc * b + p2 * c)
	return _tube_mesh(pts, 0.011, 6)


func _add_elf_accessories() -> void:
	if _skel == null:
		return
	var wood := StandardMaterial3D.new()
	wood.albedo_color = Color(0.30, 0.18, 0.09)
	wood.roughness = 0.7
	var leather := StandardMaterial3D.new()
	leather.albedo_color = Color(0.34, 0.21, 0.11)
	leather.roughness = 0.85
	var string_mat := StandardMaterial3D.new()
	string_mat.albedo_color = Color(0.82, 0.76, 0.62)
	string_mat.roughness = 0.9
	# Лук в правой руке: трансформ аттача посчитан по клипу Idle (t=1.25) —
	# в покое лук вертикален перед рукой, выгиб вперёд (+Z модели).
	if _b_hand_r >= 0:
		var att := BoneAttachment3D.new()
		_skel.add_child(att)
		att.bone_name = StringName(_skel.get_bone_name(_b_hand_r))
		att.transform = Transform3D(
			Basis(Vector3(0.15451, -0.98484, 0.07882), Vector3(0.85798, 0.17331, 0.48356), Vector3(-0.48989, -0.00709, 0.87176)),
			Vector3(-0.05268, -0.00559, 0.03344))
		var bow := MeshInstance3D.new()
		bow.mesh = _bow_mesh()
		bow.material_override = wood
		att.add_child(bow)
		var grip := MeshInstance3D.new()
		var grip_mesh := CylinderMesh.new()
		grip_mesh.top_radius = 0.019
		grip_mesh.bottom_radius = 0.019
		grip_mesh.height = 0.17
		grip_mesh.radial_segments = 8
		grip.mesh = grip_mesh
		grip.material_override = leather
		grip.position = Vector3(0, 0, 0.0475)
		att.add_child(grip)
		var bow_string := MeshInstance3D.new()
		var string_mesh := CylinderMesh.new()
		string_mesh.top_radius = 0.0035
		string_mesh.bottom_radius = 0.0035
		string_mesh.height = 1.04
		string_mesh.radial_segments = 5
		bow_string.mesh = string_mesh
		bow_string.material_override = string_mat
		bow_string.position = Vector3(0, 0, -0.075)
		att.add_child(bow_string)
	# Колчан со стрелами на спине (кость Spine2, за спиной -Z модели).
	var spine2_idx: int = _bone_by(func(nm: String) -> bool: return nm == "spine2")
	if spine2_idx >= 0:
		var rest: Transform3D = _skel.get_bone_global_rest(spine2_idx)
		var desired := Transform3D(Basis.IDENTITY, rest.origin + Vector3(-0.14, 0.10, -0.19))
		var qatt: BoneAttachment3D = _bone_attach_desired(spine2_idx, desired)
		var quiver := Node3D.new()
		quiver.rotation = Vector3(-0.18, 0.0, 0.38)
		qatt.add_child(quiver)
		var body := MeshInstance3D.new()
		var body_mesh := CylinderMesh.new()
		body_mesh.top_radius = 0.047
		body_mesh.bottom_radius = 0.040
		body_mesh.height = 0.44
		body_mesh.radial_segments = 10
		body.mesh = body_mesh
		body.material_override = leather
		quiver.add_child(body)
		var rim := MeshInstance3D.new()
		var rim_mesh := TorusMesh.new()
		rim_mesh.inner_radius = 0.038
		rim_mesh.outer_radius = 0.052
		rim.mesh = rim_mesh
		rim.material_override = wood
		rim.position = Vector3(0, 0.22, 0)
		quiver.add_child(rim)
		var shaft_mat := StandardMaterial3D.new()
		shaft_mat.albedo_color = Color(0.55, 0.42, 0.25)
		shaft_mat.roughness = 0.8
		var fletch_mat := StandardMaterial3D.new()
		fletch_mat.albedo_color = Color(0.05, 0.33, 0.35)
		fletch_mat.roughness = 0.8
		var arrow_offsets: Array = [Vector3(-0.018, 0.14, 0.010), Vector3(0.016, 0.14, -0.012), Vector3(0.0, 0.14, 0.020)]
		var arrow_tilts: Array = [Vector3(0.10, 0, 0.14), Vector3(-0.08, 0, -0.10), Vector3(0.02, 0, 0.03)]
		for ai in range(arrow_offsets.size()):
			var arrow := Node3D.new()
			arrow.position = arrow_offsets[ai]
			arrow.rotation = arrow_tilts[ai]
			quiver.add_child(arrow)
			var shaft := MeshInstance3D.new()
			var shaft_mesh := CylinderMesh.new()
			shaft_mesh.top_radius = 0.006
			shaft_mesh.bottom_radius = 0.006
			shaft_mesh.height = 0.26
			shaft_mesh.radial_segments = 6
			shaft.mesh = shaft_mesh
			shaft.material_override = shaft_mat
			shaft.position = Vector3(0, 0.10, 0)
			arrow.add_child(shaft)
			for flip in range(2):
				var fletch := MeshInstance3D.new()
				var fmesh := BoxMesh.new()
				fmesh.size = Vector3(0.055, 0.085, 0.005)
				fletch.mesh = fmesh
				fletch.material_override = fletch_mat
				fletch.position = Vector3(0, 0.20, 0)
				if flip == 1:
					fletch.rotation.y = PI * 0.5
				arrow.add_child(fletch)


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
	if species == "mermaid" and swimming:
		# Русалка в воде ложится хвостом назад (клип ходьбы не играем).
		_rig.rotation.x -= 1.15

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
		var want: String = _clip_walk if (k > 0.15 and _clip_walk != "" and not (species == "mermaid" and swimming)) else _clip_idle
		if want != "" and _player.current_animation != want:
			_player.play(want, 0.25)

	# Взмахи процедурных крыльев (узлы, не кости — работают и поверх клипов).
	if _wing_pivot_l != null and _wing_pivot_r != null:
		var flap: float = sin(t * (10.0 + 6.0 * k)) * 0.5
		_wing_pivot_r.rotation.z = flap
		_wing_pivot_l.rotation.z = -flap

	for entry in _sparkles:
		var sp_node: MeshInstance3D = entry[0]
		if is_instance_valid(sp_node):
			var tw: float = 0.35 + 0.85 * pow(0.5 + 0.5 * sin(t * 3.1 + float(entry[1]) * 2.7), 2.0)
			sp_node.scale = Vector3.ONE * float(entry[2]) * tw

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
