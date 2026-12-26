"""Curve fitting through a field of individually displaced optical fibres."""

from math import radians as rad
from pathlib import Path
import sys

import numpy as np
import bpy
from mathutils import Euler, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio
import lightfields
from plumage import blend, mesh, part, smooth
from flight import track


def atmosphere(s):
    def lamp(name, loc, w, power, color):
        light = bpy.data.lights.new(name, "AREA")
        light.shape = "DISK"
        light.size = w
        light.energy = power
        light.color = color
        ob = part(name, light)
        ob.location = loc
        ob.rotation_euler = (-Vector(loc)).to_track_quat("-Z", "Y").to_euler()

    lamp("North", (-4.84, 7.45, 1.27), 4.65, 1562, (0.977, 1, 0.948))
    lamp("Halo", (-2.24, 5.6, -4.3), 3.93, 1544, (0.699, 0.829, 1))
    lamp("Silk", (5.9, 3.0, 1.8), 5.65, 107, (0.643, 0.712, 0.928))
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.072, 0.094, 0.158, 1)
    x, y = np.meshgrid(np.linspace(-10, 10, 67), np.linspace(-7, 7, 47))
    p = np.stack((x, y, 0 * x), axis=-1) * 72 * 36 / 62 / 10
    ids = np.arange(x.size).reshape(x.shape)
    f = np.stack((ids[:-1, :-1], ids[:-1, 1:], ids[1:, 1:], ids[1:, :-1]), -1).reshape(-1, 4)

    base = blend(
        np.array([0.182, 0.18, 0.26]),
        np.array([0.023, 0.021, 0.028]),
        smooth((y + 1.73 + 0.07 * x) / 4.62),
    )
    base += np.exp(-np.square((x - 1.27 - 0.66 * y) / 2.03) - np.square((y - 1.02) / 1.65))[
        ..., None
    ] * np.array((0.116, 0.135, 0.193))
    base *= 1 - 0.76 * smooth((-y - 0.65) / 3.1)[..., None]
    base = blend(base, np.array([0.012, 0.029, 0.069]), 0.86 * smooth((3.95 - x) / 7.5))
    bg = mesh("Pewter sky", p, f, base)
    bg.parent = s.camera
    bg.location = (-6.69, 0, -72)
    bg.visible_shadow = False
    bg.visible_glossy = False


def surface(x, z, t, noise, teacher, beacon=False):
    # The first golden channel teaches a travelling wave. Height errors on the
    # adjoining channels are damped after the two delayed passes of feedback.
    t = t % 300
    k = 2 * np.pi * t / 300
    k0 = 2 * np.pi * 67 / 300
    phase = 1.32 * x - 2 * k0 - k + 0.68 * z
    goal = 0.964 * np.sin(phase) + 0.29 * np.sin(2 * phase - 0.7) - 0.042 * x
    delay = abs(z) * 14 + 5 * x
    settle = smooth((t - 79 - delay) / 87) * (1 - smooth((t - 226) / 57))
    residual = (
        0.38 * np.cos(1.49 * z - 3.03 * x + 2 * k0 + k)
        + 0.235 * np.sin(3 * z + x + 3 * k0 + 2 * k)
        + noise * 0.046
    )
    pulse = 2 * k - 1.84 * x - abs(z) * 3.31
    lift = (0.5 + 0.5 * np.cos(pulse - 0.53)) ** 4
    rise = lift * (0.59 + 0.073 * noise) * smooth(t / 32) * (1 - smooth((t - 234) / 62))
    height = goal + 0.299 + 0.44 * rise if teacher else goal + residual * (1 - 0.86 * settle) + rise
    radius = np.hypot(x, z)
    cleared = smooth((t - 32) / 36) * (1 - smooth((t - 88) / 48))
    dome = np.exp(-(radius**2) / 0.08)
    height += cleared * (0.42 * dome + 0.15 * np.exp(-(radius**2) / 0.021))
    # The lens fills the frame at the apex of the dive. Its neighbours
    # echo the same signal as the camera pulls out above the field.
    ripple = smooth((t - 92) / 23) * (1 - smooth((t - 179) / 62))
    front = 0.021 + (t - 110) * 0.021
    step = radius - front
    echo = 0.291 * np.cos(6.02 * step) * np.exp(-0.91 * step**2) + 0.231 * np.cos(
        9.11 * step + 0.55
    ) * np.exp(-0.64 * (step + 0.63) ** 2)
    level = 0.063 * np.sin(3.1 * z + x + 3 * k0 + 2 * k) + 0.046 * np.cos(
        2.6 * x - 1.42 * z + 2 * k
    )
    scattered = (
        0.173 * np.exp(-(((step + 0.04) / 0.24) ** 2)) * (0.47 + 0.32 * noise) + 0.02 * noise
    )
    height = (1 - ripple) * height + ripple * (level + echo + scattered)
    height -= smooth((abs(z) - 2.21) / 0.81) * (1 - ripple) * 1.72
    if beacon:
        height += 0.089 * smooth((t - 55) / 16) + 0.129 * smooth((t - 89) / 13)
        height -= (0.089 + 0.129) * smooth((t - 117) / 15)
    return np.stack((x, height, z), -1)


