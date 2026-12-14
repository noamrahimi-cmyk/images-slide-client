// Local Utils
import { formatInterval, intervalMsToPosition } from '../utils';

// Local Constants
import { INTERVAL_MARK_VALUES_MS } from './autoplayControls.constants';

/** Slider marks (positions on the log scale, labelled in seconds). */
export const INTERVAL_MARKS = INTERVAL_MARK_VALUES_MS.map((intervalMs) => ({
  value: intervalMsToPosition(intervalMs),
  label: formatInterval(intervalMs),
}));
