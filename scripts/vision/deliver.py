"""Grade and encode a plate sequence. Only the initial 10 seconds are delivered."""

import argparse
import itertools
from pathlib import Path
import subprocess


def run(root, *args):
    subprocess.run(
        ["ffmpeg", "-nostdin", "-y", "-v", "error", *map(str, args)], check=True, cwd=root
    )


def fade(v):
    t = max(0, min(1, v))
    return t * t * (3 - 2 * t)


def stock(folder):
    """Lift cool shadows towards violet-grey. Keep the amber reveal neutral."""
    n = 33
    with (folder / "balance.cube").open("w", encoding="ascii") as file:
        print(f"LUT_3D_SIZE {n}", file=file)
        for b, g, r in itertools.product([i / (n - 1) for i in range(n)], repeat=3):
            luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
            blue = fade((b - r) / 0.16)
            shadow = blue * fade(luma / 0.152) * fade((0.72 - luma) / 0.42)
            curve = 0.0032 * (1 - luma) ** 2
            grade = (
                r + 0.066 * shadow + curve,
                g + 0.007 * shadow + curve,
                b - 0.042 * shadow + curve,
            )
            print(" ".join(f"{min(1, max(0, v)):.6f}" for v in grade), file=file)


def grain(folder, dest):
    """Monochrome stock, softly correlated over neighbouring pixels."""
    run(
        folder,
        "-filter_threads",
        1,
        "-f",
        "lavfi",
        "-i",
        "color=s=384x384:c=gray",
        "-vf",
        "format=gray,geq=lum='255*random(1)',gblur=sigma=0.64:steps=3,eq=contrast=1.34",
        "-frames:v",
        1,
        "-c:v",
        "libwebp",
        "-quality",
        92,
        "-compression_level",
        6,
        dest,
    )


def deliver(cfg):
    folder = cfg.plates.resolve()
    out = cfg.out.resolve() if cfg.out else folder
    out.mkdir(parents=True, exist_ok=True)
    nframes = cfg.fps * 10
    base = cfg.name
    portrait = base.endswith("-portrait")
    # A partial render would otherwise silently produce a shortened loop.
    for index in range(1, nframes + 2):
        path = folder / f"vision-{index:04}.png"
        if not path.is_file() or not path.stat().st_size:
            raise ValueError(f"Missing frame {path.name}. Render the full take and the loop check.")
    if cfg.master_only and not cfg.master:
        raise ValueError("--master-only requires a destination specified with --master")
    stock(folder)
    if cfg.grain:
        grain(folder, out / "grain.webp")
    size = cfg.width
    grade = "lut3d=file=balance.cube:interp=tetrahedral"
    source = ["-framerate", cfg.fps, "-start_number", 1, "-i", "vision-%04d.png"]
    run(
        folder,
        "-i",
        "vision-0001.png",
        "-vf",
        f"{grade},scale={size}:-2:flags=lanczos",
        "-frames:v",
        1,
        "-c:v",
        "libwebp",
        "-quality",
        91,
        "-compression_level",
        5,
        out / f"{base}.webp",
    )

    def stream(w, path, quality, threads, master=False):
        # The website composites a single small grain tile behind the text.
        # The standalone cut needs a moving, gently correlated luminance layer.
        chain = f"{grade},scale={w}:-2:out_color_matrix=bt709:flags=lanczos,format=yuv420p"
        if master:
            h = w * 2 if portrait else round(w * 9 / 32) * 2
            chain += (
                f"[master];nullsrc=s={w}x{h}:r={cfg.fps},format=yuv420p,"
                "geq=lum='255*random(1)':cb=128:cr=128,gblur=sigma=0.91:steps=3,"
                "eq=contrast=1.34[stock];[master][stock]"
                "blend=all_mode=grainmerge:all_opacity=0.053:shortest=1"
            )
        else:
            chain += ",noise=c0s=3:c0f=u:c0_seed=92"
        return [
            "-frames:v",
            nframes,
            "-vf",
            chain,
            "-c:v",
            "libx264",
            "-preset",
            cfg.preset,
            "-crf",
            quality,
            "-pix_fmt",
            "yuv420p",
            "-g",
            cfg.fps * 2,
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-movflags",
            "+faststart",
            "-threads",
            threads,
            "-an",
            path,
        ]

    if not cfg.master_only:
        files = stream(size, out / f"{base}.mp4", cfg.crf, 7)
        if not portrait:
            files += stream(cfg.mobile, out / f"{base}-small.mp4", cfg.mobile_crf, 4)
        run(folder, "-threads", 4, *source, *files)
    if cfg.master:
        cfg.master.parent.mkdir(parents=True, exist_ok=True)
        run(
            folder,
            "-filter_threads",
            6,
            "-threads",
            4,
            *source,
            *stream(size, cfg.master.resolve(), 14, 7, True),
        )


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("plates", type=Path)
    p.add_argument("name", choices=("hover", "training", "duet", "duet-portrait"))
    p.add_argument("--out", type=Path)
    p.add_argument("--fps", type=int, choices=(30, 60), default=60)
    p.add_argument("--width", type=int, default=1920)
    p.add_argument("--mobile", type=int, default=1024)
    p.add_argument("--crf", type=int, default=22)
    p.add_argument("--mobile-crf", type=int, default=22)
    p.add_argument("--preset", default="slow")
    p.add_argument("--grain", action="store_true")
    p.add_argument("--master", type=Path)
    p.add_argument("--master-only", action="store_true")
    deliver(p.parse_args())
