import {
  Color,
  DirectionalLight,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

export type TerminalRenderer = {
  play: (halted: boolean) => void;
  dispose: () => void;
};

export async function createTerminalRenderer(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
): Promise<TerminalRenderer | undefined> {
  const response = await fetch("/models/trading/terminal.glb", { signal });
  if (!response.ok) throw new Error("Missing trading model");
  const { scene: desk } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "");
  const materials = new Set<MeshStandardMaterial>();
  desk.traverse((node) => {
    if (node instanceof Mesh && node.material instanceof MeshStandardMaterial) {
      materials.add(node.material);
    }
  });

  function release() {
    desk.traverse((node) => {
      if (node instanceof Mesh) node.geometry.dispose();
    });
    for (const material of materials) material.dispose();
  }

  const context = !signal.aborted && canvas.getContext("webgl2", { alpha: true, antialias: true });
  if (!context) {
    release();
    return;
  }
  const gl = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4.075, 4.075, 4.075, -4.075, 0.1, 50);
  camera.position.set(-6, 8.46, 12);
  camera.lookAt(0, 1.46, 0);

  const key = new DirectionalLight(0xe4f6ff, 2.4);
  key.position.set(-3, 7, 5);
  const rim = new DirectionalLight(0x74ffec, 3.8);
  rim.position.set(1, 4, -5);
  const fill = new DirectionalLight(0xe7eeff, 1.5);
  fill.position.set(5, 5, 1);
  scene.add(desk, key, rim, fill, new HemisphereLight(0xe9f9ff, 0x7d8baf, 1.35));

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    gl.setSize(width, height, false);
    camera.top = (camera.right * height) / width;
    camera.bottom = -camera.top;
    camera.updateProjectionMatrix();
    gl.render(scene, camera);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  const candles = desk.children.filter(({ name }) => name.startsWith("Candle"));
  const indicators = [...materials]
    .filter(({ name }) => name === "Bid" || name === "Indicator")
    .map((material) => ({
      material,
      color: material.color.clone(),
      light: material.emissive.clone(),
    }));
  const amber = new Color(0xff7542);
  const orange = new Color(0x9a400e);

  // Every new command starts where the last frame stopped. Idle frames cost nothing.
  let frame = 0;
  let alarm = 0;
  let disposed = false;
  desk.rotation.y = -0.32;
  for (const candle of candles) candle.scale.y = 0.3;

  function play(halted: boolean) {
    if (disposed) return;
    cancelAnimationFrame(frame);
    const started = performance.now();
    const heights = candles.map(({ scale }) => scale.y);
    const angle = desk.rotation.y;
    const initial = alarm;
    const stagger = 45;
    const duration = 710 + (candles.length - 1) * stagger;
    function draw(now: number) {
      const elapsed = now - started;
      const progress = MathUtils.smootherstep(elapsed, 0, duration);
      desk.rotation.y = MathUtils.lerp(angle, halted ? 0.54 : 0, progress);
      alarm = MathUtils.lerp(initial, Number(halted), progress);
      for (const { material, color, light } of indicators) {
        material.color.lerpColors(color, amber, alarm);
        material.emissive.lerpColors(light, orange, alarm);
      }
      candles.forEach((candle, index) => {
        const offset = (halted ? candles.length - index - 1 : index) * stagger;
        const rise = MathUtils.smootherstep(elapsed - offset, 0, 710);
        candle.scale.y = MathUtils.lerp(heights[index], halted ? 0.33 : 1, rise);
      });
      gl.render(scene, camera);
      if (elapsed < duration) frame = requestAnimationFrame(draw);
    }
    draw(started);
  }

  return {
    play,
    dispose() {
      if (disposed) return;
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      release();
      gl.dispose();
    },
  };
}
