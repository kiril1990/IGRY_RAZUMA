extends Node3D

# ==========================================
# ORC BARBARIAN - GODOT 4
# Procedural 3D character + skeleton + walk
# Added to "Игры разума" project. Preview scene:
# res://orc_preview.tscn (press F6 in the editor).
# Set `controllable = true` on the node to walk with WASD/arrows;
# otherwise the orc walks in place when `auto_walk` is on.
# ==========================================

@export var walk_speed := 2.0
@export var walk_amplitude := 0.48
@export var auto_walk := true
@export var controllable := false

var skeleton: Skeleton3D
var bones := {}
var walk_time := 0.0
var _part_counter := 0

var skin: Material
var dark_skin: Material
var armor: Material
var armor_edge: Material
var leather: Material
var fur: Material
var cloth: Material
var hair: Material
var ivory: Material
var eye_mat: Material
var black_mat: Material


func _ready():
    create_materials()
    build_orc()
    build_skeleton()


# ==========================================
# MATERIALS
# ==========================================

func create_materials():
    skin = mat("#648b32")
    dark_skin = mat("#426022")
    armor = mat("#383333", 0.75, 0.38)
    armor_edge = mat("#82705c", 0.7, 0.35)
    leather = mat("#39251d")
    fur = mat("#82715b")
    cloth = mat("#781d20")
    hair = mat("#171313")
    ivory = mat("#eee0b9")
    eye_mat = mat("#d52c16", 0.1, 0.25)
    black_mat = mat("#100d0b")


func mat(color: String, metallic := 0.0, rough := 0.8):
    var m = StandardMaterial3D.new()
    m.albedo_color = Color(color)
    m.metallic = metallic
    m.roughness = rough
    return m


# ==========================================
# GEOMETRY
# ==========================================

func _unique_part_name(n: String) -> String:
    # Godot auto-renames siblings with duplicate names ("Hip" -> "Hip2"/"@Hip@2"),
    # which would break the name-based bone matching in get_bone_for_part().
    # Give every part a guaranteed-unique name with a numeric suffix instead;
    # the base part type is recovered with get_slice("_", 0) when attaching.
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


func capsule(n: String, a: Vector3, b: Vector3,
        radius: float, material: Material):

    var direction = b - a
    var mesh = CapsuleMesh.new()
    mesh.radius = radius
    mesh.height = direction.length() + radius * 2.0

    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.position = (a + b) * 0.5
    obj.basis = Basis(
        Quaternion(Vector3.UP, direction.normalized())
    )
    obj.material_override = material
    add_child(obj)
    return obj


func cone(n: String, a: Vector3, b: Vector3,
        radius: float, material: Material):

    var direction = b - a
    var mesh = CylinderMesh.new()
    mesh.top_radius = 0.0
    mesh.bottom_radius = radius
    mesh.height = direction.length()

    var obj = MeshInstance3D.new()
    obj.name = _unique_part_name(n)
    obj.mesh = mesh
    obj.position = (a + b) * 0.5
    obj.basis = Basis(
        Quaternion(Vector3.UP, direction.normalized())
    )
    obj.material_override = material
    add_child(obj)
    return obj


# ==========================================
# BUILD CHARACTER
# ==========================================

func build_orc():
    build_body()
    build_legs()
    build_arms()
    build_head()
    build_armor()
    build_belt()
    build_details()


# ==========================================
# BODY
# ==========================================

func build_body():

    sphere("Chest", Vector3(0, 2.55, 0),
        Vector3(0.82, 0.78, 0.48), skin)

    sphere("UpperChest", Vector3(0, 2.92, 0),
        Vector3(0.78, 0.42, 0.45), skin)

    sphere("Abdomen", Vector3(0, 2.05, 0.02),
        Vector3(0.57, 0.55, 0.39), skin)

    for x in [-0.28, 0.28]:
        for y in [2.28, 2.02, 1.79]:
            sphere("AbdominalMuscle",
                Vector3(x, y, -0.32),
                Vector3(0.25, 0.15, 0.13), skin)

    capsule("Neck",
        Vector3(0, 2.95, 0),
        Vector3(0, 3.48, 0), 0.27, skin)


# ==========================================
# LEGS
# ==========================================

