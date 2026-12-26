import * as stylex from "@stylexjs/stylex";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { routeUrl } from "../../data/routes";
import { portraitGate, type VisionScene } from "../../data/visionScenes";
import { type AppLang, useT } from "../../hooks/useT";
import { useVisionChapters, useVisionFilm } from "../../hooks/useVisionFilm";
import { Button } from "../atoms/Button";
import { VisionMark } from "../atoms/VisionMark";
import { BlockSection } from "./BlockSection";

type VisionProps = { lang: AppLang; id: string; scenes: VisionScene[] };

const setLine = stylex.keyframes({
  from: { opacity: 0.08, transform: "translateY(.42em)", letterSpacing: "-.01em" },
  to: { opacity: 1, transform: "translateY(0)" },
});

const settle = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(.4em)" },
  to: { opacity: 1, transform: "translateY(0)" },
});

const styles = stylex.create({
  track: {
    color: "#fbfcff",
    backgroundColor: "#141924",
    fontFamily: "Manrope, system-ui, sans-serif",
  },
  scrolling: {
    // Reserve the scroll distance in SSR so back navigation restores the same chapter.
    height: "calc(100dvh + 156svh)",
    "@media (scripting: none), (prefers-reduced-motion: reduce)": { height: "auto" },
  },
  frame: {
    minHeight: "max(100dvh, 370px)",
    position: "sticky",
    top: 0,
    overflow: "hidden",
    isolation: "isolate",
    display: "flex",
    flexDirection: "column",
    alignItems: "stretch",
    paddingInline: "clamp(20px, 5vw, 128px)",
    paddingTop: "max(76px, 8svh)",
    paddingBottom: "max(4.2svh, env(safe-area-inset-bottom))",
    "@media (max-aspect-ratio: 1/1)": {
      paddingTop: "36svh",
      paddingBottom: "max(3svh, env(safe-area-inset-bottom))",
    },
    "@media (max-height: 500px) and (orientation: landscape)": {
      paddingTop: 56,
      paddingBottom: 12,
    },
  },
  plate: {
    position: "absolute",
    zIndex: -2,
    inset: 0,
    opacity: 0,
    transform: "scale(1.024)",
    transformOrigin: "70% 50%",
    transition: "opacity 510ms ease-in-out, transform 830ms cubic-bezier(.16,1,.3,1)",
    pointerEvents: "none",
    "@media (prefers-reduced-motion: reduce)": { transition: "none", transform: "none" },
  },
  selected: { opacity: 1, transform: "scale(1)" },
  pendingPlate: (slug: string, first: boolean) => ({
    opacity: `var(--vision-cover-${slug}, ${first ? 1 : 0})`,
    transform: "scale(1)",
    transition: "none",
  }),
  pendingCopy: { contentVisibility: "var(--vision-pending, visible)" },
  covered: { opacity: 0 },
  media: {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: "62% center",
    // Keep the top, bottom and subject at the full exposure of the film.
    maskImage: "radial-gradient(ellipse 57% 45% at 4% 49%, #0006 20%, #0007 58%, black 93%)",
    "@media (max-aspect-ratio: 1/1)": {
      objectPosition: "66% center",
      maskImage: "radial-gradient(ellipse 110% 29% at 18% 66%, #0005 27%, #0007 60%, black 96%)",
    },
  },
  twoBirds: {
    objectPosition: "45% center",
    "@media (max-aspect-ratio: 1/1)": { objectPosition: "66% center" },
    "@media (max-aspect-ratio: 4/5)": { objectPosition: "50% 30%" },
  },
  grain: {
    // One subtle grain texture survives video compression and also covers stills.
    // It sits behind the type so the letter edges stay sharp.
    position: "absolute",
    inset: 0,
    pointerEvents: "none",
    zIndex: -1,
    backgroundImage: "url('/media/vision/grain.webp')",
    opacity: 0.039,
  },
  body: {
    marginBlock: "auto",
    paddingBlock: "3svh 5svh",
    "@media (max-aspect-ratio: 1/1) and (min-height: 691px)": {
      paddingBlock: "4svh 3svh",
      marginBottom: "3svh",
    },
    "@media (max-aspect-ratio: 1/1) and (max-height: 690px)": {
      paddingBlock: "0 1.5svh",
      marginBottom: "1.5svh",
    },
    "@media (max-height: 500px) and (orientation: landscape)": { paddingBlock: "8px" },
  },
  title: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    fontFamily: "Unbounded, Manrope, system-ui, sans-serif",
    fontSize: "min(5.6vw, 9.45svh, 136px)",
    fontWeight: 340,
    minHeight: "2.1em",
    lineHeight: 1.04,
    margin: 0,
    marginLeft: "-.034em",
    "@media (max-aspect-ratio: 1/1)": { fontSize: "min(12.55vw, 6.9svh, 94px)" },
    "@media (max-height: 500px) and (orientation: landscape)": { fontSize: "min(5.9vw, 9.6svh)" },
  },
  line: {
    display: "block",
    width: "max-content",
    whiteSpace: "nowrap",
    letterSpacing: "-.041em",
    animationName: setLine,
    animationDuration: "620ms",
    animationFillMode: "backwards",
    animationTimingFunction: "cubic-bezier(.16,1,.3,1)",
    "@media (prefers-reduced-motion: reduce)": { animationName: "none" },
  },
  visionLead: { fontSize: ".76em" },
  trainingLead: { fontSize: ".936em" },
  last: {
    display: "flex",
    alignItems: "center",
    fontWeight: 565,
    marginTop: ".066em",
    animationDelay: "64ms",
    "@media (prefers-reduced-motion: reduce)": { animationDelay: "0ms" },
  },
  focus: { fontSize: "1.15em", letterSpacing: "-.034em" },
  training: { fontSize: ".752em", letterSpacing: "-.033em" },
  people: { fontSize: ".89em", letterSpacing: "-.033em" },
  english: { fontSize: ".97em" },
  englishLong: { fontSize: ".76em", letterSpacing: "-.032em" },
  intro: {
    marginBlock: "clamp(20px, min(3vw, 5svh), 64px) clamp(24px, min(2.4vw, 4svh), 44px)",
    letterSpacing: "-.015em",
    color: "#fbfcff",
    maxWidth: "min(33vw, 38ch)",
    lineHeight: 1.4,
    fontSize: "clamp(16px, 1.405vw, 25px)",
    fontWeight: 470,
    minHeight: "2lh",
    textWrap: "pretty",
    animationName: settle,
    animationDuration: "510ms",
    animationDelay: "118ms",
    animationFillMode: "backwards",
    animationTimingFunction: "cubic-bezier(.16,1,.3,1)",
    "@media (prefers-reduced-motion: reduce)": { animationName: "none" },
    "@media (max-aspect-ratio: 1/1)": {
      maxWidth: "40ch",
      minHeight: "3lh",
      fontSize: "clamp(15px, 2svh, 22px)",
      marginBlock: "2.6svh 3svh",
    },
    "@media (max-aspect-ratio: 1/1) and (max-height: 690px)": {
      lineHeight: 1.35,
      marginBlock: "2svh 2.4svh",
    },
    "@media (max-height: 500px) and (orientation: landscape)": {
      marginBlock: "12px 15px",
      maxWidth: "43vw",
      fontSize: 14,
      lineHeight: 1.35,
    },
  },
  actions: {
    display: "flex",
    alignItems: "center",
    gap: "clamp(10px,1.15vw,22px)",
  },
  action: {
    position: "relative",
    isolation: "isolate",
    gap: "clamp(16px, 2vw, 44px)",
    minHeight: "clamp(52px, 4.2vw, 68px)",
    paddingInline: "clamp(18px, 1.55vw, 34px)",
    fontWeight: 650,
    borderRadius: 5,
    clipPath: "polygon(0 0,calc(100% - 15px) 0,100% 15px,100% 100%,0 100%)",
    fontSize: "clamp(15px, 1.13vw, 20px)",
    textWrap: "nowrap",
    lineHeight: 1.26,
    boxShadow: "none",
    transition: "color .24s, background-color .3s, transform .35s cubic-bezier(.16,1,.3,1)",
    ":focus-visible": { outline: "2px solid #5998ff", outlineOffset: -5 },
    ":hover": { transform: "translateY(-3px)", boxShadow: "none" },
    ":active": { transform: "translateY(0)" },
    "@media (prefers-reduced-motion: reduce)": {
      transition: "none",
      ":hover": { transform: "none" },
    },
    "@media (max-width: 700px), (max-height: 500px)": {
      fontSize: "clamp(12px, 3.58vw, 15px)",
      paddingInline: "clamp(10px,3vw,16px)",
      minHeight: 46,
      gap: "2vw",
    },
    "@media (max-height: 500px) and (orientation: landscape)": {
      fontSize: 13,
      paddingInline: 12,
      minHeight: 42,
      gap: 12,
    },
  },
  primary: {
    color: "#0b2037",
    backgroundColor: "#ffe493",
    ":hover": { backgroundColor: "#fff4cf", "--arrow-x": "2px", "--arrow-y": "-2px" },
  },
  detail: {
    color: "#fbfdff",
    backgroundColor: "rgba(227,240,255,.64)",
    "::before": {
      content: '""',
      position: "absolute",
      zIndex: -1,
      inset: 1,
      borderRadius: 4,
      clipPath: "polygon(0 0,calc(100% - 14.4px) 0,100% 14.4px,100% 100%,0 100%)",
      backgroundColor: "#142a46",
      transition: "background-color .28s",
    },
    ":hover": {
      backgroundColor: "#fff",
      "--arrow-x": "4px",
      "::before": { backgroundColor: "#254669" },
    },
  },
  icon: {
    flexShrink: 0,
    width: "1.3em",
    height: "1.3em",
    transform: "translate(var(--arrow-x, 0),var(--arrow-y,0))",
    transition: "transform .4s cubic-bezier(.16,1,.3,1)",
    "@media (prefers-reduced-motion: reduce)": { transform: "none", transition: "none" },
    "@media (max-width: 355px)": { display: "none" },
  },
  chapters: {
    display: "flex",
    alignItems: "center",
    columnGap: "clamp(36px, 6.3vw, 136px)",
    "@media (max-width: 760px)": {
      display: "grid",
      gridTemplateColumns: "1.16fr .85fr 1fr",
      alignItems: "start",
      columnGap: 10,
    },
  },
  chapter: {
    display: "flex",
    alignItems: "center",
    gap: "clamp(9px, .83vw, 19px)",
    minHeight: 44,
    fontWeight: 530,
    fontSize: "clamp(15px, 1.37vw, 26px)",
    letterSpacing: "-.018em",
    color: "#edf3fc",
    // Only the glyph edges need contrast as the gold fibres pass underneath.
    paintOrder: "stroke fill",
    WebkitTextStroke: "1.6px rgba(14, 23, 37, .62)",
    lineHeight: 1.16,
    textDecoration: "none",
    cursor: "pointer",
    transition: "color .25s",
    ":hover": { color: "#ffe493" },
    ":focus-visible": { outline: "2px solid #ffe493", outlineOffset: 5 },
    "@media (max-width: 760px)": {
      flexDirection: "column",
      alignItems: "flex-start",
      gap: 7,
      fontSize: "clamp(11px,3.2vw,16px)",
      lineHeight: 1.24,
    },
    "@media (max-height: 500px) and (orientation: landscape)": {
      minHeight: 38,
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      fontSize: "clamp(11px,1.53vw,14px)",
    },
  },
  index: {
    position: "relative",
    fontWeight: 380,
    fontSize: "clamp(24px, 2.43vw, 46px)",
    letterSpacing: "-.052em",
    lineHeight: 1,
    "::before": {
      content: '""',
      position: "absolute",
      left: "-.5em",
      top: "44%",
      width: ".155em",
      height: ".155em",
      backgroundColor: "#ffe493",
      borderRadius: "50%",
      transform: "scale(0)",
      transition: "transform 400ms cubic-bezier(.16,1,.3,1)",
    },
    "@media (max-width: 760px)": { fontSize: "clamp(20px, 5.8vw, 28px)" },
    "@media (max-height: 500px) and (orientation: landscape)": { fontSize: 18 },
    "@media (prefers-reduced-motion: reduce)": { "::before": { transition: "none" } },
  },
  current: { color: "#fff" },
  currentIndex: { color: "#ffe493", "::before": { transform: "scale(1)" } },
});

