"""Hover, steering and articulation of the two speakers."""

from math import cos, sin, pi, radians

import bpy
from mathutils import Euler, Vector

import studio
from hummingbird import HEAD, TIP, EYE
from flight import track


class Bend:
    """A shared joint for both mesh vanes and their individual hair curves."""

    def __init__(self, bird, tag, center):
        nt = bpy.data.node_groups.new(bird.name + tag, "GeometryNodeTree")
        self.nt = nt
        nt.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        nt.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        self.center = Vector(center)
        # Joint weights use the undeformed position, even on the parts of a
        # feather where the wrist and shoulder influences overlap.
        inp = self.node("NodeGroupInput", -1450, 614)
        self.source = self.node("GeometryNodeInputPosition", -1450, 402).outputs[0]
        self.tip = self.source
        pose = self.node("GeometryNodeCaptureAttribute", -1170, 658)
        pose.domain = "POINT"
        pose.capture_items.new("VECTOR", "Rest")
        nt.links.new(inp.outputs[0], pose.inputs["Geometry"])
        nt.links.new(self.source, pose.inputs["Rest"])
        self.geometry = pose.outputs["Geometry"]
        separate = self.node("ShaderNodeSeparateXYZ", -860, -396)
        nt.links.new(pose.outputs["Rest"], separate.inputs[0])
        self.components = separate.outputs
        self.weight = None
        self.n = 0

    def mask(self, i, a, b):
        m = self.node("ShaderNodeMapRange", -461 + 245 * self.n, -412)
        m.interpolation_type = "SMOOTHERSTEP"
        self.nt.links.new(self.components[i], m.inputs[0])
        m.inputs[1].default_value = a
        m.inputs[2].default_value = b
        self.weight = m.outputs[0]

    def node(self, kind, x, y):
        node = self.nt.nodes.new(kind)
        node.location = (x, y)
        return node

    def turn(self, axis, name, weighted=False, center=None):
        x = -370 + 245 * self.n
        self.n += 1
        node = self.node("ShaderNodeVectorRotate", x, 215)
        self.nt.links.new(self.tip, node.inputs["Vector"])
        node.inputs["Center"].default_value = self.center if center is None else center
        node.inputs["Axis"].default_value = axis
        key = self.node("ShaderNodeValue", x, -310)
        key.label = name
        node.label = name
        angle = key.outputs[0]
        if weighted:
            mult = self.node("ShaderNodeMath", x, -100)
            mult.operation = "MULTIPLY"
            self.nt.links.new(self.weight, mult.inputs[0])
            self.nt.links.new(angle, mult.inputs[1])
            angle = mult.outputs[0]
        self.nt.links.new(angle, node.inputs["Angle"])
        self.tip = node.outputs[0]
        return key.outputs[0]

    def apply(self):
        """Avoid rotating all contour hairs for bones that do not affect them."""
        x = -370 + 245 * self.n
        select = self.node("ShaderNodeMath", x - 11, 286)
        select.operation = "GREATER_THAN"
        select.inputs[1].default_value = 0
        self.nt.links.new(self.weight, select.inputs[0])
        setpos = self.node("GeometryNodeSetPosition", x + 194, 632)
        links = self.nt.links
        links.new(self.geometry, setpos.inputs["Geometry"])
        links.new(select.outputs[0], setpos.inputs["Selection"])
        links.new(self.tip, setpos.inputs["Position"])
        self.geometry = setpos.outputs["Geometry"]
        self.tip = self.source
        self.n += 2

    def bind(self, objects):
        out = self.node("NodeGroupOutput", -370 + 245 * self.n, 631)
        self.nt.links.new(self.geometry, out.inputs[0])
        for ob in objects:
            ob.modifiers.new(self.nt.name, "NODES").node_group = self.nt


