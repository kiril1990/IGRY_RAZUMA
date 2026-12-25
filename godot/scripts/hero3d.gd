extends Node3D

# ==========================================
# ПРОЦЕДУРНЫЕ 3D-ПЕРСОНАЖИ: ЭЛЬФ / ФЕЯ / РУСАЛКА
# По образцу orc_barbarian.gd: тело из мешей + Skeleton3D + анимация.
# Интерфейс как у орка: move_amount (0..1, ставит player.gd) и swimming.
# Эльф ходит. Фея летает (машет крыльями, ножки болтаются). Русалка на суше
# прыгает на хвосте, в воде плывёт хвостом.
# ==========================================

@export var species: String = "elf"
@export var auto_walk := true
@export var controllable := false
@export var move_amount := -1.0
var swimming := false

var skeleton: Skeleton3D
var bones := {}
var walk_time := 0.0
var _time := 0.0
var _intensity := 0.0
var _part_counter := 0

var skin: Material
var skin_dark: Material
var hair: Material
var cloth: Material
var cloth2: Material
var leather: Material
var armor: Material
var armor_edge: Material
var gold: Material
var ivory: Material
var eye_mat: Material
var black_mat: Material
var wing_mat: Material
var tail_mat: Material
var tail_light: Material


func _ready():
    create_materials()
    match species:
        "fairy":
            build_fairy()
        "mermaid":
            build_mermaid()
        _:
            build_elf()
    build_skeleton_all()


# ==========================================
# MATERIALS
# ==========================================

func create_materials():
    match species:
        "fairy":
            skin = mat("#ffd9c0", 0.0, 0.55)
            skin_dark = mat("#f2b894", 0.0, 0.6)
            hair = mat("#ff8fc0", 0.0, 0.6)
            cloth = mat("#ff7eb0", 0.0, 0.55)
            cloth2 = mat("#ffb3d1", 0.0, 0.55)
            leather = mat("#a65a7a")
            armor = mat("#c96f9a", 0.2, 0.5)
            armor_edge = mat("#ffd9e8", 0.1, 0.5)
            eye_mat = mat("#3a5a9c", 0.0, 0.3)
            tail_mat = mat("#ff7eb0")
            tail_light = mat("#ffd3e8")
        "mermaid":
            skin = mat("#e0a878", 0.0, 0.55)
            skin_dark = mat("#c78d5f", 0.0, 0.6)
            hair = mat("#9c3a1c", 0.0, 0.65)
            cloth = mat("#f2c1a0", 0.0, 0.6)
            cloth2 = mat("#f2994a", 0.0, 0.6)
            leather = mat("#7a4a30")
            armor = mat("#1e8a7c", 0.35, 0.35)
            armor_edge = mat("#57b8a6", 0.3, 0.4)
            eye_mat = mat("#177e7a", 0.0, 0.3)
            tail_mat = mat("#1e8a7c", 0.35, 0.35)
            tail_light = mat("#7fd1c0", 0.25, 0.45)
        _:
            skin = mat("#dbb98e", 0.0, 0.55)
            skin_dark = mat("#b98f66", 0.0, 0.6)
            hair = mat("#d8b25a", 0.0, 0.65)
            cloth = mat("#33503c", 0.0, 0.85)
            cloth2 = mat("#24382b", 0.0, 0.85)
            leather = mat("#5a3b24", 0.0, 0.8)
            armor = mat("#4a4038", 0.6, 0.45)
            armor_edge = mat("#8a7a5c", 0.55, 0.4)
            eye_mat = mat("#2e8b47", 0.0, 0.3)
            tail_mat = mat("#33503c")
            tail_light = mat("#33503c")
    gold = mat("#c9a227", 0.85, 0.35)
    ivory = mat("#eee0b9")
    black_mat = mat("#16100d")
    var wm = StandardMaterial3D.new()
    wm.albedo_color = Color(0.88, 0.94, 1.0, 0.45)
    wm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
    wm.roughness = 0.25
    wing_mat = wm
    if species == "fairy":
        var gm = StandardMaterial3D.new()
        gm.albedo_color = Color("#ffd75e")
        gm.emission_enabled = true
        gm.emission = Color("#ffdf80")
        gm.emission_energy_multiplier = 1.6
        gold = gm


func mat(color: String, metallic := 0.0, rough := 0.8):
    var m = StandardMaterial3D.new()
    m.albedo_color = Color(color)
    m.metallic = metallic
    m.roughness = rough
    return m


# ==========================================
# GEOMETRY (как у орка)
# ==========================================

func _unique_part_name(n: String) -> String:
    _part_counter += 1
    return "%s_%d" % [n, _part_counter]


func sphere(n: String, p: Vector3, s: Vector3, material: Material):
    var mesh = SphereMesh.new()
    mesh.radial_segments = 24
    mesh.rings = 16
    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.position = p
    obj.scale = s
    obj.material_override = material
    add_child(obj)
    return obj


func box(n: String, p: Vector3, size: Vector3, material: Material):
    var mesh = BoxMesh.new()
    mesh.size = size
    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.position = p
    obj.material_override = material
    add_child(obj)
    return obj