func build_legs():

    for side in [-1, 1]:

        var x = side * 0.36

        sphere("Hip", Vector3(x, 1.55, 0),
            Vector3(0.4, 0.43, 0.42), leather)

        capsule("Thigh",
            Vector3(x, 1.65, 0),
            Vector3(x * 1.15, 0.92, 0),
            0.29, leather)

        sphere("Knee",
            Vector3(x * 1.15, 0.82, 0),
            Vector3(0.31, 0.28, 0.32), skin)

        capsule("LowerLeg",
            Vector3(x * 1.15, 0.78, 0),
            Vector3(x * 1.2, 0.28, 0),
            0.23, leather)

        sphere("Boot",
            Vector3(x * 1.2, 0.18, -0.12),
            Vector3(0.31, 0.22, 0.48), armor)

        sphere("KneeArmor",
            Vector3(x * 1.15, 0.83, -0.23),
            Vector3(0.31, 0.25, 0.13), armor)

        box("ShinArmor",
            Vector3(x * 1.2, 0.51, -0.2),
            Vector3(0.42, 0.34, 0.15), armor)

        for z in [-0.29, 0.29]:
            sphere("ArmorRivet",
                Vector3(x * 1.2 + z * 0.5, 0.51, -0.3),
                Vector3(0.035, 0.035, 0.035), armor_edge)


# ==========================================
# ARMS
# ==========================================

func build_arms():

    for side in [-1, 1]:

        var x = side

        sphere("Shoulder",
            Vector3(x * 0.83, 2.85, 0),
            Vector3(0.42, 0.43, 0.43), skin)

        capsule("UpperArm",
            Vector3(x * 0.9, 2.78, 0),
            Vector3(x * 1.12, 2.0, 0),
            0.3, skin)

        sphere("Elbow",
            Vector3(x * 1.12, 1.98, 0),
            Vector3(0.29, 0.28, 0.3), skin)

        capsule("Forearm",
            Vector3(x * 1.12, 1.96, 0),
            Vector3(x * 1.2, 1.32, 0),
            0.24, skin)

        sphere("Hand",
            Vector3(x * 1.2, 1.22, -0.04),
            Vector3(0.24, 0.22, 0.2), skin)

        for i in range(4):
            var offset = (i - 1.5) * 0.105

            capsule("Finger",
                Vector3(x * 1.2 + offset, 1.17, -0.17),
                Vector3(x * 1.2 + offset, 1.03, -0.22),
                0.055, skin)

        sphere("WristArmor",
            Vector3(x * 1.17, 1.55, 0),
            Vector3(0.28, 0.25, 0.29), armor)


# ==========================================
# HEAD
# ==========================================

func build_head():

    sphere("Head", Vector3(0, 3.67, 0),
        Vector3(0.48, 0.56, 0.43), skin)

    sphere("Jaw", Vector3(0, 3.43, -0.18),
        Vector3(0.39, 0.3, 0.34), dark_skin)

    for side in [-1, 1]:

        sphere("Cheek",
            Vector3(side * 0.3, 3.62, -0.25),
            Vector3(0.2, 0.2, 0.19), skin)

        sphere("EyeSocket",
            Vector3(side * 0.2, 3.82, -0.36),
            Vector3(0.14, 0.09, 0.08), dark_skin)

        sphere("Eye",
            Vector3(side * 0.2, 3.82, -0.425),
            Vector3(0.085, 0.045, 0.035), eye_mat)

        sphere("Pupil",
            Vector3(side * 0.2, 3.82, -0.456),
            Vector3(0.025, 0.035, 0.02), black_mat)

        capsule("Eyebrow",
            Vector3(side * 0.09, 3.94, -0.39),
            Vector3(side * 0.31, 3.91, -0.35),
            0.07, dark_skin)

        cone("Tusks",
            Vector3(side * 0.22, 3.48, -0.43),
            Vector3(side * 0.24, 3.77, -0.47),
            0.12, ivory)

        cone("Ear",
            Vector3(side * 0.4, 3.7, 0),
            Vector3(side * 0.82, 4.0, 0),
            0.2, dark_skin)

        sphere("HairSide",
            Vector3(side * 0.39, 3.78, 0.04),
            Vector3(0.17, 0.35, 0.27), hair)

    sphere("Beard", Vector3(0, 3.3, 0.12),
        Vector3(0.39, 0.3, 0.35), hair)

    for i in range(5):
        cone("BeardStrand",
            Vector3((i - 2) * 0.12, 3.27, 0.1),
            Vector3((i - 2) * 0.13, 2.98, 0.15),
            0.1, hair)

    sphere("HairTop", Vector3(0, 4.05, 0.08),
        Vector3(0.46, 0.22, 0.43), hair)

    for i in range(7):
        var x = (i - 3) * 0.11

        cone("HairSpike",
            Vector3(x, 4.1, 0.08),
            Vector3(x - 0.05, 4.34, 0.12),
            0.12, hair)


