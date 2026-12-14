// Interfaces
import { Post } from '@/interfaces';

// Local Constants
import { MediaLoadStatus } from '../../constants';

export interface BufferSlotsParams {
  posts: readonly Post[];
  currentIndex: number;
  /** Load state per post id; a missing entry means IDLE. */
  loadStates: ReadonlyMap<string, MediaLoadStatus>;
  imagesAhead: number;
  imagesBehind: number;
  videosAhead: number;
  maxConcurrentLoads: number;
}