func _orient(obj: MeshInstance3D, a: Vector3, b: Vector3) -> void:
    obj.position = (a + b) * 0.5
    obj.basis = Basis(Quaternion(Vector3.UP, (b - a).normalized()))


func capsule(n: String, a: Vector3, b: Vector3, radius: float, material: Material):
    var direction = b - a
    var mesh = CapsuleMesh.new()
    mesh.radius = radius
    mesh.height = direction.length() + radius * 2.0
    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.material_override = material
    _orient(obj, a, b)
    add_child(obj)
    return obj


func cone(n: String, a: Vector3, b: Vector3, radius: float, material: Material):
    var direction = b - a
    var mesh = CylinderMesh.new()
    mesh.top_radius = 0.0
    mesh.bottom_radius = radius
    mesh.height = direction.length()
    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.material_override = material
    _orient(obj, a, b)
    add_child(obj)
    return obj


func cylinder_part(n: String, a: Vector3, b: Vector3, r_top: float, r_bottom: float, material: Material):
    var direction = b - a
    var mesh = CylinderMesh.new()
    mesh.top_radius = r_top
    mesh.bottom_radius = r_bottom
    mesh.height = direction.length()
    mesh.radial_segments = 20
    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.material_override = material
    _orient(obj, a, b)
    add_child(obj)
    return obj


# ==========================================
# ЭЛЬФ (ходит)
# ==========================================

func build_elf():
    # Корпус
    sphere("Chest", Vector3(0, 2.55, 0), Vector3(0.68, 0.72, 0.42), skin)
    sphere("UpperChest", Vector3(0, 2.9, 0), Vector3(0.64, 0.38, 0.4), skin)
    sphere("Abdomen", Vector3(0, 2.05, 0.02), Vector3(0.5, 0.52, 0.34), skin)
    for side in [-1, 1]:
        sphere("Trap", Vector3(side * 0.36, 3.08, 0.05), Vector3(0.36, 0.22, 0.26), skin)
        sphere("Pec", Vector3(side * 0.3, 2.64, -0.32), Vector3(0.34, 0.3, 0.18), skin)
        sphere("AbdominalMuscle", Vector3(side * 0.2, 2.24, -0.3), Vector3(0.2, 0.14, 0.12), skin)
        sphere("AbdominalMuscle", Vector3(side * 0.2, 2.02, -0.3), Vector3(0.2, 0.14, 0.12), skin)
    capsule("Neck", Vector3(0, 2.95, 0), Vector3(0, 3.35, 0), 0.2, skin)
    # Плащ и капюшон
    sphere("Cloak", Vector3(0, 2.3, 0.3), Vector3(0.55, 0.9, 0.15), cloth)
    sphere("Hood", Vector3(0, 3.58, 0.24), Vector3(0.4, 0.42, 0.24), cloth)
    sphere("Pauldron", Vector3(0.82, 2.88, 0), Vector3(0.42, 0.24, 0.42), leather)
    sphere("ShoulderPlate", Vector3(0.84, 2.94, -0.06), Vector3(0.34, 0.12, 0.34), armor_edge)
    capsule("ChestStrap", Vector3(-0.55, 2.95, -0.38), Vector3(0.55, 2.1, -0.36), 0.06, leather)
    capsule("ChestStrap2", Vector3(-0.55, 2.1, -0.38), Vector3(0.55, 2.95, -0.36), 0.06, leather)
    # Пояс
    capsule("Belt", Vector3(-0.48, 1.64, -0.28), Vector3(0.48, 1.64, -0.28), 0.08, leather)
    sphere("BeltPlate", Vector3(0, 1.64, -0.4), Vector3(0.15, 0.12, 0.06), gold)
    sphere("Pouch", Vector3(0.36, 1.48, -0.28), Vector3(0.15, 0.19, 0.1), leather)
    capsule("Knife", Vector3(-0.4, 1.58, -0.3), Vector3(-0.46, 1.3, -0.32), 0.04, armor_edge)
    # Ноги
    for side in [-1, 1]:
        var x = side * 0.32
        sphere("Hip", Vector3(x, 1.52, 0), Vector3(0.34, 0.36, 0.36), leather)
        capsule("Thigh", Vector3(x, 1.62, 0), Vector3(x * 1.15, 0.92, 0), 0.24, leather)
        sphere("Quad", Vector3(x * 1.08, 1.3, -0.14), Vector3(0.26, 0.34, 0.22), leather)
        sphere("Knee", Vector3(x * 1.15, 0.83, -0.05), Vector3(0.23, 0.23, 0.24), skin)
        capsule("LowerLeg", Vector3(x * 1.15, 0.78, 0), Vector3(x * 1.2, 0.3, 0), 0.17, leather)
        sphere("CalfMuscle", Vector3(x * 1.18, 0.62, 0.12), Vector3(0.18, 0.26, 0.18), skin)
        sphere("Boot", Vector3(x * 1.2, 0.18, -0.1), Vector3(0.25, 0.19, 0.42), armor)
        sphere("ShinArmor", Vector3(x * 1.2, 0.5, -0.2), Vector3(0.2, 0.24, 0.09), armor_edge)
    # Руки
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.74, 2.82, 0), Vector3(0.34, 0.34, 0.34), skin)
        capsule("UpperArm", Vector3(x * 0.9, 2.78, 0), Vector3(x * 1.12, 2.05, 0), 0.24, skin)
        sphere("Bicep", Vector3(x * 0.97, 2.52, -0.14), Vector3(0.25, 0.38, 0.25), skin)
        sphere("Tricep", Vector3(x * 0.94, 2.46, 0.15), Vector3(0.24, 0.36, 0.24), skin)
        sphere("Elbow", Vector3(x * 1.12, 1.98, 0), Vector3(0.2, 0.2, 0.2), skin)
        capsule("Forearm", Vector3(x * 1.12, 1.96, 0), Vector3(x * 1.18, 1.35, 0), 0.19, skin)
        sphere("ForearmMuscle", Vector3(x * 1.16, 1.74, -0.07), Vector3(0.22, 0.3, 0.22), skin)
        sphere("WristArmor", Vector3(x * 1.17, 1.55, 0), Vector3(0.24, 0.22, 0.25), leather)
        sphere("Hand", Vector3(x * 1.2, 1.24, -0.03), Vector3(0.19, 0.24, 0.17), skin)
    # Лук в левой руке
    var bow_c := Vector3(-0.62, 1.3, -0.05)
    var bow_ends: Array = []
    for i in range(9):
        var a: float = lerpf(-1.15, 1.15, float(i) / 8.0)
        var bp: Vector3 = bow_c + Vector3(-cos(a), sin(a), 0) * 0.62
        sphere("BowSeg", bp, Vector3(0.05, 0.05, 0.05), leather)
        if i == 0 or i == 8:
            bow_ends.append(bp)
    capsule("BowString", bow_ends[0], bow_ends[1], 0.012, black_mat)
    # Голова
    sphere("Head", Vector3(0, 3.62, 0), Vector3(0.42, 0.52, 0.4), skin)
    sphere("Jaw", Vector3(0, 3.4, -0.16), Vector3(0.34, 0.28, 0.3), skin_dark)
    sphere("Nose", Vector3(0, 3.58, -0.4), Vector3(0.1, 0.13, 0.1), skin)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.26, 3.58, -0.22), Vector3(0.17, 0.18, 0.16), skin)
        sphere("Eye", Vector3(side * 0.17, 3.74, -0.36), Vector3(0.07, 0.07, 0.06), eye_mat)
        capsule("Eyebrow", Vector3(side * 0.08, 3.84, -0.36), Vector3(side * 0.27, 3.88, -0.32), 0.045, hair)
        cone("Ear", Vector3(side * 0.36, 3.62, 0), Vector3(side * 0.72, 3.92, 0), 0.11, skin)
        sphere("HairSide", Vector3(side * 0.36, 3.32, 0.06), Vector3(0.11, 0.42, 0.13), hair)
    sphere("HairTop", Vector3(0, 3.98, 0.07), Vector3(0.44, 0.22, 0.42), hair)
    sphere("HairWave", Vector3(0, 3.84, -0.24), Vector3(0.3, 0.14, 0.2), hair)
    sphere("HairBack", Vector3(0, 3.3, 0.24), Vector3(0.36, 0.6, 0.2), hair)


