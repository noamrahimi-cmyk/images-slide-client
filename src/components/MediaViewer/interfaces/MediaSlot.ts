// Interfaces
import { Post } from '@/interfaces';

/** One mounted media element of the buffer (see utils/getBufferSlots). */
export interface MediaSlot {
  post: Post;
  /** This is posts[currentIndex]: the only visible slot, and the only one that plays or reports playback facts. */
  isActive: boolean;
  /** The buffer allows this media to download now (priority queue with limited concurrency). */
  shouldLoad: boolean;
}
