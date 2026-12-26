"""A blue swallowtail, seen from local +Z with antennae at +Y.

No assets or context reset required. Call build() once, then pose(f) after
scene.frame_set(f). The returned empty owns the model, never the shot.
"""

from math import cos, pi, radians, sin

import bpy
import numpy as np
import flight
import plumage


# The cubic ribs are also the coordinate lines of the scale fields. Each row
# lists a root, two controls and a distal tip. The hindwing is a separate fan.
_FORE = (
    ((0.09, 0.43), (0.81, 1.25), (2.22, 2.03), (3.22, 2.16)),
    ((0.10, 0.41), (0.93, 1.08), (2.30, 1.90), (3.36, 2.063)),
    ((0.11, 0.39), (1.04, 0.89), (2.39, 1.62), (3.29, 1.72)),
    ((0.11, 0.37), (1.02, 0.78), (2.34, 1.37), (3.16, 1.395)),
    ((0.11, 0.35), (0.99, 0.66), (2.26, 1.13), (3.07, 1.056)),
    ((0.11, 0.33), (0.97, 0.53), (2.16, 0.86), (2.94, 0.735)),
    ((0.11, 0.31), (0.92, 0.41), (2.01, 0.61), (2.82, 0.422)),
    ((0.11, 0.28), (0.88, 0.28), (1.92, 0.37), (2.66, 0.14)),
    ((0.11, 0.26), (0.84, 0.17), (1.80, 0.12), (2.48, -0.106)),
    ((0.10, 0.23), (0.71, 0.09), (1.64, -0.084), (2.25, -0.267)),
    ((0.09, 0.20), (0.59, -0.028), (1.33, -0.27), (1.99, -0.296)),
)
_HIND = (
    ((0.09, 0.27), (0.80, 0.28), (1.96, 0.09), (2.327, 0.035)),
    ((0.09, 0.25), (0.76, 0.11), (1.98, -0.12), (2.429, -0.33)),
    ((0.10, 0.23), (0.70, -0.01), (1.88, -0.44), (2.419, -0.73)),
    ((0.10, 0.21), (0.68, -0.13), (1.81, -0.77), (2.31, -1.154)),
    ((0.10, 0.19), (0.64, -0.26), (1.66, -1.01), (2.14, -1.532)),
    ((0.10, 0.17), (0.59, -0.34), (1.41, -1.25), (1.866, -1.83)),
    ((0.10, 0.15), (0.53, -0.38), (1.16, -1.36), (1.51, -2.04)),
    ((0.10, 0.13), (0.44, -0.43), (0.89, -1.41), (1.074, -2.149)),
    ((0.10, 0.11), (0.33, -0.47), (0.65, -1.33), (0.64, -2.139)),
    ((0.09, 0.09), (0.21, -0.44), (0.38, -1.31), (0.308, -1.886)),
    ((0.08, 0.07), (0.12, -0.44), (0.14, -1.12), (0.155, -1.439)),
)
_HINGES = []
_FOREWINGS = {}
_FEELERS = []
# Calibrated as radiance under the shot's AgX Medium High Contrast transform.
_INK = np.array((0.014, 0.022, 0.041))
_IVORY = np.array((1.645, 1.606, 1.017))
_MIST = np.array((0.429, 0.737, 1.172))
_ICE = np.array((0.466, 0.778, 1.273))
_AZURE = np.array((0.164, 0.301, 0.542))
_PERIWINKLE = np.array((0.634, 0.504, 0.991))
_NAVY = np.array((0.024, 0.037, 0.055))
_PEARL = np.array((1.118, 1.272, 1.908))
_BUTTER = np.array((1.184, 1.052, 0.194))
_YELLOW = np.array((1.055, 0.820, 0.001))
_PEACH = np.array((1.701, 0.776, 0.529))


def _unit(v):
    return v / np.maximum(1e-10, np.linalg.norm(v, axis=-1, keepdims=True))


def _smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def _bell(t, width):
    return np.exp(-np.square(t / width))


def _blend(a, b, fac):
    f = np.asarray(fac)[..., None]
    return a * (1 - f) + b * f


def _object(name, data=None, parent=None):
    obj = bpy.data.objects.new("Morpho | " + name, data)
    bpy.context.scene.collection.objects.link(obj)
    obj.parent = parent
    if data is None:
        obj.empty_display_type = "PLAIN_AXES"
        obj.empty_display_size = 0.18
    else:
        obj.visible_shadow = name in ("Optical membrane", "Veins", "Head, thorax, abdomen")
    return obj