# ==========================================
# ФЕЯ (летает)
# ==========================================

func build_fairy():
    sphere("Abdomen", Vector3(0, 1.22, 0), Vector3(0.3, 0.32, 0.24), skin)
    sphere("Chest", Vector3(0, 1.5, 0), Vector3(0.38, 0.36, 0.28), skin)
    sphere("UpperChest", Vector3(0, 1.66, 0), Vector3(0.34, 0.22, 0.24), skin)
    capsule("Neck", Vector3(0, 1.66, 0), Vector3(0, 1.84, 0), 0.1, skin)
    cylinder_part("Dress", Vector3(0, 0.92, 0), Vector3(0, 1.62, 0), 0.2, 0.52, cloth)
    sphere("DressHem", Vector3(0, 0.94, 0), Vector3(0.52, 0.07, 0.52), cloth2)
    # Крылья (полупрозрачные, за спиной +Z)
    var wl = sphere("WingL", Vector3(-0.55, 1.78, 0.34), Vector3(0.62, 0.4, 0.05), wing_mat)
    wl.rotation.z = -0.4
    var wl2 = sphere("WingL2", Vector3(-0.48, 1.46, 0.38), Vector3(0.45, 0.3, 0.05), wing_mat)
    wl2.rotation.z = -0.15
    var wr = sphere("WingR", Vector3(0.55, 1.78, 0.34), Vector3(0.62, 0.4, 0.05), wing_mat)
    wr.rotation.z = 0.4
    var wr2 = sphere("WingR2", Vector3(0.48, 1.46, 0.38), Vector3(0.45, 0.3, 0.05), wing_mat)
    wr2.rotation.z = 0.15
    # Руки
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.36, 1.58, 0), Vector3(0.16, 0.16, 0.16), skin)
        capsule("UpperArm", Vector3(x * 0.36, 1.56, 0), Vector3(x * 0.5, 1.3, 0), 0.11, skin)
        sphere("Elbow", Vector3(x * 0.5, 1.28, 0), Vector3(0.1, 0.1, 0.1), skin)
        capsule("Forearm", Vector3(x * 0.5, 1.28, 0), Vector3(x * 0.56, 1.08, -0.02), 0.09, skin)
        sphere("Hand", Vector3(x * 0.56, 1.06, -0.03), Vector3(0.1, 0.12, 0.1), skin)
    capsule("Wand", Vector3(0.56, 1.1, -0.05), Vector3(0.68, 0.84, -0.12), 0.025, leather)
    sphere("WandTip", Vector3(0.7, 0.8, -0.14), Vector3(0.09, 0.09, 0.09), gold)
    # Ножки болтаются под платьем
    for side in [-1, 1]:
        var x = side
        sphere("Hip", Vector3(x * 0.14, 1.0, 0), Vector3(0.16, 0.16, 0.16), skin)
        capsule("Thigh", Vector3(x * 0.14, 1.0, 0), Vector3(x * 0.16, 0.66, 0), 0.11, skin)
        sphere("Knee", Vector3(x * 0.16, 0.64, 0), Vector3(0.09, 0.09, 0.09), skin)
        capsule("LowerLeg", Vector3(x * 0.16, 0.64, 0), Vector3(x * 0.17, 0.34, 0), 0.09, skin)
        sphere("Foot", Vector3(x * 0.17, 0.28, -0.06), Vector3(0.1, 0.07, 0.18), skin)
        sphere("Shoe", Vector3(x * 0.17, 0.25, -0.08), Vector3(0.11, 0.08, 0.2), cloth)
    # Голова
    sphere("Head", Vector3(0, 2.02, 0), Vector3(0.34, 0.4, 0.32), skin)
    sphere("Jaw", Vector3(0, 1.84, -0.1), Vector3(0.24, 0.2, 0.22), skin)
    sphere("Nose", Vector3(0, 1.98, -0.3), Vector3(0.06, 0.07, 0.06), skin)
    sphere("Lip", Vector3(0, 1.86, -0.27), Vector3(0.09, 0.04, 0.05), cloth)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.2, 1.98, -0.18), Vector3(0.12, 0.12, 0.11), skin)
        sphere("Eye", Vector3(side * 0.13, 2.06, -0.27), Vector3(0.055, 0.055, 0.05), eye_mat)
        sphere("HairSide", Vector3(side * 0.28, 1.85, 0.05), Vector3(0.1, 0.3, 0.12), hair)
        sphere("TwinBun", Vector3(side * 0.3, 2.28, 0.05), Vector3(0.13, 0.13, 0.13), hair)
        cone("Ear", Vector3(side * 0.3, 2.04, 0), Vector3(side * 0.52, 2.2, 0), 0.07, skin)
    sphere("HairTop", Vector3(0, 2.2, 0.04), Vector3(0.36, 0.24, 0.34), hair)
    sphere("HairBack", Vector3(0, 1.8, 0.2), Vector3(0.3, 0.45, 0.16), hair)
    for i in range(5):
        var a: float = lerpf(-0.9, 0.9, float(i) / 4.0)
        var fm = gold if i % 2 == 0 else cloth
        sphere("Flower", Vector3(sin(a) * 0.3, 2.26 + cos(a) * 0.03, -0.24), Vector3(0.055, 0.055, 0.04), fm)


