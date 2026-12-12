import * as stylex from "@stylexjs/stylex";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import { tokens } from "@/shared/design/tokens.stylex";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Typography } from "@/shared/ui/atoms/Typography";
import { BlockSection } from "@/shared/ui/organisms/BlockSection";

type ScenarioItem = { title: string; text: string; bullets?: string[] };

const styles = stylex.create({
  list: { listStyle: "none", margin: 0, padding: 0 },
  scenario: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gridTemplateAreas: "'visual' 'content'",
    gap: tokens.spacing3,
    alignItems: "center",
    paddingBlock: tokens.spacing4,
    borderBottom: `1px solid ${tokens.colorDivider}`,
    "@media (min-width: 900px)": {
      gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
      gridTemplateAreas: "'visual content'",
      gap: tokens.spacing6,
      paddingBlock: tokens.spacing6,
    },
  },
  scenarioReverse: { "@media (min-width: 900px)": { gridTemplateAreas: "'content visual'" } },
  visual: {
    gridArea: "visual",
    position: "relative",
    overflow: "hidden",
    aspectRatio: "8 / 5",
    borderRadius: tokens.radiusBorder,
    backgroundColor: tokens.colorSurfaceSunken,
    isolation: "isolate",
  },
  image: { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" },
  depthBack: {
    position: "absolute",
    zIndex: 1,
    top: "12%",
    left: "8%",
    width: "19%",
    height: "16%",
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurface,
    boxShadow: tokens.shadow2,
  },
  depthLine: {
    position: "absolute",
    display: "block",
    left: "14%",
    height: 5,
    borderRadius: 3,
    backgroundColor: tokens.colorSecondary,
    opacity: 0.22,
  },
  depthLineFirst: { top: "32%", width: "60%" },
  depthLineSecond: { top: "51%", width: "42%" },
  depthFront: {
    position: "absolute",
    zIndex: 2,
    right: "7%",
    bottom: "9%",
    width: "24%",
    height: "18%",
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorSurface,
    boxShadow: tokens.shadow2,
  },
  frontAccent: {
    position: "absolute",
    top: "50%",
    left: "14%",
    width: "14%",
    aspectRatio: "1",
    borderRadius: "50%",
    backgroundColor: tokens.colorPrimary,
    transform: "translateY(-50%)",
  },
  frontLine: {
    position: "absolute",
    top: "38%",
    left: "36%",
    width: "48%",
    height: 5,
    borderRadius: 3,
    backgroundColor: tokens.colorSecondary,
    opacity: 0.32,
  },
  frontLineSecond: { top: "57%", width: "34%" },
  content: {
    gridArea: "content",
    display: "flex",
    flexDirection: "column",
    gap: tokens.spacing2,
    minWidth: 0,
  },
  bullets: {
    display: "grid",
    gap: tokens.spacing1,
    margin: 0,
    paddingInlineStart: tokens.spacing3,
  },
  bullet: { paddingInlineStart: tokens.spacing05 },
});

/** Alternating process scenes keep the examples distinct while the copy stays in the HTML. */
export function AgenticScenariosSection({
  lang,
  alt,
  title,
  subtitle,
  items,
  imageSources,
}: {
  lang: AppLang;
  alt?: boolean;
  title: string;
  subtitle: string;
  items: ScenarioItem[];
  imageSources: string[];
}) {
  const t = useT(lang);
  const rootRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window.matchMedia !== "function") return;
    const desktop = window.matchMedia("(min-width: 900px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!desktop.matches || reducedMotion.matches) return;

    const cleanups: (() => void)[] = [];
    for (const scene of root.querySelectorAll<HTMLElement>("[data-agentic-scene]")) {
      const back = scene.querySelector<HTMLElement>("[data-parallax-back]");
      const image = scene.querySelector<HTMLElement>("[data-parallax-image]");
      const front = scene.querySelector<HTMLElement>("[data-parallax-front]");
      if (!back || !image || !front) continue;

      const layers = [back, image, front];
      const depth = [-4, 3, 9];
      const xTo = layers.map((layer) =>
        gsap.quickTo(layer, "x", { duration: 0.42, ease: "power2.out" }),
      );
      const yTo = layers.map((layer) =>
        gsap.quickTo(layer, "y", { duration: 0.42, ease: "power2.out" }),
      );
      const onMove = (event: PointerEvent) => {
        if (!desktop.matches || reducedMotion.matches) return;
        const bounds = scene.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        layers.forEach((_, index) => {
          xTo[index](x * depth[index]);
          yTo[index](y * depth[index] * 0.6);
        });
      };
      const reset = () =>
        layers.forEach((_, index) => {
          xTo[index](0);
          yTo[index](0);
        });
      scene.addEventListener("pointermove", onMove);
      scene.addEventListener("pointerleave", reset);
      cleanups.push(() => {
        scene.removeEventListener("pointermove", onMove);
        scene.removeEventListener("pointerleave", reset);
        layers.forEach((layer) => {
          gsap.killTweensOf(layer);
        });
      });
    }

    return () => {
      cleanups.forEach((cleanup) => {
        cleanup();
      });
    };
  }, []);

  return (
    <BlockSection alt={alt} title={t(title)} subtitle={t(subtitle)}>
      <ol ref={rootRef} {...stylex.props(styles.list)}>
        {items.slice(0, 3).map((item, index) => (
          <li
            key={item.title}
            data-agentic-scene=""
            {...stylex.props(styles.scenario, index === 1 && styles.scenarioReverse)}
          >
            <div aria-hidden="true" {...stylex.props(styles.visual)}>
              <span data-parallax-back="" {...stylex.props(styles.depthBack)}>
                <span {...stylex.props(styles.depthLine, styles.depthLineFirst)} />
                <span {...stylex.props(styles.depthLine, styles.depthLineSecond)} />
              </span>
              <img
                data-parallax-image=""
                src={imageSources[index]}
                alt=""
                loading="lazy"
                decoding="async"
                {...stylex.props(styles.image)}
              />
              <span data-parallax-front="" {...stylex.props(styles.depthFront)}>
                <span {...stylex.props(styles.frontAccent)} />
                <span {...stylex.props(styles.frontLine)} />
                <span {...stylex.props(styles.frontLine, styles.frontLineSecond)} />
              </span>
            </div>
            <div {...stylex.props(styles.content)}>
              <Typography variant="h3" component="h3">
                {t(item.title)}
              </Typography>
              <Typography variant="body1" color="textSecondary">
                {t(item.text)}
              </Typography>
              {item.bullets?.length ? (
                <ul {...stylex.props(styles.bullets)}>
                  {item.bullets.map((bullet) => (
                    <li key={bullet} {...stylex.props(styles.bullet)}>
                      <Typography variant="body2">{t(bullet)}</Typography>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </BlockSection>
  );
}
