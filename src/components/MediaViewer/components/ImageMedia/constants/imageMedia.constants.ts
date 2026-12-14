// Local Interfaces
import { ImageLoadState } from '../interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../../../constants';

/**
 * Wait before each retry of a failed image request (one entry per retry). A failure while the
 * browser is offline does not use up a retry: the retry waits for the `online` event instead.
 *
 * There is deliberately NO load timeout: a slow image is not a failed image. Autoplay waits for
 * it; only an `error` (after these retries) counts as a failure.
 */
export const IMAGE_RETRY_DELAYS_MS: readonly number[] = [1_000, 3_000];

export const IMAGE_LOAD_ACTION = {
  START: 'start',
  LOADED: 'loaded',
  ERROR: 'error',
  RETRY: 'retry',
} as const;

export const INITIAL_IMAGE_LOAD_STATE: ImageLoadState = {
  status: MEDIA_LOAD_STATUS.IDLE,
  attempt: 0,
  failures: 0,
  isRetryScheduled: false,
};
