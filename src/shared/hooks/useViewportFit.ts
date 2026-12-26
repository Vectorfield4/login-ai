import { useLayoutEffect, useRef, useState } from "react";

/** Space kept between a fitted panel and the viewport edge, px. */
export const VIEWPORT_MARGIN = 12;

/** Row the panel hangs off: viewport offset and width, px. */
export interface FitAnchor {
  top: number;
  left: number;
  width: number;
}

/** Panel size as rendered, px. */
export interface FitPanel {
  width: number;
  height: number;
}

/** Visible viewport size, px. */
export interface FitViewport {
  width: number;
  height: number;
}

/** How a panel anchored at its row's `top: 0; left: 100%` stays on screen. */
export interface FlyoutFit {
  /** Offset from the anchor, px. Negative lifts the panel up. */
  offsetTop: number;
  /** Offset from the anchor, px. Negative flips the panel to the anchor's left. */
  offsetLeft: number;
  /**
   * Height cap for a panel taller than the viewport, px. The caller scrolls the
   * panel when the cap is set, because lifting alone cannot fit the content.
   */
  maxHeight?: number;
}

/**
 * Fits a panel that hangs off a menu row inside the viewport.
 *
 * Vertically the panel is anchored at `top: 0` of its row, so a row near the
 * bottom of a menu pushes the whole panel below the fold: the fit lifts it
 * until its bottom sits `VIEWPORT_MARGIN` above the edge, and caps the height
 * when even the lifted panel cannot fit. Horizontally the panel opens at
 * `left: 100%`, so the deepest level can run off the right edge on a narrow
 * desktop: the fit flips it to the anchor's left instead.
 */
export function computeFlyoutFit(
  anchor: FitAnchor,
  panel: FitPanel,
  viewport: FitViewport,
): FlyoutFit {
  const usableHeight = viewport.height - VIEWPORT_MARGIN * 2;
  const maxHeight = panel.height > usableHeight ? usableHeight : undefined;
  const fitted = maxHeight ?? panel.height;
  const cap = maxHeight === undefined ? {} : { maxHeight };

  // The lift never crosses the top margin: a panel that would overshoot is
  // capped first, and a capped panel starts above `VIEWPORT_MARGIN` by
  // construction.
  const bottomFits = anchor.top + fitted <= viewport.height - VIEWPORT_MARGIN;
  const offsetTop = bottomFits ? 0 : viewport.height - VIEWPORT_MARGIN - anchor.top - fitted;
  const rightFits = anchor.left + anchor.width + panel.width <= viewport.width - VIEWPORT_MARGIN;

  return { offsetTop, offsetLeft: rightFits ? 0 : -panel.width, ...cap };
}

/**
 * Place sibling columns next to their expanded rows. CSS bounds each column's
 * height separately, so use its visible height even when the inside can scroll.
 * The wrapper's top is stable while the columns slide relative to one another.
 */
export function useViewportFit<T extends HTMLElement>(parentOffset = 0) {
  const ref = useRef<T>(null);
  const [offsetTop, setOffsetTop] = useState(0);

  useLayoutEffect(() => {
    const panel = ref.current;
    const wrapper = panel?.parentElement;
    if (!panel || !wrapper) return;
    const previous = panel.previousElementSibling;
    const row = previous?.querySelector('[aria-expanded="true"]')?.parentElement;

    const measure = () => {
      const rect = wrapper.getBoundingClientRect();
      const top = rect.top + (Number.parseFloat(getComputedStyle(wrapper).paddingTop) || 0);
      const offset =
        row && previous ? Math.max(0, parentOffset + row.offsetTop - previous.scrollTop) : 0;
      const box = panel.getBoundingClientRect();
      const fit = computeFlyoutFit(
        { top: top + offset, left: rect.left, width: rect.width },
        { width: box.width, height: box.height || panel.scrollHeight },
        { width: window.innerWidth, height: window.innerHeight },
      );
      setOffsetTop(offset + fit.offsetTop);
    };

    measure();
    previous?.addEventListener("scroll", measure);
    window.addEventListener("resize", measure);
    return () => {
      previous?.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [parentOffset]);

  return { ref, offsetTop };
}