# ==========================================
# ARMOR
# ==========================================

func build_armor():

    sphere("LeftPauldron",
        Vector3(-0.88, 2.94, 0),
        Vector3(0.65, 0.3, 0.57), armor)

    box("ShoulderPlate",
        Vector3(-0.91, 2.83, -0.1),
        Vector3(0.9, 0.18, 0.65), armor_edge)

    for i in range(5):

        var x = -1.28 + i * 0.19

        cone("ShoulderSpike",
            Vector3(x, 3.12, -0.08),
            Vector3(x - 0.08, 3.48, -0.1),
            0.13, armor_edge)

    for i in range(9):

        var x = -1.25 + i * 0.09

        sphere("Fur",
            Vector3(x, 2.69, -0.17),
            Vector3(0.13, 0.17, 0.15), fur)

    sphere("RightPauldron",
        Vector3(0.9, 2.85, 0),
        Vector3(0.4, 0.3, 0.42), armor)

    capsule("ChestStrap",
        Vector3(-0.7, 3.0, -0.39),
        Vector3(0.65, 2.05, -0.38),
        0.07, leather)


# ==========================================
# BELT
# ==========================================

func build_belt():

    capsule("Belt",
        Vector3(-0.55, 1.67, -0.32),
        Vector3(0.55, 1.67, -0.32),
        0.1, leather)

    box("BeltPlate",
        Vector3(0, 1.67, -0.44),
        Vector3(0.32, 0.23, 0.08), armor_edge)

    sphere("Skull",
        Vector3(0.36, 1.67, -0.42),
        Vector3(0.25, 0.24, 0.12), ivory)

    for side in [-1, 1]:

        sphere("SkullEye",
            Vector3(0.36 + side * 0.09, 1.72, -0.53),
            Vector3(0.055, 0.065, 0.025), black_mat)

    for i in range(3):

        box("SkullTeeth",
            Vector3(0.29 + i * 0.07, 1.57, -0.53),
            Vector3(0.035, 0.07, 0.025), ivory)

    box("FrontCloth",
        Vector3(0, 1.13, -0.38),
        Vector3(0.65, 0.95, 0.07), cloth)

    for side in [-1, 1]:

        sphere("FurWaist",
            Vector3(side * 0.45, 1.4, -0.18),
            Vector3(0.25, 0.2, 0.25), fur)


# ==========================================
# DETAILS
# ==========================================

func build_details():

    for i in range(5):

        var x = -0.38 + i * 0.18

        capsule("Scar",
            Vector3(x, 2.45, -0.445),
            Vector3(x + 0.12, 2.32, -0.45),
            0.012, dark_skin)


# ==========================================
# SKELETON
# ==========================================

func add_bone(
    bone_name: String,
    parent_name: String,
    position: Vector3
):

    var index = skeleton.add_bone(bone_name)

    if parent_name != "":
        skeleton.set_bone_parent(
            index,
            bones[parent_name]
        )

    skeleton.set_bone_rest(
        index,
        Transform3D(Basis.IDENTITY, position)
    )

    bones[bone_name] = index


func build_skeleton():

    skeleton = Skeleton3D.new()
    skeleton.name = "OrcSkeleton"
    add_child(skeleton)

    # Туловище
    add_bone("Root", "", Vector3.ZERO)
    add_bone("Pelvis", "Root", Vector3(0, 1.55, 0))
    add_bone("Spine", "Pelvis", Vector3(0, 0.5, 0))
    add_bone("Chest", "Spine", Vector3(0, 0.5, 0))
    add_bone("Neck", "Chest", Vector3(0, 0.4, 0))
    add_bone("Head", "Neck", Vector3(0, 0.72, 0))

    # Руки и ноги
    for side in [-1, 1]:

        var prefix = "Left" if side < 0 else "Right"

        add_bone(
            prefix + "UpperArm",
            "Chest",
            Vector3(side * 0.9, 0.3, 0)
        )

        add_bone(
            prefix + "Forearm",
            prefix + "UpperArm",
            Vector3(side * 0.22, -0.82, 0)
        )

        add_bone(
            prefix + "Hand",
            prefix + "Forearm",
            Vector3(side * 0.08, -0.68, 0)
        )

        add_bone(
            prefix + "Thigh",
            "Pelvis",
            Vector3(side * 0.36, 0, 0)
        )

        add_bone(
            prefix + "Calf",
            prefix + "Thigh",
            Vector3(side * 0.054, -0.75, 0)
        )

        add_bone(
            prefix + "Foot",
            prefix + "Calf",
            Vector3(side * 0.018, -0.55, -0.12)
        )

    attach_parts()


