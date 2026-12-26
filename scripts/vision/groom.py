"""Surface-rooted filaments and overlapping gorget feathers for the Mint mesh."""

from math import pi
import numpy as np
from mathutils.bvhtree import BVHTree

from duet import unit, weight, stack, ramp, bell, surface, strands, grid, dot
from plumage import blend
from hummingbird import livery, eye_field


def distribute(raw, rng, count):
    # Area sampling with smooth vertex normals across the source UV seams.
    p, faces, n = raw
    a, b, c = p[faces].transpose(1, 0, 2)
    areas = np.linalg.norm(np.cross(b - a, c - a), axis=-1).astype(float)
    index = rng.choice(len(faces), size=count, p=areas / areas.sum())
    u, v = rng.uniform(size=(2, count, 1))
    u = np.sqrt(u)
    w = np.stack((1 - u, u * v, u * (1 - v)), 1)
    return np.sum(w * p[faces[index]], axis=1), unit(np.sum(w * n[faces[index]], axis=1))


def coat(bird, raw):
    rng = bird.rng
    a, n = distribute(raw, rng, 288000)
    x, y, z = a.T
    _, _, eye = eye_field(a)
    intact = (np.abs(y) < 0.425) & (x > -0.321) & ~((x > -0.052) & (z < -0.176))
    lip = 0.387 + 0.027 * bell(z, 0.541, 0.024) - 0.037 * bell(z, 0.518, 0.015)
    intact &= ~((x > lip + 0.006 * np.sin(705 * z) + 0.004 * rng.normal(size=len(z))) & (z > 0.445))
    intact &= eye > 0.0198
    p, n = a[intact], n[intact]
    x, y, z = p.T
    _, _, eye = eye_field(p)
    neck = ramp(z, 0.278, 0.491)
    brow = bell(z, 0.551, 0.037) * ramp(x, 0.229, 0.316)
    cheek = bell(z, 0.462, 0.037) * ramp(x, 0.19, 0.285)
    back = ramp(-n[:, 0], -0.11, 0.726)
    # A distinct sweep over the crown and downward flow along the throat.
    direction = stack(
        -0.66 - 1.26 * neck, 0, -1 + 1.65 * neck - 0.24 * cheek + 0.055 * np.cos(83 * z)
    )
    direction[:, 0] += 0.33 * back + 0.6 * ramp(n[:, 0], 0.06, 0.86) * ramp(z, 0.581, 0.383)
    direction[:, 2] -= 0.43 * bell(z, 0.477, 0.041) * ramp(x, 0.191, 0.413)
    tangent = unit(direction - n * weight(dot(n, direction)))
    spread = ramp(np.abs(y), 0.151, 0.289)
    axis = stack(-0.3, 0.96 * np.sign(y), -0.31)
    tangent = unit(blend(tangent, unit(axis - n * weight(dot(n, axis))), spread))
    side = unit(np.cross(tangent, n))
    theta = rng.normal(0, 1, len(x)) * 0.096 + 0.079 * np.sin(89 * x + 35 * y - 47 * z)
    tangent = unit(tangent + side * weight(theta))
    length = 0.014 + 0.017 * (1 - neck) + back * 0.008
    length *= 0.54 + 0.46 * ramp(eye, 0.022, 0.065)
    length *= 1 - 0.316 * ramp(x, 0.32, 0.406)
    length *= np.clip(1 + rng.normal(0, 0.23, len(x)), 0.57, 1.83)
    length *= 1 + 0.455 * spread
    width = 0.000577 + 0.000399 * (1 - neck) - 0.000094 * brow
    width *= rng.uniform(0.69, 1.16, len(p))
    loft = rng.normal(0.178, 0.051, len(p)) + 0.069 * back + 0.068 * cheek
    loft *= 1 - 0.34 * ramp(x, 0.232, 0.335) * bell(z, 0.338, 0.127)
    tone = livery(p, bird.singer)
    tint = blend(
        np.array([0.026, 0.072, 0.16]),
        np.array([0.175, 0.36, 0.57]),
        np.clip(0.55 + 0.27 * np.sin(42 * x + 57 * z + 15 * y), 0, 1),
    )
    tone = blend(tone, tint, spread)
    strength = (
        rng.normal(0.88, 0.251, len(p))
        + 0.079 * np.sin(187 * z + 47 * y)
        + 0.05 * np.sin(445 * z - 53 * x)
    )
    ao = 0.91 - 0.26 * bell(z, 0.2, 0.16) * ramp(np.abs(y), 0.06, 0.23)
    gain = strength * ao * (1 - 0.26 * spread)
    # Three tapered barbs per follicle, with a few longer, softer guard hairs.
    t = np.linspace(0, 1, 4)
    fork = np.array([-0.97, 0.05, 1.04])
    sway = fork[:, None] * t[None, :] ** 0.86
    rise = loft[:, None] * t + (0.107 * np.sin(pi * t))
    along = tangent[:, None] * weight(t * length[:, None])
    depth = n[:, None] * weight(-0.00009 + rise * length[:, None])
    points = (p[:, None] + along + depth)[:, None] + side[:, None, None] * weight(
        (0.00069 + 0.029 * length)[:, None, None] * sway[None]
    )
    width = (
        width[:, None, None]
        * np.array([0.73, 1, 0.74])[None, :, None]
        * np.array([1, 0.94, 0.61, 0.027])
    )
    c = np.array([0.75, 0.96, 1.12, 1.38]) * np.array([0.97, 1.08, 0.94])[:, None]
    tint = tone[:, None, None] * weight(gain[:, None, None] * c)
    mat = surface(bird.name + "Silk", 0.61, 0.119, 0.258)
    strands(bird.name + "Contour plumage", points, tint, width, mat)
    print("Follicles", len(points), flush=True)


