# Trading terminal

Login AI owns this original asset. The repository MIT license applies.
All geometry, materials and lights are original. No external
textures, fonts, market feeds or client data are needed. The 11 synthetic
candles illustrate connectivity states, with no price or time scale.

Open `terminal.blend` with Blender 5.3. Scene `Desk` contains the live
model and poster setup. Use the built-in glTF exporter in GLB mode with
Y up, visible objects only, no cameras, lights or animation. Export to
`public/models/trading/terminal.glb`. Scene `Cover` is the graphite and
crimson studio variant for the service catalog and social cards.
Render either scene in Cycles from the repository root.

```sh
blender --background assets/trading/terminal.blend --scene Desk --render-output //../../public/models/trading/terminal-#### --render-frame 1
blender --background assets/trading/terminal.blend --scene Cover --render-output //../images/services/trading-software-#### --render-frame 1
```

Rename each new render to remove the `-0001` frame suffix. The web
island serves only the GLB and its transparent WebP fallback from
`public/models/trading/`. The GLB contains 10,604 triangles, 28 primitives
and 7 materials. One Blender unit equals one glTF metre. The 6.52-unit
desk is centred at the origin with X across its width. Each CandleNN node
pivots around its socket (Y up in glTF). Preserve those names and pivots
when editing. The orthographic preview looks from the front left.

The React island renders only during the intro, a connection change or a
resize. The illustration remains static with reduced motion, disabled
JavaScript or unavailable WebGL 2. The button and order status work
independently of 3D rendering once JavaScript starts.
