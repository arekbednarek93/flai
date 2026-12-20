"""Build stylized SkyPulse aircraft and export GLB models plus beauty renders."""

from __future__ import annotations

import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.append(str(SCRIPT_DIR))

from aircraft_geometry import (  # noqa: E402  pylint: disable=import-error
    add_cylinder,
    add_ellipsoid,
    add_fin,
    add_rotor_blade,
    add_tapered_wing,
    join_objects,
)

ROOT = Path(__file__).resolve().parents[2]
MODEL_DIR = ROOT / "public" / "models" / "aircraft"
PREVIEW_DIR = ROOT / "public" / "models" / "previews"
KINDS = ("jet", "heavy", "turboprop", "helicopter", "military", "unknown")


def reset_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE"
    scene.render.film_transparent = True
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.resolution_x = 960
    scene.render.resolution_y = 960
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


def build_airliner(kind: str, mats: dict[str, bpy.types.Material]) -> None:
    heavy = kind == "heavy"
    length = 8.8 if heavy else 7.2
    radius = 0.58 if heavy else 0.46
    span = 4.6 if heavy else 3.6
    parts = [
        add_ellipsoid("fuselage", (0.0, 0.0, 0.0), (radius, length * 0.5, radius * 0.9), mats["body"]),
        add_ellipsoid("nose", (0.0, length * 0.46, -0.02), (radius * 0.7, 0.85, radius * 0.62), mats["body"], 20, 10),
        add_ellipsoid("cockpit", (0.0, length * 0.32, 0.2), (radius * 0.52, 0.48, 0.18), mats["glass"], 16, 8),
        add_tapered_wing("wing_l", span, 1.55 if heavy else 1.25, 0.42, 0.09, 28, (0.18, -0.15, -0.06), mats["wing"], -1.0),
        add_tapered_wing("wing_r", span, 1.55 if heavy else 1.25, 0.42, 0.09, 28, (-0.18, -0.15, -0.06), mats["wing"], 1.0),
        add_tapered_wing("tail_l", 1.35 if heavy else 1.05, 0.62, 0.22, 0.05, 22, (0.08, -length * 0.46, 0.16), mats["wing"], -1.0),
        add_tapered_wing("tail_r", 1.35 if heavy else 1.05, 0.62, 0.22, 0.05, 22, (-0.08, -length * 0.46, 0.16), mats["wing"], 1.0),
        add_fin("fin", (0.0, -length * 0.46, 0.18), 1.05 if heavy else 0.88, 0.9, 0.38, mats["accent"]),
    ]
    engines = [(-1.85, -0.35), (1.85, -0.35)]
    if heavy:
        engines += [(-3.15, -0.7), (3.15, -0.7)]
    for index, (x, y) in enumerate(engines):
        parts.append(add_cylinder(f"engine_{index}", (x, y, -0.32), 0.22 if heavy else 0.2, 1.15, mats["engine"], (math.radians(90), 0.0, 0.0)))
        parts.append(add_cylinder(f"intake_{index}", (x, y + 0.58, -0.32), 0.23 if heavy else 0.21, 0.08, mats["glass"], (math.radians(90), 0.0, 0.0)))
    join_objects(kind, parts)


def build_turboprop(mats: dict[str, bpy.types.Material]) -> None:
    parts = [
        add_ellipsoid("fuselage", (0.0, 0.0, 0.0), (0.4, 3.1, 0.38), mats["body"], 22, 12),
        add_ellipsoid("nose", (0.0, 2.95, -0.02), (0.26, 0.5, 0.24), mats["body"], 16, 8),
        add_tapered_wing("wing_l", 3.8, 1.05, 0.55, 0.08, 4, (0.16, 0.15, 0.22), mats["wing"], -1.0),
        add_tapered_wing("wing_r", 3.8, 1.05, 0.55, 0.08, 4, (-0.16, 0.15, 0.22), mats["wing"], 1.0),
        add_tapered_wing("tail_l", 1.05, 0.48, 0.22, 0.04, 12, (0.06, -2.55, 0.14), mats["wing"], -1.0),
        add_tapered_wing("tail_r", 1.05, 0.48, 0.22, 0.04, 12, (-0.06, -2.55, 0.14), mats["wing"], 1.0),
        add_fin("fin", (0.0, -2.55, 0.16), 0.78, 0.7, 0.3, mats["accent"]),
    ]
    for side, x in (("l", -1.45), ("r", 1.45)):
        parts.append(add_cylinder(f"nacelle_{side}", (x, 0.35, 0.08), 0.18, 0.95, mats["engine"], (math.radians(90), 0.0, 0.0), 16))
        parts.append(add_rotor_blade(f"prop_a_{side}", (x, 0.9, 0.08), 0.62, 18, mats["glass"]))
        parts.append(add_rotor_blade(f"prop_b_{side}", (x, 0.9, 0.08), 0.62, 108, mats["glass"]))
    join_objects("turboprop", parts)


def build_helicopter(mats: dict[str, bpy.types.Material]) -> None:
    parts = [
        add_ellipsoid("cabin", (0.0, 0.35, 0.08), (0.62, 1.05, 0.55), mats["body"], 22, 12),
        add_ellipsoid("glass", (0.0, 1.05, 0.16), (0.42, 0.48, 0.32), mats["glass"], 16, 8),
        add_cylinder("boom", (0.0, -1.55, 0.2), 0.1, 2.3, mats["wing"], (math.radians(90), 0.0, 0.0), 14),
        add_fin("tailfin", (0.0, -2.7, 0.22), 0.55, 0.42, 0.2, mats["accent"]),
        add_cylinder("mast", (0.0, 0.2, 0.68), 0.06, 0.28, mats["engine"], vertices=12),
        add_cylinder("skid_l", (-0.4, 0.2, -0.55), 0.035, 2.1, mats["engine"], (math.radians(90), 0.0, 0.0), 10),
        add_cylinder("skid_r", (0.4, 0.2, -0.55), 0.035, 2.1, mats["engine"], (math.radians(90), 0.0, 0.0), 10),
    ]
    for index, angle in enumerate((0, 90, 180, 270)):
        parts.append(add_rotor_blade(f"rotor_{index}", (0.0, 0.2, 0.86), 2.15, angle, mats["wing"]))
    join_objects("helicopter", parts)