def gorget(bird, raw):
    rng = bird.rng
    p, faces, _ = raw
    bvh = BVHTree.FromPolygons(p.tolist(), faces.tolist(), all_triangles=True)
    bases = []
    for row, z0 in enumerate(np.arange(0.207, 0.495, 0.0056)):
        step = 0.043 + (z0 - 0.24) * 0.029
        for ang in np.arange(-1.47, 1.47, step) + step * (row % 2) * 0.52:
            a = ang + rng.normal(0, 0.0083)
            z = z0 + 0.037 * a**2 + rng.normal(0, 0.0018)
            if z > 0.493:
                continue
            x = 0.133 + 0.45 * (z - 0.201)
            q, n, i, dist = bvh.ray_cast((x, 0, z), (np.cos(a), 0.841 * np.sin(a), 0), 0.32)
            if q is None or q.x < 0.158 + abs(q.y) * 0.927 or q.x > 0.387:
                continue
            bases.append((tuple(q), tuple(n)))
    p, n = np.array(bases).transpose(1, 0, 2)
    n = unit(n)
    down = unit(np.array([-0.296, 0, -1]) - n * weight(dot(n, [-0.296, 0, -1])))
    side = unit(np.cross(n, down))
    x, y, z = p.T
    A = len(x)
    r = rng.uniform(-1, 1, A)
    top = ramp(z, 0.30, 0.461)
    span = (0.00576 - 0.00161 * top) * (1 + 0.195 * r)
    reach = (0.021 - 0.005 * top) * (1 + 0.167 * rng.normal(size=A))
    t, u = np.meshgrid(np.linspace(0, 1, 10), np.linspace(-1, 1, 9), indexing="ij")
    t, u = t[None], u[None]
    lift = (
        -0.00083
        + 0.00282 * np.sin(1.44 * t)
        + t * (0.00389 - 0.0012 * u**2)
        + 0.00026 * np.sin(6 * u) * t
    )
    edge = ramp(z, 0.493, 0.453) * ramp(x - 0.914 * np.abs(y), 0.158, 0.191)
    lift = lift * weight(edge[:, None])
    q = p[:, None, None] + n[:, None, None] * weight(lift)
    q += side[:, None, None] * weight(
        span[:, None, None] * u * (0.49 + 0.54 * np.sin(2.08 * t) + 0.038 * np.cos(13 * t))
    )
    q += down[:, None, None] * weight(
        reach[:, None, None] * t * (1 - 0.121 * u * u + 0.019 * np.sin(13.7 * u))
    )
    if bird.singer:
        colour = blend(
            np.array([0.548, 0.226, 0.003]), np.array([1, 0.846, 0.096]), 0.54 + 0.37 * r
        )
    else:
        colour = blend(
            np.array([0.012, 0.104, 0.318]), np.array([0.095, 0.543, 0.914]), 0.51 + 0.406 * r
        )
    border = ramp(np.abs(y), 0.086, 0.13)
    colour = blend(livery(p, bird.singer), colour, edge)
    colour = blend(colour, np.array([0.018, 0.098, 0.199]), 0.66 * border)
    colour *= weight((0.756 + 0.098 * top + 0.184 * r) * (1 - 0.44 * border))
    shade = (0.278 + 0.822 * t) * (0.857 + 0.151 * np.cos(6 * u) - 0.171 * bell(u, 0.0, 0.118))
    shade = shade * (1 + 0.17 * np.sin(17 * u + 6 * t) + 0.19 * bell(t, 0.89, 0.096))
    tone = colour[:, None, None] * weight(shade)
    mat = surface(bird.name + "Gorget", 0.451, 0.193, 0.14)
    bs = mat.node_tree.nodes["Principled BSDF"]
    bs.inputs["Metallic"].default_value = 0.209
    bs.inputs["Thin Film IOR"].default_value = 1.20
    bs.inputs["Thin Film Thickness"].default_value = 316 if bird.singer else 465
    if not bird.singer:
        inflection(mat)
    grid(bird.name + "Gorget", q, tone, mat)
    # Soft tips break the silhouette and hide perfectly regular rows.
    start = q[:, 6]
    tips = q[:, -1]
    motion = tips - start
    offset = rng.normal(0, 0.00074, tips.shape)
    paths = np.stack(
        (start, tips, tips + offset + motion * weight(rng.uniform(0.07, 0.42, tips.shape[:2]))), -2
    )
    fringe = colour[:, None, None] * rng.uniform(0.45, 1.174, (A, 9, 1, 1))
    strands(bird.name + "Gorget barbs", paths, fringe, np.array([0.00052, 0.00039, 0.00002]), mat)
    print("Scutes", A, flush=True)