def rig(bird):
    # The skin, remiges, shafts and barb tips use a common position field.
    # Everything stays editable and plays without Python handlers.
    hinge = (0.23, 0, 0.383)
    nt = Bend(bird, "Flight", hinge)
    bird.wings = []
    for side in [-1, 1]:
        power_center = (0.114, 0.132 * side, 0.199)
        wrist = (0.113, 0.39 * side, 0.329)
        nt.mask(1, 0.37 * side, 0.86 * side)
        twist = nt.turn((-0.194, 0.971 * side, 0.134), "Feather pitch", True, wrist)
        flex = nt.turn((0.56, 0, 0.829), "Wrist lag", True, wrist)
        nt.mask(1, 0.187 * side, 0.366 * side)
        power = nt.turn((0.572, 0, 0.82), "Shoulder", True, power_center)
        bird.wings.append((side, flex, twist, power))
        nt.apply()
    nt.mask(0, -0.156, -0.439)
    bird.rudder = nt.turn((0, 1, 0), "Steer", True, (-0.218, 0, -0.219))
    nt.apply()
    # The underside of the neck is free to turn. Folded shoulders should
    # continue to follow the torso even when the head faces the other bird.
    nt.mask(0, 0.003, 0.191)
    xmask = nt.weight
    nt.mask(2, 0.229, 0.444)

    def mul(a, b, x):
        m = nt.node("ShaderNodeMath", x, -472)
        m.operation = "MULTIPLY"
        nt.nt.links.new(a, m.inputs[0])
        nt.nt.links.new(b, m.inputs[1])
        return m.outputs[0]

    x = -370 + 245 * nt.n
    head = mul(xmask, nt.weight, x - 460)
    iy = nt.node("ShaderNodeMath", x - 720, -812)
    iy.operation = "ABSOLUTE"
    nt.nt.links.new(nt.components[1], iy.inputs[0])
    m = nt.node("ShaderNodeMapRange", x - 480, -770)
    m.interpolation_type = "SMOOTHERSTEP"
    nt.nt.links.new(iy.outputs[0], m.inputs[0])
    m.inputs[1].default_value = 0.211
    m.inputs[2].default_value = 0.14
    nt.weight = mul(head, m.outputs[0], x - 242)
    nod = nt.turn((0, 1, 0), "Nod", True)
    glance = nt.turn((0, 0, 1), "Glance", True)
    tilt = nt.turn((1, 0, 0), "Attend", True)
    bird.head = (nod, glance, tilt)
    nt.apply()
    nt.bind(bird.objects)


def phrase(t, singer):
    if singer:
        return track(
            t,
            (0, 0.03),
            (18, 0),
            (29, 0.45),
            (36, 0.04),
            (49, 0.95),
            (57, 0.21),
            (66, 0.78),
            (74, 0.06),
            (82, 0.30),
            (89, 0),
            (231, 0),
            (238, 0.53),
            (249, 0.09),
            (266, 0),
        )
    return track(
        t,
        (0, 0),
        (21, 0.12),
        (31, 0),
        (129, 0),
        (148, 0.05),
        (161, 0.71),
        (169, 0.16),
        (182, 1),
        (194, 0.02),
        (202, 0.56),
        (214, 0),
        (239, 0),
        (250, 0.28),
        (260, 0.01),
    )


