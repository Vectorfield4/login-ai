"""A kinetic relief. All the pixels of a colour share one lathed optical pin."""

from math import pi
import bpy
import numpy as np

from plumage import part


def finish(name, tint, metal, rough, coat, energy=0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.cycles.emission_sampling = "NONE"
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*tint, 1)
    p.inputs["Metallic"].default_value = metal
    p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat
    p.inputs["Coat Roughness"].default_value = 0.19
    p.inputs["Emission Color"].default_value = (*tint, 1)
    p.inputs["Emission Strength"].default_value = energy
    return m


def lathe(name, profile, steps, mats, parent=None):
    angle = 2 * pi * np.arange(steps)[None, :] / steps
    radius, z, region = np.asarray(profile).T[:, :, None]
    vertices = np.stack((radius * np.cos(angle), z + angle * 0, -radius * np.sin(angle)), axis=-1)
    idx = np.arange(radius.size * steps).reshape(-1, steps)
    nxt = np.roll(idx, -1, axis=1)
    faces = np.stack((idx[:-1], nxt[:-1], nxt[1:], idx[1:]), axis=-1)
    d = bpy.data.meshes.new(name)
    d.from_pydata(vertices.reshape(-1, 3).tolist(), [], faces.reshape(-1, 4).tolist())
    for m in mats:
        d.materials.append(m)
    d.polygons.foreach_set("material_index", np.repeat(region[:-1].astype("i"), steps))
    d.polygons.foreach_set("use_smooth", np.ones(len(d.polygons), bool))
    d.update()
    return part(name, d, parent)


def source(name, c, length, d):
    body = np.array(c)
    silver = np.array((0.56, 0.688, 0.817))
    mats = [
        finish(name + " / jacket", body * 0.51, 0.554, 0.218, 0.38, 0.117),
        finish(name + " / ceramic", body * 0.5, 0.69, 0.25, 0.38, 0.062),
        finish(name + " / ferrule", silver, 0.86, 0.23, 0.1),
        finish(name + " / lens", body, 0.22, 0.241, 0.36, 2.35 if name == "Lesson" else 0.97),
        finish(name + " / insulator", body * 0.02, 0.77, 0.36, 0.04),
    ]
    profile = [
        (0.0001, -length, 4),
        (0.73, -length, 2),
        (0.79, -length + 0.006, 0),
        (0.79, -length + 0.044, 0),
        (0.81, -length + 0.054, 0),
        (0.81, -0.284, 2),
        (0.817, -0.266, 1),
        (0.817, -0.258, 0),
        (0.81, -0.231, 1),
        (0.824, -0.224, 1),
        (0.824, -0.094, 2),
        (0.885, -0.088, 4),
        (0.885, -0.078, 1),
        (0.899, -0.072, 1),
        (0.899, -0.012, 1),
        (0.862, -0.006, 1),
        (0.70, -0.004, 3),
        (0.63, 0, 3),
        (0.41, 0.006, 3),
        (0.001, 0.008, 3),
    ]
    ob = lathe(name + " / optic", [(r * d, y, m) for r, y, m in profile], 32, mats)
    ob.hide_render = True
    ob.hide_set(True)
    return ob


def pins(name, positions, proto):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(positions.reshape(-1, 3).tolist(), [], [])
    carrier = part(name, mesh)
    nt = bpy.data.node_groups.new("Signal   /   " + name, "GeometryNodeTree")
    nt.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    nt.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")

    def add(kind, x, y):
        n = nt.nodes.new(kind)
        n.location = (x, y)
        return n

    start = add("NodeGroupInput", -276, 218)
    info = add("GeometryNodeObjectInfo", -280, 122)
    info.inputs["Object"].default_value = proto
    inst = add("GeometryNodeInstanceOnPoints", 30, 220)
    nt.links.new(start.outputs[0], inst.inputs["Points"])
    nt.links.new(info.outputs["Geometry"], inst.inputs["Instance"])
    end = add("NodeGroupOutput", 297, 220)
    nt.links.new(inst.outputs[0], end.inputs[0])
    carrier.modifiers.new("Fibres", "NODES").node_group = nt
    return carrier


