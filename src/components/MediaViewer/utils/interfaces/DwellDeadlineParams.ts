// Interfaces
import { Post } from '@/interfaces';

// Local Interfaces
import { MediaSignal } from '../../interfaces';

export interface DwellDeadlineParams {
  post: Post | undefined;
  signal: MediaSignal | null;
  /** performance.now() when autoplay was last switched on. */
  playStartedAt: number;
  intervalMs: number;
  errorDwellMs: number;
}
