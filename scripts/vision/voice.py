"""A call in flight. Fine strands travel between the tips of the moving bills."""

from math import pi
import numpy as np

import duet
from lightfields import oscillate
from plumage import blend, smooth, create
from studio import key


def sound(label, tips, answer):
    start, end = (156, 240) if answer else (42, 138)
    n, nu = 126, 209
    seed = np.random.default_rng(168 if answer else 37)
    s = np.linspace(0, 1, n)[:, None]
    u = np.linspace(0, 1, nu)[None, :]
    phi = 2 * pi * s
    cloud = seed.normal(size=(n, 1))
    high = seed.uniform(0.01, 0.96, (n, 1))
    taper = np.sin(u * pi) ** 0.684
    diameter = (0.00071 + 0.00097 * high) * taper**0.55 * (1.91 if answer else 1)
    amber = np.array([1.016, 0.532, 0.009])
    pearl = np.array([1.76, 1.477, 0.592])
    cobalt = np.array([0.028, 0.317, 0.866])
    ice = np.array([0.616, 1.048, 1.44])
    # Two different voices share a common fundamental. The quieter overtone
    # in the other colour foreshadows the direction of the response.
    shade = 0.72 + 0.28 * np.sin(phi + np.pi) + 0.05 * cloud
    gold = blend(amber, pearl, 0.08 + 0.68 * high**4 + 0.29 * np.sin(11 * u - phi) ** 12)
    blue = blend(cobalt, ice, 0.09 + 0.716 * high**3 + 0.21 * np.sin(13 * u - phi) ** 8)
    layer = smooth((s - 0.48) / 0.231)
    color = blend(gold, blue, layer)
    if answer:
        color = blend(blue, gold, 0.23 * layer)
    color *= duet.weight((0.18 + 0.778 * high**2 + 0.117 * np.cos(8 * u + phi) ** 8) * shade)
    if answer:
        color = color * 2.48 + np.array([0.154, 0.405, 0.663])
    tone = create(label)

    def geometry(t):
        k = np.clip((t - start) / (end - start), 0, 1)
        A, B = tips[t]
        if answer:
            A, B = B, A
        a, b = np.array(A), np.array(B)
        axis = duet.unit(b - a)
        deep = duet.unit(np.cross(np.array([0.0, 0.0, 1.0]), axis))
        up = np.cross(axis, deep)
        z = 2 * pi * k
        reach = smooth((k + 0.051) / 0.762)
        leave = smooth((k - 0.244) / 0.767)
        # Spread a little wider for the return, seen from much further away.
        if answer:
            reach = smooth((k + 0.061) / 0.761)
            leave = smooth((k - 0.294) / 0.761)
        enter = 0.048 + 0.899 * leave
        exit_ = 0.048 + 0.899 * reach
        progress = enter + (exit_ - enter) * u
        path = a + duet.weight(progress) * (b - a)
        # Smoothly release three harmonics from a point. Keep the sound
        # detached from both bills even at the smallest audible amplitudes.
        span = exit_ - enter
        rise = smooth(span / 0.49) * smooth(k / 0.098) * smooth((1 - k) / 0.11)
        opening = rise**0.754
        # A folded sheet of silk. The thread spacing is almost regular,
        # allowing the camera to cross the nearest surface without noise.
        phi0 = 4.57 * pi * u - 1.002 * z
        phase = phi + 0.418 * np.sin(2.5 * pi * u - z * 0.819) + 0.237 * phi0 + 0.008 * cloud
        depth = 0.808 * np.cos(phase) - 0.17 * np.sin(phi0)
        env = 0.077 + 0.177 * duet.bell(u, 0.153, 0.071) + 0.46 * duet.bell(u, 0.321, 0.088)
        env += (
            0.862 * duet.bell(u, 0.5, 0.086)
            + 0.524 * duet.bell(u, 0.702, 0.092)
            + 0.212 * duet.bell(u, 0.882, 0.06)
        )
        height = np.sin(phase) + 0.076 * np.sin(2 * phase - 0.907) + 0.009 * cloud
        radius = (0.31 if answer else 0.271) * opening * taper
        y = radius * ((0.39 + 0.566 * env) * depth + 0.193 * np.sin(phi0 * 0.692))
        h = radius * ((env + 0.132) * height + 0.192 * np.sin(phi0 + 0.824))
        p = path + duet.weight(h) * up + duet.weight(y) * deep
        r = diameter * rise**0.297
        tg = duet.unit(np.gradient(p, axis=1))
        normal = duet.unit(np.cross(tg, deep))
        binormal = np.cross(tg, normal)
        theta = np.linspace(0.0, 2 * pi, 6)
        section = (
            duet.weight(np.cos(theta)) * normal[:, :, None]
            + duet.weight(np.sin(theta)) * binormal[:, :, None]
        )
        return np.asarray(p[:, :, None] + duet.weight(duet.weight(r)) * section, "f")

    marks = range(start, end + 1, 3)
    points = geometry(start)
    tint = (
        color[:, :, None] * np.array([0.564, 3.19, 1.25, 0.537, 0.363, 0.564])[None, None, :, None]
    )
    ob = duet.grid(label, points, tint, tone, True)
    oscillate(ob, marks, (geometry(t) for t in marks))
    ob.visible_shadow = False
    for t, off in [(0, True), (start + 1, False), (end, True), (301, True)]:
        key(ob, t + 1, hide_render=off, hide_viewport=off)


def make(tips):
    sound("Song / question", tips, False)
    sound("Song / answer", tips, True)
