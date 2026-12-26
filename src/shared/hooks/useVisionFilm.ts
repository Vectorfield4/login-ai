import gsap from "gsap";
import ScrollTrigger from "gsap/ScrollTrigger";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { portraitGate, type VisionScene } from "../data/visionScenes";

gsap.registerPlugin(ScrollTrigger);

const reducedMotion = "(prefers-reduced-motion: reduce)";

/** Scrolling selects chapters. The browser owns the playback clock throughout. */
export function useVisionChapters(scenes: VisionScene[]) {
  const count = scenes.length;
  const track = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  // Wait for scroll restoration or a chapter link before requesting any MP4.
  const [selected, setSelected] = useState<number | null>(null);
  const goTo = useCallback(
    (index: number) => {
      setSelected(index);
      const stepper = trigger.current;
      if (stepper) {
        // Skip intermediate chapters on a direct jump. Only the scenes crossfade.
        const top = stepper.start + ((stepper.end - stepper.start) * index) / (count - 1);
        window.scrollTo({ top, behavior: "instant" });
      }
    },
    [count],
  );

  useLayoutEffect(() => {
    const element = track.current;
    if (!element) return;
    if (count < 2) {
      setSelected(0);
      return;
    }
    const query = window.matchMedia(reducedMotion);
    const select = ({ progress }: ScrollTrigger) => {
      const position = progress * (count - 1);
      // A few pixels of trackpad rebound at a boundary must not replay the heading.
      setSelected((current) =>
        current !== null && Math.abs(position - current) < 0.53 ? current : Math.round(position),
      );
    };
    const update = () => {
      trigger.current?.kill();
      trigger.current = query.matches
        ? null
        : ScrollTrigger.create({
            trigger: element,
            start: "top top",
            end: "bottom bottom",
            onUpdate: select,
            onRefresh: select,
          });
    };
    // A rotation changes the length of the sticky track. Preserve the point
    // in the shot before ScrollTrigger samples the old scroll offset against
    // the new height. Once the reader reaches the news, leave scrolling alone.
    const keepChapter = () => {
      const stepper = trigger.current;
      if (!stepper) return;
      const length = stepper.end - stepper.start;
      const offset = window.scrollY - stepper.start;
      if (length <= 0 || offset < 0 || offset > length + 1) return;
      const bounds = element.getBoundingClientRect();
      const resized = bounds.height - window.innerHeight;
      if (resized <= 0 || Math.abs(resized - length) < 1) return;
      const progress = Math.min(1, offset / length);
      const top = window.scrollY + bounds.top + progress * resized;
      window.scrollTo({ top, behavior: "instant" });
      stepper.refresh();
    };
    const followLink = () => {
      const chapter = scenes.findIndex(({ slug }) => location.hash === `#${slug}`);
      if (chapter >= 0) goTo(chapter);
    };
    update();
    const restored = scenes.findIndex(({ slug }) => slug === window.history.state?.visionChapter);
    const linked = scenes.findIndex(({ slug }) => location.hash === `#${slug}`);
    if (linked >= 0) goTo(linked);
    else if (restored > 0 && !location.hash && (window.scrollY === 0 || query.matches)) {
      goTo(restored);
    } else {
      setSelected((index) => index ?? 0);
    }
    window.addEventListener("resize", keepChapter, true);
    window.addEventListener("hashchange", followLink);
    query.addEventListener("change", update);
    return () => {
      window.removeEventListener("resize", keepChapter, true);
      window.removeEventListener("hashchange", followLink);
      query.removeEventListener("change", update);
      trigger.current?.kill();
      trigger.current = null;
    };
  }, [count, scenes, goTo]);

  // Remember only this history entry, without changing the URL on normal scroll.
  useEffect(() => {
    if (selected === null) return;
    const slug = scenes[selected].slug;
    const { history, location } = window;
    if (history.state?.visionChapter === slug || (!history.state?.visionChapter && !selected))
      return;
    const hashLink = scenes.some((scene) => location.hash === `#${scene.slug}`);
    history.replaceState(
      { ...history.state, visionChapter: slug },
      "",
      hashLink ? `#${slug}` : location.href,
    );
  }, [selected, scenes]);

  return { track, selected: selected ?? 0, canPlay: selected !== null, goTo };
}

/** Decode only the visible film. Leave its still in place if autoplay is blocked. */
export function useVisionFilm(film: VisionScene["film"], active: boolean) {
  const media = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const video = media.current;
    if (!video || !film || !active) return;
    const query = window.matchMedia(reducedMotion);
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    const compact = window.matchMedia("(max-width: 900px)");
    const portrait = film.portrait && window.matchMedia(portraitGate);
    let visible = true;
    let disposed = false;
    const update = () => {
      if (disposed) return;
      if (query.matches || connection?.saveData) {
        video.pause();
        setReady(false);
        return;
      }
      if (!visible || document.hidden) {
        video.pause();
        return;
      }
      const source =
        portrait?.matches && film.portrait
          ? film.portrait.src
          : compact.matches
            ? film.mobile
            : film.desktop;
      if (video.getAttribute("src") !== source) {
        // On rotation both camera gates share the same ten-second timeline.
        const position = video.currentTime;
        setReady(false);
        video.src = source;
        if (position > 0) video.currentTime = position;
      }
      video.muted = true;
      video.play().catch(() => {
        if (!disposed && video.paused) setReady(false);
      });
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(video);
    compact.addEventListener("change", update);
    portrait?.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    query.addEventListener("change", update);
    update();
    return () => {
      disposed = true;
      observer.disconnect();
      compact.removeEventListener("change", update);
      portrait?.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      query.removeEventListener("change", update);
      video.pause();
    };
  }, [film, active]);

  return { media, ready, started: () => setReady(true), failed: () => setReady(false) };
}
