// Local Constants
import { MediaLoadStatus } from '../../constants';

export interface UseMediaLoadStatesResult {
  /** Load state per post id, only for mounted (buffered) media. A missing entry means IDLE. */
  loadStates: ReadonlyMap<string, MediaLoadStatus>;
  /** Stable callback for renderers. Reporting IDLE removes the entry. */
  reportLoadState: (postId: string, status: MediaLoadStatus) => void;
}

export interface UseReportLoadStateParams {
  postId: string;
  status: MediaLoadStatus;
  onLoadStateChange: (postId: string, status: MediaLoadStatus) => void;
}
