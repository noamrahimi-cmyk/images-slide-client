// Local Constants
import { MediaLoadStatus } from '../../../constants';

export interface ImageLoadState {
  status: MediaLoadStatus;
  /** Request generation: every retry mounts a fresh <img key={attempt}> (a new request). */
  attempt: number;
  /** Errors while online. Offline errors do not use up the retry budget. */
  failures: number;
  isRetryScheduled: boolean;
}
