import * as stylex from "@stylexjs/stylex";
import { gsap } from "gsap";
import { ArrowDown, ArrowRight, CornerUpLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { tokens } from "@/shared/design/tokens.stylex";
import { type AppLang, useT } from "@/shared/hooks/useT";
import { Typography } from "@/shared/ui/atoms/Typography";
import { BlockSection } from "@/shared/ui/organisms/BlockSection";

type AgenticCycleStep = { title: string; text: string };

const styles = stylex.create({
  list: {
    position: "relative",
    zIndex: 1,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    gap: tokens.spacing2,
    listStyle: "none",
    margin: 0,
    padding: 0,
    "@media (min-width: 1100px)": {
      gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
      gap: tokens.spacing15,
    },
  },
  item: { position: "relative", minWidth: 0 },
  card: {
    height: "100%",
    minHeight: 178,
    padding: tokens.spacing2,
    border: `1px solid ${tokens.colorDivider}`,
    borderRadius: tokens.radiusBorder,
    backgroundColor: tokens.colorSurface,
  },
  index: {
    display: "block",
    marginBottom: tokens.spacing2,
    color: tokens.colorPrimary,
    fontSize: "1.625rem",
    fontWeight: 700,
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
  },
  body: { display: "flex", flexDirection: "column", gap: tokens.spacing1 },
  arrow: {
    position: "absolute",
    zIndex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    borderRadius: "50%",
    backgroundColor: tokens.colorSurface,
    color: tokens.colorPrimary,
    insetInlineStart: "50%",
    bottom: -14,
    transform: "translateX(-50%)",
    "@media (min-width: 1100px)": {
      insetInlineStart: "auto",
      insetInlineEnd: -20,
      top: "50%",
      bottom: "auto",
      transform: "translateY(-50%)",
    },
  },
  horizontalArrow: { display: "none", "@media (min-width: 1100px)": { display: "block" } },
  verticalArrow: { display: "block", "@media (min-width: 1100px)": { display: "none" } },
  feedback: {
    position: "relative",
    zIndex: 1,
    display: "flex",
    alignItems: "flex-start",
    gap: tokens.spacing1,
    marginTop: tokens.spacing3,
    padding: `${tokens.spacing15} ${tokens.spacing2}`,
    borderRadius: tokens.radiusShape,
    backgroundColor: tokens.colorPrimarySoft,
    color: tokens.colorText,
  },
  feedbackIcon: { flex: "0 0 auto", color: tokens.colorPrimary },
  feedbackPath: {
    display: "none",
    "@media (min-width: 1100px)": {
      position: "absolute",
      zIndex: 0,
      insetInline: 0,
      top: 0,
      display: "block",
      color: tokens.colorSecondary,
      width: "100%",
      height: "calc(100% + 3rem)",
      overflow: "visible",
      pointerEvents: "none",
    },
  },
  path: {
    fill: "none",
    stroke: tokens.colorSecondary,
    strokeWidth: 2,
    strokeDasharray: "5 6",
    opacity: 0.7,
  },
  motionDot: { fill: tokens.colorPrimary, opacity: 0 },
  diagram: {
    position: "relative",
    "@media (min-width: 1100px)": { paddingBottom: tokens.spacing4 },
  },
});

/** A readable process loop that remains complete when JavaScript is unavailable. */
export function AgenticCycleSection({
  lang,
  alt,
  title,
  subtitle,
  steps,
}: {
  lang: AppLang;
  alt?: boolean;
  title: string;
  subtitle: string;
  steps: AgenticCycleStep[];
}) {
  const t = useT(lang);
  const listRef = useRef<HTMLOListElement>(null);
  const loopPathRef = useRef<SVGPathElement>(null);
  const motionDotRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof window.matchMedia !== "function") return;
    if (typeof IntersectionObserver !== "function") return;
    const desktop = window.matchMedia("(min-width: 1100px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!desktop.matches || reducedMotion.matches) return;

    const nodes = list.querySelectorAll<HTMLElement>("[data-cycle-step]");
    const path = loopPathRef.current;
    const dot = motionDotRef.current;
    const timeline = gsap.timeline({ paused: true });
    nodes.forEach((node, index) => {
      timeline.fromTo(
        node,
        { y: 8, opacity: 0.78 },
        { y: 0, opacity: 1, duration: 0.28, ease: "power2.out", clearProps: "transform,opacity" },
        index * 0.32,
      );
    });
    if (path && dot) {
      const length = path.getTotalLength();
      const point = { progress: 0 };
      timeline.to(
        dot,
        {
          opacity: 1,
          duration: 0.05,
          onStart: () => gsap.set(dot, { opacity: 1 }),
        },
        1.45,
      );
      timeline.to(
        point,
        {
          progress: 1,
          duration: 0.9,
          ease: "power1.inOut",
          onUpdate: () => {
            const position = path.getPointAtLength(length * point.progress);
            gsap.set(dot, { attr: { cx: position.x, cy: position.y } });
          },
        },
        1.5,
      );
      timeline.to(dot, { opacity: 0, duration: 0.16 }, 2.28);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        timeline.play();
        observer.disconnect();
      },
      { threshold: 0.18 },
    );
    observer.observe(list);

    return () => {
      observer.disconnect();
      timeline.kill();
    };
  }, []);

  return (
    <BlockSection alt={alt} title={t(title)} subtitle={t(subtitle)}>
      <div {...stylex.props(styles.diagram)}>
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 360"
          preserveAspectRatio="none"
          {...stylex.props(styles.feedbackPath)}
        >
          <defs>
            <marker
              id="agentic-feedback-arrow"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill="currentColor" />
            </marker>
          </defs>
          <path
            ref={loopPathRef}
            d="M 100 108 H 900 V 285 C 900 316 875 326 842 326 H 340 C 315 326 300 306 300 280 V 108"
            markerEnd="url(#agentic-feedback-arrow)"
            {...stylex.props(styles.path)}
          />
          <circle ref={motionDotRef} r="7" cx="100" cy="108" {...stylex.props(styles.motionDot)} />
        </svg>
        <ol ref={listRef} {...stylex.props(styles.list)}>
          {steps.map((step, index) => (
            <li key={step.title} {...stylex.props(styles.item)}>
              <div data-cycle-step="" {...stylex.props(styles.card)}>
                <span {...stylex.props(styles.index)}>{String(index + 1).padStart(2, "0")}</span>
                <div {...stylex.props(styles.body)}>
                  <Typography variant="h6" component="h3">
                    {t(step.title)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    {t(step.text)}
                  </Typography>
                </div>
              </div>
              {index < steps.length - 1 ? (
                <span aria-hidden="true" {...stylex.props(styles.arrow)}>
                  <ArrowRight size={16} {...stylex.props(styles.horizontalArrow)} />
                  <ArrowDown size={16} {...stylex.props(styles.verticalArrow)} />
                </span>
              ) : null}
            </li>
          ))}
        </ol>
        <Typography variant="body2" {...stylex.props(styles.feedback)}>
          <CornerUpLeft size={18} aria-hidden="true" {...stylex.props(styles.feedbackIcon)} />
          <span>{t("solutions.agentic-systems.cycle.feedback")}</span>
        </Typography>
      </div>
    </BlockSection>
  );
}
