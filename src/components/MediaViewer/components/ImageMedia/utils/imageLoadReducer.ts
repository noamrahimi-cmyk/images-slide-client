// Local Interfaces
import { ImageLoadState } from '../interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../../../constants';
import { IMAGE_LOAD_ACTION, IMAGE_RETRY_DELAYS_MS, ImageLoadAction } from '../constants';

/**
 * Load lifecycle of ONE image element, as a pure state machine:
 *
 *   IDLE --START--> LOADING --LOADED--> LOADED
 *                     │  ▲
 *               ERROR │  │ RETRY (new attempt = new request)
 *                     ▼  │
 *              (retry scheduled) --budget exhausted--> FAILED
 *
 * LOADED and FAILED are final. Events that belong to an older attempt are ignored.
 */
export const imageLoadReducer = (
  state: ImageLoadState,
  action: ImageLoadAction,
): ImageLoadState => {
  switch (action.type) {
    case IMAGE_LOAD_ACTION.START:
      return state.status === MEDIA_LOAD_STATUS.IDLE
        ? { ...state, status: MEDIA_LOAD_STATUS.LOADING }
        : state;

    case IMAGE_LOAD_ACTION.LOADED:
      return state.status === MEDIA_LOAD_STATUS.LOADING && action.attempt === state.attempt
        ? { ...state, status: MEDIA_LOAD_STATUS.LOADED }
        : state;

    case IMAGE_LOAD_ACTION.ERROR: {
      const isCurrentAttempt =
        state.status === MEDIA_LOAD_STATUS.LOADING &&
        action.attempt === state.attempt &&
        !state.isRetryScheduled;
      if (!isCurrentAttempt) return state;

      const failures = action.isOnline ? state.failures + 1 : state.failures;
      return failures > IMAGE_RETRY_DELAYS_MS.length
        ? { ...state, failures, status: MEDIA_LOAD_STATUS.FAILED }
        : { ...state, failures, isRetryScheduled: true };
    }

    case IMAGE_LOAD_ACTION.RETRY:
      return state.isRetryScheduled
        ? { ...state, attempt: state.attempt + 1, isRetryScheduled: false }
        : state;
  }
};

/** Delay before the next retry, given the number of failures so far. */
export const getImageRetryDelayMs = (failures: number): number =>
  IMAGE_RETRY_DELAYS_MS.at(Math.max(failures - 1, 0)) ?? 0;
