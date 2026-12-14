// MUI Icons
import { Pause, PlayArrow } from '@mui/icons-material';

export const AUTOPLAY_CONTROLS_TEXT = {
  PLAY: 'Autoplay',
  PAUSE: 'Pause',
  INTERVAL_LABEL: (formattedInterval: string) =>
    `Image interval: ${formattedInterval} · videos play to the end`,
} as const;

export const AUTOPLAY_ICONS = {
  PLAY: <PlayArrow />,
  PAUSE: <Pause />,
} as const;

/** Resolution of the logarithmic slider (positions 0..SLIDER_STEPS). */
export const SLIDER_STEPS = 1_000;

/** Labelled marks on the slider rail. */
export const INTERVAL_MARK_VALUES_MS: readonly number[] = [100, 1_000, 10_000, 60_000];
