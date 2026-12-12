export interface AppBarVisibilityInput {
  currentY: number;
  previousY: number;
  accumulatedDelta: number;
  hidden: boolean;
  forcedVisible: boolean;
}

export interface AppBarVisibilityState {
  hidden: boolean;
  accumulatedDelta: number;
}

const TOP_VISIBLE_PX = 80;
const DIRECTION_THRESHOLD_PX = 12;

/** Apply direction hysteresis so small scroll fluctuations do not hide the header. */
export function updateAppBarVisibility({
  currentY,
  previousY,
  accumulatedDelta,
  hidden,
  forcedVisible,
}: AppBarVisibilityInput): AppBarVisibilityState {
  if (currentY <= TOP_VISIBLE_PX || forcedVisible) {
    return { hidden: false, accumulatedDelta: 0 };
  }

  const delta = currentY - previousY;
  if (Math.sign(delta) !== Math.sign(accumulatedDelta)) accumulatedDelta = 0;
  accumulatedDelta += delta;

  if (accumulatedDelta >= DIRECTION_THRESHOLD_PX) {
    return { hidden: true, accumulatedDelta };
  }
  if (accumulatedDelta <= -DIRECTION_THRESHOLD_PX) {
    return { hidden: false, accumulatedDelta };
  }

  return { hidden, accumulatedDelta };
}
