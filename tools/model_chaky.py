"""Build the opt-in Chaky model from the game's own reference artwork.

From the repository root, run Blender in background mode with --python
tools/model_chaky.py. Pass -- --source-blend scratch/chaky.blend to also
save an editable scene.
"""
import argparse
from array import array
from math import cos, pi, sin
from pathlib import Path
from random import Random
import sys

import bpy


ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "3d" / "assets"
FPS = 24


def color(hex_value):
    rgb = [int(hex_value[i:i+2], 16) / 255 for i in (0, 2, 4)]
    return tuple((v / 12.92 if v < 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for v in rgb)


def material(name, hex_value, roughness=0.55, metallic=0, image=None):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color(hex_value), 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    if image:
        texture = mat.node_tree.nodes.new("ShaderNodeTexImage")
        texture.image = image
        mat.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    return mat


def make_image(name, size, pixel):
    image = bpy.data.images.new(name, size, size, alpha=False)
    pixels = array("f")
    for y in range(size):
        for x in range(size):
            pixels.extend((*pixel(x / (size - 1), y / (size - 1)), 1))
    image.pixels.foreach_set(pixels)
    image.update()
    image.pack()
    return image


def face_map():
    ref = bpy.data.images.load(str(ASSETS / "arena_chaky_dance_idle.webp"))
    width, height = ref.size
    src = array("f", [0]) * (width * height * 4)
    ref.pixels.foreach_get(src)

    def projected(u, v):
        longitude = (u - 0.5) * 2 * pi
        latitude = (v - 0.5) * pi
        horizontal = sin(longitude) * cos(latitude)
        # The original image is sampled only near the front of the face.
        px = round((146 + horizontal * 44) * width / 284)
        py = height - 1 - round((62 - sin(latitude) * 59) * height / 520)
        i = (py * width + px) * 4
        weight = min(1, max(0, (cos(longitude) - 0.19) / 0.42)) * src[i + 3]
        hairline = 0.19 + 0.29 * max(0, cos(longitude))
        hair = latitude > hairline
        beard = -1.03 < latitude < -0.45 and cos(longitude) > -0.12
        base = (0.32, 0.278, 0.25) if hair else (0.66, 0.53, 0.45) if beard else (0.80, 0.57, 0.43)
        return tuple(base[n] * (1 - weight) + src[i + n] * weight for n in range(3))

    image = make_image("Chaky - rostro", 256, projected)
    bpy.data.images.remove(ref)
    return image


def sequins():
    rng = Random(58)
    tiles = [rng.random() for _ in range(32 * 32)]
    def pixel(u, v):
        col, row = min(31, int(u * 32)), min(31, int(v * 32))
        value = tiles[row * 32 + col]
        edge = (u * 32 % 1 - .44)**2 + (v * 32 % 1 - .47)**2
        if edge < .14:
            return .32 + value * .37, .14 + value * .35, .53 + value * .39
        return .27, .10, .41
    return make_image("Lentejuelas violetas", 128, pixel)


def model():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    rig_data = bpy.data.armatures.new("Chaky")
    rig = bpy.data.objects.new("Chaky", rig_data)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    anchors = {}

    def bone(name, anchor, parent=None):
        part = rig_data.edit_bones.new(name)
        part.head = anchor
        part.tail = (anchor[0], anchor[1], anchor[2] + .15)
        if parent:
            part.parent = rig_data.edit_bones[parent]
        anchors[name] = anchor

    bone("root", (0, 0, .09))
    bone("torso", (0, 0, 1.12), "root")
    bone("head", (0, 0, 1.63), "torso")
    for side, sign in (("L", -1), ("R", 1)):
        bone("arm." + side, (.267 * sign, 0, 1.515), "torso")
        bone("elbow." + side, (.353 * sign, 0, 1.285), "arm." + side)
        bone("hand." + side, (.402 * sign, -.043, 1.08), "elbow." + side)
        bone("thigh." + side, (.135 * sign, 0, 1.025), "root")
        bone("knee." + side, (.16 * sign, .01, .568), "thigh." + side)
        bone("shoe." + side, (.17 * sign, 0, .125), "knee." + side)
    bpy.ops.object.mode_set(mode="OBJECT")

    face = material("Rostro", "ffffff", .62, image=face_map())
    skin = material("Piel", "d79a72", .62)
    ear = material("Orejas", "ad6659", .68)
    purple = material("Lentejuelas", "ffffff", .32, .28, sequins())
    plum = material("Forro violeta", "4a2360", .52)
    silk = material("Camisa negra", "1d1622", .38, .08)
    gold = material("Solapas doradas", "f0be59", .26, .58)
    ivory = material("Pantalón marfil", "d6cdd0", .68)
    sole = material("Suela", "4a3b49", .65)
    pearl = material("Zapatos perlados", "f2ebe6", .38, .12)
    hair = material("Canas", "7e7670", .72)
    dark_hair = material("Sombra del pelo", "4c413b", .68)
    hair_light = material("Mechones", "a39a90", .68)

    def mesh(name, vertices, faces, mat, assignment, uv=None, smooth=True):
        geo = bpy.data.meshes.new(name)
        geo.from_pydata(vertices, [], faces)
        geo.update()
        obj = bpy.data.objects.new(name, geo)
        bpy.context.collection.objects.link(obj)
        obj.parent = rig
        geo.materials.append(mat)
        if uv:
            uv_layer = geo.uv_layers.new()
            for loop in geo.loops:
                uv_layer.data[loop.index].uv = uv[loop.vertex_index]
        for poly in geo.polygons:
            poly.use_smooth = smooth
        groups = {}
        for index, vert in enumerate(vertices):
            bindings = [(assignment, 1)] if isinstance(assignment, str) else assignment(vert)
            for part, amount in bindings:
                if amount <= 0:
                    continue
                if part not in groups:
                    groups[part] = obj.vertex_groups.new(name=part)
                groups[part].add([index], amount, "REPLACE")
        armature = obj.modifiers.new("Esqueleto", "ARMATURE")
        armature.object = rig
        return obj

    def grid(name, cols, rows, point, mat, assignment):
        uv = [(i / cols, j / rows) for j in range(rows + 1) for i in range(cols + 1)]
        vertices = [point(u, v) for u, v in uv]
        stride = cols + 1
        faces = [(j * stride + i, j * stride + i + 1, (j + 1) * stride + i + 1, (j + 1) * stride + i)
                 for j in range(rows) for i in range(cols)]
        return mesh(name, vertices, faces, mat, assignment, uv)

    def ellipsoid(name, center, size, mat, part, cols=12, rows=8):
        def point(u, v):
            lon, lat = (u - .5) * 2 * pi, (v - .5) * (pi - .001)
            return (center[0] + size[0] * sin(lon) * cos(lat),
                    center[1] - size[1] * cos(lon) * cos(lat),
                    center[2] + size[2] * sin(lat))
        grid(name, cols, rows, point, mat, part)

    def loft(name, levels, mat, assignment, cols=14, front_hem=0):
        # Each cross-section gives z, center x/y and the elliptical radii.
        def point(u, v):
            z, x, y, rx, ry = levels[round(v * (len(levels) - 1))]
            angle = (u - .5) * 2 * pi
            opening = front_hem * max(0, cos(angle))**5 * max(0, 1 - v * 3)
            return x + rx * sin(angle), y - ry * cos(angle), z + opening
        grid(name, cols, len(levels) - 1, point, mat, assignment)

    def blend(lower, upper, middle, radius):
        def weights(vertex):
            part = max(0, min(1, (vertex[2] - middle + radius) / (radius * 2)))
            return [(lower, 1 - part), (upper, part)]
        return weights

    def head_point(u, v):
        lon, lat = (u - .5) * 2 * pi, (v - .5) * (pi - .001)
        sx, sy = sin(lon) * cos(lat), cos(lon) * cos(lat)
        z = 1.855 + .286 * sin(lat)
        jaw = 1 - .20 * max(0, -sin(lat))
        nose = .044 * max(0, 1 - 8 * abs(sx)) * max(0, 1 - 6 * abs(z - 1.84)) * max(0, sy)
        return .224 * sx * jaw, -.016 - .184 * sy - nose, z

    grid("Cabeza", 36, 24, head_point, face, "head")
    ellipsoid("Cuello", (0, .014, 1.608), (.096, .095, .133), skin, "torso")
    for sign in (-1, 1):
        ellipsoid("Oreja", (.211 * sign, -.011, 1.84), (.046, .035, .068), skin, "head", 10, 7)
        ellipsoid("Interior oreja", (.234 * sign, -.037, 1.842), (.016, .006, .037), ear, "head", 8, 6)

    def scalp(u, v):
        lon = (u - .5) * 2 * pi
        front = max(0, cos(lon))
        line = -.02 + .76 * front + .07 * sin(3 * lon) * front
        lat = line + v * (1.57 - line)
        ridge = .0038 * sin(lon * 24 + lat * 9)
        return ((.230 + ridge) * sin(lon) * cos(lat),
                -.010 - (.189 + ridge) * cos(lon) * cos(lat),
                1.874 + (.290 + ridge) * sin(lat))

    grid("Corte de pelo", 32, 12, scalp, dark_hair, "head")
    for i in range(8):
        lift = sin(i / 7 * pi)
        ellipsoid("Mechón", (-.148 + i * .035, -.060 + .009 * i, 2.09 + lift * .058),
                  (.050, .120 - abs(i - 4) * .004, .033 + lift * .018),
                  hair_light if i in (2, 3, 6) else hair, "head", 10, 7)

    torso = [
        (.94, 0, 0, .225, .115), (1.012, 0, 0, .264, .14),
        (1.13, 0, .014, .238, .139), (1.31, 0, .012, .255, .149),
        (1.466, 0, .008, .303, .151), (1.54, 0, .007, .282, .116),
        (1.6, 0, .004, .111, .091), (1.61, 0, .004, .085, .075)
    ]
    loft("Saco violeta", torso, purple, "torso", 20, front_hem=.16)
    ellipsoid("Cadera", (0, .012, .995), (.232, .138, .156), ivory, "root")
    mesh("Camisa", [(-.153,-.13,1.545), (-.076,-.154,1.29), (-.056,-.151,1.06),
                    (.068,-.155,1.06), (.108,-.154,1.3), (.165,-.127,1.548),
                    (.08,-.103,1.597), (0,-.148,1.45), (-.082,-.11,1.597)],
         [(0,1,7,8),(1,2,3,4,7),(4,5,6,7)], silk, "torso", smooth=False)
    for sign in (-1, 1):
        panel = [(.063,-.114,1.59), (.157,-.139,1.55), (.183,-.148,1.459),
                 (.085,-.159,1.25), (.055,-.158,1.135), (.098,-.162,1.385)]
        verts = [(x * sign, y, z) for x, y, z in panel]
        face_ids = tuple(range(len(verts)))
        mesh("Solapa", verts, [face_ids if sign < 0 else face_ids[::-1]], gold, "torso", smooth=False)
        ellipsoid("Bolsillo", (.176 * sign,-.11,1.132), (.048,.026,.021), plum, "torso", 10, 7)
    for z in (1.16, 1.22, 1.29, 1.36):
        ellipsoid("Botón", (.01,-.16,z), (.008,.006,.008), gold, "torso", 8, 5)

    for side, sign in (("L", -1), ("R", 1)):
        arm = [
            (1.075,.405,-.044,.062,.061),(1.11,.401,-.033,.072,.071),
            (1.19,.385,-.014,.077,.077),(1.265,.357,0,.082,.082),
            (1.33,.335,.005,.09,.085),(1.435,.302,.006,.101,.101),
            (1.505,.271,0,.101,.092),(1.564,.255,0,.064,.059)
        ]
        loft("Manga", [(z,x*sign,y,rx,ry) for z,x,y,rx,ry in arm], purple,
             blend("elbow."+side, "arm."+side, 1.278, .058))
        ellipsoid("Puño", (.403*sign,-.046,1.08), (.064,.064,.036), silk, "elbow."+side)
        ellipsoid("Mano", (.404*sign,-.059,1.036), (.063,.044,.08), skin, "hand."+side)
        ellipsoid("Pulgar", (.361*sign,-.081,1.05), (.028,.028,.041), skin, "hand."+side, 10, 7)
        for n in range(4):
            ellipsoid("Dedo", ((.375+n*.02)*sign,-.077,.998+abs(n-1)*.008),
                      (.015,.025,.039-abs(n-1)*.005), skin, "hand."+side, 8, 6)
        leg = [
            (.103,.175,0,.109,.087),(.15,.171,.007,.107,.092),(.28,.164,.012,.093,.088),
            (.47,.158,.008,.085,.084),(.55,.155,.002,.091,.096),(.643,.151,-.012,.106,.107),
            (.815,.143,-.013,.125,.123),(.985,.133,.001,.134,.134),(1.06,.129,.006,.115,.122)
        ]
        loft("Pantalón", [(z,x*sign,y,rx,ry) for z,x,y,rx,ry in leg], ivory,
             blend("knee."+side, "thigh."+side, .558, .104))
        ellipsoid("Suela", (.17*sign,-.063,.040), (.11,.177,.04), sole, "shoe."+side)
        ellipsoid("Zapato", (.17*sign,-.061,.083), (.108,.167,.068), pearl, "shoe."+side)
        ellipsoid("Puntera", (.17*sign,-.15,.072), (.103,.079,.035), pearl, "shoe."+side)

    # Combine parts with the same material to keep mobile draw calls low.
    batches = {}
    for part in rig.children:
        batches.setdefault(part.data.materials[0].name, []).append(part)
    for name, batch in batches.items():
        if len(batch) > 1:
            bpy.ops.object.select_all(action="DESELECT")
            for part in batch:
                part.select_set(True)
            bpy.context.view_layer.objects.active = batch[0]
            bpy.ops.object.join()
            batch[0].name = name

    return rig


def animate(rig):
    def pose(frame, rotations, root=(0, 0, 0)):
        for bone in rig.pose.bones:
            bone.rotation_mode = "XYZ"
            bone.rotation_euler = rotations.get(bone.name, (0, 0, 0))
            bone.keyframe_insert(data_path="rotation_euler", frame=frame, group=bone.name)
        rig.pose.bones["root"].location = root
        rig.pose.bones["root"].keyframe_insert(data_path="location", frame=frame)

    def action(name, keys):
        bpy.context.view_layer.objects.active = rig
        rig.animation_data_create()
        a = bpy.data.actions.new(name)
        a.use_fake_user = True
        rig.animation_data.action = a
        for frame, rotations, root in keys:
            pose(frame, rotations, root)
        rig.animation_data.action = None

    rest = {"arm.L": (-.14, 0, -.18), "arm.R": (-.20, 0, .20),
            "elbow.L": (-.68, .08, -.22), "elbow.R": (-.88, -.14, .24),
            "hand.L": (-.1, .10, .06), "hand.R": (-.16, -.09, -.09)}
    idle_groove = {
        **rest,
        "torso": (.045, .04, -.045), "head": (-.04, .11, .045),
        "arm.L": (-.24, 0, -.30), "arm.R": (-.12, 0, .28),
        "elbow.L": (-.82, .10, -.26), "elbow.R": (-.74, -.12, .28),
        "thigh.L": (-.14, 0, -.05), "knee.L": (.26, 0, 0),
        "thigh.R": (-.14, 0, .05), "knee.R": (.26, 0, 0),
    }
    def beat(sign):
        return {
            "torso": (.08, -.16*sign, .12*sign), "head": (-.07, .14*sign, -.09*sign),
            "arm.L": (-.52, 0, -1.55) if sign > 0 else (-.26, 0, -.28),
            "arm.R": (-.52, 0, 1.55) if sign < 0 else (-.26, 0, .28),
            "elbow.L": (-.32,.10,-.58) if sign > 0 else (-1.24,.22,.28),
            "elbow.R": (-.32,-.10,.58) if sign < 0 else (-1.24,-.22,-.28),
            "hand.L": (.08, .18, -.26), "hand.R": (.08, -.18, .26),
            "thigh.L": (-.58 if sign > 0 else -.06, 0, -.14),
            "knee.L": (.82 if sign > 0 else .14, 0, 0),
            "thigh.R": (-.58 if sign < 0 else -.06, 0, .14),
            "knee.R": (.82 if sign < 0 else .14, 0, 0),
            "shoe.L": (-.26 if sign > 0 else -.08, 0, 0),
            "shoe.R": (-.26 if sign < 0 else -.08, 0, 0)
        }
    dip = {
        **rest,
        "torso": (.06, 0, 0), "head": (-.05, 0, 0),
        "thigh.L": (-.20, 0, -.06), "knee.L": (.36, 0, 0),
        "thigh.R": (-.20, 0, .06), "knee.R": (.36, 0, 0),
    }
    action("Idle", [(1,rest,(0,0,0)), (13,idle_groove,(0,.012,-.035)),
                    (25,rest,(0,0,0))])
    action("Dance", [(1,dip,(0,0,-.045)), (7,beat(1),(.085,.075,.02)), (13,dip,(0,0,-.045)),
                     (19,beat(-1),(-.085,.075,.02)), (25,dip,(0,0,-.045))])
    hit = {**rest, "torso":(-.28,0,-.22), "head":(.22,.28,.10),
           "arm.L":(-.42,0,-1.18),"arm.R":(-.46,0,1.25),
           "elbow.L":(-.54,0,-.58),"elbow.R":(-.58,0,.60),
           "thigh.L":(-.18,0,-.10),"knee.L":(.34,0,0),
           "thigh.R":(-.18,0,.10),"knee.R":(.34,0,0)}
    action("Hit", [(1,rest,(0,0,0)),(5,hit,(-.068,.045,-.055)),
                   (11,{**rest,"torso":(.14,0,.09),"head":(-.08,-.10,0)},(.050,.01,0)),(17,rest,(0,0,0))])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-blend", type=Path)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    rig = model()
    bpy.context.scene.render.fps = FPS
    animate(rig)
    bpy.context.scene.frame_set(1)
    rig.animation_data.action = bpy.data.actions["Idle"]
    if args.source_blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(args.source_blend.resolve()))
    bpy.ops.export_scene.gltf(filepath=str(ASSETS / "chaky-model.glb"), export_format="GLB",
                             export_animation_mode="ACTIONS", export_image_format="JPEG",
                             export_image_quality=86, export_leaf_bone=False)


if __name__ == "__main__":
    main()
