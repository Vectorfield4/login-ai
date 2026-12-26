"""Flight feathers over the imported wing. All distances are in model space."""

from math import pi

import numpy as np

from duet import grid, weight, strands, unit, ramp, bell, surface
from plumage import blend

# Orthogonal span, chord and surface normal fitted to the imported right wing.
N = unit(np.array([1.0, 0.295, -0.69]))
C = unit(np.array([0.69, 0.0, 1.0]))
S = np.cross(C, N)
UZ = np.array(
    [
        [1.227, 0.577],
        [1.189, 0.498],
        [1.139, 0.417],
        [1.070, 0.336],
        [0.999, 0.267],
        [0.916, 0.194],
        [0.828, 0.139],
        [0.747, 0.077],
        [0.659, 0.024],
        [0.574, -0.017],
        [0.492, -0.048],
        [0.408, -0.085],
        [0.346, -0.097],
        [0.284, -0.089],
        [0.235, -0.071],
    ]
)
STEEL = np.array([0.019, 0.047, 0.113])
FOG = np.array([0.311, 0.495, 0.736])
AZURE = np.array([0.022, 0.146, 0.328])
ICE = np.array([0.628, 0.766, 0.903])


def undercoat(vertices):
    # Tuck the mesh under the individual quills. The original front edge,
    # shoulder and humeral junction give the vanes their attachment surface.
    v = vertices.copy()
    front = np.where(v[:, 1] < 0, -1.0, 1.0)
    right = v.copy()
    right[:, 1] *= front
    slant = ramp(right[:, 1], 0.217, 0.532)
    u, w, h = right @ S, right @ C, right @ N
    u -= slant * 0.078
    w = (1 - slant * 0.193) * w + slant * 0.193 * 0.32
    h += (-0.034 - h) * slant * 0.87
    layers = weight(u) * S + weight(w) * C + weight(h) * N
    layers[:, 1] *= front
    v = layers
    x, y, z = v.T
    tips = ramp(x, -0.278, -0.501) * ramp(z, -0.247, -0.439)
    v[:, 0] += tips * 0.048
    v[:, 2] += tips * (0.032 - 0.221 * (z - x))
    v[:, 1] *= 1 - tips * 0.229
    # Feet fold back in a sustained hover.
    claw = ramp(x, -0.051, 0.047) * ramp(z, -0.133, -0.225)
    v[:, 0] -= claw * (0.035 + 0.46 * (x - 0.085))
    v[:, 1] *= 1 - claw * 0.38
    v[:, 2] += claw * (0.013 - 0.319 * (z + 0.18))
    return np.asarray(v, "f")


