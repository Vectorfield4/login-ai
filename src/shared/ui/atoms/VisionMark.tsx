import * as stylex from "@stylexjs/stylex";

const draw = stylex.keyframes({
  from: { strokeDashoffset: 1, opacity: 0 },
  to: { strokeDashoffset: 0, opacity: 1 },
});

const styles = stylex.create({
  engraving: {
    flexShrink: 0,
    width: "1.11em",
    height: ".86em",
    marginRight: ".21em",
    marginLeft: "-.02em",
    color: "#ffe493",
    overflow: "visible",
    strokeDasharray: 1,
    animationName: draw,
    animationDuration: "780ms",
    animationFillMode: "backwards",
    animationTimingFunction: "cubic-bezier(.42,0,.18,1)",
    "@media (prefers-reduced-motion: reduce)": { animationName: "none" },
  },
});

const lines = Array.from({ length: 9 }, (_, i) => i);

/** Each line has unit length so the three engravings trace in the same time. */
export function VisionMark({ slug }: { slug: string }) {
  return (
    <svg
      {...stylex.props(styles.engraving)}
      viewBox="0 0 96 80"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
    >
      {slug === "computer-vision" &&
        lines.map((i) => (
          <ellipse
            key={i}
            pathLength={1}
            cx={48}
            cy={40}
            rx={42}
            ry={18}
            transform={`rotate(${20 * i} 48 40)`}
          />
        ))}
      {slug === "ai-training" &&
        lines.map((i) => (
          <path
            key={i}
            pathLength={1}
            d={`M 5 ${33 + i * 4.8} Q 26 ${-17 + i * 4.6} 49 ${20 + i * 4.7} T 91 ${7 + i * 5.2}`}
          />
        ))}
      {slug === "people-operations" &&
        lines.map((i) => (
          <ellipse
            key={i}
            pathLength={1}
            cx={25 + i * 5.3}
            cy={40}
            rx={20}
            ry={13 + Math.abs(4 - i) * 3.4}
            transform="rotate(-22 48 40)"
          />
        ))}
    </svg>
  );
}

export default VisionMark;
