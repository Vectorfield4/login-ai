"""A single moving light plane exchanges reflected light for transmission.

All materials share sensor space. The illuminated anatomy belongs to the same
moving insect as the natural image. No second pose or projected still is used.
"""

import bpy


def exposure():
    group = bpy.data.node_groups.new("Vision / Light gate", "ShaderNodeTree")
    for name in ("Transmission", "Edge", "Halo"):
        group.interface.new_socket(name=name, in_out="OUTPUT", socket_type="NodeSocketFloat")
    wire = group.links.new

    def node(kind, x, y, title=""):
        n = group.nodes.new(kind)
        n.location = (x, y)
        n.label = title
        return n

    def feed(v, slot):
        if isinstance(v, (float, int)):
            slot.default_value = v
        else:
            wire(v, slot)

    def param(marks, x, y, title):
        ob = node("ShaderNodeValue", x, y, title)
        sock = ob.outputs[0]
        for t, v in marks:
            sock.default_value = v
            sock.keyframe_insert(data_path="default_value", frame=t + 1)
        return sock

    def op(name, a, b, x, y):
        m = node("ShaderNodeMath", x, y)
        m.operation = name
        feed(a, m.inputs[0])
        feed(b, m.inputs[1])
        return m.outputs[0]

    def smooth(a, b, arg, x, y):
        m = node("ShaderNodeMapRange", x, y)
        m.interpolation_type = "SMOOTHSTEP"
        feed(arg, m.inputs["Value"])
        feed(a, m.inputs["From Min"])
        feed(b, m.inputs["From Max"])
        return m.outputs[0]

    uv = node("ShaderNodeTexCoord", -1540, 330).outputs["Window"]
    split = node("ShaderNodeSeparateXYZ", -1320, 290)
    wire(uv, split.inputs[0])
    x = split.outputs[0]
    front = param(
        [(141, -0.24), (165, 0.28), (184, 0.555), (202, 0.755), (222, 1.14), (269, 1.32)],
        -1280,
        510,
        "Direct to transmitted light",
    )
    back = param(
        [(145, -0.41), (216, -0.17), (238, 0.435), (254, 0.884), (270, 1.32)],
        -1280,
        -120,
        "Return to daylight",
    )
    head = op("SUBTRACT", front, x, -1030, 472)
    tail = op("SUBTRACT", x, back, -1030, 108)
    d = op("MINIMUM", head, tail, -792, 420)
    absolute = op("ABSOLUTE", d, 0, -552, 111)
    result = smooth(-0.002, 0.002, d, -309, 476)
    line = smooth(0.00136, 0.00048, absolute, -309, 118)
    halo = smooth(0.064, 0, absolute, -309, -235)
    out = node("NodeGroupOutput", 63, 280)
    for i, val in enumerate((result, line, halo)):
        wire(val, out.inputs[i])
    return group