def field():
    nx, nz = 259, 177
    space = 0.04
    u, v = np.meshgrid(np.arange(nx), np.arange(nz))
    x = (u - 0.5 * (nx - 1)) * space
    z = (v - 0.5 * (nz - 1)) * space
    rng = np.random.default_rng(92)
    noise = rng.normal(size=x.shape)
    i = np.where(z < 0, 0, 1)
    i[np.abs(z) < 0.139] = 2
    i[np.abs(z) > 1.218] = 3
    i[np.abs(z) > 1.8] = 0
    names = ["Azur", "Silica", "Lesson", "Cobalt"]
    tones = [(0.126, 0.377, 0.69), (0.459, 0.712, 1.0), (1, 0.71, 0.024), (0.023, 0.089, 0.246)]
    marks = range(-5, 306, 5)
    for j, (name, tone) in enumerate(zip(names, tones)):
        select = (i == j) & ((u != nx // 2) | (v != nz // 2))
        p = lightfields.source(name, tone, 1.37, space * 0.395)
        if j == 2:
            hero = lightfields.beacon(p)
        values = [surface(x[select], z[select], t, noise[select], j == 2) for t in marks]
        holder = lightfields.pins(name, values[1], p)
        lightfields.oscillate(holder, marks, values)

    return hero


def pose(cam, hero):
    cam.rotation_mode = "QUATERNION"
    cam.data.shift_x = -0.16
    for t in range(-2, 304):

        def rail(*marks):
            return track(t, *marks)

        log_keys = [
            (0, 6),
            (24, 4.48),
            (43, 5.38),
            (59, 3.96),
            (68, 1.55),
            (82, 0.447),
            (91, 0.156),
            (95, 0.105),
            (103, 0.019),
            (110, 0.095),
            (120, 1.07),
            (133, 5.97),
            (153, 9.36),
            (174, 9.79),
            (193, 6.72),
            (220, 4.67),
            (253, 3.28),
            (277, 5.33),
        ]
        d = np.exp(rail(*[(a, np.log(b)) for a, b in log_keys]))
        rx = rail(
            (0, -47),
            (22, -54),
            (40, -67),
            (55, -59),
            (62, -41),
            (70, -17),
            (77, -21),
            (90, -60),
            (100, -90),
            (120, -90),
            (154, -86),
            (179, -70),
            (192, -54),
            (222, -47),
            (267, -26),
        )
        ry = rail(
            (0, -33),
            (41, -52),
            (68, -14),
            (98, 0),
            (138, 0),
            (163, -6),
            (183, 4),
            (211, 13),
            (257, -49),
        )
        rz = rail(
            (0, -25),
            (40, 8),
            (64, 3),
            (79, -7),
            (114, 5),
            (157, 7),
            (182, 2),
            (218, -12),
            (265, -21),
        )
        q = Euler((rad(rx), rad(ry), rad(rz)), "ZXY").to_quaternion()
        tx = rail(
            (0, 0.9),
            (29, 1.47),
            (51, 0.29),
            (64, 0),
            (162, 0),
            (208, -0.74),
            (234, 0.03),
            (257, 0.83),
            (275, 1.13),
        )
        tz = rail((0, 0), (33, -0.02), (60, 0), (151, 0), (187, -0.132), (220, 0.06), (275, -0.18))
        aim = rail(
            (0, 0.641),
            (25, 0.043),
            (42, 0.154),
            (55, -0.049),
            (63, -0.063),
            (72, -0.042),
            (87, 0.005),
            (94, 0.0026),
            (107, 0.0001),
            (113, 0),
            (124, -0.012),
            (162, 0.0),
            (186, -0.16),
            (224, 0.04),
            (261, -0.02),
            (278, 0.184),
        )
        ypin = surface(0.0, 0.0, t, 0.0, True, True)[1]
        studio.key(hero, t + 1, location=(0, ypin, 0))
        lock = studio.curve(t, 36, 64) * (1 - studio.curve(t, 118, 142))
        ty = (1 - lock) * surface(tx, tz, t, 0.0, True)[1] + lock * ypin + aim
        target = Vector((tx, ty, tz))
        studio.key(cam, t + 1, location=target + q @ Vector((0, 0, d)), rotation_quaternion=q)
        factor = 0.119 + 0.881 * studio.curve(d, 0.23, 1.17)
        studio.key(cam.data, t + 1, lens=62 * factor, sensor_width=36 * factor)
        aperture = (
            0.066 + 1.042 / d + 0.19 * studio.curve(t, 17, 42) * (1 - studio.curve(t, 136, 200))
        )
        studio.key(
            cam.data.dof, t + 1, focus_distance=d - aim * 0.24 * (1 - lock), aperture_fstop=aperture
        )


def run(cfg):
    cfg.out = cfg.out.resolve()
    cfg.out.mkdir(parents=True, exist_ok=True)
    scene = studio.configure(cfg)
    scene.name = "Login AI   /   Training"
    scene.cycles.max_bounces = 2
    scene.cycles.filter_width = 1.62
    atmosphere(scene)
    hero = field()
    lightfields.response()
    pose(scene.camera, hero)
    scene.frame_set(1)
    studio.output(
        cfg,
        scene,
        [
            (0, "Find the reference"),
            (36, "Follow the gold"),
            (64, "First response"),
            (83, "Isolate the fibre"),
            (103, "One to many"),
            (136, "Reinforcement"),
            (171, "Repeat the pattern"),
            (220, "Return to the field"),
        ],
    )


if __name__ == "__main__":
    run(studio.options())