# ==========================================
# ATTACH OBJECTS TO BONES
# ==========================================

func get_bone_for_part(part: MeshInstance3D) -> String:

    # Part names carry a unique "_N" suffix (see _unique_part_name);
    # match on the base type name before the underscore.
    var n = part.name.get_slice("_", 0)
    var x = part.global_position.x
    var y = part.global_position.y

    var side = "Left" if x < 0 else "Right"

    # Голова
    var head_names = [
        "Head", "Jaw", "Cheek", "Nose",
        "Eye", "EyeSocket", "Pupil",
        "Eyebrow", "Tusks", "Ear",
        "HairSide", "HairTop", "Beard",
        "BeardStrand", "HairSpike"
    ]

    if n in head_names:
        return "Head"

    if n == "Neck":
        return "Neck"

    # Корпус
    if n in ["Chest", "UpperChest", "ChestStrap"]:
        return "Chest"

    if n in ["Abdomen", "AbdominalMuscle", "Scar"]:
        return "Spine"

    # Плечи и руки
    if n in ["Shoulder", "UpperArm", "LeftPauldron",
        "RightPauldron", "ShoulderPlate", "ShoulderSpike",
        "Fur"]:
        return side + "UpperArm"

    if n in ["Elbow", "Forearm", "WristArmor"]:
        return side + "Forearm"

    if n in ["Hand", "Finger"]:
        return side + "Hand"

    # Ноги
    if n in ["Hip", "Thigh"]:
        return side + "Thigh"

    if n in ["Knee", "LowerLeg", "KneeArmor", "ShinArmor"]:
        return side + "Calf"

    if n == "Boot":
        return side + "Foot"

    # Пояс
    if n in ["Belt", "BeltPlate", "Skull",
        "SkullEye", "SkullTeeth", "FrontCloth",
        "FurWaist"]:
        return "Pelvis"

    if n == "ArmorRivet":
        return side + ("Calf" if y < 1.0 else "UpperArm")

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

        # Часть должна остаться ровно там, где её построили, а при повороте
        # кости — двигаться вместе с ней. Считаем локальный трансформ вручную:
        # local = inverse(мировой rest кости) * исходный трансформ части.
        # (reparent с keep_global_transform давал двойной rest — части разлетались.)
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
# WALK ANIMATION
# ==========================================

func _process(delta):

    if skeleton == null:
        return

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

    if not auto_walk and input_dir == Vector3.ZERO:
        return

    if input_dir != Vector3.ZERO:
        input_dir = input_dir.normalized()
        global_position += input_dir * walk_speed * delta
        # The orc model faces -Z, so yaw the root to face the move direction.
        var target_yaw = atan2(-input_dir.x, -input_dir.z)
        rotation.y = lerp_angle(
            rotation.y, target_yaw, minf(1.0, 10.0 * delta)
        )

    walk_time += delta * walk_speed

    var wave = sin(walk_time)
    var opposite = sin(walk_time + PI)

    # Ноги
    rotate_bone("LeftThigh", wave * walk_amplitude)
    rotate_bone("RightThigh", opposite * walk_amplitude)

    # Колени
    rotate_bone(
        "LeftCalf",
        maxf(0.0, -wave) * 0.65
    )

    rotate_bone(
        "RightCalf",
        maxf(0.0, -opposite) * 0.65
    )

    # Ступни
    rotate_bone(
        "LeftFoot",
        -wave * 0.12
    )

    rotate_bone(
        "RightFoot",
        -opposite * 0.12
    )

    # Руки идут в противофазе с ногами
    rotate_bone(
        "LeftUpperArm",
        -wave * 0.22
    )

    rotate_bone(
        "RightUpperArm",
        -opposite * 0.22
    )

    # Сгибание рук
    rotate_bone(
        "LeftForearm",
        0.12 + maxf(0.0, wave) * 0.12
    )

    rotate_bone(
        "RightForearm",
        0.12 + maxf(0.0, opposite) * 0.12
    )

    # Корпус
    rotate_bone(
        "Spine",
        sin(walk_time * 2.0) * 0.025
    )

    # Голова
    rotate_bone(
        "Head",
        sin(walk_time) * 0.025
    )


func rotate_bone(bone_name: String, angle: float):

    var index = bones[bone_name]

    skeleton.set_bone_pose_rotation(
        index,
        Quaternion(Vector3.FORWARD, angle)
    )
