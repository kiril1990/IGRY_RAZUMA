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
var eye_parts: Array = []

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
var lip_mat: Material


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
            hair = mat("#b84a22", 0.0, 0.65)
            cloth = mat("#ff9a62", 0.0, 0.6)
            cloth2 = mat("#f2994a", 0.0, 0.6)
            leather = mat("#7a4a30")
            armor = mat("#1e8a7c", 0.35, 0.35)
            armor_edge = mat("#57b8a6", 0.3, 0.4)
            eye_mat = mat("#177e7a", 0.0, 0.3)
            tail_mat = mat("#17a398", 0.35, 0.35)
            tail_light = mat("#8fe3d0", 0.25, 0.45)
        _:
            skin = mat("#f2dcbc", 0.0, 0.55)
            skin_dark = mat("#dfbd94", 0.0, 0.6)
            hair = mat("#e9e2c4", 0.0, 0.65)
            cloth = mat("#2c4a34", 0.0, 0.85)
            cloth2 = mat("#1d3323", 0.0, 0.85)
            leather = mat("#5a3b24", 0.0, 0.8)
            armor = mat("#4a4038", 0.6, 0.45)
            armor_edge = mat("#8a7a5c", 0.55, 0.4)
            eye_mat = mat("#2e8b47", 0.0, 0.3)
            tail_mat = mat("#33503c")
            tail_light = mat("#33503c")
    gold = mat("#c9a227", 0.85, 0.35)
    lip_mat = mat("#c96a6a", 0.0, 0.5)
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


