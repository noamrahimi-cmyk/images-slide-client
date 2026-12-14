// Constants
import { MEDIA_TYPE } from '@/constants';

// Local Interfaces
import { DwellDeadlineParams } from './interfaces';

// Local Constants
import { MEDIA_SIGNAL } from '../constants';

/**
 * Absolute time (performance.now() base) at which autoplay should leave the current post,
 * or `null` when it must wait (media not ready yet, or a video still playing).
 *
 * Absolute deadlines make re-arming idempotent: re-renders (e.g. a page being appended)
 * can never extend how long a post is shown.
 */
export const computeDwellDeadline = ({
  post,
  signal,
  playStartedAt,
  intervalMs,
  errorDwellMs,
}: DwellDeadlineParams): number | null => {
  // Facts about another post (stale) are ignored by identity.
  if (!post || signal?.postId !== post.id) return null;

  // Dwell counts from "visible AND autoplay on".
  const start = Math.max(signal.at, playStartedAt);

  if (signal.kind === MEDIA_SIGNAL.FAILED) return start + Math.min(intervalMs, errorDwellMs);
  if (post.mediaType === MEDIA_TYPE.VIDEO) return signal.kind === MEDIA_SIGNAL.ENDED ? start : null;
  return start + intervalMs;
};