def _light_material(name, brightness=1.0, tint=None, sheen=False):
    """Shade the painted radiance field with an optional thin transmitted layer.

    Additive transparency avoids stochastic mixtures over the stacked wings.
    The map lives entirely on geometry so a saved .blend stays self-contained.
    """
    mat = bpy.data.materials.new("Morpho | " + name)
    mat.use_nodes = True
    mat.cycles.emission_sampling = "NONE"
    nt = mat.node_tree
    nt.nodes.clear()
    node, link = nt.nodes.new, nt.links.new
    attr = node("ShaderNodeVertexColor")
    attr.layer_name = "Radiance"
    attr.location = (-640, 220)
    emit = node("ShaderNodeEmission")
    emit.inputs["Strength"].default_value = brightness
    emit.location = (-210, 220)
    source = attr.outputs["Color"]
    if sheen:
        # The interference tint on a scale shifts from ice to violet as the
        # lamellae lean away from the eye. It follows the moving surface.
        normal = node("ShaderNodeLayerWeight")
        normal.location = (-870, -20)
        ramp = node("ShaderNodeValToRGB")
        ramp.location = (-640, -20)
        ramp.color_ramp.interpolation = "EASE"
        stops = ramp.color_ramp.elements
        stops[0].color = (1.02, 1.0, 1.02, 1.0)
        stops[1].color = (0.35, 0.34, 0.54, 1.0)
        stops.new(0.31).color = (0.89, 0.94, 1.0, 1.0)
        stops.new(0.61).color = (0.79, 0.69, 0.9, 1.0)
        link(normal.outputs["Facing"], ramp.inputs["Fac"])
        mix = node("ShaderNodeMixRGB")
        mix.blend_type = "MULTIPLY"
        mix.inputs[0].default_value = 1
        mix.location = (-370, 220)
        link(source, mix.inputs[1])
        link(ramp.outputs[0], mix.inputs[2])
        source = mix.outputs[0]
    link(source, emit.inputs[0])
    # The painted occlusion lives on each scale. A soft, stationary key adds
    # broad modelling as the body banks, without a wet specular reflection.
    if name != "Veins":
        geo = node("ShaderNodeNewGeometry")
        geo.location = (-112, -582)
        key = node("ShaderNodeVectorMath")
        key.operation = "DOT_PRODUCT"
        key.location = (103, -578)
        key.inputs[1].default_value = (0.612, 0.398, 0.684)
        link(geo.outputs["Normal"], key.inputs[0])
        fill = node("ShaderNodeMath")
        fill.operation = "MULTIPLY_ADD"
        fill.location = (309, -554)
        fill.inputs[1].default_value = brightness * 0.73
        fill.inputs[2].default_value = brightness * 0.565
        link(key.outputs["Value"], fill.inputs[0])
        link(fill.outputs[0], emit.inputs["Strength"])
    socket = emit.outputs[0]
    if name != "Veins":
        # Pigmented lamellae take the broad key. Retain a transmitted
        # component in the shade of the body and the upper pair of wings.
        diffuse = node("ShaderNodeBsdfDiffuse")
        diffuse.location = (220, 590)
        diffuse.inputs["Roughness"].default_value = 0.36
        link(source, diffuse.inputs["Color"])
        mix = node("ShaderNodeMixShader")
        mix.location = (469, 418)
        mix.inputs[0].default_value = 0.67
        link(socket, mix.inputs[1])
        link(diffuse.outputs[0], mix.inputs[2])
        socket = mix.outputs[0]
    if tint:
        thin = node("ShaderNodeBsdfTransparent")
        thin.location = (406, -147)
        thin.inputs[0].default_value = (*tint, 1)
        add = node("ShaderNodeAddShader")
        add.location = (650, 220)
        link(thin.outputs[0], add.inputs[1])
        link(socket, add.inputs[0])
        socket = add.outputs[0]
    out = node("ShaderNodeOutputMaterial")
    out.location = (898, 220)
    link(socket, out.inputs["Surface"])
    return mat


def _mesh(name, parent, points, faces, mat, colors=None, smooth=False):
    data = bpy.data.meshes.new("Morpho | " + name)
    size = len(points)
    face_count, stride = faces.shape
    data.vertices.add(size)
    data.vertices.foreach_set("co", np.asarray(points, "f").ravel())
    data.loops.add(face_count * stride)
    data.loops.foreach_set("vertex_index", np.asarray(faces, "i").ravel())
    data.polygons.add(face_count)
    data.polygons.foreach_set("loop_start", np.arange(face_count, dtype="i") * stride)
    if smooth:
        data.polygons.foreach_set("use_smooth", np.ones(face_count, dtype=bool))
    data.materials.append(mat)
    if colors is not None:
        ca = data.color_attributes.new(name="Radiance", type="FLOAT_COLOR", domain="POINT")
        rgba = np.ones((size, 4), dtype="f")
        rgba[:, :3] = colors
        ca.data.foreach_set("color", rgba.ravel())
    data.update()
    return _object(name, data, parent)


class _Batch:
    """Accumulate same-material, four-corner geometry in a single data block."""

    def __init__(self):
        self.points = []
        self.colors = []
        self.faces = []
        self.total = 0

    def add(self, points, faces, colors):
        self.points.append(points)
        self.colors.append(np.broadcast_to(colors, points.shape))
        self.faces.append(self.total + faces)
        self.total += len(points)

    def finish(self, name, parent, mat, smooth=False):
        return _mesh(
            name,
            parent,
            np.concatenate(self.points),
            np.concatenate(self.faces),
            mat,
            np.concatenate(self.colors),
            smooth,
        )

    def tube(self, path, radius, color, steps=5):
        tangent = _unit(np.gradient(path, axis=0))
        seed = (0, 0, 1) if np.abs(tangent[:, 2]).max() < 0.96 else (1, 0, 0)
        u = _unit(np.cross(tangent, seed))
        v = np.cross(tangent, u)
        theta = np.arange(steps) * (2 * pi / steps)
        normals = u[:, None] * np.cos(theta)[:, None] + v[:, None] * np.sin(theta)[:, None]
        rings = path[:, None] + normals * np.asarray(radius).reshape(-1, 1, 1)
        ids = np.arange(len(path) * steps).reshape(-1, steps)
        nx = np.roll(ids, -1, axis=1)
        quads = np.stack((ids[:-1], nx[:-1], nx[1:], ids[1:]), axis=-1)
        # A soft key across the luminous fibres keeps the very thin, round
        # stems readable even at the small output size of the mobile encode.
        key = np.maximum(0, normals @ np.array((-0.58, 0.398, 0.706)))
        falloff = 0.56 + 0.69 * key + 0.26 * key**5
        self.add(
            rings.reshape(-1, 3),
            quads.reshape(-1, 4),
            (np.broadcast_to(color, path.shape)[:, None] * falloff[:, :, None]).reshape(-1, 3),
        )