func _reg_eye(obj: MeshInstance3D, base_scale: Vector3) -> void:
    eye_parts.append([obj, base_scale])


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
    # Корпус (стройный и высокий — совсем не орк)
    sphere("Chest", Vector3(0, 2.58, 0), Vector3(0.56, 0.66, 0.36), skin)
    sphere("UpperChest", Vector3(0, 2.92, 0), Vector3(0.52, 0.34, 0.34), skin)
    sphere("Abdomen", Vector3(0, 2.08, 0.02), Vector3(0.42, 0.5, 0.3), skin)
    for side in [-1, 1]:
        sphere("Trap", Vector3(side * 0.28, 3.06, 0.05), Vector3(0.3, 0.18, 0.22), skin)
        sphere("Pec", Vector3(side * 0.24, 2.66, -0.28), Vector3(0.27, 0.24, 0.15), skin)
        sphere("AbdominalMuscle", Vector3(side * 0.16, 2.26, -0.26), Vector3(0.16, 0.12, 0.1), skin)
        sphere("AbdominalMuscle", Vector3(side * 0.16, 2.04, -0.26), Vector3(0.16, 0.12, 0.1), skin)
    capsule("Neck", Vector3(0, 2.95, 0), Vector3(0, 3.34, 0), 0.16, skin)
    # Плащ с рваным подолом, капюшон, застежка
    sphere("Cloak", Vector3(0, 2.32, 0.27), Vector3(0.48, 0.85, 0.13), cloth2)
    for i in range(5):
        cone("CloakHem", Vector3(-0.36 + float(i) * 0.18, 1.8, 0.3), Vector3(-0.4 + float(i) * 0.19, 1.44, 0.32), 0.07, cloth2)
    sphere("Hood", Vector3(0, 3.58, 0.22), Vector3(0.36, 0.4, 0.22), cloth)
    sphere("HoodClasp", Vector3(0, 3.26, -0.3), Vector3(0.09, 0.09, 0.05), gold)
    for side in [-1, 1]:
        var lp = sphere("LeafPauldron", Vector3(side * 0.64, 2.9, -0.02), Vector3(0.36, 0.15, 0.38), cloth)
        lp.rotation.z = -float(side) * 0.45
    capsule("ChestStrap", Vector3(-0.42, 2.92, -0.32), Vector3(0.42, 2.14, -0.3), 0.05, leather)
    capsule("ChestStrap2", Vector3(-0.42, 2.14, -0.32), Vector3(0.42, 2.92, -0.3), 0.05, leather)
    for i in range(3):
        sphere("Stud", Vector3(-0.24 + float(i) * 0.24, 2.62 - float(i) * 0.16, -0.4), Vector3(0.045, 0.045, 0.03), gold)
    # Колчан со стрелами за спиной
    capsule("Quiver", Vector3(0.36, 2.98, 0.3), Vector3(0.16, 2.32, 0.34), 0.1, leather)
    for i in range(3):
        var atop := Vector3(0.24 - float(i) * 0.07, 3.44, 0.38)
        capsule("QuiverArrow", Vector3(0.3 - float(i) * 0.06, 2.95, 0.34), atop, 0.018, ivory)
        sphere("QuiverFletch", atop, Vector3(0.055, 0.075, 0.035), cloth)
    # Пояс и юбка из тканевых панелей
    capsule("Belt", Vector3(-0.4, 1.66, -0.24), Vector3(0.4, 1.66, -0.24), 0.07, leather)
    sphere("BeltPlate", Vector3(0, 1.66, -0.34), Vector3(0.13, 0.11, 0.05), gold)
    sphere("Pouch", Vector3(0.3, 1.5, -0.24), Vector3(0.13, 0.17, 0.09), leather)
    capsule("Knife", Vector3(-0.34, 1.6, -0.26), Vector3(-0.4, 1.34, -0.28), 0.035, armor_edge)
    for i in range(4):
        var panel = box("SkirtPanel", Vector3(-0.33 + float(i) * 0.22, 1.4, -0.2), Vector3(0.19, 0.42, 0.045), cloth)
        panel.rotation.x = 0.16
    for i in range(2):
        var bpanel = box("SkirtPanel", Vector3(-0.16 + float(i) * 0.32, 1.42, 0.24), Vector3(0.19, 0.4, 0.045), cloth2)
        bpanel.rotation.x = -0.14
    # Ноги длинные и тонкие, сапоги с загнутым носом
    for side in [-1, 1]:
        var x = side * 0.26
        sphere("Hip", Vector3(x, 1.52, 0), Vector3(0.27, 0.33, 0.3), leather)
        capsule("Thigh", Vector3(x, 1.62, 0), Vector3(x * 1.12, 0.92, 0), 0.19, leather)
        sphere("Quad", Vector3(x * 1.1, 1.32, -0.12), Vector3(0.2, 0.3, 0.18), leather)
        sphere("Knee", Vector3(x * 1.12, 0.84, -0.04), Vector3(0.18, 0.2, 0.2), skin)
        capsule("LowerLeg", Vector3(x * 1.12, 0.8, 0), Vector3(x * 1.18, 0.3, 0), 0.14, leather)
        sphere("CalfMuscle", Vector3(x * 1.16, 0.62, 0.1), Vector3(0.15, 0.24, 0.15), skin)
        sphere("Boot", Vector3(x * 1.18, 0.18, -0.08), Vector3(0.2, 0.16, 0.4), armor)
        cone("BootToe", Vector3(x * 1.18, 0.17, -0.26), Vector3(x * 1.18, 0.24, -0.52), 0.07, armor_edge)
        sphere("ShinArmor", Vector3(x * 1.18, 0.5, -0.18), Vector3(0.17, 0.22, 0.08), armor_edge)
    # Руки тонкие
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.62, 2.84, 0), Vector3(0.27, 0.28, 0.28), skin)
        capsule("UpperArm", Vector3(x * 0.68, 2.8, 0), Vector3(x * 0.86, 2.04, 0), 0.19, skin)
        sphere("Bicep", Vector3(x * 0.75, 2.54, -0.11), Vector3(0.2, 0.32, 0.2), skin)
        sphere("Tricep", Vector3(x * 0.74, 2.48, 0.12), Vector3(0.19, 0.3, 0.19), skin)
        sphere("Elbow", Vector3(x * 0.86, 2.0, 0), Vector3(0.16, 0.16, 0.16), skin)
        capsule("Forearm", Vector3(x * 0.87, 1.98, 0), Vector3(x * 0.92, 1.34, 0), 0.15, skin)
        sphere("ForearmMuscle", Vector3(x * 0.9, 1.74, -0.06), Vector3(0.18, 0.28, 0.18), skin)
        sphere("WristArmor", Vector3(x * 0.91, 1.56, 0), Vector3(0.19, 0.2, 0.2), leather)
        sphere("Hand", Vector3(x * 0.94, 1.22, -0.03), Vector3(0.15, 0.2, 0.14), skin)
    # Большой лук и стрела в левой руке
    var bow_c := Vector3(-0.94, 1.28, -0.05)
    var bow_ends: Array = []
    for i in range(11):
        var a: float = lerpf(-1.2, 1.2, float(i) / 10.0)
        var bp: Vector3 = bow_c + Vector3(-cos(a), sin(a), 0) * 0.72
        sphere("BowSeg", bp, Vector3(0.05, 0.05, 0.05), leather)
        if i == 0 or i == 10:
            bow_ends.append(bp)
    capsule("BowString", bow_ends[0], bow_ends[1], 0.012, black_mat)
    capsule("Arrow", bow_c + Vector3(0.28, 0.02, -0.02), bow_c + Vector3(-0.55, 0.02, -0.06), 0.02, ivory)
    sphere("ArrowHead", bow_c + Vector3(-0.58, 0.02, -0.06), Vector3(0.05, 0.05, 0.05), armor_edge)
    # Голова: длинные уши, серебристые волосы прядями
    sphere("Head", Vector3(0, 3.64, 0), Vector3(0.38, 0.48, 0.36), skin)
    sphere("Jaw", Vector3(0, 3.42, -0.14), Vector3(0.3, 0.25, 0.27), skin_dark)
    sphere("Nose", Vector3(0, 3.6, -0.36), Vector3(0.08, 0.11, 0.09), skin)
    sphere("Lip", Vector3(0, 3.45, -0.31), Vector3(0.09, 0.035, 0.04), lip_mat)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.23, 3.6, -0.2), Vector3(0.15, 0.16, 0.14), skin)
        sphere("Blush", Vector3(side * 0.24, 3.58, -0.29), Vector3(0.08, 0.05, 0.03), lip_mat)
        var eye_obj = sphere("Eye", Vector3(side * 0.15, 3.76, -0.34), Vector3(0.085, 0.085, 0.06), eye_mat)
        _reg_eye(eye_obj, Vector3(0.085, 0.085, 0.06))
        capsule("Eyebrow", Vector3(side * 0.07, 3.87, -0.34), Vector3(side * 0.24, 3.9, -0.3), 0.04, hair)
        cone("Ear", Vector3(side * 0.32, 3.66, 0), Vector3(side * 0.74, 4.04, 0), 0.09, skin)
        cone("EarInner", Vector3(side * 0.34, 3.68, -0.04), Vector3(side * 0.66, 3.96, -0.04), 0.045, skin_dark)
        capsule("HairSide", Vector3(side * 0.3, 3.92, 0.08), Vector3(side * 0.38, 3.02, 0.18), 0.09, hair)
        capsule("HairStrand", Vector3(side * 0.24, 3.82, -0.2), Vector3(side * 0.3, 3.36, -0.16), 0.05, hair)
    sphere("HairTop", Vector3(0, 4.0, 0.06), Vector3(0.4, 0.2, 0.38), hair)
    sphere("HairWave", Vector3(0, 3.86, -0.22), Vector3(0.27, 0.16, 0.18), hair)
    sphere("HairBack", Vector3(0, 3.34, 0.22), Vector3(0.32, 0.62, 0.18), hair)


