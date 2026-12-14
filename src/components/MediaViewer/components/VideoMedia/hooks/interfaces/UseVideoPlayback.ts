// React
import { RefObject } from 'react';

// Local Constants
import { MediaLoadStatus } from '../../../../constants';

export interface UseVideoPlaybackParams {
  src: string;
  postId: string;
  isActive: boolean;
  /** Buffer permit. Once granted, loading continues even if the permit is withdrawn. */
  shouldLoad: boolean;
  onLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
  onReady: (postId: string) => void;
  onEnded: (postId: string) => void;
  onError: (postId: string) => void;
}

export interface UseVideoPlaybackResult {
  videoRef: RefObject<HTMLVideoElement | null>;
  /** Playback of the active video: LOADING (not started) · LOADED (playing) · FAILED. */
  playbackStatus: MediaLoadStatus;
}
