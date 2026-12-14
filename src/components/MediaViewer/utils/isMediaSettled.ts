// Local Constants
import { MEDIA_LOAD_STATUS, MediaLoadStatus } from '../constants';

/**
 * The media reached a final state: it can be shown (LOADED) or will show the error placeholder
 * (FAILED). Autoplay only moves to a post whose media is settled.
 */
export const isMediaSettled = (status: MediaLoadStatus | undefined): boolean =>
  status === MEDIA_LOAD_STATUS.LOADED || status === MEDIA_LOAD_STATUS.FAILED;