class _Wing:
    def __init__(self, hind, side):
        self.hind = hind
        self.side = side
        self.ribs = np.asarray(_HIND if hind else _FORE)
        # Matching macro patterns, independent highlights between the two sides.
        self.rng = np.random.default_rng(7137 + 502 * hind + side)

    def surface(self, r, s):
        """Evaluate a curved, ribbed membrane at radius r, sector coordinate s."""
        r, s = np.broadcast_arrays(r, s)
        i = np.clip(np.floor(s).astype(int), 0, 9)
        f = s - i
        p = self.ribs[np.clip(i[..., None] + np.arange(-1, 3), 0, 10)]
        ctrl = p[..., 1, :, :] + 0.5 * f[..., None, None] * (
            p[..., 2, :, :]
            - p[..., 0, :, :]
            + f[..., None, None]
            * (
                2 * p[..., 0, :, :]
                - 5 * p[..., 1, :, :]
                + 4 * p[..., 2, :, :]
                - p[..., 3, :, :]
                + f[..., None, None]
                * (3 * (p[..., 1, :, :] - p[..., 2, :, :]) + p[..., 3, :, :] - p[..., 0, :, :])
            )
        )
        w = 1 - r
        weights = np.stack((w**3, 3 * w**2 * r, 3 * r**2 * w, r**3), axis=-1)
        xy = np.sum(ctrl * weights[..., None], axis=-2)
        x, y = xy[..., 0], xy[..., 1]
        ripple = r**7 * np.sin(f * pi) ** 2
        fold = np.sin(np.pi * r)
        pleat = 0.019 * np.cos(2 * pi * f) * r * (1.25 - 0.8 * r)
        if self.hind:
            # Scalloping and a pair of narrow tails growing out of rib 6.
            tail = _bell(s - 6, 0.177) * r**9
            x = x - 0.036 * ripple + 0.103 * tail + 0.16 * tail**2
            y = y + 0.086 * ripple - 0.622 * tail
            z = -0.072 + pleat - r * r * (0.05 + 0.12 * np.sin(s * 0.54)) + 0.18 * tail
        else:
            x = x - 0.020 * ripple * _smooth(s, 0, 4.0)
            y = y + 0.017 * ripple * _smooth(s, 5, 9.0)
            z = 0.04 + 0.14 * fold + pleat + r**2 * (0.32 - 0.029 * s + 0.07 * np.sin(s))
        # Tuck the pivots into the thorax and clear the eyes and abdomen
        # throughout the stroke, including the downward bend of the primaries.
        if self.hind:
            x += 0.087 * _smooth(s, 6.5, 9.6) * _smooth(r, 0.0, 0.276)
            z += 0.013 * (1 - _smooth(r, 0.0, 0.14)) * (1 - _smooth(s, 1.0, 4.15))
        else:
            y -= 0.169 * (1 - _smooth(r, 0.051, 0.27)) * (1 - 0.047 * s)
        return np.stack(((x - 0.087) * self.side, y, z), axis=-1)

    def crest(self, s):
        if self.hind:
            return 0.842 - 0.028 * np.cos(0.6 * s)
        return 0.852 - 0.123 * _bell(s - 2.4, 2.11)

    def band(self, s):
        if self.hind:
            return 0.69 - 0.014 * (s - 5.1) ** 2
        return 0.56 + 0.19 * np.sin(s * 0.33 - 0.65) + 0.084 * _smooth(s, 7, 10)

    def wiggle(self, s):
        return 1 + 0.09 * np.sin(3.13 * s + 0.1 * self.side)

    def pigment(self, r, s):
        """Luminous scale beds, dark rib channels, coronas and submarginal spots."""
        r, s = np.broadcast_arrays(r, s)
        f = s % 1
        edge = 2 * np.minimum(f, 1 - f)
        # Let several intermediate ribs grow out of a common discal cell.
        central = _smooth(s, 1.7, 2.5) * _smooth(s, 7.3, 6.5)
        branch = 0.44 + 0.092 * np.sin(0.73 * s)
        edge = np.maximum(edge, central * _smooth(r, branch + 0.016, branch - 0.03))
        rr = r + 0.033 * (f - 0.5) ** 2 * 4
        rim, crest = self.band(s), self.crest(s)
        if self.hind:
            base_tint = _blend(_AZURE, _PERIWINKLE, 0.50 * _smooth(s, 3, 8))
            light = 0.71 * _bell(r - 0.49, 0.23)
        else:
            base_tint = _blend(_AZURE, _PERIWINKLE, 0.52 * _smooth(s, 4, 9))
            light = 0.91 * _bell(r - 0.57, 0.29)
        width = _smooth(rr, rim + 0.027, rim - 0.045)
        feather = 0.74 + 0.16 * np.sin(s * 12 + 2 * r) + 0.10 * np.sin(55 * s + 8 * r)
        glow = 0.23 + 1.00 * light * (0.53 + 0.7 * feather)
        ice = _bell(rr - rim + 0.112, 0.158) * _bell(s - 4.25, 4.2)
        color = _blend(base_tint, _ICE, 0.89 * ice) * glow[..., None]
        color += _PEARL * (0.35 * _bell(r - 0.36, 0.27) * _bell(s - 2.1, 1.44))[..., None]
        if not self.hind:
            # A pollen core spreads out from the proximal third of the wing.
            bloom = 0.367 + 0.097 * np.cos((s - 4.45) * 0.54) - 0.018 * np.cos(s * 2 * pi)
            wax = _bell(r - bloom, 0.18) * _bell(s - 4.5, 2.03)
            wash = 0.51 * _bell(r - 0.28, 0.195) * _bell(s - 5.1, 1.77)
            intensity = np.clip(1.35 * wax + wash, 0, 1)
            lemon = _blend(_BUTTER, _YELLOW, _smooth(s, 3, 5))
            color = _blend(color, lemon * (0.486 + 1.01 * wax * feather)[..., None], intensity)
        else:
            blush = _bell(r - 0.54, 0.13) * _bell(s - 7.3, 0.96)
            color = _blend(color, _PEACH, blush * 0.59)
        border_tint = _blend(_NAVY, _AZURE, 0.22 * _bell(r - 0.72, 0.23))
        color = _blend(border_tint, color, width * _smooth(r, -0.03, 0.24))
        color *= _smooth(edge, 0.033, 0.40)[..., None] * 0.91 + 0.09
        color *= (1 - 0.68 * _bell(r - branch, 0.017) * central)[..., None]
        # A scalloped pearl fringe. A denser group of opaline spots in the
        # forewing marks its apex. Gold crescents live on the hindwing.
        offset = f - 0.5
        border = _bell((rr - 0.953) + offset**2 * 0.09, 0.012) * _bell(offset, 0.29)
        color += _ICE * border[..., None] * 0.37
        # The eyespots have individual proportions while remaining mirrored.
        wiggle = self.wiggle(s)
        u = (offset / (0.33 * wiggle)) ** 2
        v = ((r - crest) / ((0.050 if self.hind else 0.041) * wiggle)) ** 2
        ellipse = np.sqrt(u + v)
        if self.hind:
            mark = _smooth(ellipse, 1.15, 0.76) * _smooth(s, 1, 2)
            crescent = _smooth(r + 0.044 * u - crest, 0.004, 0.026)
            alt = _smooth(s, 2.8, 3.5) * _smooth(s, 9.1, 8.55)
            signal = 0.78 + 0.49 * _bell(s - 6.7, 1.47)
            color += _blend(_ICE, signal[..., None] * _YELLOW, alt) * (mark * crescent)[..., None]
            color += _AZURE * (0.67 * _bell(ellipse - 1.48, 0.22))[..., None]
        else:
            pearly = _smooth(ellipse, 1.15, 0.73) * _smooth(s, 0.8, 1.4)
            color += (
                _blend(_PEARL, _BUTTER, 0.92 * _bell(s - 3.4, 1.26))
                * (pearly * (0.51 + 0.47 * _bell(s - 3.2, 1.43)))[..., None]
            )
            color += (
                _ICE * (_bell(offset, 0.25) * _bell(r - 0.88, 0.018) * _bell(s - 2.7, 2))[..., None]
            )
        if self.hind:
            # A broad band of powder blue lunules, then a small coral ocellus.
            arc = _bell(rr - rim - 0.043, 0.056) * _bell(offset, 0.29)
            color += _ICE * (0.64 * arc * _bell(s - 5.4, 3.24))[..., None]
            ocellus = np.hypot((s - 8.47) / 0.41, (r - 0.77) / 0.084)
            color = _blend(color, _NAVY, _smooth(ocellus, 1.31, 0.89))
            color = _blend(color, _PEACH * 0.82, _smooth(ocellus, 0.89, 0.61))
        else:
            # The short radial bars in the cell interrupt the broad golden field.
            bar = _bell(r - 0.25 + 0.024 * s, 0.053) * _bell(s - 0.97, 1.94)
            bar += _bell(r - 0.41 + 0.021 * s, 0.048) * _bell(s - 0.42, 2.11)
            bar += _bell(r - 0.53 + 0.024 * s, 0.037) * _bell(s - 0.65, 1.57)
            color = _blend(color, _NAVY, _smooth(bar, 0.18, 0.71))
        if self.hind:
            color *= (1 - 0.33 * _bell(s - 1.55, 2.8) * _bell(r - 0.54, 0.38))[..., None]
        return color

    def membrane(self, parent, mat):
        radial = np.linspace(0, 1, 151)
        sectors = np.linspace(0, 10, 213)
        r, s = np.meshgrid(radial, sectors)
        points = self.surface(r.ravel(), s.ravel())
        index = np.arange(len(points)).reshape(r.shape)
        quads = np.stack(
            (index[:-1, :-1], index[1:, :-1], index[1:, 1:], index[:-1, 1:]),
            axis=-1,
        ).reshape(-1, 4)
        if self.side < 0:
            quads = quads[:, ::-1]
        pigment = self.pigment(r.ravel(), s.ravel())
        _mesh("Optical membrane", parent, points, quads, mat, pigment, True)

    def scales(self, parent, mat):
        """Fan out shingled scales. Their local pitch follows the venation.

        In the tracking shot the leading right forewing crosses the focus plane.
        Give its scales more edge and corrugation detail at source. The other
        wings use the same pigments and silhouette with a coarser sampling.
        """
        rng = self.rng
        close = self.side > 0 and not self.hind
        radial = np.linspace(0.036, 0.996, 128 if self.hind else 145)
        counts = (18 + radial * (108 if self.hind else 123)).astype(int)
        r = np.repeat(radial, counts)
        s = np.concatenate(
            [(np.arange(n) + 0.27 + 0.46 * (row % 2)) / n * 10 for row, n in enumerate(counts)]
        )
        count = len(r)
        # Radial ground cover is irregular in both axis and hue.
        r += 0.013 * np.sin(2.2 * s + 4.2 * r) * np.sin(r * pi) + 0.0027 * np.cos(s * 5.15 + r * 18)
        r = np.clip(r + rng.normal(0, 0.0021, count), 0.01, 0.999)
        s = np.clip(s + rng.normal(0, 0.016, count), 0.001, 9.999)
        center = self.surface(r, s)
        u = _unit(self.surface(r + 0.0001, s) - center)
        across = self.surface(r, s + 0.0001) - center
        norm = _unit(np.cross(across, u)) * self.side
        v = _unit(np.cross(u, norm))
        u = _unit(u + v * (rng.normal(0, 0.086, count) + 0.086 * np.sin(11 * s + r * 6))[:, None])
        v = _unit(np.cross(u, norm))
        # The longer exposed distal edges are comb-like. Centres stand
        # proud and catch the key, bases recede into the folded membrane.
        n = 9 if close else 4
        m = 3 if close else 2
        tx, ty = np.meshgrid(np.linspace(-1, 1, n), [0, 0.62, 1] if close else [0, 1])
        x, y = tx.reshape(1, -1), ty.reshape(1, -1)
        width = rng.uniform(0.0062, 0.0129, (count, 1))
        length = rng.uniform(0.035, 0.059, (count, 1))
        cuts = 0.5 + 0.5 * np.cos((4 * x + rng.normal(0, 0.09, (count, 1))) * pi)
        tip = y * (1 - 0.11 * x * x - 0.071 * cuts + x * rng.normal(0, 0.064, (count, 1)))
        vx = x * width * (0.37 + 0.63 * np.sin(y * pi * 0.52))
        vy = length * (tip - 0.43)
        vz = 0.0027 + rng.uniform(0.004, 0.009, (count, 1)) * tip + 0.0012 * (1 - x**2) * y
        vz += x * tip * rng.normal(0.0, 0.0011, (count, 1)) + 0.0003 * cuts
        xyz = (
            center[:, None, :]
            + u[:, None, :] * vy[..., None]
            + v[:, None, :] * vx[..., None]
            + norm[:, None, :] * vz[..., None]
        )
        color = self.pigment(r, s)
        altitude = rng.normal(0, 0.016, count)
        pearlescence = 0.22 * _smooth(altitude, -0.023, 0.06) * _smooth(r, 0.21, 0.81)
        color = _blend(color, (color.mean(axis=1)[:, None] * _PEARL), pearlescence)
        color *= rng.lognormal(-0.062, 0.23, (count, 1))
        shading = (0.145 + 1.047 * y**1.5) * (0.96 - 0.07 * x + 0.087 * (1 - cuts))
        shading *= 1 + 0.094 * np.sin(x * 9 + tip * 12)
        tint = color[:, None, :] * shading[..., None]
        edges = _smooth(tip, 0.65, 0.99) * 0.018
        tint += _blend(_ICE, _BUTTER, _smooth(s, 1.4, 5.0))[:, None, :] * edges[..., None]
        ids = np.arange(count * m * n).reshape(count, m, n)
        faces = np.stack((ids[:, :-1, :-1], ids[:, :-1, 1:], ids[:, 1:, 1:], ids[:, 1:, :-1]), -1)
        scales = _mesh(
            "Photonic scales",
            parent,
            xyz.reshape(-1, 3),
            faces.reshape(-1, 4),
            mat,
            tint.reshape(-1, 3),
            True,
        )
        # Retain the distal edge of each individual plate in transmitted light.
        # This travels with the comb and never slides across the wing surface.
        if close:
            rim = scales.data.attributes.new("Distal edge", "FLOAT", "POINT")
            coord = np.maximum(y, 0.83 * x**4 + 0.15 * y)
            rim.data.foreach_set("value", np.tile(coord, (count, 1)).astype("f").ravel())

    def velvet(self, parent):
        # The pile grows along the radial veins and rolls over the soft edge.
        rng = self.rng
        count = 11600 if self.hind else 16300
        r = np.sqrt(rng.uniform(0.001, 0.995, count))
        s = rng.uniform(0, 10, count)
        t = np.linspace(0, 1, 7)[None, :]
        root = self.surface(r, s)
        outward = _unit(self.surface(r + 0.001, s) - root)
        normal = _unit(np.cross(self.surface(r, s + 0.001) - root, outward)) * self.side
        bank = _unit(np.cross(normal, outward))
        lean = rng.uniform(0.011, 0.075, (count, 1))
        h = rng.uniform(0.004, 0.022, (count, 1))
        turn = rng.normal(0, 0.007, (count, 1))
        pts = root[:, None, :] + outward[:, None, :] * (t * lean)[..., None]
        pts += normal[:, None, :] * (0.009 + h * np.sin(t * pi * 0.83))[..., None]
        pts += bank[:, None, :] * (turn * t**1.6)[..., None]
        pts += rng.normal(0, 0.00078, pts.shape)
        tint = self.pigment(r, s)
        br = np.clip(rng.lognormal(-0.09, 0.26, (count, 1)), 0.5, 1.62)
        tint = tint * br
        tip_light = _blend(tint, _ICE, _smooth(r, 0.934, 1.02) * 0.36)
        tint = _blend(tint[:, None, :] * 0.64, tip_light[:, None, :] * 1.12, t)
        rad = rng.uniform(0.00085, 0.0021, (count, 1)) * (1 - 0.93 * t**2)
        ob = plumage.hair("Satin nap", pts, tint, rad)
        ob.parent = parent

    def veins(self, parent, mat):
        ribs = _Batch()
        for i in range(11):
            start = 0.44 + 0.092 * sin(0.73 * i) if 3 <= i <= 6 else 0
            t = np.linspace(start, 1, 104)
            radius = (0.0132 - 0.0093 * t) * (1 if i in (0, 10) else 0.54)
            pos = self.surface(t, i)
            pos[:, 2] += 0.0093 + radius * 0.4
            tint = _blend(_INK, _NAVY, _smooth(t, 0, 0.79))
            tint += _AZURE * (0.054 + 0.044 * np.sin(t * 29 + i))[:, None]
            ribs.tube(pos, radius, tint * 0.76, 8)
        s = np.linspace(2, 7, 139)
        pos = self.surface(0.44 + 0.092 * np.sin(0.73 * s), s)
        pos[:, 2] += 0.013
        ribs.tube(pos, 0.0059, _NAVY)
        s = np.linspace(0, 10, 439)
        pos = self.surface(1, s)
        pos[:, 2] += 0.009
        ribs.tube(pos, 0.007, _AZURE * 0.6)
        for i in range(1, 9):
            t = np.linspace(0.48 + 0.078 * sin(i), 0.99, 60)
            s = i + 0.51 * _smooth(t, t[0], 0.86)
            pos = self.surface(t, s)
            pos[:, 2] += 0.002
            ribs.tube(
                pos, 0.0019 * np.sin(np.linspace(0.015, pi - 0.04, 60)) ** 0.51, _NAVY, steps=4
            )
        ribs.finish("Veins", parent, mat, smooth=True)
        fringe = _Batch()
        rng = self.rng
        s = np.linspace(0.017, 9.983, 1350)
        edge = self.surface(0.997, s)
        d = _unit(self.surface(1, s) - edge)
        along = _unit(np.gradient(edge, axis=0))
        tip = (
            edge
            + d * rng.uniform(0.007, 0.043, (len(s), 1))
            + along * rng.normal(0, 0.0038, (len(s), 1))
        )
        half = along * 0.0024
        uv = np.stack((edge - half, edge + half, tip + half * 0.16, tip - half * 0.16), axis=1)
        hue = self.pigment(0.989, s) * rng.uniform(0.69, 1.15, (len(s), 1))
        fringe.add(
            uv.reshape(-1, 3), np.arange(4 * len(s)).reshape(-1, 4), np.repeat(hue, 4, axis=0)
        )
        fringe.finish("Margin", parent, bpy.data.materials["Morpho | Structural colour"])

    def build(self, root, skin, plate):
        title = ("Hind" if self.hind else "Fore") + (" left" if self.side < 0 else " right")
        hinge = _object(title, parent=root)
        hinge.location.x = self.side * 0.087
        _HINGES.append((hinge, self.side, self.hind))
        self.membrane(hinge, skin)
        self.scales(hinge, plate)
        self.veins(hinge, bpy.data.materials.get("Morpho | Veins") or _light_material("Veins", 0.5))
        self.velvet(hinge)