func build_fairy():
    sphere("Abdomen", Vector3(0, 1.24, 0), Vector3(0.26, 0.3, 0.22), skin)
    sphere("Chest", Vector3(0, 1.52, 0), Vector3(0.34, 0.34, 0.26), skin)
    sphere("UpperChest", Vector3(0, 1.68, 0), Vector3(0.3, 0.2, 0.22), skin)
    capsule("Neck", Vector3(0, 1.68, 0), Vector3(0, 1.86, 0), 0.09, skin)
    sphere("Bodice", Vector3(0, 1.5, -0.02), Vector3(0.36, 0.36, 0.28), cloth)
    capsule("Sash", Vector3(-0.2, 1.68, -0.26), Vector3(0.2, 1.4, -0.26), 0.045, gold)
    cylinder_part("Dress", Vector3(0, 0.95, 0), Vector3(0, 1.55, 0), 0.18, 0.4, cloth)
    # Лепестковая юбка вместо одного конуса
    for i in range(8):
        var a: float = float(i) * TAU / 8.0
        var petal_mat: Material = cloth2 if i % 2 == 0 else cloth
        var petal = sphere("Petal", Vector3(cos(a) * 0.34, 0.98 + sin(a * 2.0) * 0.02, sin(a) * 0.34), Vector3(0.2, 0.07, 0.2), petal_mat)
        petal.rotation = Vector3(sin(a) * 0.55, 0, -cos(a) * 0.55)
        sphere("HemDot", Vector3(cos(a) * 0.47, 0.9, sin(a) * 0.47), Vector3(0.055, 0.045, 0.055), gold)
    # Большие крылья с прожилками и блёстками
    var wl = sphere("WingL", Vector3(-0.64, 1.82, 0.36), Vector3(0.74, 0.48, 0.04), wing_mat)
    wl.rotation.z = -0.45
    var wl2 = sphere("WingL2", Vector3(-0.56, 1.48, 0.4), Vector3(0.54, 0.35, 0.04), wing_mat)
    wl2.rotation.z = -0.18
    var wr = sphere("WingR", Vector3(0.64, 1.82, 0.36), Vector3(0.74, 0.48, 0.04), wing_mat)
    wr.rotation.z = 0.45
    var wr2 = sphere("WingR2", Vector3(0.56, 1.48, 0.4), Vector3(0.54, 0.35, 0.04), wing_mat)
    wr2.rotation.z = 0.18
    for side in [-1, 1]:
        var wname: String = "WingL" if side < 0 else "WingR"
        capsule(wname, Vector3(side * 0.16, 1.68, 0.3), Vector3(side * 1.02, 2.02, 0.3), 0.015, cloth2)
        capsule(wname, Vector3(side * 0.16, 1.66, 0.33), Vector3(side * 0.94, 1.52, 0.38), 0.013, cloth2)
        for gi in range(4):
            var gf: float = float(gi) / 3.0
            sphere(wname, Vector3(side * lerpf(0.5, 1.08, gf), 1.86 + sin(gf * 2.2) * 0.22, 0.33), Vector3(0.032, 0.032, 0.02), gold)
    # Руки
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.32, 1.6, 0), Vector3(0.14, 0.14, 0.14), skin)
        capsule("UpperArm", Vector3(x * 0.33, 1.58, 0), Vector3(x * 0.44, 1.34, 0), 0.09, skin)
        sphere("Elbow", Vector3(x * 0.44, 1.32, 0), Vector3(0.085, 0.085, 0.085), skin)
        capsule("Forearm", Vector3(x * 0.45, 1.3, 0), Vector3(x * 0.48, 1.12, -0.02), 0.075, skin)
        sphere("Hand", Vector3(x * 0.49, 1.08, -0.03), Vector3(0.09, 0.11, 0.09), skin)
    # Палочка-звезда в правой руке
    capsule("Wand", Vector3(0.49, 1.12, -0.05), Vector3(0.62, 0.9, -0.12), 0.022, leather)
    sphere("WandTip", Vector3(0.64, 0.86, -0.14), Vector3(0.1, 0.1, 0.1), gold)
    for i in range(4):
        var sa: float = float(i) * PI * 0.5 + 0.4
        cone("WandTip", Vector3(0.64, 0.86, -0.14), Vector3(0.64 + cos(sa) * 0.16, 0.86 + sin(sa) * 0.16, -0.14), 0.035, gold)
    # Фонарик в левой руке
    box("Lantern", Vector3(-0.5, 0.96, -0.06), Vector3(0.13, 0.17, 0.13), gold)
    sphere("LanternCore", Vector3(-0.5, 0.96, -0.06), Vector3(0.07, 0.09, 0.07), gold)
    capsule("Lantern", Vector3(-0.5, 1.05, -0.06), Vector3(-0.49, 1.12, -0.04), 0.015, leather)
    # Ножки с туфельками, бантиками и браслетами
    for side in [-1, 1]:
        var x = side
        sphere("Hip", Vector3(x * 0.13, 1.02, 0), Vector3(0.14, 0.15, 0.14), skin)
        capsule("Thigh", Vector3(x * 0.13, 1.0, 0), Vector3(x * 0.15, 0.68, 0), 0.095, skin)
        sphere("Knee", Vector3(x * 0.15, 0.66, 0), Vector3(0.08, 0.08, 0.08), skin)
        capsule("LowerLeg", Vector3(x * 0.15, 0.64, 0), Vector3(x * 0.16, 0.36, 0), 0.075, skin)
        sphere("Anklet", Vector3(x * 0.16, 0.44, 0), Vector3(0.085, 0.04, 0.085), gold)
        sphere("Shoe", Vector3(x * 0.16, 0.28, -0.07), Vector3(0.1, 0.07, 0.18), cloth2)
        sphere("ShoeBow", Vector3(x * 0.16, 0.34, -0.16), Vector3(0.05, 0.04, 0.04), gold)
    # Голова: большие глаза, реснички, бантики на пучках
    sphere("Head", Vector3(0, 2.04, 0), Vector3(0.32, 0.38, 0.3), skin)
    sphere("Jaw", Vector3(0, 1.86, -0.1), Vector3(0.23, 0.19, 0.2), skin)
    sphere("Nose", Vector3(0, 2.0, -0.28), Vector3(0.05, 0.06, 0.05), skin)
    sphere("Lip", Vector3(0, 1.88, -0.25), Vector3(0.08, 0.035, 0.04), lip_mat)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.19, 1.99, -0.17), Vector3(0.11, 0.11, 0.1), skin)
        sphere("Blush", Vector3(side * 0.2, 1.97, -0.23), Vector3(0.065, 0.045, 0.03), lip_mat)
        var eye_obj = sphere("Eye", Vector3(side * 0.12, 2.08, -0.26), Vector3(0.075, 0.075, 0.05), eye_mat)
        _reg_eye(eye_obj, Vector3(0.075, 0.075, 0.05))
        capsule("Lash", Vector3(side * 0.05, 2.16, -0.26), Vector3(side * 0.19, 2.2, -0.23), 0.016, black_mat)
        capsule("HairSide", Vector3(side * 0.28, 2.22, 0.05), Vector3(side * 0.36, 1.7, 0.12), 0.07, hair)
        sphere("TwinBun", Vector3(side * 0.28, 2.3, 0.05), Vector3(0.12, 0.12, 0.12), hair)
        cone("Bow", Vector3(side * 0.28, 2.36, -0.06), Vector3(side * 0.38, 2.46, -0.08), 0.045, cloth2)
        cone("Ear", Vector3(side * 0.28, 2.05, 0), Vector3(side * 0.5, 2.21, 0), 0.06, skin)
    sphere("HairTop", Vector3(0, 2.22, 0.04), Vector3(0.34, 0.22, 0.32), hair)
    sphere("HairBack", Vector3(0, 1.82, 0.18), Vector3(0.28, 0.44, 0.15), hair)
    for i in range(6):
        var fa: float = lerpf(-1.0, 1.0, float(i) / 5.0)
        var fm: Material = gold if i % 2 == 0 else cloth2
        sphere("Flower", Vector3(sin(fa) * 0.28, 2.3 + cos(fa) * 0.03, -0.22), Vector3(0.055, 0.055, 0.04), fm)