# ==========================================
# РУСАЛКА (прыгает на суше, плавает в воде)
# ==========================================

func build_mermaid():
    sphere("Chest", Vector3(0, 2.58, 0), Vector3(0.72, 0.7, 0.44), skin)
    sphere("UpperChest", Vector3(0, 2.94, 0), Vector3(0.68, 0.38, 0.4), skin)
    sphere("Abdomen", Vector3(0, 2.12, 0.02), Vector3(0.52, 0.5, 0.36), skin)
    for side in [-1, 1]:
        sphere("Trap", Vector3(side * 0.38, 3.12, 0.05), Vector3(0.38, 0.24, 0.28), skin)
        sphere("ShellTop", Vector3(side * 0.29, 2.64, -0.4), Vector3(0.21, 0.19, 0.11), cloth)
    capsule("Neck", Vector3(0, 3.0, 0), Vector3(0, 3.42, 0), 0.24, skin)
    # Руки
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.8, 2.88, 0), Vector3(0.38, 0.38, 0.38), skin)
        capsule("UpperArm", Vector3(x * 0.9, 2.78, 0), Vector3(x * 1.12, 2.05, 0), 0.26, skin)
        sphere("Bicep", Vector3(x * 0.98, 2.52, -0.15), Vector3(0.27, 0.4, 0.27), skin)
        sphere("Tricep", Vector3(x * 0.95, 2.46, 0.16), Vector3(0.26, 0.38, 0.26), skin)
        sphere("Elbow", Vector3(x * 1.12, 1.98, 0), Vector3(0.21, 0.21, 0.21), skin)
        capsule("Forearm", Vector3(x * 1.12, 1.96, 0), Vector3(x * 1.18, 1.35, 0), 0.2, skin)
        sphere("ForearmMuscle", Vector3(x * 1.16, 1.74, -0.07), Vector3(0.23, 0.32, 0.23), skin)
        sphere("Bracelet", Vector3(x * 1.17, 1.55, 0), Vector3(0.24, 0.18, 0.24), gold)
        sphere("Hand", Vector3(x * 1.2, 1.24, -0.03), Vector3(0.2, 0.25, 0.18), skin)
    # Хвост (сегменты на костях Tail1..3 + плавник)
    sphere("TailHip", Vector3(0, 1.52, 0), Vector3(0.44, 0.42, 0.4), tail_mat)
    for side in [-1, 1]:
        var fin_side = sphere("TailFinSide", Vector3(side * 0.44, 1.42, 0.02), Vector3(0.22, 0.32, 0.1), tail_light)
        fin_side.rotation.z = -0.5 * side
    sphere("TailMid", Vector3(0, 1.05, 0.04), Vector3(0.34, 0.46, 0.3), tail_mat)
    sphere("TailBelly", Vector3(0, 1.1, -0.2), Vector3(0.24, 0.36, 0.14), tail_light)
    sphere("TailLow", Vector3(0, 0.55, 0.06), Vector3(0.26, 0.4, 0.24), tail_mat)
    sphere("FinBase", Vector3(0, 0.18, 0.1), Vector3(0.2, 0.2, 0.14), tail_mat)
    sphere("Fin", Vector3(-0.3, 0.1, 0.1), Vector3(0.34, 0.16, 0.06), tail_light)
    sphere("Fin", Vector3(0.3, 0.1, 0.1), Vector3(0.34, 0.16, 0.06), tail_light)
    # Голова
    sphere("Head", Vector3(0, 3.66, 0), Vector3(0.44, 0.52, 0.4), skin)
    sphere("Jaw", Vector3(0, 3.44, -0.16), Vector3(0.35, 0.28, 0.31), skin_dark)
    sphere("Nose", Vector3(0, 3.62, -0.4), Vector3(0.1, 0.13, 0.1), skin)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.27, 3.62, -0.22), Vector3(0.18, 0.19, 0.17), skin)
        sphere("Eye", Vector3(side * 0.18, 3.78, -0.36), Vector3(0.07, 0.07, 0.06), eye_mat)
        capsule("Eyebrow", Vector3(side * 0.09, 3.88, -0.36), Vector3(side * 0.28, 3.92, -0.32), 0.045, hair)
        sphere("HairSide", Vector3(side * 0.38, 3.35, 0.05), Vector3(0.13, 0.55, 0.15), hair)
    sphere("HairTop", Vector3(0, 4.02, 0.06), Vector3(0.46, 0.26, 0.42), hair)
    sphere("HairWave", Vector3(0, 3.88, -0.26), Vector3(0.32, 0.16, 0.16), hair)
    sphere("HairBack", Vector3(0, 3.3, 0.26), Vector3(0.42, 0.8, 0.22), hair)
    sphere("HairPin", Vector3(0.3, 3.98, -0.3), Vector3(0.12, 0.12, 0.05), cloth2)


