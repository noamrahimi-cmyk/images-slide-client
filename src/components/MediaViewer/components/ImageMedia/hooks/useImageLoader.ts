// React
import { SyntheticEvent, useEffect, useReducer } from 'react';

// Utils
import { logEvent } from '@/utils';

// Local Hooks
import { useReportLoadState } from '../../../hooks';

// Local Utils
import { getImageRetryDelayMs, imageLoadReducer } from '../utils';

// Local Interfaces
import { UseImageLoaderParams, UseImageLoaderResult } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS, MEDIA_VIEWER_LOG_SCOPE } from '../../../constants';
import { IMAGE_LOAD_ACTION, INITIAL_IMAGE_LOAD_STATE } from '../constants';

/**
 * Explicit load tracking of ONE image element (the renderer is keyed by post id).
 *
 * - LOADED means `load` fired AND `decode()` settled: the pixels can be painted in the very next
 *   frame, so the autoplay dwell never runs while the image is still being decoded.
 * - `error` is retried (fresh element, fresh request) per IMAGE_RETRY_DELAYS_MS, waiting for
 *   `online` when the browser is offline. FAILED only after the retries are used up.
 * - No timeout: slow is not failed.
 * - Every state change is reported to the buffer registry (and withdrawn on unmount).
 */
export const useImageLoader = ({
  postId,
  shouldLoad,
  onLoadStateChange,
}: UseImageLoaderParams): UseImageLoaderResult => {
  const [state, dispatch] = useReducer(imageLoadReducer, INITIAL_IMAGE_LOAD_STATE);
  const { status, attempt, failures, isRetryScheduled } = state;

  // Buffer permit granted → start (render-phase update: the <img> is rendered in this same pass).
  shouldLoad && status === MEDIA_LOAD_STATUS.IDLE && dispatch({ type: IMAGE_LOAD_ACTION.START });

  useReportLoadState({ postId, status, onLoadStateChange });

  useEffect(() => {
    if (!isRetryScheduled) return;

    const delayMs = getImageRetryDelayMs(failures);
    let timerId: number | undefined;
    const scheduleRetry = () => {
      logEvent(MEDIA_VIEWER_LOG_SCOPE, `Image retry #${attempt + 1} in ${delayMs} ms (${postId})`);
      timerId = window.setTimeout(() => {
        dispatch({ type: IMAGE_LOAD_ACTION.RETRY });
      }, delayMs);
    };

    if (navigator.onLine) {
      scheduleRetry();
    } else {
      logEvent(MEDIA_VIEWER_LOG_SCOPE, `Offline - image retry waits for the network (${postId})`);
      window.addEventListener('online', scheduleRetry, { once: true });
    }

    return () => {
      window.clearTimeout(timerId);
      window.removeEventListener('online', scheduleRetry);
    };
  }, [isRetryScheduled, failures, attempt, postId]);

  useEffect(() => {
    status === MEDIA_LOAD_STATUS.LOADED &&
      logEvent(MEDIA_VIEWER_LOG_SCOPE, `Image ready (${postId})`);
    status === MEDIA_LOAD_STATUS.FAILED &&
      logEvent(MEDIA_VIEWER_LOG_SCOPE, `Image failed after ${failures} errors (${postId})`);
  }, [status, failures, postId]);

  const handleLoad = (event: SyntheticEvent<HTMLImageElement>) => {
    const loadedAttempt = attempt;
    const markLoaded = () => {
      dispatch({ type: IMAGE_LOAD_ACTION.LOADED, attempt: loadedAttempt });
    };
    // `load` already proved the bytes are a valid image; a rejected decode() (e.g. decoder
    // discarded under memory pressure) is not a load failure — the browser decodes on paint.
    event.currentTarget.decode().then(markLoaded, markLoaded);
  };

  const handleError = () => {
    logEvent(MEDIA_VIEWER_LOG_SCOPE, `Image error on attempt #${attempt + 1} (${postId})`);
    dispatch({ type: IMAGE_LOAD_ACTION.ERROR, attempt, isOnline: navigator.onLine });
  };

  return { status, attempt, handleLoad, handleError };
};