function Plate({
  scene,
  active,
  first,
  canPlay,
}: {
  scene: VisionScene;
  active: boolean;
  first: boolean;
  canPlay: boolean;
}) {
  const film = useVisionFilm(scene.film, active && canPlay);
  const crop = scene.slug === "people-operations" && styles.twoBirds;
  return (
    <div
      aria-hidden="true"
      {...stylex.props(
        styles.plate,
        active && styles.selected,
        !canPlay && styles.pendingPlate(scene.slug, first),
      )}
    >
      <picture>
        {scene.film?.portrait && (
          <source media={portraitGate} srcSet={scene.film.portrait.poster} />
        )}
        <img
          src={scene.poster}
          alt=""
          width={1920}
          height={1080}
          fetchPriority={first ? "high" : "low"}
          {...stylex.props(styles.media, crop, film.ready && styles.covered)}
        />
      </picture>
      {scene.film && (
        <video
          ref={film.media}
          muted
          autoPlay
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          onPlaying={film.started}
          onError={film.failed}
          {...stylex.props(styles.media, crop, !film.ready && styles.covered)}
        />
      )}
    </div>
  );
}

/** Three full-bleed chapters with one continuous reading and navigation area. */
export function VisionHero({ lang, id, scenes }: VisionProps) {
  const t = useT(lang);
  const { track, selected, canPlay, goTo } = useVisionChapters(scenes);
  const active = scenes[selected];
  const [first, last] = t(active.headline).split("\n");
  return (
    <BlockSection id={id} fullBleed>
      <div ref={track} {...stylex.props(styles.track, scenes.length > 1 && styles.scrolling)}>
        <div {...stylex.props(styles.frame)}>
          {scenes.map((scene, i) => (
            <Plate
              key={scene.slug}
              scene={scene}
              active={i === selected}
              first={i === 0}
              canPlay={canPlay}
            />
          ))}
          <div aria-hidden="true" {...stylex.props(styles.grain)} />
          <div {...stylex.props(styles.body, !canPlay && styles.pendingCopy)}>
            <div key={active.slug}>
              <h1 {...stylex.props(styles.title)}>
                <span
                  {...stylex.props(
                    styles.line,
                    lang === "ru" && active.slug === "computer-vision" && styles.visionLead,
                    lang === "ru" && active.slug === "ai-training" && styles.trainingLead,
                  )}
                >
                  {first}
                </span>{" "}
                <span {...stylex.props(styles.line, styles.last)}>
                  <VisionMark slug={active.slug} />
                  <span
                    {...stylex.props(
                      styles.focus,
                      active.slug === "ai-training" && styles.training,
                      active.slug === "people-operations" && styles.people,
                      lang === "en" && styles.english,
                      lang === "en" && selected !== 0 && styles.englishLong,
                    )}
                  >
                    {last}
                  </span>
                </span>
              </h1>
              <p {...stylex.props(styles.intro)}>{t(active.description)}</p>
            </div>
            <div {...stylex.props(styles.actions)}>
              <Button
                href={routeUrl("/contacts", lang)}
                openContactForm
                style={[styles.action, styles.primary]}
                size="large"
              >
                {t("home.vision.discuss")}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.8} {...stylex.props(styles.icon)} />
              </Button>
              <Button
                href={routeUrl(active.detailPath, lang)}
                style={[styles.action, styles.detail]}
                size="large"
                variant="text"
              >
                {t("home.vision.detail")}
                <ArrowRight aria-hidden="true" strokeWidth={1.8} {...stylex.props(styles.icon)} />
              </Button>
            </div>
          </div>
          <nav
            aria-label={t("home.vision.chapters")}
            {...stylex.props(styles.chapters, !canPlay && styles.pendingCopy)}
          >
            {scenes.map((scene, i) => (
              <a
                key={scene.slug}
                href={routeUrl(scene.detailPath, lang)}
                aria-current={i === selected ? "step" : undefined}
                onClick={(event) => {
                  if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
                  event.preventDefault();
                  goTo(i);
                }}
                {...stylex.props(styles.chapter, i === selected && styles.current)}
              >
                <span
                  aria-hidden="true"
                  {...stylex.props(styles.index, i === selected && styles.currentIndex)}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                {t(scene.label)}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </BlockSection>
  );
}
