import { describe, expect, it } from "vitest";
import { updateAppBarVisibility } from "./visibility";

describe("app bar visibility", () => {
  it("keeps the header visible near the page top", () => {
    expect(
      updateAppBarVisibility({
        currentY: 80,
        previousY: 90,
        accumulatedDelta: 30,
        hidden: true,
        forcedVisible: false,
      }),
    ).toEqual({ hidden: false, accumulatedDelta: 0 });
  });

  it("hides after deliberate downward movement and reveals after upward movement", () => {
    const down = updateAppBarVisibility({
      currentY: 120,
      previousY: 100,
      accumulatedDelta: 0,
      hidden: false,
      forcedVisible: false,
    });
    expect(down.hidden).toBe(true);

    const up = updateAppBarVisibility({
      currentY: 106,
      previousY: 120,
      accumulatedDelta: 0,
      hidden: true,
      forcedVisible: false,
    });
    expect(up.hidden).toBe(false);
  });

  it("ignores short movements until the direction threshold is crossed", () => {
    expect(
      updateAppBarVisibility({
        currentY: 108,
        previousY: 103,
        accumulatedDelta: 0,
        hidden: false,
        forcedVisible: false,
      }),
    ).toEqual({ hidden: false, accumulatedDelta: 5 });
  });

  it("keeps the header visible while focus or a menu requires it", () => {
    expect(
      updateAppBarVisibility({
        currentY: 400,
        previousY: 360,
        accumulatedDelta: 30,
        hidden: true,
        forcedVisible: true,
      }),
    ).toEqual({ hidden: false, accumulatedDelta: 0 });
  });
});
