"""
blender_studyo_olustur.py
Tek tiklamayla web uygulamasindaki ayni 3D Sanal Studyo odasini Blender icinde olusturur.

Kullanim:
  1) Blender'i ac -> Scripting sekmesi -> bu dosyayi ac -> "Run Script" (tek tik).
  2) Veya terminalden:  blender --python blender_studyo_olustur.py

Asagidaki THEME degiskenini 0, 1 veya 2 yaparak uc hazir temadan birini secebilirsin:
  0 = Modern Tech & YouTube Studyosu
  1 = Luks Podcast Odasi
  2 = Kapadokya Tas Kemer & Sicak Isikli Studyo
"""

import bpy
import math

THEME = 0  # 0, 1 veya 2 yapip tekrar calistirabilirsin

THEMES = {
    0: dict(
        name="Modern Tech & YouTube",
        wall_color=(0.05, 0.06, 0.08, 1),
        led_color=(0.0, 0.88, 0.78, 1),
        floor_color=(0.08, 0.08, 0.1, 1),
        desk_color=(0.05, 0.05, 0.06, 1),
        spot_color=(1.0, 0.85, 0.68),
        spot_energy=800,
    ),
    1: dict(
        name="Luks Podcast Odasi",
        wall_color=(0.08, 0.05, 0.03, 1),
        led_color=(1.0, 0.54, 0.24, 1),
        floor_color=(0.16, 0.11, 0.08, 1),
        desk_color=(0.23, 0.15, 0.09, 1),
        spot_color=(1.0, 0.72, 0.46),
        spot_energy=900,
    ),
    2: dict(
        name="Kapadokya Tas Kemer",
        wall_color=(0.54, 0.46, 0.37, 1),
        led_color=(1.0, 0.64, 0.28, 1),
        floor_color=(0.29, 0.24, 0.18, 1),
        desk_color=(0.35, 0.26, 0.18, 1),
        spot_color=(1.0, 0.61, 0.32),
        spot_energy=1000,
    ),
}


def clear_scene():
    bpy.ops.object.select_all(action="SELECT")
    bpy.ops.object.delete(use_global=False)
    for block in (bpy.data.meshes, bpy.data.materials, bpy.data.lights, bpy.data.cameras):
        for item in list(block):
            if item.users == 0:
                block.remove(item)


def make_material(name, color, emission=False, emission_strength=3.0, metallic=0.0, roughness=0.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission:
        bsdf.inputs["Emission Color"].default_value = color
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def add_box(name, size, location, material=None, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (size[0] / 1, size[1] / 1, size[2] / 1)
    bpy.ops.object.transform_apply(scale=True)
    if material:
        obj.data.materials.append(material)
    return obj


def create_room(theme):
    floor_mat = make_material("Floor", theme["floor_color"], roughness=0.6)
    add_box("Floor", (7, 7, 0.05), (0, 0, -0.025), floor_mat)

    wall_mat = make_material("BackWall", theme["wall_color"], roughness=0.85)
    back_wall = add_box("BackWall", (10, 0.1, 5), (0, -2.6, 2.4), wall_mat)

    if theme["name"].startswith("Modern") or theme["name"].startswith("Luks"):
        slat_mat = make_material("Slat", (theme["wall_color"][0] * 0.6, theme["wall_color"][1] * 0.6, theme["wall_color"][2] * 0.6, 1))
        for i in range(-6, 7):
            add_box(f"Slat_{i}", (0.08, 0.12, 4.6), (i * 0.35, -2.55, 2.4), slat_mat)

    side_mat = make_material("SideWall", theme["wall_color"], roughness=0.9)
    add_box("WallL", (0.1, 6, 5), (-5, 0, 2.4), side_mat)
    add_box("WallR", (0.1, 6, 5), (5, 0, 2.4), side_mat)

    if theme["name"].startswith("Kapadokya"):
        stone_mat = make_material("Stone", theme["wall_color"], roughness=0.95)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.35, depth=3.2, location=(-2.6, -2.3, 1.6))
        p1 = bpy.context.active_object; p1.name = "PillarL"; p1.data.materials.append(stone_mat)
        bpy.ops.mesh.primitive_cylinder_add(radius=0.35, depth=3.2, location=(2.6, -2.3, 1.6))
        p2 = bpy.context.active_object; p2.name = "PillarR"; p2.data.materials.append(stone_mat)
        bpy.ops.mesh.primitive_torus_add(location=(0, -2.3, 3.2), major_radius=2.6, minor_radius=0.4)
        arch = bpy.context.active_object; arch.name = "ArchTop"; arch.rotation_euler = (math.pi / 2, 0, 0)
        arch.data.materials.append(stone_mat)


def create_led_strips(theme):
    led_mat = make_material("LED", theme["led_color"], emission=True, emission_strength=6.0)
    for x in (-3.6, -3.2, 3.2, 3.6):
        add_box(f"LED_{x}", (0.08, 0.08, 3.6), (x, -2.3, 2.2), led_mat)
        light = bpy.data.lights.new(f"LEDLight_{x}", type="POINT")
        light.color = theme["led_color"][:3]
        light.energy = 60
        obj = bpy.data.objects.new(f"LEDLight_{x}", light)
        obj.location = (x, -1.8, 2.2)
        bpy.context.collection.objects.link(obj)


def create_desk(theme):
    desk_mat = make_material("Desk", theme["desk_color"], metallic=0.4, roughness=0.3)
    add_box("DeskTop", (2.6, 1.1, 0.08), (0, 0.2, 1.05), desk_mat)
    support_mat = make_material("Support", (0.2, 0.2, 0.22, 1), metallic=0.7, roughness=0.3)
    for x in (-1.1, 1.1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.9, location=(x, 0.2, 0.6))
        sup = bpy.context.active_object
        sup.name = f"Support_{x}"
        sup.data.materials.append(support_mat)


def create_monitors():
    frame_mat = make_material("MonitorFrame", (0.04, 0.04, 0.05, 1), roughness=0.4)
    screen_mat = make_material("MonitorScreen", (0.0, 0.88, 0.78, 1), emission=True, emission_strength=2.0)
    for i, x in enumerate((-0.62, 0.62)):
        rot_y = 0.12 if i == 0 else -0.12
        add_box(f"MonitorFrame_{i}", (0.62, 0.03, 0.38), (x, -0.1, 1.48), frame_mat, rotation=(0, rot_y, 0))
        add_box(f"MonitorScreen_{i}", (0.56, 0.01, 0.32), (x, -0.083, 1.48), screen_mat, rotation=(0, rot_y, 0))


def create_mic():
    mic_mat = make_material("MicBody", (0.08, 0.08, 0.08, 1), metallic=0.6, roughness=0.4)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.015, depth=0.5, location=(0.85, 0.35, 1.35), rotation=(0, math.radians(67), 0))
    arm1 = bpy.context.active_object; arm1.name = "MicArm1"; arm1.data.materials.append(mic_mat)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.015, depth=0.4, location=(0.68, 0.2, 1.62), rotation=(0, math.radians(-36), 0))
    arm2 = bpy.context.active_object; arm2.name = "MicArm2"; arm2.data.materials.append(mic_mat)
    bpy.ops.mesh.primitive_capsule_add(radius=0.045, depth=0.16, location=(0.55, 0.05, 1.72), rotation=(0, math.radians(78), 0))
    body = bpy.context.active_object; body.name = "MicBody"; body.data.materials.append(mic_mat)


