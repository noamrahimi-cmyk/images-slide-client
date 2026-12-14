// Local Interfaces
import { MediaSlot } from './MediaSlot';

// Local Constants
import { MediaLoadStatus } from '../constants';

/**
 * Contract shared by every media renderer (image, video, future types).
 * Renderers only REPORT facts (always with the post id); they never decide navigation.
 */
export interface MediaRendererProps extends MediaSlot {
  /** Load state of this post's media, for every buffered slot. IDLE is reported on unmount. */
  onLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
  /** Active slot only: the media is on screen (image loaded and decoded / video playing). */
  onReady: (postId: string) => void;
  /** Active slot only: playback finished (videos). */
  onEnded: (postId: string) => void;
  /** Active slot only: the media failed definitively (after retries) or stalled. */
  onError: (postId: string) => void;
}
