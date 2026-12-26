"""Rebuild the Login AI film from source in a fresh, headless Blender 5.2 process."""

from math import radians as rad, sin, cos
from pathlib import Path
import sys

import bpy
from mathutils import Vector, Euler

sys.path.insert(0, str(Path(__file__).resolve().parent))
import flight
import spectrum
import butterfly
import plumage
from studio import configure, curve, key, options, output, studio


def animate(s, sky, insect):
    """Bank over the head, then match the right forewing during the slow exposure."""
    stand = studio()
    camera = s.camera
    camera.rotation_mode = "QUATERNION"
    hinge = butterfly.fore_hinge(1)
    wing = butterfly.forewing(1)
    shift, shift_y = -0.161, -0.009
    camera.data.shift_x, camera.data.shift_y = shift, shift_y
    for frame in range(-1, flight.PERIOD + 4):
        s.frame_set(frame)
        t = frame - 1
        beat, speed = butterfly.pose(frame)
        _, _, bend, phase = flight.action(t)

        def rail(*keys):
            return flight.track(t, *keys)

        def quat(x, y, z):
            return Euler(tuple(map(rad, (x, y, z)))).to_quaternion()

        # The large softbox turns slowly, so that the gradient passes behind
        # the specimen as we fall back, bank, and catch up with it again.
        pan = rail((5, 0.13), (39, -0.72), (86, 1), (153, -0.5), (247, 0.62), (282, 0.38))
        key(
            sky,
            frame,
            location=(
                72 * 36 / 62 * shift - 4.1 * pan,
                72 * 36 / 62 * shift_y + 2.27 * sin(phase * 2),
                -72,
            ),
            rotation_euler=(0, 0, rad(8.7 * sin(phase))),
        )
        key(
            insect,
            frame,
            location=(1.93 * sin(phase * 2 + 0.5), 4.1 * sin(phase - 0.81), 0.76 * cos(phase * 3)),
            rotation_euler=tuple(map(rad, flight.body(t))),
        )
        key(
            stand,
            frame,
            location=insect.location.copy(),
            rotation_euler=(
                rad(5.88 * cos(phase)),
                rad(17.43 * sin(phase + 0.61)),
                rad(-23 + 21 * sin(2 * phase)),
            ),
        )
        bpy.context.view_layer.update()
        world = insect.matrix_world
        # The shoulder rig arcs past the animal. The angle is measured from
        # the normal of a level pair of wings. Positive pitch shows the head.
        pitch = rail(
            (1, -24),
            (28, -48),
            (53, -23),
            (73, 24),
            (90, 45),
            (119, 17),
            (146, -8),
            (250, -11),
            (274, -3),
            (290, -9),
        )
        bank = rail((8, -9), (31, 17), (62, 3), (88, -6), (125, 5), (168, 7), (277, 5))
        heading = rail(
            (7, 22),
            (34, 55),
            (54, 22),
            (79, -39),
            (95, -26),
            (127, 8),
            (160, 18),
            (246, 23),
            (280, 3),
            (292, 8),
        )
        q0 = (
            world.to_quaternion()
            @ quat(pitch + 5.3 * speed, bank + 2.3 * sin(phase), heading).inverted()
        )
        # Keep each landmark in the same optical register as its wing.
        # The shutter has time to close before we leave the macro track.
        close = curve(t, 119, 165) * (1 - curve(t, 261, 298))
        arc = curve(t, 133, 271)
        local = hinge.matrix_world.copy()
        q1 = local.to_quaternion() @ quat(-21 + 23 * arc, -9 + 18 * arc, 7 + 21 * arc).inverted()
        q = q0.slerp(q1, close)
        hot = Vector(wing.surface(0.488 + 0.237 * arc, 4.97 - 1.88 * arc))
        hot.z += 0.013 + bend * hot.length_squared
        target = (world @ Vector((0, 0.063, 0.184))).lerp(local @ hot, close)
        distance = rail(
            (4, 19.8),
            (32, 26.9),
            (47, 21.44),
            (60, 16.93),
            (80, 10.64),
            (90, 10.35),
            (108, 23.25),
            (118, 26.64),
            (137, 16.18),
            (158, 8.14),
            (179, 6.26),
            (212, 5.21),
            (250, 4.54),
            (264, 5.31),
            (277, 9.24),
            (296, 20.15),
        )
        cx = rail(
            (4, 0.643),
            (33, 0.717),
            (57, 0.617),
            (79, 0.665),
            (95, 0.608),
            (117, 0.69),
            (141, 0.607),
            (163, 0.582),
            (226, 0.603),
            (262, 0.633),
            (281, 0.665),
        )
        cy = rail(
            (3, 0.51),
            (19, 0.54),
            (34, 0.437),
            (46, 0.528),
            (70, 0.52),
            (89, 0.54),
            (111, 0.45),
            (135, 0.519),
            (177, 0.53),
            (235, 0.482),
            (260, 0.465),
            (283, 0.547),
        )
        # The two strokes have different timing. The body gains height
        # just after the power stroke, while the camera lags slightly.
        cx += 0.012 * speed * (1 - close)
        cy += (0.00093 * (beat - 15) + 0.018 * speed) * (1 - close)
        target += (
            q @ Vector((0.5 - shift - cx, (cy - 0.5) * 0.5625 - shift_y, 0)) * distance * 36 / 62
        )
        key(camera, frame, location=target + q @ Vector((0, 0, distance)), rotation_quaternion=q)
        offset = (0.08 + 0.012 * beat) * (1 - close)
        # Closing the iris brings the full depth of the wing into register
        # for the transmitted light. Open again on the bank past the lens.
        reading = curve(t, 140, 178) * (1 - curve(t, 252, 290))
        key(
            camera.data.dof,
            frame,
            focus_distance=distance - offset,
            aperture_fstop=0.131 + 0.227 * close + reading * 9.25 / distance,
        )
    s.frame_set(1)


def run(cfg):
    cfg.out = cfg.out.resolve()
    cfg.out.mkdir(parents=True, exist_ok=True)
    s = configure(cfg)
    field = plumage.sky(s.camera)
    insect = butterfly.build()
    animate(s, field, insect)
    butterfly.flex()
    spectrum.install()
    output(
        cfg,
        s,
        [
            (0, "In flight"),
            (32, "Wide"),
            (81, "Pass the lens"),
            (118, "Bank"),
            (156, "Lock to the forewing"),
            (166, "Transmitted light"),
            (222, "Slow exposure"),
            (264, "Release"),
        ],
    )


if __name__ == "__main__":
    run(options())