def oscillate(ob, marks, values):
    """Uniform sample grid with continuous tangents between exposures."""
    for t, v in zip(marks, values):
        key = ob.shape_key_add(name="Sample / %03d" % t, from_mix=False)
        key.data.foreach_set("co", np.ascontiguousarray(v, "f").ravel())
        key.interpolation = "KEY_CATMULL_ROM"
    keys = ob.data.shape_keys
    keys.use_relative = False
    for i, t in enumerate(marks):
        keys.eval_time = i * 10
        keys.keyframe_insert("eval_time", frame=t + 1)
    for layer in keys.animation_data.action.layers:
        for strip in layer.strips:
            for bag in strip.channelbags:
                for curve in bag.fcurves:
                    for point in curve.keyframe_points:
                        point.interpolation = "LINEAR"


def response():
    """Shared time and spatial delay for the light that follows the displacement."""
    group = bpy.data.node_groups.new("Lesson / Impulse", "ShaderNodeTree")
    group.interface.new_socket(name="Signal", in_out="OUTPUT", socket_type="NodeSocketFloat")

    def node(kind, x, y):
        n = group.nodes.new(kind)
        n.location = (x, y)
        return n

    def op(name, a, b, x, y):
        m = node("ShaderNodeMath", x, y)
        m.operation = name
        for val, dst in zip([a, b], m.inputs):
            if isinstance(val, (int, float)):
                dst.default_value = val
            else:
                group.links.new(val, dst)
        return m.outputs[0]

    geo = node("ShaderNodeNewGeometry", -1540, 310)
    vec = node("ShaderNodeSeparateXYZ", -1330, 310)
    group.links.new(geo.outputs["Position"], vec.inputs[0])
    angle = node("ShaderNodeValue", -1080, 510)
    angle.label = "Travelling wave"
    gain = node("ShaderNodeValue", 0, -106)
    gain.label = "Guided response"
    for t in range(-3, 305, 3):
        angle.outputs[0].default_value = 4 * pi * t / 300 - 0.53
        angle.outputs[0].keyframe_insert("default_value", frame=t + 1)
    for t, w in [
        (-3, 0),
        (9, 0),
        (48, 0.84),
        (72, 0.67),
        (111, 0.93),
        (154, 1),
        (200, 0.88),
        (221, 0.55),
        (273, 0),
        (304, 0),
    ]:
        gain.outputs[0].default_value = w
        gain.outputs[0].keyframe_insert("default_value", frame=t + 1)
    x = op("MULTIPLY", vec.outputs[0], 1.84, -1090, 232)
    z = op("ABSOLUTE", vec.outputs[2], 0, -1090, -16)
    z = op("MULTIPLY", z, 3.31, -860, -16)
    a = op("SUBTRACT", angle.outputs[0], x, -858, 428)
    b = op("SUBTRACT", a, z, -655, 309)
    signal = op("COSINE", b, 0, -441, 309)
    ramp = node("ShaderNodeMapRange", -230, 309)
    ramp.interpolation_type = "SMOOTHSTEP"
    group.links.new(signal, ramp.inputs[0])
    ramp.inputs["From Min"].default_value = 0.715
    ramp.inputs["From Max"].default_value = 1.0
    wave = op("MULTIPLY", ramp.outputs[0], gain.outputs[0], 0, 273)
    radius = node("ShaderNodeCombineXYZ", -1061, -364)
    group.links.new(vec.outputs[0], radius.inputs[0])
    group.links.new(vec.outputs[2], radius.inputs[1])
    magnitude = node("ShaderNodeVectorMath", -846, -378)
    magnitude.operation = "LENGTH"
    group.links.new(radius.outputs[0], magnitude.inputs[0])
    front = node("ShaderNodeValue", -835, -612)
    for t in range(-5, 307, 5):
        front.outputs[0].default_value = 0.021 + (t - 110) * 0.021
        front.outputs[0].keyframe_insert("default_value", frame=t + 1)
    dist = op("SUBTRACT", magnitude.outputs["Value"], front.outputs[0], -602, -333)
    width = op("ABSOLUTE", dist, 0, -412, -343)
    fillet = node("ShaderNodeMapRange", -202, -338)
    fillet.interpolation_type = "SMOOTHSTEP"
    group.links.new(width, fillet.inputs[0])
    fillet.inputs["From Min"].default_value = 0.23
    fillet.inputs["From Max"].default_value = 0.031
    mode = node("ShaderNodeValue", 65, -347)
    for t, v in [(-4, 0), (101, 0), (108, 1), (184, 1), (234, 0), (304, 0)]:
        mode.outputs[0].default_value = v
        mode.outputs[0].keyframe_insert("default_value", frame=t + 1)
    isolate = op("SUBTRACT", 1, mode.outputs[0], 251, 63)
    direct = op("MULTIPLY", wave, isolate, 447, 303)
    offset = op("ADD", dist, 0.682, -415, -671)
    rim = op("ABSOLUTE", offset, 0, -191, -667)
    echo = node("ShaderNodeMapRange", 27, -631)
    echo.interpolation_type = "SMOOTHSTEP"
    group.links.new(rim, echo.inputs[0])
    echo.inputs["From Min"].default_value = 0.113
    echo.inputs["From Max"].default_value = 0.019
    echo.inputs["To Max"].default_value = 0.69
    both = op("MAXIMUM", echo.outputs[0], fillet.outputs[0], 241, -358)
    reflected = op("MULTIPLY", both, mode.outputs[0], 425, -264)
    wave = op("ADD", direct, reflected, 682, 273)
    out = node("NodeGroupOutput", 905, 276)
    group.interface.new_socket(name="Mode", in_out="OUTPUT", socket_type="NodeSocketFloat")
    group.links.new(mode.outputs[0], out.inputs[1])
    group.links.new(wave, out.inputs[0])
    for mat in bpy.data.materials:
        if not mat.name.endswith(("/ lens", "/ ceramic", "/ jacket")):
            continue
        tip = mat.name.endswith("/ lens")
        gold = mat.name.startswith("Lesson")
        nodes = mat.node_tree.nodes
        wire = mat.node_tree.links.new
        p = nodes["Principled BSDF"]
        pulse = nodes.new("ShaderNodeGroup")
        pulse.node_tree = group
        pulse.location = (-936, 232)
        mix = nodes.new("ShaderNodeMixRGB")
        mix.location = (-612, 312)
        mix.inputs[1].default_value = p.inputs["Base Color"].default_value
        mix.inputs[2].default_value = (1.0, 0.841, 0.227, 1) if tip else (0.645, 0.352, 0.018, 1)
        cold = nodes.new("ShaderNodeMixRGB")
        cold.location = (-835, 606)
        cold.inputs[1].default_value = mix.inputs[1].default_value
        cold.inputs[2].default_value = (0.089, 0.209, 0.38, 1) if tip else (0.021, 0.057, 0.117, 1)
        wire(pulse.outputs[1], cold.inputs[0])
        wire(cold.outputs[0], mix.inputs[1])
        wire(pulse.outputs[0], mix.inputs[0])
        wire(mix.outputs[0], p.inputs["Base Color"])
        wire(mix.outputs[0], p.inputs["Emission Color"])
        mul = nodes.new("ShaderNodeMath")
        mul.location = (-593, 50)
        mul.operation = "MULTIPLY_ADD"
        mul.inputs[1].default_value = (2.88 if tip else 0.37) if gold else (1.26 if tip else 0.151)
        mul.inputs[2].default_value = p.inputs["Emission Strength"].default_value
        wire(pulse.outputs[0], mul.inputs[0])
        wire(mul.outputs[0], p.inputs["Emission Strength"])


