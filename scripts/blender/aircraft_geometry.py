"""Low-poly aircraft mesh helpers for the SkyPulse Blender exporter."""

from __future__ import annotations

import math

import bmesh
import bpy
from mathutils import Euler, Vector


def shade_smooth(obj: bpy.types.Object) -> None:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.shade_smooth()
    obj.select_set(False)


def apply_mat(obj: bpy.types.Object, mat: bpy.types.Material) -> None:
    obj.data.materials.append(mat)
    shade_smooth(obj)


def mesh_from_bmesh(name: str, bm: bmesh.types.BMesh, mat: bpy.types.Material) -> bpy.types.Object:
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    apply_mat(obj, mat)
    return obj


def add_ellipsoid(name: str, location, scale, mat, segments=28, rings=14) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    apply_mat(obj, mat)
    return obj


def add_cylinder(name: str, location, radius: float, depth: float, mat, rotation=(0.0, 0.0, 0.0), vertices=20) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    apply_mat(obj, mat)
    return obj


def add_tapered_wing(
    name: str,
    span: float,
    root_chord: float,
    tip_chord: float,
    thickness: float,
    sweep: float,
    origin: tuple[float, float, float],
    mat,
    side: float = 1.0,
) -> bpy.types.Object:
    bm = bmesh.new()
    sweep_offset = math.tan(math.radians(sweep)) * span
    half_t = thickness * 0.5
    root_y = origin[1]
    tip_y = origin[1] - sweep_offset
    xs = [origin[0], origin[0] + side * span]
    chords = [root_chord, tip_chord]
    ys = [root_y, tip_y]
    verts = []
    for z in (origin[2] + half_t, origin[2] - half_t):
        for index in range(2):
            half_c = chords[index] * 0.5
            verts.append(bm.verts.new((xs[index], ys[index] + half_c, z)))
            verts.append(bm.verts.new((xs[index], ys[index] - half_c, z)))
    bm.verts.ensure_lookup_table()
    faces = [
        (0, 1, 3, 2),
        (4, 6, 7, 5),
        (0, 2, 6, 4),
        (1, 5, 7, 3),
        (0, 4, 5, 1),
        (2, 3, 7, 6),
    ]
    for face in faces:
        bm.faces.new([verts[i] for i in face])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_from_bmesh(name, bm, mat)


def add_fin(name: str, origin, height: float, root_chord: float, tip_chord: float, mat) -> bpy.types.Object:
    bm = bmesh.new()
    x, y, z = origin
    half = 0.035
    verts = [
        bm.verts.new((x - half, y + root_chord * 0.45, z)),
        bm.verts.new((x - half, y - root_chord * 0.55, z)),
        bm.verts.new((x - half, y - tip_chord * 0.15, z + height)),
        bm.verts.new((x - half, y + tip_chord * 0.2, z + height)),
        bm.verts.new((x + half, y + root_chord * 0.45, z)),
        bm.verts.new((x + half, y - root_chord * 0.55, z)),
        bm.verts.new((x + half, y - tip_chord * 0.15, z + height)),
        bm.verts.new((x + half, y + tip_chord * 0.2, z + height)),
    ]
    faces = [
        (0, 1, 2, 3),
        (4, 7, 6, 5),
        (0, 4, 5, 1),
        (3, 2, 6, 7),
        (0, 3, 7, 4),
        (1, 5, 6, 2),
    ]
    for face in faces:
        bm.faces.new([verts[i] for i in face])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_from_bmesh(name, bm, mat)


def add_rotor_blade(name: str, location, length: float, angle_deg: float, mat) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (0.08, length, 0.015)
    obj.rotation_euler = Euler((0.0, 0.0, math.radians(angle_deg)), "XYZ")
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    apply_mat(obj, mat)
    return obj


def join_objects(name: str, objects: list[bpy.types.Object]) -> bpy.types.Object:
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    joined = bpy.context.active_object
    joined.name = name
    joined.location = Vector((0.0, 0.0, 0.0))
    return joined