def _curve(p0, p1, p2, p3, steps):
    t = np.linspace(0, 1, steps)
    s = 1 - t
    return np.stack((s**3, 3 * s**2 * t, 3 * s * t**2, t**3), axis=-1) @ np.array((p0, p1, p2, p3))


def _down(batch, rng, center, radii, count, length, gold):
    """Two tapered, bowed segments per silk fibre. Roots follow the chitin."""
    azimuth = rng.uniform(0.025, pi - 0.025, count)
    y = rng.uniform(-0.93, 0.95, count)
    ring = np.sqrt(1 - y * y)
    p = np.stack((ring * np.cos(azimuth), y, ring * np.sin(azimuth)), axis=-1)
    roots = np.array(center) + np.array(radii) * p
    roots[:, 2] -= 0.002
    n = _unit(p / np.asarray(radii))
    length = length * rng.uniform(0.49, 1.23, (count, 1))
    flow = _unit(n * 0.76 + np.array((0, -0.95, 0.14)) + rng.normal(0, 0.18, (count, 3)))
    side = _unit(np.cross(flow, (0, 0, 1)))
    bend = rng.normal(0, 0.14, (count, 1)) * side
    points = roots[:, None, :] + length[:, None] * np.stack(
        (
            0 * flow,
            0.47 * flow + 0.17 * n + 0.22 * bend,
            flow + bend,
        ),
        axis=1,
    )
    widths = np.array((0.0017, 0.0025, 0.00023)) * rng.uniform(0.70, 1.46, (count, 1))
    coords = (
        points[:, :, None]
        + side[:, None, None] * widths[:, :, None, None] * np.array((-1, 1))[:, None]
    )
    flank = _smooth(np.abs(p[:, 0]), 0.08, 0.65)
    bright = 0.22 + 0.54 * np.clip(0.5 - 0.69 * p[:, 0] + 0.28 * y, 0, 1)
    tone = _blend(_NAVY, _MIST, 0.61 * flank)
    warmth = gold * _bell(y - 0.465, 0.27) * _smooth(np.abs(p[:, 0]), 0.22, 0.59)
    tone = _blend(tone, _BUTTER, warmth)
    tone *= (bright * rng.lognormal(-0.19, 0.26, count))[:, None]
    colors = tone[:, None] * np.array((0.08, 0.08, 0.66, 0.94, 1.25, 1.52))[:, None]
    faces = 6 * np.arange(count)[:, None, None] + np.array(((0, 1, 3, 2), (2, 3, 5, 4)))
    batch.add(coords.reshape(-1, 3), faces.reshape(-1, 4), colors.reshape(-1, 3))


