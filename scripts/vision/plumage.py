"""Fine wing nap and the continuous, luminous blue studio background."""

import bpy
import numpy as np

v = np.array


def part(name, data=None, parent=None):
    ob = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(ob)
    ob.parent = parent
    if data is None:
        ob.empty_display_size = 0.03
    return ob


def create(name):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.cycles.emission_sampling = "NONE"
    nt = mat.node_tree
    nt.nodes.clear()
    attr = nt.nodes.new("ShaderNodeAttribute")
    attr.attribute_name = "Tint"
    attr.location = (-450, 0)
    emit = nt.nodes.new("ShaderNodeEmission")
    emit.location = (-240, 0)
    nt.links.new(attr.outputs["Color"], emit.inputs[0])
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    out.location = (680, 140)
    nt.links.new(emit.outputs[0], out.inputs[0])
    return mat


def paint(data, tint):
    c = data.attributes.new("Tint", "FLOAT_COLOR", "POINT")
    rgb = tint.reshape(-1, 3)
    rgba = np.ones((len(rgb), 4), "f")
    rgba[:, :3] = np.maximum(0, rgb)
    c.data.foreach_set("color", rgba.ravel())


def hair(name, pts, tint, rad):
    d = bpy.data.hair_curves.new(name)
    d.add_curves([pts.shape[1]] * pts.shape[0])
    d.attributes["position"].data.foreach_set("vector", np.asarray(pts, "f").ravel())
    sizes = d.attributes.new("radius", "FLOAT", "POINT")
    sizes.data.foreach_set("value", np.asarray(rad, "f").ravel())
    paint(d, tint)
    d.materials.append(bpy.data.materials.get("Wing nap") or create("Wing nap"))
    ob = part(name, d)
    ob.visible_shadow = False
    ob.visible_glossy = False
    return ob


def mesh(name, pts, faces, tint):
    me = bpy.data.meshes.new(name)
    me.from_pydata(pts.reshape(-1, 3).tolist(), [], faces.tolist())
    paint(me, tint)
    me.materials.append(create("Pearl sky"))
    return part(name, me)


def blend(a, b, s):
    q = s[..., None]
    return a * (1 - q) + b * q


def sat(s):
    return np.clip(s, 0, 1)


def smooth(s):
    q = sat(s)
    return q * q * (3 - 2 * q)


def sky(cam):
    # Frame-space radiance field. The background moves more slowly than the subject.
    x, y = np.meshgrid(np.linspace(-10, 10, 265), np.linspace(-7, 7, 181))
    coords = np.stack((x, y, x * 0), axis=-1) * (72 * 36 / 62 / 10)

    def radial(cx, cy, w, h, r=0):
        return np.exp(-(((x - cx + (y - cy) * r) / w) ** 2) - ((y - cy) / h) ** 2)

    back = blend(v((0.012, 0.023, 0.052)), v((0.036, 0.043, 0.077)), smooth((x + 4) / 8))
    back += radial(1.48, 0.83, 2.43, 2.1, -0.36)[..., None] * v([0.045, 0.089, 0.181])
    back += radial(3.65, 1.67, 2.52, 2.2, 0.44)[..., None] * v([0.152, 0.126, 0.140])
    back += radial(-2, -3, 4, 1.95)[..., None] * v([0.037, 0.051, 0.076])
    back += radial(-4, 3, 4, 2.5)[..., None] * v([0.01, 0.012, 0.023])
    back += radial(-0.48, 1.96, 1.7, 0.85)[..., None] * v([0.017, 0.030, 0.065])
    back += radial(2.1, -1.96, 2.7, 1.24, -1.04)[..., None] * v([0.051, 0.067, 0.09])
    # Out-of-focus pools of pearl and cornflower, separated by darker folds.
    back += radial(2.95, 0.69, 1.18, 2.2, 0.66)[..., None] * v([0.196, 0.182, 0.129])
    back += radial(1.65, 2.81, 1.05, 1.94, -0.64)[..., None] * v([0.14, 0.135, 0.211])
    back += radial(-1.19, -2.42, 1.73, 1.1, 0.94)[..., None] * v([0.032, 0.084, 0.156])
    back += radial(4.62, -1.96, 0.88, 2.5, 0.62)[..., None] * v([0.027, 0.054, 0.152])
    back *= 1 - 0.31 * radial(0.42, 0.28, 0.67, 2.21, -0.72)[..., None]
    back *= 1 - 0.53 * radial(2.56, -2.46, 1.91, 0.931, -0.83)[..., None]
    back *= 1 + 0.081 * np.sin(x * 3.4 + y * 2)[..., None] * np.cos(y * 2.3 - x * 0.4)[..., None]
    idx = np.arange(x.size).reshape(x.shape)
    faces = np.stack((idx[:-1, :-1], idx[:-1, 1:], idx[1:, 1:], idx[1:, :-1]), -1).reshape(-1, 4)
    ob = mesh("Atmosphere", coords, faces, back)
    ob.parent = cam
    ob.visible_shadow = False
    ob.visible_glossy = False
    return ob
