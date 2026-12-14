// Local Interfaces
import { MediaSlot } from '../../../interfaces';

// Local Constants
import { MediaLoadStatus } from '../../../constants';

export interface StageContentProps {
  /** Current post + buffer, in feed order. Empty = no post to show. */
  slots: readonly MediaSlot[];
  isPending: boolean;
  isInitialError: boolean;
  isRetrying: boolean;
  onRetry: () => void;
  onMediaLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
  onMediaReady: (postId: string) => void;
  onMediaEnded: (postId: string) => void;
  onMediaError: (postId: string) => void;
}