def _body(root, matte):
    shell, pile = _Batch(), _Batch()
    rng = np.random.default_rng(3585)

    def spindle(position, radius, count, tint):
        a = np.linspace(-pi / 2 + 0.012, pi / 2 - 0.012, count)
        b = np.linspace(0, 2 * pi, count * 2, endpoint=False)
        y, angle = np.meshgrid(a, b, indexing="ij")
        rel = np.stack((np.cos(y) * np.cos(angle), np.sin(y), np.cos(y) * np.sin(angle)), axis=-1)
        xyz = np.array(position) + np.array(radius) * rel
        ids = np.arange(y.size).reshape(y.shape)
        nxt = np.roll(ids, -1, axis=1)
        faces = np.stack((ids[:-1], ids[1:], nxt[1:], nxt[:-1]), axis=-1)
        d = np.maximum(0, rel @ (-0.65, 0.46, 0.62))
        colors = tint * (0.44 + 0.65 * d + 0.18 * d**3)[..., None]
        shell.add(xyz.reshape(-1, 3), faces.reshape(-1, 4), colors.reshape(-1, 3))

    head = (0, 0.529, 0.038)
    spindle(head, (0.113, 0.136, 0.121), 16, _NAVY)
    spindle((0, 0.194, 0.018), (0.153, 0.309, 0.155), 20, _INK)
    _down(pile, rng, (0, 0.194, 0.018), (0.153, 0.309, 0.155), 2900, 0.084, 1)
    _down(pile, rng, head, (0.113, 0.136, 0.121), 480, 0.041, 0.32)
    # Continuous abdomen, with gently overlapping segment ridges, lateral
    # lemon stripes and an uninterrupted median dark stripe on the back.
    t, a = np.meshgrid(
        np.linspace(0, 1, 148), np.linspace(0, 2 * pi, 38, endpoint=False), indexing="ij"
    )
    thickness = 0.106 + 0.022 * np.sin(t * pi) - 0.060 * t**1.9
    band = np.cos(2 * pi * (8.35 * t + 0.042 * np.cos(2 * a)))
    thickness *= (1 - 0.043 * (1 - band)) * (0.031 + 0.969 * np.sqrt(np.clip((1 - t) / 0.09, 0, 1)))
    dx = np.cos(a) * thickness
    dz = np.sin(a) * thickness
    pos = np.stack((dx, -0.046 - 1.413 * t, dz - 0.082 * t**2), axis=-1)
    stripe = _smooth(np.abs(np.cos(a)), 0.401, 0.72)
    ground = _blend(_INK, _IVORY, 0.67 * stripe)
    ground *= (0.74 + 0.11 * band + 0.12 * np.sin(a) - 0.17 * t)[..., None]
    ids = np.arange(t.size).reshape(t.shape)
    nxt = np.roll(ids, -1, axis=1)
    quad = np.stack((ids[:-1], nxt[:-1], nxt[1:], ids[1:]), axis=-1)
    shell.add(pos.reshape(-1, 3), quad.reshape(-1, 4), ground.reshape(-1, 3))
    for j in range(8):
        t = 0.055 + 0.115 * j
        w = 0.106 + 0.022 * sin(t * pi) - 0.060 * t**1.9
        _down(pile, rng, (0, -0.046 - 1.413 * t, -0.082 * t**2), (w, 0.13, w), 105, 0.027, 0.13)
    for side in (-1, 1):
        spindle((0.082 * side, 0.563, 0.054), (0.066, 0.087, 0.079), 14, _INK)
        base = (0.048 * side, 0.623, 0.065)
        spindle(base, (0.023, 0.038, 0.026), 8, _NAVY)
        feeler = _curve(
            base,
            (0.125 * side, 1.08, 0.167),
            (0.84 * side, 1.69, 0.331),
            (0.877 * side, 1.955 + 0.033 * side, 0.321),
            85,
        )
        t = np.linspace(0, 1, len(feeler))
        club = _smooth(t, 0.78, 0.961) * _smooth(t, 1.008, 0.963)
        radius = 0.0087 + 0.0032 * (1 - t) + 0.015 * club
        tint = _blend(_NAVY, 0.35 * _BUTTER, _smooth(t, 0.949, 0.996))
        antenna = _Batch()
        antenna.tube(
            feeler - np.asarray(base),
            radius,
            tint * (0.96 + 0.059 * np.cos(69 * pi * t))[:, None],
            8,
        )
        ob = antenna.finish("Feeler", root, matte, smooth=True)
        ob.location = base
        _FEELERS.append((ob, side))
        # Two fine pale palps, tucked against the face.
        palp = _curve(
            (0.046 * side, 0.513, -0.036),
            (0.078 * side, 0.618, -0.066),
            (0.068 * side, 0.691, -0.004),
            (0.044 * side, 0.701, 0.033),
            22,
        )
        pile.tube(palp, np.linspace(0.021, 0.009, 22), _BUTTER * 0.46, 6)
        for j in range(3):
            knee = (0.211 * side, 0.479 - 0.32 * j, -0.23)
            ankle = ((0.28 + 0.047 * j) * side, 0.35 - 0.25 * j, -0.395)
            femur = _curve(
                (0.076 * side, 0.34 - 0.123 * j, -0.073),
                (0.146 * side, 0.38 - 0.16 * j, -0.106),
                knee,
                knee,
                8,
            )
            tibia = _curve(knee, knee, ankle, ankle, 7)
            tarsi = _curve(
                ankle,
                ((0.273 + 0.043 * j) * side, 0.4 - 0.354 * j, -0.386),
                ((0.3 + 0.08 * j) * side, 0.398 - 0.424 * j, -0.408),
                ((0.29 + 0.081 * j) * side, 0.351 - 0.436 * j, -0.391),
                8,
            )
            limb = np.concatenate((femur, tibia[1:], tarsi[1:]))
            pile.tube(limb, np.linspace(0.016, 0.004, len(limb)), _NAVY)
    shell.finish("Head, thorax, abdomen", root, matte, smooth=True)
    pile.finish("Down and appendages", root, matte, smooth=True)