def inflection(mat):
    """A warm reflection travels over individual facets during the listening beat."""
    from studio import key

    nt = mat.node_tree
    bs = nt.nodes["Principled BSDF"]
    attr = nt.nodes["Attribute"]
    attr.location = (-990, 230)

    def node(kind, xy):
        n = nt.nodes.new(kind)
        n.location = xy
        return n

    # Use undeformed local coordinates so the reflected band stays on the
    # gorget while the head turns. No overlay drifts in front of the bird.
    tex = node("ShaderNodeTexCoord", (-1140, 490))
    axis = node("ShaderNodeSeparateXYZ", (-944, 536))
    nt.links.new(tex.outputs["Generated"], axis.inputs[0])
    stop = node("ShaderNodeValue", (-953, 671))
    stop.label = "Attunement"
    d = node("ShaderNodeMath", (-722, 622))
    d.operation = "SUBTRACT"
    nt.links.new(axis.outputs["Z"], d.inputs[0])
    nt.links.new(stop.outputs[0], d.inputs[1])
    falloff = node("ShaderNodeMath", (-552, 588))
    falloff.operation = "ABSOLUTE"
    nt.links.new(d.outputs[0], falloff.inputs[0])
    factor = node("ShaderNodeMapRange", (-351, 632))
    factor.interpolation_type = "SMOOTHSTEP"
    nt.links.new(falloff.outputs[0], factor.inputs[0])
    factor.inputs[1].default_value = 0.446
    factor.inputs[2].default_value = 0.036
    factor.inputs[4].default_value = 0.84
    spark = node("ShaderNodeMath", (-735, 168))
    spark.operation = "MULTIPLY"
    nt.links.new(attr.outputs["Color"], spark.inputs[0])
    spark.inputs[1].default_value = 3.33
    reflect = node("ShaderNodeVectorMath", (-541, 145))
    reflect.operation = "SCALE"
    reflect.inputs[0].default_value = (1.0, 0.698, 0.066)
    nt.links.new(spark.outputs[0], reflect.inputs["Scale"])
    mix = node("ShaderNodeMixRGB", (-169, 237))
    nt.links.new(factor.outputs[0], mix.inputs[0])
    nt.links.new(attr.outputs["Color"], mix.inputs[1])
    nt.links.new(reflect.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], bs.inputs["Base Color"])
    nt.links.new(mix.outputs[0], bs.inputs["Emission Color"])
    for t, z in ((0, 1.56), (125, 1.56), (138, 1.0), (150, 0.51), (165, -0.54), (301, -0.54)):
        key(stop.outputs[0], t + 1, default_value=z)


def nares(bird, raw):
    from duet import tube, chitin

    p, faces, _ = raw
    bvh = BVHTree.FromPolygons(p.tolist(), faces.tolist(), all_triangles=True)
    for sign in [-1, 1]:
        u = np.linspace(0.004, 0.999, 34)
        x = 0.397 + 0.041 * u
        z = 0.537 + 0.012 * u - 0.0007 * np.sin(u * pi)
        contour = []
        for a, b in zip(x, z):
            q, n, i, r = bvh.ray_cast((a, sign * 0.138, b), (0, -sign, 0), 0.15)
            contour.append(np.array(q) + np.array(n) * 0.00029)
        radius = 0.00271 * np.sin(pi * u) ** 0.66
        contour = np.array(contour)
        tube(bird.name + "Naris", contour, radius, np.array([0.001, 0.002, 0.005]), chitin, 14)
        tube(
            bird.name + "Horn ridge",
            contour + weight(radius) * np.array([0, 0, 0.879]),
            0.41 * radius,
            np.array([0.035, 0.053, 0.084]),
            chitin,
            10,
        )
