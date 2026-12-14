// React
import { useEffect } from 'react';

// Local Interfaces
import { UseReportLoadStateParams } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../constants';

/**
 * Used by every media renderer: publishes its element's load state to the buffer registry, and
 * withdraws it (IDLE) when the element unmounts.
 */
export const useReportLoadState = ({
  postId,
  status,
  onLoadStateChange,
}: UseReportLoadStateParams): void => {
  useEffect(() => {
    onLoadStateChange(postId, status);
    return () => {
      onLoadStateChange(postId, MEDIA_LOAD_STATUS.IDLE);
    };
  }, [postId, status, onLoadStateChange]);
};
