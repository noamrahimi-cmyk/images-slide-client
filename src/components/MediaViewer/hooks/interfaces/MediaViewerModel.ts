// Interfaces
import { Post } from '@/interfaces';

// Local Interfaces
import { MediaSlot } from '../../interfaces';

// Local Constants
import { MediaLoadStatus } from '../../constants';

/** View model returned by useMediaViewer — everything the MediaViewer view renders. */
export interface MediaViewerModel {
  currentPost: Post | undefined;
  currentIndex: number;
  loadedCount: number;
  firstLoadedTimestamp: string | undefined;
  lastLoadedTimestamp: string | undefined;

  isPending: boolean;
  isInitialError: boolean;
  /** Any request of the feed in flight (e.g. retrying the initial load). */
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isNextPageError: boolean;
  isPaused: boolean;
  isEndOfFeed: boolean;
  /** At the last loaded post while more pages exist. */
  isWaitingForNextPage: boolean;

  canGoPrevious: boolean;
  canGoNext: boolean;
  goPrevious: () => void;
  goNext: () => void;

  isAutoplayEnabled: boolean;
  autoplayIntervalMs: number;
  toggleAutoplay: () => void;
  setAutoplayIntervalMs: (intervalMs: number) => void;

  /** Mounted media elements: the current post plus its buffer, in feed order. */
  mediaSlots: MediaSlot[];
  onMediaLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
  onMediaReady: (postId: string) => void;
  onMediaEnded: (postId: string) => void;
  onMediaError: (postId: string) => void;

  retry: () => void;
}