def build_military(mats: dict[str, bpy.types.Material]) -> None:
    parts = [
        add_ellipsoid("fuselage", (0.0, 0.0, 0.0), (0.34, 3.3, 0.28), mats["body"], 22, 12),
        add_ellipsoid("nose", (0.0, 3.35, 0.0), (0.16, 0.7, 0.14), mats["body"], 16, 8),
        add_ellipsoid("canopy", (0.0, 1.15, 0.24), (0.24, 0.62, 0.18), mats["glass"], 16, 8),
        add_tapered_wing("wing_l", 2.7, 1.7, 0.28, 0.06, 42, (0.12, -0.15, -0.02), mats["wing"], -1.0),
        add_tapered_wing("wing_r", 2.7, 1.7, 0.28, 0.06, 42, (-0.12, -0.15, -0.02), mats["wing"], 1.0),
        add_tapered_wing("tail_l", 0.95, 0.55, 0.18, 0.04, 28, (0.06, -2.7, 0.08), mats["wing"], -1.0),
        add_tapered_wing("tail_r", 0.95, 0.55, 0.18, 0.04, 28, (-0.06, -2.7, 0.08), mats["wing"], 1.0),
        add_fin("fin", (0.0, -2.65, 0.12), 0.72, 0.62, 0.24, mats["accent"]),
        add_cylinder("exhaust", (0.0, -3.25, 0.0), 0.16, 0.28, mats["engine"], (math.radians(90), 0.0, 0.0), 16),
    ]
    join_objects("military", parts)


def build_unknown(mats: dict[str, bpy.types.Material]) -> None:
    parts = [
        add_ellipsoid("body", (0.0, 0.0, 0.0), (0.32, 2.2, 0.24), mats["body"], 18, 10),
        add_tapered_wing("wing_l", 2.2, 0.9, 0.28, 0.05, 18, (0.1, 0.0, 0.0), mats["wing"], -1.0),
        add_tapered_wing("wing_r", 2.2, 0.9, 0.28, 0.05, 18, (-0.1, 0.0, 0.0), mats["wing"], 1.0),
        add_fin("fin", (0.0, -1.7, 0.1), 0.5, 0.45, 0.2, mats["accent"]),
    ]
    join_objects("unknown", parts)


def setup_studio() -> None:
    world = bpy.data.worlds.new("studio")
    bpy.context.scene.world = world
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.01, 0.02, 0.04, 1.0)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.35

    for name, energy, size, location, color in (
        ("key", 520, 6.0, (5.2, -4.0, 7.4), (1.0, 1.0, 1.0)),
        ("fill", 190, 8.0, (-5.4, 2.2, 3.8), (0.75, 0.85, 1.0)),
        ("rim", 260, 4.5, (0.2, 6.2, 2.8), (0.4, 0.85, 1.0)),
    ):
        light = bpy.data.lights.new(name, "AREA")
        light.energy = energy
        light.size = size
        light.color = color
        obj = bpy.data.objects.new(name, light)
        obj.location = location
        bpy.context.collection.objects.link(obj)

    camera_data = bpy.data.cameras.new("camera")
    camera_data.lens = 55
    camera = bpy.data.objects.new("camera", camera_data)
    camera.location = (7.4, -8.8, 4.8)
    camera.rotation_euler = Euler((math.radians(64), 0.0, math.radians(40)), "XYZ")
    bpy.context.collection.objects.link(camera)
    bpy.context.scene.camera = camera


def export_kind(kind: str) -> None:
    bpy.ops.object.select_all(action="DESELECT")
    aircraft = bpy.data.objects[kind]
    aircraft.select_set(True)
    bpy.context.view_layer.objects.active = aircraft
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=str(MODEL_DIR / f"{kind}.glb"),
        export_format="GLB",
        use_selection=True,
        export_apply=True,
    )
    bpy.context.scene.render.filepath = str(PREVIEW_DIR / f"{kind}.png")
    bpy.ops.render.render(write_still=True)


def build_kind(kind: str) -> None:
    reset_scene()
    mats = {
        "body": material("body", (0.84, 0.88, 0.92), 0.78, 0.18),
        "wing": material("wing", (0.5, 0.58, 0.66), 0.62, 0.24),
        "engine": material("engine", (0.1, 0.12, 0.14), 0.85, 0.22),
        "glass": material("glass", (0.07, 0.16, 0.22), 0.05, 0.04, 0.2),
        "accent": material("accent", (0.2, 0.82, 0.9), 0.3, 0.28, 0.55),
    }
    builders = {
        "jet": lambda: build_airliner("jet", mats),
        "heavy": lambda: build_airliner("heavy", mats),
        "turboprop": lambda: build_turboprop(mats),
        "helicopter": lambda: build_helicopter(mats),
        "military": lambda: build_military(mats),
        "unknown": lambda: build_unknown(mats),
    }
    builders[kind]()
    setup_studio()
    export_kind(kind)


def main() -> None:
    for kind in KINDS:
        build_kind(kind)


if __name__ == "__main__":
    main()