def build():
    """Return an untransformed parent for the complete self-contained insect."""
    _HINGES.clear()
    _FOREWINGS.clear()
    _FEELERS.clear()
    root = _object("Optical reconstruction")
    skin = _light_material("Hyaline film", 0.84, (0.022, 0.026, 0.033), True)
    plate = _light_material("Structural colour", 1.09, sheen=True)
    _body(root, _light_material("Velvet", 1.06))
    for side in (-1, 1):
        for hind in (False, True):
            wing = _Wing(hind, side)
            wing.build(root, skin, plate)
            if not hind:
                _FOREWINGS[side] = wing
    return root


def forewing(side):
    """Sampling surface in its hinge's coordinates. Use +1 for the right wing."""
    return _FOREWINGS[side]


def fore_hinge(side):
    """Animated empty to which all forewing details must be parented."""
    return next(obj for obj, sign, hind in _HINGES if sign == side and not hind)


def pose(frame):
    """Two coupled fans with compliant trailing edges and a shared sweep."""
    beat, speed, _, clock = flight.action(frame - 1)
    for obj, side, _ in _HINGES:
        angle = beat + side * (2.51 * sin(2 * clock + 0.33) + 1.81 * speed)
        # A common pivot keeps the narrow dorsal overlap at each reversal.
        obj.rotation_euler.y = -side * radians(angle)
        obj.rotation_euler.z = side * radians((beat - 18) * 0.105 + 3.3 * speed)
        obj.keyframe_insert(data_path="rotation_euler", frame=frame)
    for ob, side in _FEELERS:
        ob.rotation_euler.x = radians(-2 + 4 * speed + 2.46 * sin(3 * clock + 0.74 * side))
        ob.rotation_euler.z = radians(side * (2.39 * cos(3 * clock - 0.55 * side) + 1.43 * speed))
        ob.keyframe_insert(data_path="rotation_euler", frame=frame)
    return beat, speed


