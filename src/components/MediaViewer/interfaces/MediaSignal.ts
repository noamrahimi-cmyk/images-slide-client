// Local Constants
import { MediaSignalKind } from '../constants';

/** Latest lifecycle fact reported for a post. `at` is a performance.now() timestamp. */
export interface MediaSignal {
  postId: string;
  kind: MediaSignalKind;
  at: number;
}
