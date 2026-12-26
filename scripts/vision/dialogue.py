"""Login AI / from a voice to a reply. A single ten-second tracking shot."""

from math import sin, pi, log, exp, radians
from pathlib import Path
import sys
from mathutils import Euler, Vector

sys.path.insert(0, str(Path(__file__).resolve().parent))
import studio
import voice
import duet
import songflight
from flight import track


def camera(s, sky, t, bills, eyes):
    def rail(*marks):
        return track(t, *marks)

    width = exp(
        rail(
            *[
                (k, log(v))
                for k, v in [
                    (0, 15.72),
                    (19, 16.2),
                    (37, 7.12),
                    (54, 3.61),
                    (67, 2.88),
                    (80, 2.08),
                    (99, 0.648),
                    (114, 1.54),
                    (131, 2.53),
                    (148, 2.86),
                    (162, 3.53),
                    (185, 7.18),
                    (210, 9.37),
                    (232, 11.85),
                    (265, 16.32),
                ]
            ]
        )
    )
    d = width * 62 / 36
    ax = rail((0, 2), (43, -3.21), (72, 7), (109, -12), (157, -1), (198, 4.15), (260, -2.57))
    az = rail(
        (0, -2), (29, 5), (49, 9), (68, 4), (100, -36), (123, -11), (151, 5), (207, -4), (256, -8)
    )
    roll = rail((0, -3), (41, 1.95), (72, -5), (103, 18), (135, 2), (162, -6), (199, 2), (266, -4))
    q = Euler(tuple(radians(v) for v in (90 + ax, roll, az)), "ZXY").to_quaternion()
    # A close side profile, a pass through the voiced air, then a point of
    # focus on the other bird just before her beak opens.
    mid = (bills[0] + bills[1]) * 0.5
    mid.z -= 0.31
    at = rail(
        (0, 0.5),
        (19, 0.45),
        (50, 0),
        (61, 0.048),
        (74, 0.261),
        (88, 0.456),
        (99, 0.643),
        (112, 0.839),
        (128, 0.943),
        (150, 1),
        (184, 0.685),
        (207, 0.564),
        (242, 0.47),
        (272, 0.523),
    )
    target = bills[0].lerp(bills[1], at)
    target = target.lerp(eyes[0], rail((0, 0), (25, 0), (50, 0.63), (58, 0.51), (73, 0), (125, 0)))
    target = target.lerp(eyes[1], rail((0, 0), (118, 0), (145, 0.81), (161, 0.768), (187, 0)))
    wide = rail((0, 1), (23, 1), (47, 0), (164, 0), (216, 1), (270, 1))
    target = target.lerp(mid, wide)
    sy = rail(
        (0, -0.014),
        (51, 0.024),
        (89, 0.008),
        (100, 0.031),
        (117, 0.003),
        (148, 0.041),
        (202, 0.007),
        (228, -0.036),
        (268, -0.015),
    )
    # Frame the first lobe as it opens. Let the second voice approach from
    # the right without cropping her eye in a narrow landscape viewport.
    lead = rail(
        (0, 0),
        (38, 0),
        (51, 0.041),
        (60, 0.093),
        (68, 0.056),
        (77, 0.041),
        (90, 0),
        (121, 0),
        (146, -0.072),
        (157, -0.046),
        (169, 0),
        (187, 0.049),
        (207, 0.03),
        (239, 0),
    )
    target += q @ Vector(((0.052 * wide + lead) * width, sy * width, 0))
    f = t + 1
    cam = s.camera
    studio.key(cam, f, location=target + q @ Vector((0, 0, d)), rotation_quaternion=q)
    macro = rail((0, 0), (79, 0), (101, 1), (126, 0), (210, 0))
    studio.key(
        cam.data.dof,
        f,
        focus_distance=d - 0.36 * wide - 0.157 * macro,
        aperture_fstop=(0.087 + 1.66 / d) * (1 - 0.309 * macro),
    )
    haze = sky.data.materials[0].node_tree.nodes["Emission"].inputs[1]
    studio.key(
        haze,
        f,
        default_value=rail(
            (0, 1), (37, 1), (78, 0.49), (101, 0.315), (126, 0.62), (150, 1), (195, 0.494), (254, 1)
        ),
    )
    k = 2 * pi * t / 300 + 3.812
    studio.key(
        sky,
        f,
        location=(72 * 36 / 62 * cam.data.shift_x - 2.7 * sin(k), 1.57 * sin(2 * k), -72),
        rotation_euler=(0, 0, radians(5.23 * sin(k))),
    )


def run(cfg):
    cfg.out = cfg.out.resolve()
    cfg.out.mkdir(parents=True, exist_ok=True)
    s = studio.configure(cfg)
    s.name = "Login AI   /   Conversation"
    s.camera.rotation_mode = "QUATERNION"
    s.camera.data.shift_x = -0.17
    birds, sky = duet.pair(s)
    for b in birds:
        songflight.rig(b)
    tips = {}
    for t in range(-2, 304):
        bills, eyes = zip(*(songflight.animate(b, t) for b in birds))
        tips[t] = bills
        camera(s, sky, t, bills, eyes)
    voice.make(tips)
    s.frame_set(1)
    studio.output(
        cfg,
        s,
        [
            (0, "Two voices"),
            (30, "Address"),
            (52, "First note"),
            (80, "Wavefront"),
            (107, "Inside the sound"),
            (142, "Attention"),
            (164, "Reply"),
            (211, "Unison"),
        ],
    )


if __name__ == "__main__":
    run(studio.options())
