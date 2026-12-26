"""A second camera gate for the hummingbird shot. Reuses the complete saved rig."""

from pathlib import Path
import sys

import bpy

sys.path.insert(0, str(Path(__file__).resolve().parent))
from flight import track
import studio


def compose(scene, t):
    # Move through the same space as the original camera. Keep both eyes in
    # frame on the wide, then follow the first beak, the sound and the reply.
    def rail(*points):
        return track(t, *points)

    width = rail(
        (0, 0.697),
        (19, 0.72),
        (36, 0.892),
        (53, 0.646),
        (69, 0.57),
        (94, 0.478),
        (114, 0.528),
        (145, 0.687),
        (165, 0.726),
        (186, 0.957),
        (206, 0.899),
        (240, 0.732),
        (269, 0.665),
    )
    center = rail(
        (0, 0.626),
        (19, 0.638),
        (36, 0.643),
        (52, 0.685),
        (69, 0.636),
        (98, 0.644),
        (116, 0.628),
        (143, 0.65),
        (167, 0.649),
        (196, 0.556),
        (224, 0.582),
        (262, 0.614),
    )
    horizon = rail(
        (0, 0.3),
        (33, 0.31),
        (53, 0.288),
        (72, 0.325),
        (105, 0.337),
        (130, 0.297),
        (150, 0.285),
        (184, 0.317),
        (229, 0.298),
        (266, 0.31),
    )
    studio.key(
        scene.camera.data,
        1 + t * 2,
        sensor_width=36 * width,
        shift_x=(center - 0.67) / width,
        shift_y=(horizon - 0.5) * 2,
    )


def render(cfg):
    s = bpy.context.scene
    if s.name != "Login AI   /   Conversation" or s.render.fps != 60 or s.frame_end != 600:
        raise ValueError("Open the saved 60 fps conversation scene before running portrait.py")
    cfg.out = cfg.out.resolve()
    cfg.out.mkdir(parents=True, exist_ok=True)
    prefs = studio.render_device(s)
    s.cycles.samples = cfg.samples
    s.cycles.denoiser = "OPTIX" if prefs.compute_device_type == "OPTIX" else "OPENIMAGEDENOISE"
    s.render.resolution_x, s.render.resolution_y = cfg.size, cfg.size * 2
    # Continue the existing out-of-focus backdrop beyond the lower edge
    # of the wide gate. Keep its texture and parallax above the fold.
    sky = s.objects["Atmosphere"].data
    for vertex in sky.vertices:
        if vertex.co.y < -14:
            vertex.co.y = -14 + (vertex.co.y + 14) * 3.85
    sky.update()
    for t in range(-2, 304):
        compose(s, t)
    s.frame_set(1)
    studio.write_frames(cfg, s)


if __name__ == "__main__":
    render(studio.options())