# ==========================================
# СКЕЛЕТ
# ==========================================

func add_bone(bone_name: String, parent_name: String, position: Vector3):
    var index = skeleton.add_bone(bone_name)
    if parent_name != "":
        skeleton.set_bone_parent(index, bones[parent_name])
    skeleton.set_bone_rest(index, Transform3D(Basis.IDENTITY, position))
    bones[bone_name] = index


func build_skeleton_all():
    skeleton = Skeleton3D.new()
    skeleton.name = "HeroSkeleton"
    add_child(skeleton)

    var pelvis_y := 1.55
    var spine_d := 0.5
    var neck_d := 0.4
    var head_d := 0.72
    var shoulder_x := 0.9
    var shoulder_dy := 0.3
    var elbow_off := Vector3(0.22, -0.82, 0)
    var hand_off := Vector3(0.08, -0.68, 0)
    var hip_x := 0.36
    var knee_off := Vector3(0.054, -0.75, 0)
    var foot_off := Vector3(0.018, -0.55, -0.12)
    if species == "elf":
        pelvis_y = 1.52
        spine_d = 0.48
        neck_d = 0.36
        head_d = 0.6
        shoulder_x = 0.78
        shoulder_dy = 0.26
        elbow_off = Vector3(0.16, -0.78, 0)
        hand_off = Vector3(0.06, -0.62, 0)
        hip_x = 0.3
        knee_off = Vector3(0.05, -0.7, 0)
        foot_off = Vector3(0.015, -0.5, -0.1)
    elif species == "fairy":
        pelvis_y = 1.02
        spine_d = 0.28
        neck_d = 0.22
        head_d = 0.3
        shoulder_x = 0.36
        shoulder_dy = 0.04
        elbow_off = Vector3(0.12, -0.3, 0)
        hand_off = Vector3(0.06, -0.26, 0)
        hip_x = 0.14
        knee_off = Vector3(0.02, -0.38, 0)
        foot_off = Vector3(0.01, -0.3, -0.05)
    elif species == "mermaid":
        pelvis_y = 1.6
        shoulder_x = 0.85
        elbow_off = Vector3(0.22, -0.8, 0)
        hand_off = Vector3(0.08, -0.66, 0)

    add_bone("Root", "", Vector3.ZERO)
    add_bone("Pelvis", "Root", Vector3(0, pelvis_y, 0))
    add_bone("Spine", "Pelvis", Vector3(0, spine_d, 0))
    add_bone("Chest", "Spine", Vector3(0, spine_d, 0))
    add_bone("Neck", "Chest", Vector3(0, neck_d, 0))
    add_bone("Head", "Neck", Vector3(0, head_d, 0))

    for side in [-1, 1]:
        var prefix = "Left" if side < 0 else "Right"
        add_bone(prefix + "UpperArm", "Chest", Vector3(side * shoulder_x, shoulder_dy, 0))
        add_bone(prefix + "Forearm", prefix + "UpperArm", Vector3(side * elbow_off.x, elbow_off.y, elbow_off.z))
        add_bone(prefix + "Hand", prefix + "Forearm", Vector3(side * hand_off.x, hand_off.y, hand_off.z))
        if species != "mermaid":
            add_bone(prefix + "Thigh", "Pelvis", Vector3(side * hip_x, 0, 0))
            add_bone(prefix + "Calf", prefix + "Thigh", Vector3(side * knee_off.x, knee_off.y, knee_off.z))
            add_bone(prefix + "Foot", prefix + "Calf", Vector3(side * foot_off.x, foot_off.y, foot_off.z))

    if species == "fairy":
        add_bone("WingL", "Chest", Vector3(-0.14, 0.24, 0.26))
        add_bone("WingR", "Chest", Vector3(0.14, 0.24, 0.26))
    if species == "mermaid":
        add_bone("Tail1", "Pelvis", Vector3(0, -0.08, 0))
        add_bone("Tail2", "Tail1", Vector3(0, -0.52, 0.02))
        add_bone("Tail3", "Tail2", Vector3(0, -0.5, 0.02))
        add_bone("Fin", "Tail3", Vector3(0, -0.44, 0.04))

    attach_parts()