def create_plants():
    pot_mat = make_material("Pot", (0.23, 0.17, 0.11, 1), roughness=0.8)
    leaf_mat = make_material("Leaf", (0.18, 0.48, 0.31, 1), roughness=0.6)
    for x, y in ((-2.3, -0.6), (2.4, -0.3)):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.16, depth=0.22, location=(x, y, 0.11))
        pot = bpy.context.active_object
        pot.data.materials.append(pot_mat)
        for i in range(7):
            bpy.ops.mesh.primitive_cone_add(radius1=0.06, depth=0.55, location=(x + (i % 3) * 0.05 - 0.05, y, 0.45))
            leaf = bpy.context.active_object
            leaf.rotation_euler = (0.2 * (i % 3), 0.15 * i, 0)
            leaf.data.materials.append(leaf_mat)


def create_lights(theme):
    spot_positions = [(-1.8, 1.5, 3.2), (1.8, 1.5, 3.2), (0, -1, 3.4)]
    for i, pos in enumerate(spot_positions):
        light = bpy.data.lights.new(f"Spot_{i}", type="SPOT")
        light.color = theme["spot_color"]
        light.energy = theme["spot_energy"]
        light.spot_size = math.radians(70)
        obj = bpy.data.objects.new(f"Spot_{i}", light)
        obj.location = pos
        obj.rotation_euler = (math.radians(140), 0, 0)
        bpy.context.collection.objects.link(obj)


def create_camera_and_render():
    cam_data = bpy.data.cameras.new("StudyoCam")
    cam_obj = bpy.data.objects.new("StudyoCam", cam_data)
    cam_obj.location = (0, 4.4, 1.55)
    cam_obj.rotation_euler = (math.radians(80), 0, math.radians(180))
    bpy.context.collection.objects.link(cam_obj)
    bpy.context.scene.camera = cam_obj
    bpy.context.scene.render.engine = "CYCLES"
    bpy.context.scene.render.resolution_x = 1920
    bpy.context.scene.render.resolution_y = 1080


def main():
    theme = THEMES.get(THEME, THEMES[0])
    print(f"Studyo olusturuluyor: {theme['name']}")
    clear_scene()
    create_room(theme)
    create_led_strips(theme)
    create_desk(theme)
    create_monitors()
    create_mic()
    create_plants()
    create_lights(theme)
    create_camera_and_render()
    print("Tamamlandi. F12 ile render alabilir veya sahneyi duzenleyebilirsiniz.")


if __name__ == "__main__":
    main()
