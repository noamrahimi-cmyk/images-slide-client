// React
import { useEffect } from 'react';

// Local Interfaces
import { UseActiveImageSignalsParams } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../../../constants';

/**
 * Translates the load state into playback facts for autoplay, but only while this image is the
 * displayed one. A buffered image that is already LOADED reports `ready` the moment it becomes
 * active, so its dwell starts when it is actually shown, not when it finished downloading.
 */
export const useActiveImageSignals = ({
  postId,
  isActive,
  status,
  onReady,
  onError,
}: UseActiveImageSignalsParams): void => {
  useEffect(() => {
    if (!isActive) return;
    status === MEDIA_LOAD_STATUS.LOADED && onReady(postId);
    status === MEDIA_LOAD_STATUS.FAILED && onError(postId);
  }, [isActive, status, postId, onReady, onError]);
};