# ==========================================
# ПРИВЯЗКА ЧАСТЕЙ К КОСТЯМ (аналитически, как у орка)
# ==========================================

func get_bone_for_part(part: MeshInstance3D) -> String:
    var n = part.name.get_slice("_", 0)
    var x = part.global_position.x
    var y = part.global_position.y
    var side = "Left" if x < 0 else "Right"

    if n == "WingL" or n == "WingL2":
        return "WingL"
    if n == "WingR" or n == "WingR2":
        return "WingR"
    if species == "mermaid":
        if n == "TailHip" or n == "TailFinSide":
            return "Tail1"
        if n == "TailMid" or n == "TailBelly":
            return "Tail2"
        if n == "TailLow":
            return "Tail3"
        if n == "Fin" or n == "FinBase":
            return "Fin"

    var head_names = [
        "Head", "Jaw", "Cheek", "Nose", "Eye", "Pupil", "Eyebrow", "Ear",
        "HairTop", "HairBack", "HairSide", "HairWave", "HairPin", "Brow",
        "TwinBun", "Flower", "Lip", "ChinBeard", "Topknot", "Ponytail"
    ]
    if n in head_names:
        return "Head"
    if n == "Neck":
        return "Neck"
    if n in ["Chest", "UpperChest", "Pec", "Trap", "ChestStrap", "ChestStrap2",
        "Stud", "Cloak", "Hood", "ShellTop"]:
        return "Chest"
    if n in ["Abdomen", "AbdominalMuscle"]:
        return "Spine"
    if n in ["Shoulder", "UpperArm", "Bicep", "Tricep", "Pauldron", "ShoulderPlate"]:
        return side + "UpperArm"
    if n in ["Elbow", "Forearm", "ForearmMuscle", "WristArmor", "Bracelet"]:
        return side + "Forearm"
    if n in ["Hand", "Finger", "BowSeg", "BowString", "Wand", "WandTip"]:
        return side + "Hand"
    if n in ["Hip", "Thigh", "Quad"]:
        return side + "Thigh"
    if n in ["Knee", "LowerLeg", "CalfMuscle", "ShinArmor"]:
        return side + "Calf"
    if n in ["Boot", "Foot", "Shoe"]:
        return side + "Foot"
    if n in ["Belt", "BeltPlate", "Pouch", "Knife", "Dress", "DressHem"]:
        return "Pelvis"
    return ""


