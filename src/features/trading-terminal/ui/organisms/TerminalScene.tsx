import * as stylex from "@stylexjs/stylex";
import { useEffect, useRef, useState } from "react";
import { useMatchMedia } from "@/shared/hooks/useMatchMedia";
import type { TerminalRenderer } from "../../model/terminalRenderer";

const styles = stylex.create({
  frame: {
    position: "relative",
    width: "100%",
    aspectRatio: "6 / 5",
    isolation: "isolate",
  },
  grid: {
    position: "absolute",
    inset: "-8%",
    backgroundImage: "radial-gradient(circle, #c0dedd42 1px, transparent 1px)",
    backgroundSize: "24px 24px",
    maskImage: "radial-gradient(ellipse, black 44%, transparent 72%)",
  },
  media: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    filter: "drop-shadow(0 18px 14px #00000059)",
  },
  hidden: { opacity: 0 },
  inactive: { filter: "grayscale(90%) drop-shadow(0 18px 14px #00000059)" },
});

export function TerminalScene({ halted }: { halted: boolean }) {
  const allowMotion = useMatchMedia("(prefers-reduced-motion: no-preference)");
  const canvas = useRef<HTMLCanvasElement>(null);
  const [renderer, setRenderer] = useState<TerminalRenderer>();

  useEffect(() => {
    const node = canvas.current;
    if (!allowMotion || !node || !window.WebGL2RenderingContext) return;
    const controller = new AbortController();
    let active: TerminalRenderer | undefined;

    function stop() {
      controller.abort();
      active?.dispose();
      setRenderer(undefined);
    }

    async function start(target: HTMLCanvasElement) {
      try {
        const { createTerminalRenderer } = await import("../../model/terminalRenderer");
        if (controller.signal.aborted) return;
        active = await createTerminalRenderer(target, controller.signal);
        if (controller.signal.aborted) active?.dispose();
        else setRenderer(active);
      } catch {
        // Keep the Cycles render if the GPU or the model is unavailable.
        if (!controller.signal.aborted) stop();
      }
    }

    void start(node);
    node.addEventListener("webglcontextlost", stop);
    return () => {
      node.removeEventListener("webglcontextlost", stop);
      stop();
    };
  }, [allowMotion]);

  useEffect(() => renderer?.play(halted), [renderer, halted]);

  return (
    <div
      aria-hidden="true"
      data-terminal-scene={renderer ? "webgl" : "poster"}
      {...stylex.props(styles.frame)}
    >
      <div {...stylex.props(styles.grid)} />
      <img
        src="/models/trading/terminal.webp"
        alt=""
        width={1080}
        height={900}
        {...stylex.props(styles.media, halted && styles.inactive, !!renderer && styles.hidden)}
      />
      <canvas ref={canvas} {...stylex.props(styles.media, !renderer && styles.hidden)} />
    </div>
  );
}