def vanes(bird, label, plane, base, end, width, kind, mat, depth, seed):
    """Grow each rachis and two interlocking vanes in one curved local frame."""
    long = kind in ("primary", "tail")
    n = len(base)
    u = np.linspace(0, 1, n)[:, None, None]
    delta = end - base
    axis = unit(delta)
    across = np.stack((-axis[:, 1], axis[:, 0]), 1)
    random = bird.rng
    phase = random.uniform(0, 2 * pi, size=(n, 1, 1))
    dx = random.uniform(-0.35, 0.35, size=(n, 1, 1))
    W = width[:, None, None]

    def at(t, q):
        g = 1 - (1 - t) ** 1.27
        h = np.sin(pi * g)
        if kind == "tail":
            tilt = 0.115
        elif long:
            tilt = 0.307
        else:
            tilt = 0.17
        taper = (1 - t ** (2.81 if long else 3.65)) ** (0.365 if long else 0.566)
        taper *= 0.12 + 0.88 * ramp(t, -0.04, 0.345)
        taper = taper * (1 + 0.019 * np.cos(19 * t + phase) + 0.009 * np.sin(85 * t + phase))
        taper *= 1 - abs(q) * 0.218 * bell(t, 0.771 + 0.113 * np.sin(phase), 0.0064)
        width = W * taper
        r = q * (1 - tilt * np.sign(q))
        bend = h * W * (0.56 + 0.44 * u + dx)
        uv = (
            base[:, None, None]
            + delta[:, None, None] * weight(t)
            + across[:, None, None] * weight(bend + width * r)
        )
        # Vane pitch exposes a narrow silver facet beside each darker vane.
        y = depth[:, None, None] + width * (
            0.184 * q - 0.112 * q * q + 0.038 * np.cos(2.5 * q + phase) + 0.039 * bell(q, 0, 0.074)
        )
        y += h * (0.008 if long else 0.003) * np.sign(depth[0] + 0.032)
        pos = weight(uv[..., 0]) * plane[0] + weight(uv[..., 1]) * plane[1] + weight(y) * plane[2]
        if kind == "primary":
            basecolor = blend(
                STEEL, FOG, 0.09 + 0.237 * t + 0.18 * bell(q, 0.751, 0.28) + 0.052 * np.sin(phase)
            )
            color = blend(basecolor, AZURE, 0.46 * bell(q, -0.787, 0.24) + 0.07 * np.sin(4 * t))
            color = blend(
                color, ICE, 0.37 * ramp(t, 0.811, 1.022) + 0.235 * bell(abs(q), 0.965, 0.14)
            )
        elif kind == "tail":
            color = blend(STEEL, AZURE, 0.426 + 0.38 * bell(q, -0.304, 0.42))
            color = blend(color, FOG, 0.132 + 0.31 * bell(q, 0.77, 0.148))
            color = blend(color, ICE, 0.418 * ramp(t, 0.886, 1.045))
        else:
            color = blend(
                AZURE,
                FOG,
                0.153 + 0.196 * seed + 0.099 * np.sin(phase) + 0.23 * bell(q, 0.687, 0.264),
            )
            color = blend(color, ICE, (0.39 + 0.139 * seed) * ramp(t, 0.75, 1.065))
        dark = 0.897 - 0.36 * bell(q, 0, 0.091) - 0.244 * bell(abs(q), 1, 0.063)
        dark = dark * (0.84 + 0.16 * np.tanh(8 * q) + 0.089 * np.cos(phase + 3 * t))
        color = color * weight(dark * (0.56 + 0.4 * ramp(t, 0.053, 0.66)))
        if kind != "tail" and plane[0, 1] * bird.sign > 0:
            color *= 0.406
        return pos, color

    nu, nq = (81, 23) if long else (29, 13)
    t, q = np.meshgrid(np.linspace(0.0, 0.9999, nu), np.linspace(-1, 1, nq), indexing="ij")
    p, col = at(t[None], q[None])
    grid(bird.name + label, p, col, mat)
    mid = nq // 2
    stroke = p[:, :, mid, :] + plane[2] * 0.00034
    strands(
        bird.name + label + " / rachis",
        stroke,
        col[:, :, mid] * 1.56 + FOG * 0.13,
        (0.0018 if long else 0.000905) * (1 - 0.93 * t[:, 0]),
        mat,
    )
    # The individual barb tips project past the silhouette of the vane.
    count = 115 if long else 33
    root = random.uniform(0.114, 0.961, (n, count * 2, 1))
    root.sort(axis=1)
    di = np.tile(np.array([-1, 1]), count)[None, :, None]
    offset = random.uniform(0.012, 0.491, (n, count * 2, 1))
    spread = random.normal(1.04, 0.033, (n, count * 2, 1))
    f = np.linspace(0, 1, 4)
    q = di * (offset + f * (spread - offset))
    t = np.minimum(
        0.9999, root + (0.117 + 0.064 * np.sin(phase)) * (1 - (1 - f) ** 1.6) * (1 - root**3)
    )
    p, col = at(t, q)
    p += plane[2] * weight(0.00066 * f)
    col *= weight(random.uniform(0.684, 1.486, (n, count * 2, 1)))
    strands(
        bird.name + label + " / barbs",
        p,
        col,
        np.array([0.000267, 0.000492, 0.000359, 0.000034]) * (1 if long else 0.74),
        mat,
    )


