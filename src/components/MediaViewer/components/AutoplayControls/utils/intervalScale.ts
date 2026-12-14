// Local Constants
import { AUTOPLAY_INTERVAL_MS } from '../../../constants';
import { SLIDER_STEPS } from '../constants/autoplayControls.constants';

const LOG_MIN = Math.log(AUTOPLAY_INTERVAL_MS.MIN);
const LOG_RANGE = Math.log(AUTOPLAY_INTERVAL_MS.MAX) - LOG_MIN;

/** Human-friendly steps: 10 ms below 1 s, 100 ms below 10 s, whole seconds above. */
const roundInterval = (intervalMs: number): number => {
  const step = intervalMs < 1_000 ? 10 : intervalMs < 10_000 ? 100 : 1_000;
  return Math.round(intervalMs / step) * step;
};

/** Slider position (0..SLIDER_STEPS) → interval in ms, on a logarithmic scale. */
export const positionToIntervalMs = (position: number): number =>
  roundInterval(Math.exp(LOG_MIN + (position / SLIDER_STEPS) * LOG_RANGE));

/** Interval in ms → slider position (inverse of positionToIntervalMs). */
export const intervalMsToPosition = (intervalMs: number): number =>
  Math.round(((Math.log(intervalMs) - LOG_MIN) / LOG_RANGE) * SLIDER_STEPS);

/** 100 → "0.1 s", 2500 → "2.5 s", 60000 → "60 s". */
export const formatInterval = (intervalMs: number): string =>
  `${String(Number((intervalMs / 1_000).toFixed(2)))} s`;

export const formatSliderPosition = (position: number): string =>
  formatInterval(positionToIntervalMs(position));
