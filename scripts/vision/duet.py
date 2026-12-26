"""Feathers, contours and light for the two hummingbirds."""

from math import pi

import bpy
import numpy as np
from mathutils import Vector

from plumage import create, paint, part, sky, smooth

v = np.array


def length(p):
    return np.sqrt(np.sum(p * p, axis=-1))


def unit(p):
    return p / np.maximum(1e-7, length(p)[..., None])


def weight(s):
    return np.asarray(s)[..., None]


def stack(x, y, z):
    return np.stack(np.broadcast_arrays(x, y, z), axis=-1)


def ramp(x, start, end):
    return smooth((x - start) / (end - start))


def bell(x, m, w):
    return np.exp(-(((x - m) / w) ** 2))


def grid(name, points, color, mat, flip=False):
    p = np.ascontiguousarray(points.reshape(-1, 3), "f")
    indices = np.arange(len(p), dtype=np.int32).reshape(points.shape[:-1])
    faces = np.stack(
        (
            indices[..., :-1, :-1],
            indices[..., 1:, :-1],
            indices[..., 1:, 1:],
            indices[..., :-1, 1:],
        ),
        -1,
    ).reshape(-1, 4)
    if flip:
        faces = faces[:, ::-1]
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(p))
    me.vertices.foreach_set("co", p.ravel())
    me.loops.add(4 * len(faces))
    me.loops.foreach_set("vertex_index", faces.ravel())
    me.polygons.add(len(faces))
    me.polygons.foreach_set("loop_start", np.arange(0, 4 * len(faces), 4, dtype=np.int32))
    me.polygons.foreach_set("use_smooth", np.ones(len(faces), bool))
    me.update()
    paint(me, np.broadcast_to(color, points.shape))
    me.materials.append(mat)
    return part(name, me)


def strands(name, points, color, radius, mat):
    points = np.asarray(points)
    count = points.shape[-2]
    n = points.size // (count * 3)
    if n == 0:
        return
    d = bpy.data.hair_curves.new(name)
    d.add_curves([count] * n)
    d.attributes["position"].data.foreach_set("vector", np.asarray(points, "f").ravel())
    sizes = d.attributes.new("radius", "FLOAT", "POINT")
    sizes.data.foreach_set(
        "value", np.asarray(np.broadcast_to(radius, points.shape[:-1]), "f").ravel()
    )
    paint(d, np.broadcast_to(color, points.shape))
    d.materials.append(mat)
    ob = part(name, d)
    ob.visible_shadow = False
    ob.visible_glossy = False
    return ob


def surface(name, rough=0.65, spec=0.23, emission=0.15):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.cycles.emission_sampling = "NONE"
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "Tint"
    attr.location = (-480, 260)
    nt.links.new(attr.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(attr.outputs["Color"], bsdf.inputs["Emission Color"])
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Specular IOR Level"].default_value = spec
    bsdf.inputs["Emission Strength"].default_value = emission
    return mat


def tube(name, path, radius, color, mat, segments=12):
    p = np.asarray(path)
    t = unit(np.gradient(p, axis=-2))
    basis = unit(np.cross(t, v([0.41, -1.0, 0.03])))
    basis2 = np.cross(t, basis)
    u = np.linspace(0, 2 * pi, segments + 1)
    q = p[..., None, :] + weight(weight(radius)) * (
        basis[..., None, :] * weight(np.cos(u)) + basis2[..., None, :] * weight(np.sin(u))
    )
    return grid(name, q, np.asarray(color)[..., None, :], mat, True)


def sphere(name, center, axes, color, mat, sides=48):
    a, b = np.meshgrid(
        np.linspace(0, 2 * pi, 2 * sides + 1), np.linspace(0.0001, pi - 0.0001, sides)
    )
    q = stack(np.cos(a) * np.sin(b), np.sin(a) * np.sin(b), np.cos(b))
    col = color(q) if callable(color) else np.asarray(color)
    return grid(name, q @ np.asarray(axes) + center, col, mat)


def dot(p, d):
    return np.sum(p * d, axis=-1)


STEEL = v([0.047, 0.092, 0.156])
NAVY = v([0.012, 0.026, 0.05])
INK = v([0.004, 0.008, 0.014])


def stacker(*vectors):
    return np.stack(vectors, axis=-2)


def lamp(name, point, focus, energy, size, color, shape="DISK", ratio=0.65):
    light = bpy.data.lights.new(name, "AREA")
    light.shape = shape
    light.size = size
    if shape == "RECTANGLE":
        light.size_y = size * ratio
    light.color = color
    light.energy = energy
    ob = part(name, light)
    ob.location = point
    ob.rotation_euler = (Vector(focus) - ob.location).to_track_quat("-Z", "Y").to_euler()
    return ob


def pair(s):
    global plume, down_mat, chitin, cornea
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.073, 0.092, 0.146, 1)
    s.cycles.diffuse_bounces = 2
    lamp("First light", (-4.6, -6.7, 6.0), (0.0, 0.0, 0.2), 1805, 4.25, (0.963, 0.98, 1.0))
    lamp("Sky fill", (3.6, -4.6, 0.92), (0.0, 0.0, 0.12), 323, 7.31, (0.68, 0.818, 1.0))
    lamp("Ivory rim", (5.55, 7.62, 8.4), (0.0, 0.0, 0.31), 3567, 6.18, (1.0, 0.89, 0.73))
    lamp(
        "Cool edge",
        (-7.17, 6.58, 2.95),
        (0.0, 0.0, -0.43),
        2500,
        8.02,
        (0.51, 0.701, 1.0),
        "RECTANGLE",
        0.53,
    )
    lamp("Pin light", (-1, -6.3, 4.7), (0, 0, 0.36), 62, 0.846, (1, 0.979, 0.918))
    plume = surface("Contour down", 0.64, 0.081, 0.19)
    down_mat = create("Fine plumules")
    chitin = surface("Horn", 0.376, 0.315, 0.048)
    cornea = surface("Glossy dark iris", 0.104, 0.037, 0.019)
    from hummingbird import Bird, import_model, articulate

    raw = import_model()
    model, _, mask = articulate(raw)
    source = raw, model, mask
    birds = Bird(True), Bird(False)
    for bird in birds:
        bird.make(source)
    return birds, sky(s.camera)