def flex():
    """Bend skin, scales, veins and nap on the same elastic surface."""
    for hind in (False, True):
        group = bpy.data.node_groups.new(
            "Hind / camber" if hind else "Fore / camber", "GeometryNodeTree"
        )
        for flow in ("INPUT", "OUTPUT"):
            group.interface.new_socket(
                name="Geometry", in_out=flow, socket_type="NodeSocketGeometry"
            )

        def node(kind, x, y):
            ob = group.nodes.new(kind)
            ob.location = (x, y)
            return ob

        link = group.links.new
        src = node("NodeGroupInput", -249, 332)
        dest = node("NodeGroupOutput", 734, 325)
        position = node("GeometryNodeInputPosition", -774, 41)
        radius = node("ShaderNodeVectorMath", -563, 40)
        radius.operation = "DOT_PRODUCT"
        link(position.outputs[0], radius.inputs[0])
        link(position.outputs[0], radius.inputs[1])
        pulse = node("ShaderNodeValue", -545, -176)
        pulse.label = "Elastic lag"
        for f in range(-1, flight.PERIOD + 4):
            pulse.outputs[0].default_value = flight.action(f - 1)[2]
            pulse.outputs[0].keyframe_insert(data_path="default_value", frame=f)
        amplitude = node("ShaderNodeMath", -293, 19)
        amplitude.operation = "MULTIPLY"
        link(radius.outputs.get("Value"), amplitude.inputs[0])
        link(pulse.outputs[0], amplitude.inputs[1])
        offset = node("ShaderNodeCombineXYZ", -42, 12)
        link(amplitude.outputs[0], offset.inputs["Z"])
        set_position = node("GeometryNodeSetPosition", 291, 330)
        link(src.outputs[0], set_position.inputs["Geometry"])
        link(offset.outputs[0], set_position.inputs["Offset"])
        link(set_position.outputs[0], dest.inputs[0])
        for pivot, _, h in _HINGES:
            if hind == h:
                for ob in pivot.children:
                    modifier = ob.modifiers.new("Flexion", "NODES")
                    modifier.node_group = group
