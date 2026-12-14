// React
import { SyntheticEvent } from 'react';

// Local Constants
import { MediaLoadStatus } from '../../../../constants';

export interface UseImageLoaderParams {
  postId: string;
  /** Buffer permit. Once granted, loading continues even if the permit is withdrawn. */
  shouldLoad: boolean;
  onLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
}

export interface UseImageLoaderResult {
  status: MediaLoadStatus;
  /** Key for the <img>: each retry is a new element, therefore a new request. */
  attempt: number;
  handleLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
  handleError: () => void;
}

export interface UseActiveImageSignalsParams {
  postId: string;
  isActive: boolean;
  status: MediaLoadStatus;
  onReady: (postId: string) => void;
  onError: (postId: string) => void;
}
