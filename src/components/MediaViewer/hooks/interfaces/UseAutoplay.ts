// Interfaces
import { Post } from '@/interfaces';

export interface UseAutoplayParams {
  post: Post | undefined;
  currentIndex: number;
  /** The next post is loaded AND its media is settled (ready, or failed definitively). */
  canAdvance: boolean;
  /** Last post of the whole feed is displayed. */
  isEndOfFeed: boolean;
  defaultIntervalMs: number;
  /** Compare-and-set advance (see usePostNavigation.advanceFrom). */
  onAdvance: (expectedIndex: number) => void;
}

export interface UseAutoplayResult {
  isPlaying: boolean;
  intervalMs: number;
  toggle: () => void;
  setIntervalMs: (intervalMs: number) => void;
  reportReady: (postId: string) => void;
  reportEnded: (postId: string) => void;
  reportFailed: (postId: string) => void;
}