func build_mermaid():
    # Стройный торс
    sphere("Chest", Vector3(0, 2.6, 0), Vector3(0.6, 0.66, 0.38), skin)
    sphere("UpperChest", Vector3(0, 2.96, 0), Vector3(0.56, 0.36, 0.36), skin)
    sphere("Abdomen", Vector3(0, 2.14, 0.02), Vector3(0.44, 0.48, 0.3), skin)
    for side in [-1, 1]:
        sphere("Trap", Vector3(side * 0.32, 3.12, 0.05), Vector3(0.32, 0.2, 0.24), skin)
        sphere("ShellTop", Vector3(side * 0.25, 2.66, -0.36), Vector3(0.2, 0.18, 0.1), cloth)
    sphere("Pearl", Vector3(0, 2.66, -0.44), Vector3(0.07, 0.07, 0.05), gold)
    for i in range(7):
        var na: float = lerpf(-0.9, 0.9, float(i) / 6.0)
        sphere("Necklace", Vector3(sin(na) * 0.3, 3.02 - (1.0 - cos(na)) * 0.3, -0.3 - cos(na) * 0.05), Vector3(0.035, 0.035, 0.035), gold)
    capsule("Neck", Vector3(0, 3.02, 0), Vector3(0, 3.44, 0), 0.2, skin)
    # Руки стройные
    for side in [-1, 1]:
        var x = side
        sphere("Shoulder", Vector3(x * 0.7, 2.9, 0), Vector3(0.3, 0.31, 0.31), skin)
        capsule("UpperArm", Vector3(x * 0.78, 2.82, 0), Vector3(x * 0.98, 2.08, 0), 0.21, skin)
        sphere("Bicep", Vector3(x * 0.86, 2.56, -0.12), Vector3(0.22, 0.34, 0.22), skin)
        sphere("Tricep", Vector3(x * 0.84, 2.5, 0.13), Vector3(0.21, 0.32, 0.21), skin)
        sphere("Elbow", Vector3(x * 0.98, 2.02, 0), Vector3(0.17, 0.17, 0.17), skin)
        capsule("Forearm", Vector3(x * 0.99, 2.0, 0), Vector3(x * 1.04, 1.38, 0), 0.16, skin)
        sphere("ForearmMuscle", Vector3(x * 1.02, 1.76, -0.06), Vector3(0.19, 0.28, 0.19), skin)
        sphere("Bracelet", Vector3(x * 1.03, 1.56, 0), Vector3(0.2, 0.11, 0.2), gold)
        sphere("Hand", Vector3(x * 1.06, 1.26, -0.03), Vector3(0.16, 0.21, 0.15), skin)
    # Длинный хвост с чешуёй и большим плавником
    sphere("TailHip", Vector3(0, 1.54, 0), Vector3(0.4, 0.4, 0.36), tail_mat)
    for side in [-1, 1]:
        var fin_side = sphere("TailFinSide", Vector3(side * 0.42, 1.44, 0.02), Vector3(0.2, 0.3, 0.08), tail_light)
        fin_side.rotation.z = -0.5 * float(side)
    sphere("TailMid", Vector3(0, 1.02, 0.03), Vector3(0.3, 0.44, 0.27), tail_mat)
    sphere("TailBelly", Vector3(0, 1.06, -0.18), Vector3(0.2, 0.34, 0.12), tail_light)
    for row in range(3):
        for i in range(5):
            var smat: Material = tail_light if (row + i) % 2 == 0 else tail_mat
            sphere("Scale", Vector3(-0.16 + float(i) * 0.08, 1.3 - float(row) * 0.19, -0.27), Vector3(0.075, 0.05, 0.03), smat)
    sphere("TailLow", Vector3(0, 0.52, 0.05), Vector3(0.22, 0.38, 0.2), tail_mat)
    sphere("FinBase", Vector3(0, 0.16, 0.08), Vector3(0.17, 0.18, 0.12), tail_mat)
    for side in [-1, 1]:
        var lobe = sphere("Fin", Vector3(side * 0.34, 0.1, 0.08), Vector3(0.4, 0.18, 0.05), tail_light)
        lobe.rotation.z = -0.35 * float(side)
        sphere("Fin", Vector3(side * 0.44, 0.16, 0.06), Vector3(0.05, 0.05, 0.03), tail_mat)
    # Голова и длинные рыжие волосы
    sphere("Head", Vector3(0, 3.68, 0), Vector3(0.4, 0.5, 0.38), skin)
    sphere("Jaw", Vector3(0, 3.46, -0.16), Vector3(0.32, 0.26, 0.29), skin_dark)
    sphere("Nose", Vector3(0, 3.64, -0.38), Vector3(0.09, 0.12, 0.09), skin)
    sphere("Lip", Vector3(0, 3.47, -0.33), Vector3(0.1, 0.04, 0.05), lip_mat)
    for side in [-1, 1]:
        sphere("Cheek", Vector3(side * 0.25, 3.64, -0.21), Vector3(0.16, 0.17, 0.15), skin)
        sphere("Blush", Vector3(side * 0.26, 3.62, -0.3), Vector3(0.075, 0.05, 0.03), lip_mat)
        var eye_obj = sphere("Eye", Vector3(side * 0.165, 3.8, -0.34), Vector3(0.08, 0.08, 0.055), eye_mat)
        _reg_eye(eye_obj, Vector3(0.08, 0.08, 0.055))
        capsule("Eyebrow", Vector3(side * 0.08, 3.92, -0.34), Vector3(side * 0.26, 3.95, -0.3), 0.04, hair)
        capsule("Lash", Vector3(side * 0.08, 3.88, -0.35), Vector3(side * 0.26, 3.9, -0.32), 0.02, black_mat)
        sphere("Earring", Vector3(side * 0.4, 3.52, -0.04), Vector3(0.05, 0.07, 0.04), gold)
        capsule("HairSide", Vector3(side * 0.36, 3.98, 0.05), Vector3(side * 0.47, 3.08, 0.14), 0.11, hair)
        capsule("HairStrand", Vector3(side * 0.27, 3.88, -0.24), Vector3(side * 0.35, 3.32, -0.18), 0.06, hair)
    sphere("HairTop", Vector3(0, 4.05, 0.06), Vector3(0.44, 0.24, 0.4), hair)
    sphere("HairWave", Vector3(0, 3.91, -0.26), Vector3(0.29, 0.17, 0.17), hair)
    sphere("HairBack", Vector3(0, 3.36, 0.25), Vector3(0.38, 0.85, 0.2), hair)
    sphere("HairPin", Vector3(0.3, 4.02, -0.28), Vector3(0.07, 0.07, 0.04), gold)
    cone("HairPin", Vector3(0.3, 4.02, -0.28), Vector3(0.38, 4.14, -0.3), 0.03, gold)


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
        shoulder_x = 0.66
        shoulder_dy = 0.3
        elbow_off = Vector3(0.2, -0.8, 0)
        hand_off = Vector3(0.06, -0.66, 0)
        hip_x = 0.26
        knee_off = Vector3(0.04, -0.72, 0)
        foot_off = Vector3(0.02, -0.52, -0.1)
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
        shoulder_x = 0.72
        elbow_off = Vector3(0.26, -0.84, 0)
        hand_off = Vector3(0.06, -0.68, 0)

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
        if n == "Scale":
            return "Tail2" if y > 0.95 else "Tail3"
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
        "HairTop", "HairBack", "HairSide", "HairWave", "HairPin", "Brow", "HairStrand",
        "TwinBun", "Flower", "Lip", "ChinBeard", "Topknot", "Ponytail", "EarInner",
        "Blush", "Lash", "Bow", "Earring"
    ]
    if n in head_names:
        return "Head"
    if n == "Neck":
        return "Neck"
    if n in ["Chest", "UpperChest", "Pec", "Trap", "ChestStrap", "ChestStrap2",
        "Stud", "Cloak", "Hood", "ShellTop", "HoodClasp", "Quiver", "QuiverArrow",
        "QuiverFletch", "CloakHem", "Sash", "Bodice", "Necklace", "Pearl"]:
        return "Chest"
    if n in ["Abdomen", "AbdominalMuscle"]:
        return "Spine"
    if n in ["Shoulder", "UpperArm", "Bicep", "Tricep", "Pauldron", "ShoulderPlate", "LeafPauldron"]:
        return side + "UpperArm"
    if n in ["Elbow", "Forearm", "ForearmMuscle", "WristArmor", "Bracelet"]:
        return side + "Forearm"
    if n in ["Hand", "Finger", "BowSeg", "BowString", "Wand", "WandTip", "Arrow", "ArrowHead", "Lantern", "LanternCore"]:
        return side + "Hand"
    if n in ["Hip", "Thigh", "Quad"]:
        return side + "Thigh"
    if n in ["Knee", "LowerLeg", "CalfMuscle", "ShinArmor", "Anklet"]:
        return side + "Calf"
    if n in ["Boot", "Foot", "Shoe", "BootToe", "ShoeBow"]:
        return side + "Foot"
    if n in ["Belt", "BeltPlate", "Pouch", "Knife", "Dress", "DressHem", "SkirtPanel", "Petal", "HemDot"]:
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

    var blink_off: float = 0.7
    if species == "fairy":
        blink_off = 2.1
    elif species == "mermaid":
        blink_off = 3.0
    var blink_t: float = fposmod(_time + blink_off, 3.9)
    var blink_scale: float = 0.15 if blink_t < 0.12 else 1.0
    for entry in eye_parts:
        var eobj: MeshInstance3D = entry[0]
        var bscale: Vector3 = entry[1]
        if is_instance_valid(eobj):
            eobj.scale = Vector3(bscale.x, bscale.y * blink_scale, bscale.z)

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
    pose_bone("Head", Vector3(0.16 + breath * 0.5, -wave * 0.05 * k, -wave * 0.015 * k))


func _animate_fairy(k: float, wave: float, opposite: float) -> void:
    var t := _time
    # Парение: тело мягко покачивается всегда
    position.y = 0.05 + sin(t * 2.3) * 0.045 + absf(sin(walk_time)) * 0.03 * k
    rotation.z = sin(walk_time) * 0.08 * k
    # Крылья машут всегда, при полёте быстрее и сильнее
    var flap: float = sin(t * (13.0 + 7.0 * k)) * (0.5 + 0.4 * k)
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
        pose_bone("Tail1", Vector3(0, 0, sin(u) * 0.4 * (0.35 + 0.65 * k)))
        pose_bone("Tail2", Vector3(0, 0, sin(u - 1.0) * 0.5 * (0.35 + 0.65 * k)))
        pose_bone("Tail3", Vector3(0, 0, sin(u - 2.0) * 0.56 * (0.35 + 0.65 * k)))
        pose_bone("Fin", Vector3(0, 0, sin(u - 3.0) * 0.62 * (0.35 + 0.65 * k)))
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
        position.y = absf(sin(hop_ph)) * 0.42 * k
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