func _bone_rest_global(bone_index: int) -> Transform3D:
    var chain: Array = []
    var cur: int = bone_index
    while cur != -1:
        chain.push_front(cur)
        cur = skeleton.get_bone_parent(cur)
    var t := Transform3D.IDENTITY
    for idx in chain:
        t = t * skeleton.get_bone_rest(idx)
    return t


func attach_parts():
    var parts = get_children().duplicate()
    for part in parts:
        if not part is MeshInstance3D:
            continue
        var bone_name = get_bone_for_part(part)
        if bone_name == "":
            continue
        var bone_idx: int = bones[bone_name]
        var rest_global := _bone_rest_global(bone_idx)
        var part_in_skeleton: Transform3D = \
            skeleton.global_transform.affine_inverse() * part.global_transform
        var local_part: Transform3D = rest_global.affine_inverse() * part_in_skeleton
        var attachment = BoneAttachment3D.new()
        attachment.name = part.name + "_Attachment"
        attachment.bone_name = bone_name
        skeleton.add_child(attachment)
        part.reparent(attachment, false)
        part.transform = local_part


# ==========================================
# АНИМАЦИЯ
# ==========================================

func _process(delta):
    if skeleton == null:
        return
    _time += delta

    var input_dir := Vector3.ZERO
    if controllable:
        if Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP):
            input_dir.z -= 1.0
        if Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN):
            input_dir.z += 1.0
        if Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT):
            input_dir.x -= 1.0
        if Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT):
            input_dir.x += 1.0

    var target_intensity := 0.0
    if move_amount >= 0.0:
        target_intensity = clampf(move_amount, 0.0, 1.0)
    elif input_dir != Vector3.ZERO:
        target_intensity = 1.0
    elif auto_walk:
        target_intensity = 1.0
    _intensity = lerpf(_intensity, target_intensity, minf(1.0, delta * 6.0))
    var k: float = _intensity

    if input_dir != Vector3.ZERO:
        input_dir = input_dir.normalized()
        global_position += input_dir * walk_speed_of() * delta
        var target_yaw = atan2(-input_dir.x, -input_dir.z)
        rotation.y = lerp_angle(rotation.y, target_yaw, minf(1.0, 10.0 * delta))

    walk_time += delta * walk_speed_of() * k
    var wave = sin(walk_time)
    var opposite = sin(walk_time + PI)

    match species:
        "fairy":
            _animate_fairy(k, wave, opposite)
        "mermaid":
            _animate_mermaid(k, wave, opposite, delta)
        _:
            _animate_humanoid(k, wave, opposite)


func walk_speed_of() -> float:
    return 2.6 if species == "mermaid" else 2.0


func rotate_bone(bone_name: String, angle: float):
    var index = bones[bone_name]
    skeleton.set_bone_pose_rotation(index, Quaternion(Vector3.RIGHT, angle))


func pose_bone(bone_name: String, euler: Vector3):
    var index = bones[bone_name]
    skeleton.set_bone_pose_rotation(index, Quaternion(Basis.from_euler(euler)))


func _animate_humanoid(k: float, wave: float, opposite: float) -> void:
    rotate_bone("LeftThigh", wave * 0.48 * k)
    rotate_bone("RightThigh", opposite * 0.48 * k)
    rotate_bone("LeftCalf", -maxf(0.0, -wave) * 0.62 * k)
    rotate_bone("RightCalf", -maxf(0.0, -opposite) * 0.62 * k)
    rotate_bone("LeftFoot", (-wave * 0.22 - maxf(0.0, wave) * 0.18) * k)
    rotate_bone("RightFoot", (-opposite * 0.22 - maxf(0.0, opposite) * 0.18) * k)
    rotate_bone("LeftUpperArm", -wave * 0.3 * k)
    rotate_bone("RightUpperArm", -opposite * 0.3 * k)
    rotate_bone("LeftForearm", (0.22 + maxf(0.0, -wave) * 0.18) * k)
    rotate_bone("RightForearm", (0.22 + maxf(0.0, -opposite) * 0.18) * k)
    var bob: float = -absf(sin(walk_time)) * 0.07 * k + sin(_time * 1.8) * 0.012 * (1.0 - k)
    skeleton.set_bone_pose_position(bones["Pelvis"], Vector3(0, bob, 0))
    pose_bone("Pelvis", Vector3(0, -wave * 0.05 * k, wave * 0.045 * k))
    var breath: float = sin(_time * 1.8) * 0.022 * (1.0 - k)
    pose_bone("Spine", Vector3(breath, wave * 0.07 * k, -wave * 0.02 * k))
    pose_bone("Chest", Vector3(breath * 0.7, wave * 0.03 * k, 0))
    pose_bone("Head", Vector3(0.07 + breath * 0.5, -wave * 0.05 * k, -wave * 0.015 * k))