def cover(bird):
    rng = bird.rng
    film = surface(bird.name + "Silvery flight", 0.645, 0.113, 0.27)
    shader = film.node_tree.nodes["Principled BSDF"]
    shader.inputs["Sheen Weight"].default_value = 0.052
    shader.inputs["Sheen Roughness"].default_value = 0.49
    # Soften the grazing highlight where the farther wing passes behind
    # the head. A full white rim here can read as an extension of the bill.
    distant = surface(bird.name + "Far wing", 0.78, 0.008, 0.39)
    shade = distant.node_tree.nodes["Principled BSDF"]
    shade.inputs["IOR"].default_value = 1.08
    for side in (-1, 1):
        vane = distant if side * bird.sign > 0 else film
        axes = np.stack((S, C, N)) * np.array([1, side, 1])
        label = "Port / " if side < 0 else "Starboard / "

        def roots(k):
            return np.column_stack(
                (0.164 + 0.319 * (1 - k) ** 0.812, 0.201 + 0.224 * (1 - k) ** 0.851)
            )

        k = np.linspace(0, 1, len(UZ))
        width = 0.058 + 0.019 * np.sin(pi * k) - 0.009 * k
        vanes(
            bird,
            label + "Primaries",
            axes,
            roots(k),
            UZ,
            width,
            "primary",
            vane,
            -0.022 - 0.014 * k,
            0,
        )
        for sign in (-1, 1):
            for m, (reach, count, width) in enumerate(
                [
                    (0.58, 18, 0.036),
                    (0.41, 18, 0.032),
                    (0.23, 20, 0.026),
                    (0.092, 21, 0.024),
                    (-0.017, 20, 0.022),
                ]
            ):
                q = np.linspace(0.0, 1.0, count) + rng.uniform(-0.021, 0.021, count)
                q = np.clip(q, 0, 1)
                tips = np.stack([np.interp(q, k, UZ[:, i]) for i in (0, 1)], axis=-1)
                p = roots(q)
                p0 = blend(p, np.array([0.136, 0.213]), 0.491 + 0.08 * m + q * 0.037)
                p0[:, 0] -= m * 0.014
                p1 = p + (tips - p) * weight(reach + rng.normal(0, 0.019, len(q)))
                p1[:, 1] += 0.025 * np.sin(pi * q) + 0.027 * (1 - q)
                p1[:, 0] -= 0.016 * m
                p1[:, 1] -= 0.023 * q * m
                depth = (-0.024 + sign * (0.026 + 0.006 * m)) + 0.009 * np.cos(q * 2.01)
                vanes(
                    bird,
                    label + "Coverts",
                    axes,
                    p0,
                    p1,
                    width * (0.862 + 0.218 * np.sin(pi * q)),
                    "covert",
                    vane,
                    depth,
                    m / 5,
                )
    s = np.linspace(-1, 1, 10)
    a = unit(np.array([-0.71, 0, -0.694]))
    axes = np.stack((a, [0.0, 1, 0], np.cross(a, [0.0, 1, 0])))
    start = np.stack((0.272 + 0.053 * s * s, 0.044 * s), -1)
    last = np.stack((0.983 - 0.074 * s * s + 0.031 * np.cos(s * 2 * pi), 0.184 * s), -1)
    for j in [-1, 0, 1]:
        phi = 0.58 * j
        n, r = axes[1:]
        fan = np.stack((a, n * np.cos(phi) + r * np.sin(phi), r * np.cos(phi) - n * np.sin(phi)))
        vanes(
            bird,
            "Tail coverts",
            fan,
            start,
            last * (0.92 - 0.065 * abs(j)),
            0.049 - 0.003 * s * s,
            "tail",
            film,
            0.028 * j + 0.024 * s**2,
            0,
        )
    for side in (-1, 1):
        vanes(
            bird,
            "Steering feathers",
            axes,
            start,
            last,
            0.043 - 0.003 * s * s,
            "tail",
            film,
            0.015 * side + 0.102 * s**2,
            0,
        )
