"""Shared lighting, camera, colour management and frame export for the three films."""

import argparse
from pathlib import Path
import sys
import time

import bpy
from mathutils import Vector

import flight
import plumage


def options():
    cli = argparse.ArgumentParser()
    cli.add_argument("--out", type=Path, required=True)
    cli.add_argument("--size", default=768, type=int)
    cli.add_argument("--samples", default=10, type=int)
    cli.add_argument("--frames", default="1")
    cli.add_argument("--fps", type=int, choices=(30, 60), default=30)
    cli.add_argument("--shutter", type=float, default=0)
    cli.add_argument("--save", type=Path)
    cli.add_argument("--denoise", action="store_true")
    cli.add_argument("--resume", action="store_true")
    return cli.parse_args(sys.argv[sys.argv.index("--") + 1 :])


def render_device(s):
    p = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "METAL", "HIP"):
        try:
            p.compute_device_type = kind
            p.refresh_devices()
        except (ValueError, TypeError):
            continue
        if any(d.type == kind for d in p.devices):
            for d in p.devices:
                d.use = d.type == kind
            s.cycles.device = "GPU"
            print("DEVICE", kind, [d.name for d in p.devices if d.use], flush=True)
            break
    return p


def configure(cfg):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.name = "Login AI   /   Vision"
    s.frame_start, s.frame_end = 1, flight.PERIOD
    s.unit_settings.system = "METRIC"
    s.unit_settings.scale_length = 0.01
    s.render.engine = "CYCLES"
    p = render_device(s)
    s.cycles.samples = cfg.samples
    s.cycles.max_bounces = 3
    s.cycles.glossy_bounces = 4
    s.cycles.diffuse_bounces = 1
    s.cycles.transmission_bounces = 10
    s.cycles.transparent_max_bounces = 16
    s.cycles.caustics_reflective = False
    s.cycles.caustics_refractive = False
    s.cycles.sample_clamp_indirect = 5
    s.cycles.use_denoising = cfg.denoise
    s.cycles.denoising_use_gpu = True
    s.cycles.denoiser = "OPTIX" if p.compute_device_type == "OPTIX" else "OPENIMAGEDENOISE"
    s.cycles.use_adaptive_sampling = False
    s.cycles.adaptive_threshold = 0.029
    s.cycles.pixel_filter_type = "BLACKMAN_HARRIS"
    s.cycles.filter_width = 1.25
    s.render.use_persistent_data = True
    s.render.compositor_device = "GPU"
    s.render.resolution_x = cfg.size
    s.render.resolution_y = round(cfg.size * 9 / 16)
    s.render.resolution_percentage = 100
    s.render.image_settings.media_type = "IMAGE"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    s.render.image_settings.compression = 12
    s.render.film_transparent = False
    s.render.fps = cfg.fps
    s.render.use_motion_blur = cfg.shutter > 0
    s.render.motion_blur_shutter = cfg.shutter
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.view_settings.exposure = 0
    s.render.filepath = "//plates/vision-####"
    s.world = bpy.data.worlds.new("Midnight")
    s.world.use_nodes = True
    s.world.node_tree.nodes["Background"].inputs[0].default_value = (0.014, 0.026, 0.067, 1)
    finish(s)
    cam = plumage.part("Vision / portrait", bpy.data.cameras.new("62 mm"))
    cam.data.lens = 62
    cam.data.sensor_fit = "HORIZONTAL"
    cam.data.clip_start = 0.004
    cam.data.dof.use_dof = True
    cam.data.dof.aperture_blades = 9
    cam.data.clip_end = 180
    s.camera = cam
    return s


def finish(scene):
    tree = bpy.data.node_groups.new("Vision   /   finish", "CompositorNodeTree")
    scene.compositing_node_group = tree
    tree.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    layers = tree.nodes.new("CompositorNodeRLayers")
    layers.location = (-520, 20)
    layers.scene = scene
    bloom = tree.nodes.new("CompositorNodeGlare")
    bloom.inputs["Type"].default_value = "Bloom"
    bloom.inputs["Quality"].default_value = "High"
    bloom.inputs["Threshold"].default_value = 0.84
    bloom.inputs["Strength"].default_value = 0.114
    bloom.location = (-210, 20)
    output = tree.nodes.new("NodeGroupOutput")
    output.location = (180, 20)
    tree.links.new(layers.outputs["Image"], bloom.inputs["Image"])
    tree.links.new(bloom.outputs["Image"], output.inputs["Image"])


def curve(t, a, b):
    x = min(1, max(0, (t - a) / (b - a)))
    return x * x * (3 - 2 * x)


def key(obj, frame, **props):
    for prop, value in props.items():
        setattr(obj, prop, value)
        obj.keyframe_insert(data_path=prop, frame=frame)


def studio():
    stand = plumage.part("Softboxes / dolly")

    def softbox(name, position, power, width, height, color):
        lamp = bpy.data.lights.new(name, "AREA")
        lamp.shape = "RECTANGLE"
        lamp.size = width
        lamp.size_y = height
        lamp.energy = power
        lamp.color = color
        obj = plumage.part(name, lamp, stand)
        obj.location = position
        obj.rotation_euler = (-Vector(position)).to_track_quat("-Z", "Y").to_euler()
        return obj

    softbox("Key / soft ivory", (-5.4, 3.71, 6.9), 1240, 6.9, 4.35, (1, 0.908, 0.784))
    softbox("Return / cornflower", (4.2, -3.95, 6.7), 311, 4.8, 8.33, (0.538, 0.68, 1))
    softbox("Rim / pearl blue", (3.43, 5.32, -1.87), 1130, 5.6, 1.55, (0.623, 0.793, 1))
    return stand


def retime(scene):
    """Double the sampling rate of every animated channel, including shaders."""
    for action in bpy.data.actions:
        for layer in action.layers:
            for strip in layer.strips:
                for bag in strip.channelbags:
                    for fc in bag.fcurves:
                        for p in reversed(fc.keyframe_points):
                            p.co.x = p.co.x * 2 - 1
                            p.handle_left.x = p.handle_left.x * 2 - 1
                            p.handle_right.x = p.handle_right.x * 2 - 1
                        fc.update()
    scene.frame_end *= 2
    scene.frame_set(1)


def output(cfg, s, markers):
    if cfg.fps == 60:
        retime(s)
    for t, name in markers:
        s.timeline_markers.new(name, frame=1 + t * cfg.fps // 30)
    write_frames(cfg, s)


def write_frames(cfg, s):
    if cfg.save:
        for area in bpy.context.screen.areas if bpy.context.screen else ():
            if area.type == "VIEW_3D":
                area.spaces.active.region_3d.view_perspective = "CAMERA"
                area.spaces.active.overlay.show_overlays = False
        cfg.save.parent.mkdir(parents=True, exist_ok=True)
        bpy.context.preferences.filepaths.save_version = 0
        bpy.ops.wm.save_as_mainfile(filepath=str(cfg.save.resolve()), compress=True)
    for item in cfg.frames.split(","):
        if not item:
            continue
        a, b = (int(v) for v in (item if "-" in item else item + "-" + item).split("-"))
        for t in range(a, b + 1):
            fname = cfg.out / ("vision-%04d.png" % t)
            if cfg.resume and fname.exists():
                continue
            start = time.monotonic()
            s.frame_set(t)
            s.render.filepath = str(fname)
            bpy.ops.render.render(write_still=True)
            print("PLATE", t, round(time.monotonic() - start, 2), "s", flush=True)
