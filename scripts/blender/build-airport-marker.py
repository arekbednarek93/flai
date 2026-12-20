"""Build a compact 3D airport beacon and export a GLB plus role previews."""

from __future__ import annotations

import math
from pathlib import Path

import bpy
from mathutils import Euler

ROOT = Path(__file__).resolve().parents[2]
MODEL_DIR = ROOT / "public" / "models" / "airport"
PREVIEW_DIR = ROOT / "public" / "models" / "previews"


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.resolution_x = 384
    scene.render.resolution_y = 384
    if hasattr(scene, "eevee"):
        scene.eevee.taa_render_samples = 48


def material(name: str, color: tuple[float, float, float], metallic: float, roughness: float, emission: float = 0.0):
    mat = bpy.data.materials.new(name)
    principled = mat.node_tree.nodes["Principled BSDF"]
    principled.inputs["Base Color"].default_value = (*color, 1.0)
    principled.inputs["Metallic"].default_value = metallic
    principled.inputs["Roughness"].default_value = roughness
    if "Emission Color" in principled.inputs:
        principled.inputs["Emission Color"].default_value = (*color, 1.0)
        principled.inputs["Emission Strength"].default_value = emission
    return mat


def shade(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)


def add_cylinder(name: str, location, radius: float, depth: float, mat, vertices=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def add_cube(name: str, location, scale, mat):
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def add_torus(name: str, location, major: float, minor: float, mat):
    bpy.ops.mesh.primitive_torus_add(
        location=location,
        major_radius=major,
        minor_radius=minor,
        major_segments=40,
        minor_segments=12,
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    shade(obj)
    return obj


def build_marker(accent) -> None:
    pad = material("pad", (0.16, 0.19, 0.24), 0.18, 0.48)
    runway = material("runway", (0.34, 0.38, 0.44), 0.12, 0.36)
    paint = material("paint", (0.95, 0.97, 1.0), 0.04, 0.3, 0.35)
    glass = material("glass", (0.18, 0.32, 0.4), 0.08, 0.08, 0.45)
    parts = [
        add_cylinder("pad", (0.0, 0.0, 0.04), 2.15, 0.08, pad),
        add_torus("ring", (0.0, 0.0, 0.12), 2.08, 0.11, accent),
        add_cube("runway", (0.0, 0.0, 0.1), (0.38, 1.55, 0.03), runway),
        add_cube("centerline", (0.0, 0.0, 0.14), (0.035, 1.35, 0.01), paint),
        add_cube("threshold_n", (0.0, 1.28, 0.14), (0.28, 0.06, 0.01), paint),
        add_cube("threshold_s", (0.0, -1.28, 0.14), (0.28, 0.06, 0.01), paint),
        add_cylinder("tower", (1.15, -0.85, 0.55), 0.16, 0.9, pad, 16),
        add_cylinder("cab", (1.15, -0.85, 1.08), 0.28, 0.22, glass, 16),
        add_cylinder("beacon", (1.15, -0.85, 1.24), 0.08, 0.08, accent, 12),
    ]
    bpy.ops.object.select_all(action="DESELECT")
    for obj in parts:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    bpy.context.active_object.name = "airport"


def setup_studio() -> None:
    world = bpy.data.worlds.new("studio")
    bpy.context.scene.world = world
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.01, 0.02, 0.04, 1.0)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.4
    for name, energy, size, location, color in (
        ("key", 480, 5.0, (4.2, -3.6, 6.2), (1.0, 1.0, 1.0)),
        ("fill", 160, 6.0, (-4.4, 2.0, 3.4), (0.75, 0.85, 1.0)),
        ("rim", 220, 4.0, (0.0, 5.0, 2.6), (0.45, 0.85, 1.0)),
    ):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy
        light.size = size
        light.color = color
        obj = bpy.data.objects.new(name, light)
        obj.location = location
        bpy.context.collection.objects.link(obj)
    camera_data = bpy.data.cameras.new("camera")
    camera_data.lens = 50
    camera = bpy.data.objects.new("camera", camera_data)
    camera.location = (4.4, -5.2, 5.6)
    camera.rotation_euler = Euler((math.radians(50), 0.0, math.radians(40)), "XYZ")
    bpy.context.collection.objects.link(camera)
    bpy.context.scene.camera = camera


def export_model() -> None:
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.object.select_all(action="DESELECT")
    marker = bpy.data.objects["airport"]
    marker.select_set(True)
    bpy.context.view_layer.objects.active = marker
    bpy.ops.export_scene.gltf(
        filepath=str(MODEL_DIR / "marker.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
    )


def render_preview(name: str) -> None:
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    bpy.context.scene.render.filepath = str(PREVIEW_DIR / f"{name}.png")
    bpy.ops.render.render(write_still=True)


def build_variant(name: str, color: tuple[float, float, float], export_glb: bool) -> None:
    reset_scene()
    accent = material("accent", color, 0.12, 0.28, 0.85)
    build_marker(accent)
    setup_studio()
    if export_glb:
        export_model()
    render_preview(name)


def main() -> None:
    build_variant("airport-origin", (0.22, 0.95, 0.48), True)
    build_variant("airport-destination", (0.18, 0.78, 1.0), False)


if __name__ == "__main__":
    main()