func _animate_fairy(k: float, wave: float, opposite: float) -> void:
    var t := _time
    # Парение: тело мягко покачивается всегда
    position.y = 0.05 + sin(t * 2.3) * 0.045 + absf(sin(walk_time)) * 0.03 * k
    # Крылья машут всегда, при полёте быстрее и сильнее
    var flap: float = sin(t * (11.0 + 5.0 * k)) * (0.38 + 0.3 * k)
    pose_bone("WingL", Vector3(0, 0, -0.35 - flap))
    pose_bone("WingR", Vector3(0, 0, 0.35 + flap))
    # Наклон корпуса вперёд при полёте
    var breath: float = sin(t * 1.9) * 0.03
    pose_bone("Chest", Vector3(-0.22 * k + breath, 0, wave * 0.05 * k))
    pose_bone("Spine", Vector3(breath * 0.6, -wave * 0.04 * k, 0))
    # Ножки болтаются
    rotate_bone("LeftThigh", wave * 0.16 * k + sin(t * 1.7) * 0.05)
    rotate_bone("RightThigh", opposite * 0.16 * k + sin(t * 1.7 + 0.6) * 0.05)
    rotate_bone("LeftCalf", -(0.25 + maxf(0.0, -wave) * 0.25 * k))
    rotate_bone("RightCalf", -(0.25 + maxf(0.0, -opposite) * 0.25 * k))
    rotate_bone("LeftFoot", 0.35 + wave * 0.1 * k)
    rotate_bone("RightFoot", 0.35 + opposite * 0.1 * k)
    # Руки: правая с палочкой приподнята
    rotate_bone("LeftUpperArm", -0.1 + wave * 0.18 * k)
    rotate_bone("RightUpperArm", -0.45 - opposite * 0.12 * k)
    rotate_bone("LeftForearm", 0.3 + maxf(0.0, -wave) * 0.15 * k)
    rotate_bone("RightForearm", 0.4 + maxf(0.0, -opposite) * 0.12 * k)
    pose_bone("Head", Vector3(0.05, sin(t * 0.6) * 0.1 * (1.0 - k), sin(t * 0.9) * 0.03))


func _animate_mermaid(k: float, wave: float, opposite: float, delta: float) -> void:
    if swimming:
        rotation.x = lerpf(rotation.x, -1.2, minf(1.0, delta * 5.0))
        position.y = sin(_time * 2.0) * 0.04
        var u: float = _time * 4.5
        # Волна хвоста вбок (вокруг местной Z), а не закручивание вокруг оси хвоста.
        pose_bone("Tail1", Vector3(0, 0, sin(u) * 0.34 * (0.35 + 0.65 * k)))
        pose_bone("Tail2", Vector3(0, 0, sin(u - 1.0) * 0.42 * (0.35 + 0.65 * k)))
        pose_bone("Tail3", Vector3(0, 0, sin(u - 2.0) * 0.48 * (0.35 + 0.65 * k)))
        pose_bone("Fin", Vector3(0, 0, sin(u - 3.0) * 0.55 * (0.35 + 0.65 * k)))
        var stroke: float = sin(u)
        rotate_bone("LeftUpperArm", -0.7 + stroke * 0.35 * k)
        rotate_bone("RightUpperArm", -0.7 - stroke * 0.35 * k)
        rotate_bone("LeftForearm", (0.5 + maxf(0.0, stroke) * 0.3) * k + 0.15)
        rotate_bone("RightForearm", (0.5 + maxf(0.0, -stroke) * 0.3) * k + 0.15)
        pose_bone("Chest", Vector3(0.15, stroke * 0.06 * k, 0))
        pose_bone("Head", Vector3(0.35, 0, 0))
    else:
        var hop_ph: float = walk_time * 2.0
        var base_pitch: float = -0.16 * k
        rotation.x = lerpf(rotation.x, base_pitch, minf(1.0, delta * 5.0)) + sin(hop_ph) * 0.07 * k
        # Прыжок на хвосте: подскок + подгибание хвоста в прыжке
        position.y = absf(sin(hop_ph)) * 0.34 * k
        pose_bone("Tail1", Vector3(0.28 * k + sin(hop_ph) * 0.22 * k, sin(_time * 1.6) * 0.06, 0))
        pose_bone("Tail2", Vector3(-0.15 * k + sin(hop_ph + 0.9) * 0.3 * k, 0, 0))
        pose_bone("Tail3", Vector3(sin(hop_ph + 1.8) * 0.4 * k, 0, 0))
        pose_bone("Fin", Vector3(sin(hop_ph + 2.6) * 0.5 * k, 0, 0))
        rotate_bone("LeftUpperArm", -wave * 0.25 * k)
        rotate_bone("RightUpperArm", -opposite * 0.25 * k)
        rotate_bone("LeftForearm", (0.3 + maxf(0.0, -wave) * 0.15) * k)
        rotate_bone("RightForearm", (0.3 + maxf(0.0, -opposite) * 0.15) * k)
        var breath2: float = sin(_time * 1.8) * 0.02 * (1.0 - k)
        pose_bone("Chest", Vector3(breath2, wave * 0.04 * k, 0))
        pose_bone("Head", Vector3(0.08 + breath2 * 0.5, -wave * 0.04 * k, 0))