def animate(bird, t):
    s = bird.sign
    a = 2 * pi * t / 300
    f = t + 1
    # Individual hovering beats, ramped down in the macro pass.
    phase = (
        10 * a + 0.09 + 0.53 * sin(2 * a) + 0.33 * sin(3 * a)
        if bird.singer
        else 11 * a + 0.04 + 0.66 * sin(2 * a - 0.69)
    )
    call = phrase(t, bird.singer)
    listen = phrase(t - 8, not bird.singer)
    portrait = (
        track(t, (0, 0), (26, 0), (52, 1), (68, 0.82), (88, 0), (260, 0))
        if bird.singer
        else track(t, (0, 0), (102, 0), (137, 1), (165, 0.91), (190, 0))
    )
    phase += portrait * track(
        t, (0, 0), (33, 1.26), (52, 0.49), (69, -1.72), (99, 0), (170, 0), (230, 0)
    )
    delay = sin(phase)
    stroke = cos(phase - 0.074 * sin(2 * phase))
    for side, flex, twist, power in bird.wings:
        angle = 15.2 + 46.4 * stroke + portrait * 9 * (1 - stroke)
        studio.key(power, f, default_value=radians(side * angle))
        studio.key(flex, f, default_value=radians(side * (8.3 * delay - 1.34 * cos(phase * 2))))
        studio.key(twist, f, default_value=radians(side * (16.8 * delay + 9.3 * stroke)))
    studio.key(
        bird.rudder, f, default_value=radians(-5.31 * cos(a * 2 + s) + 1.46 * sin(phase - 0.86))
    )
    # A small off-axis approach and withdrawal, with body lag and gaze
    # stabilisation. Facing birds are rotated in 3D, never screen-mirrored.
    x = track(
        t,
        (0, 0.37),
        (31, 0.62),
        (81, 1.09),
        (117, 1.06),
        (156, 0.561),
        (196, 0.79),
        (220, 1.28),
        (267, 0.33),
    )
    x += 0.13 * cos(3 * a + s * 0.62) + 0.041 * sin(phase - 0.42)
    y = 0.284 * sin(a + s * 0.63) + 0.172 * sin(2 * a + 0.687 * s)
    z = (
        (0.215 * sin(3 * a - 1.33) + 0.145 * sin(a) + 0.091 * sin(2 * a - 0.87))
        if bird.singer
        else (0.258 * sin(2 * a + 1.23) - 0.092 * sin(3 * a) + 0.147 * sin(a))
    )
    z += -0.058 * cos(phase - 1.41) + 0.045 * call
    loc = Vector(bird.center) + Vector((-s * x, y, z))
    pitch = 2.95 * sin(2 * a + s) + 1.54 * delay - 1.23 * call
    bank = 2.19 * cos(phase) + 3.53 * sin(2 * a + s * 1.7)
    yaw = 4.67 * sin(a + s * 1.12) - 4.72 * sin(2 * a + 0.17 * s)
    attitude = (
        bank,
        pitch + (7.12 if bird.singer else 21.08),
        yaw + (-24.43 if bird.singer else 199.55) + s * 10.1 * portrait,
    )
    rot = Euler(tuple(radians(v) for v in attitude), "XYZ")
    studio.key(bird.root, f, location=loc, rotation_euler=rot)
    studio.key(bird.gape, f, value=call)
    attention = (
        track(t, (0, 0), (117, 0), (131, -0.114), (143, 1), (157, -0.184), (167, 0), (242, 0))
        if not bird.singer
        else 0
    )
    nod = radians(
        5.85 * attention
        - 2.41 * call
        - 0.56 * sin(phase - 1.07)
        + 3.8 * listen
        - 1.85 * sin(3 * a + s * 1.38)
        - pitch * 0.73
    )
    glance = radians(s * (3.75 * sin(a * 2 - 1.58 * s) + 3.06 * listen) - yaw * 0.45)
    tilt = radians(-7.68 * attention + s * 7.35 * listen + 2.4 * sin(2 * a + s) - bank * 0.84)
    for socket, value in zip(bird.head, (nod, glance, tilt)):
        studio.key(socket, f, default_value=value)
    joint = Vector((0.23, 0, 0.383))

    def pin(p):
        q = Euler((tilt, nod, glance), "YZX")
        rel = joint + q.to_matrix() @ (Vector(p) - joint) - Vector(HEAD)
        return loc + rot.to_matrix() @ (rel * bird.scale)

    tip = pin(TIP + [0, 0, -0.018 * call])
    pupil = pin(EYE * [1, -s, 1])
    return tip, pupil
