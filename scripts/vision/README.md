# Home page films

These are the source scenes for the three silent, ten-second loops used by
`VisionHero`. The site only needs the files in `public/media/vision`. Editing or
rebuilding a film requires Blender 5.2 with Cycles (tested on 5.2.1 LTS), Python
3.11+ and FFmpeg with libx264, libwebp and the lut3d filter.

| Chapter link | Source | Shot |
| --- | --- | --- |
| `/#computer-vision` | `shoot.py` | Follow a butterfly into the forewing and through a moving band of transmitted light. |
| `/#ai-training` | `lesson.py` | Follow one gold reference fibre as the surrounding field learns its motion. |
| `/#people-operations` | `dialogue.py` | Follow a call between two hovering hummingbirds. The receiver picks up a gold reflection and replies in blue. |

## Render

Run the following from the repository root. Each command starts a separate
background process with an empty scene. Substitute your Blender executable path
if it is not on PATH. Use a separate output directory for every variation.
The two passes for the hummingbirds share one directory. Render frames 151–239
first at 112 samples to resolve individual strands in the close-up. The wider
shots use 48 samples. `--resume` skips any frames already on disk, so start in a
fresh directory after editing the scene or changing resolution.

For a fast framing check, use `--fps 30 --frames 1,52,99,146,205,301 --size 960 --samples 12`
in a single run of `dialogue.py`, with a fresh output path. For an editable scene only,
use `--frames 1` and keep `--save`.

```sh
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/vision/shoot.py -- --out .cache/vision/goldMaster --fps 60 --size 1920 --samples 48 --frames 1-601 --shutter .36 --denoise --resume --save .cache/vision/goldMaster/01-Computer-vision.blend
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/vision/lesson.py -- --out .cache/vision/signalMaster --fps 60 --size 1920 --samples 36 --frames 1-601 --shutter .57 --denoise --resume --save .cache/vision/signalMaster/02-Training.blend
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/vision/dialogue.py -- --out .cache/vision/duetFinal --fps 60 --size 1920 --samples 112 --frames 151-239 --shutter .46 --denoise --resume
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P scripts/vision/dialogue.py -- --out .cache/vision/duetFinal --fps 60 --size 1920 --samples 48 --frames 1-601 --shutter .46 --denoise --resume --save .cache/vision/duetFinal/03-Conversation.blend
```

The portrait version of the third chapter uses the saved scene. Its camera
follows the speaker, the wave and the reply through a 1:2 gate and leaves room
below the birds for the text. The studio background extends beyond the wide shot.
Use the same two-pass approach, this time with the following commands.

```sh
blender -b --factory-startup --disable-autoexec .cache/vision/duetFinal/03-Conversation.blend --python-exit-code 1 -P scripts/vision/portrait.py -- --out .cache/vision/duetPortrait --size 720 --samples 24 --frames 1-148,242-601 --resume
blender -b --factory-startup --disable-autoexec .cache/vision/duetFinal/03-Conversation.blend --python-exit-code 1 -P scripts/vision/portrait.py -- --out .cache/vision/duetPortrait --size 720 --samples 56 --frames 149-241 --resume
```

The animation curves use 300 time intervals. `studio.py` retimes all tracks,
including absolute shape keys and shader parameters, to 600 intervals when
rendering at 60 fps. The first frame is 1. Frame 601 is the loop witness, one
interval after the last delivered picture. Comparing 601 with 1 distinguishes a
jump from natural motion between 600 and 1. Both Blender scenes and plates are
local build products. The exported scenes work without Python on playback.

## Grade and encode

```sh
python scripts/vision/deliver.py .cache/vision/goldMaster hover --out public/media/vision --grain
python scripts/vision/deliver.py .cache/vision/signalMaster training --out public/media/vision --crf 24 --mobile-crf 25 --mobile 960
python scripts/vision/deliver.py .cache/vision/duetFinal duet --out public/media/vision --crf 22 --mobile-crf 22 --mobile 1024
python scripts/vision/deliver.py .cache/vision/duetPortrait duet-portrait --out public/media/vision --crf 22 --width 720
```

The encoder requires a complete frame range including the loop witness. It
writes a graded first-frame poster and progressive MP4 files, with the index at
the front. The wide shots have a smaller variant for landscape phones. Add `--master path/to/film.mp4` for a high-quality standalone
copy with the film grain baked in. The page composites a single shared grain tile
under the text, keeping the encoded files smaller and the type sharp.

## Model credit

The third scene uses Mint’s [Hovering Hummingbird](https://mint.gg/free-3d-models/hovering-hummingbird)
from the [CC0 garden birds collection](https://mint.gg/free-3d-models/collection/garden-birds/realistic).
The unmodified download lives in `assets/hovering-hummingbird.glb`. No asset
download is needed during a build. The generator adapts the skin, splits the
lower mandible for the call, and adds a new palette, eyes, contour feathers,
wing and tail vanes, joint fields, lighting and camera animation.