def install():
    field = exposure()
    for name in (
        "Pearl sky",
        "Wing nap",
        "Morpho | Veins",
        "Morpho | Velvet",
        "Morpho | Hyaline film",
        "Morpho | Structural colour",
    ):
        tree = bpy.data.materials[name].node_tree

        def add(kind, x, y):
            ob = tree.nodes.new(kind)
            ob.location = (x, y)
            return ob

        def lit(x, y, color, power=1.0):
            n = add("ShaderNodeEmission", x, y)
            n.inputs[0].default_value = (*color, 1)
            n.inputs[1].default_value = power
            return n.outputs[0]

        def mapped(source, steps, x, y):
            n = add("ShaderNodeValToRGB", x, y)
            link(source, n.inputs["Fac"])
            ramp = n.color_ramp
            ramp.interpolation = "B_SPLINE"
            ramp.elements[0].color = (*steps[0][1], 1)
            ramp.elements[1].color = (*steps[-1][1], 1)
            for position, c in steps[1:-1]:
                ramp.elements.new(position).color = (*c, 1)
            return n.outputs[0]

        def plus(a, b, x, y):
            n = add("ShaderNodeAddShader", x, y)
            link(a, n.inputs[0])
            link(b, n.inputs[1])
            return n.outputs[0]

        def cross(a, b, fac, x, y):
            n = add("ShaderNodeMixShader", x, y)
            link(fac, n.inputs[0])
            link(a, n.inputs[1])
            link(b, n.inputs[2])
            return n.outputs[0]

        link = tree.links.new
        output = next(n for n in tree.nodes if n.type == "OUTPUT_MATERIAL")
        src = output.inputs["Surface"].links[0].from_socket
        output.location = (2350, 216)
        gate = add("ShaderNodeGroup", 871, 612)
        gate.node_tree = field
        gate.width = 210

        if name == "Wing nap":
            alt = add("ShaderNodeBsdfTransparent", 837, -361).outputs[0]
            alt.node.inputs[0].default_value = (0.855, 0.857, 0.85, 1)
        elif name == "Morpho | Structural colour":
            # Light passes through the layers. It catches only the fine
            # scalloped tip of each scale, outlining its physical position.
            air = add("ShaderNodeBsdfTransparent", 784, -321).outputs[0]
            air.node.inputs[0].default_value = (0.824, 0.835, 0.832, 1)
            tip = add("ShaderNodeAttribute", 130, -892)
            tip.attribute_name = "Distal edge"
            weight = add("ShaderNodeMapRange", 379, -838)
            weight.interpolation_type = "SMOOTHSTEP"
            weight.inputs["From Min"].default_value = 0.867
            weight.inputs["From Max"].default_value = 1.0
            link(tip.outputs["Fac"], weight.inputs["Value"])
            glint = lit(781, -636, (0.112, 0.107, 0.036))
            link(weight.outputs[0], glint.node.inputs["Strength"])
            alt = plus(air, glint, 1117, -312)
        else:
            if name == "Pearl sky":
                # The same softboxes remain visible through the colour change.
                tone = src.node.inputs["Color"].links[0].from_socket
                steps = (
                    (0.0, (0.702, 0.682, 0.013)),
                    (0.05, (1.24, 1.18, 0.006)),
                    (0.132, (1.51, 1.41, 0.012)),
                    (0.255, (1.723, 1.697, 0.012)),
                    (0.51, (2.27, 2.11, 0.15)),
                    (1.0, (3.2, 2.78, 0.41)),
                )
            elif name == "Morpho | Veins":
                tone = add("ShaderNodeLayerWeight", 352, -851).outputs["Facing"]
                steps = (
                    (0.0, (0.004, 0.003, 0.011)),
                    (0.36, (0.017, 0.013, 0.028)),
                    (0.74, (1.04, 0.973, 0.063)),
                    (1.0, (2.88, 2.6, 1.06)),
                )
            else:
                attr = add("ShaderNodeVertexColor", 350, -780)
                attr.layer_name = "Radiance"
                tone = attr.outputs["Color"]
                steps = (
                    (0, (0.0018, 0.0014, 0.0046)),
                    (0.045, (0.004, 0.003, 0.011)),
                    (0.10, (0.016, 0.014, 0.027)),
                    (0.24, (0.081, 0.078, 0.033)),
                    (0.48, (0.348, 0.282, 0.045)),
                    (0.72, (0.688, 0.656, 0.069)),
                    (1.0, (1.43, 1.38, 0.125)),
                )
            dye = mapped(tone, steps, 624, -757)
            alt = lit(1012, -573, (1, 1, 1))
            link(dye, alt.node.inputs[0])

        result = cross(src, alt, gate.outputs["Transmission"], 1321, 143)
        if name != "Wing nap":
            energy = 0.105 if name == "Morpho | Structural colour" else 0.364
            soft = lit(1388, -326, (energy, energy * 0.935, energy * 0.186))
            link(gate.outputs["Halo"], soft.node.inputs[1])
            result = plus(result, soft, 1687, 151)
        edge = lit(1633, -186, (5.5, 5.1, 2.83))
        result = cross(result, edge, gate.outputs["Edge"], 2027, 245)
        link(result, output.inputs[0])