def beacon(p):
    mats = list(p.data.materials)
    mats.append(finish("Diffuser", (1.0, 0.578, 0.046), 0.28, 0.252, 0.38, 1.19))
    mats.append(finish("Cap", (0.986, 0.648, 0.066), 0.81, 0.198, 0.142, 0.013))
    profile = [
        (0.0001, -1.6, 1),
        (0.82, -1.6, 0),
        (0.82, -0.184, 6),
        (0.867, -0.181, 6),
        (0.867, -0.172, 1),
        (0.827, -0.169, 1),
        (0.827, -0.038, 6),
        (0.901, -0.035, 6),
        (0.931, -0.033, 1),
        (0.931, -0.019, 4),
        (0.931, -0.018, 6),
        (0.976, -0.016, 6),
        (0.976, -0.004, 6),
        (0.964, -0.003, 6),
        (0.922, -0.002, 4),
        (0.919, -0.00215, 4),
        (0.89, -0.00215, 2),
        (0.87, -0.00186, 2),
        (0.814, -0.00186, 4),
        (0.806, -0.00217, 4),
        (0.759, -0.00217, 6),
        (0.756, -0.00196, 6),
        (0.713, -0.00196, 6),
        (0.705, -0.00183, 4),
        (0.656, -0.00178, 4),
        (0.636, -0.0009, 5),
        (0.61, -0.00046, 4),
        (0.598, -0.00034, 4),
        (0.001, -0.00034, 4),
    ]
    ob = lathe("Beacon", [(r * 0.0177, y, m) for r, y, m in profile], 120, mats)
    # A bundle seen end-on. Its taper matches the ring on the next scale.
    for layer in range(13):
        rim = layer / 12
        pulse = finish("Channel %02d" % layer, (1, 0.642, 0.141), 0.227, 0.29, 0.14, 0.57)
        tip = pulse.node_tree.nodes["Principled BSDF"]
        for t, color, strength in [
            (0, (1, 0.678, 0.129), 0.64),
            (86, (1, 0.678, 0.129), 0.84),
            (92 + rim * 5, (1, 0.859, 0.413), 1.75),
            (102, (1, 0.831, 0.274), 2.21),
            (104 + rim * 4, (0.947, 0.937, 0.792), 3.1),
            (110 + rim * 4, (0.201, 0.481, 0.947), 1.01),
            (192, (0.123, 0.389, 0.617), 0.84),
            (221, (1, 0.678, 0.129), 0.64),
            (300, (1, 0.678, 0.129), 0.64),
        ]:
            for key, value in [
                ("Emission Color", (*color, 1)),
                ("Emission Strength", strength),
                ("Base Color", (*color, 1)),
            ]:
                sock = tip.inputs[key]
                sock.default_value = value
                sock.keyframe_insert(data_path="default_value", frame=1 + t)
        blink = lathe(
            "Cell / %02d" % layer,
            [
                (0.000373, -0.00037, 0),
                (0.000369, 0.0001, 1),
                (0.000331, 0.00015, 1),
                (0.000294, 0.000161, 2),
                (0.000221, 0.000211, 2),
                (0.000001, 0.000232, 2),
            ],
            20,
            [mats[0], mats[6], pulse],
        )
        blink.hide_render = True
        blink.hide_set(True)
        n = max(1, 6 * layer)
        a = np.arange(n) * 2 * pi / n + 0.11 * layer
        emitters = np.column_stack(
            (rim * 0.01010 * np.cos(a), np.zeros(n), rim * 0.01010 * np.sin(a))
        )
        child = pins("Channels / %02d" % layer, emitters, blink)
        child.parent = ob
    return ob
