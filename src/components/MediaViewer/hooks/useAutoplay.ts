// React
import { useCallback, useEffect, useState } from 'react';

// Hooks
import { useLatestRef } from '@/hooks';

// Utils
import { logEvent } from '@/utils';

// Local Utils
import { clamp, computeDwellDeadline } from '../utils';

// Local Interfaces
import { MediaSignal } from '../interfaces';
import { UseAutoplayParams, UseAutoplayResult } from './interfaces';

// Local Constants
import {
  AUTOPLAY_INTERVAL_MS,
  MEDIA_ERROR_DWELL_MS,
  MEDIA_SIGNAL,
  MEDIA_VIEWER_LOG_SCOPE,
  MediaSignalKind,
} from '../constants';

const clampInterval = (intervalMs: number) =>
  clamp(Math.round(intervalMs), AUTOPLAY_INTERVAL_MS.MIN, AUTOPLAY_INTERVAL_MS.MAX);

/**
 * The ONE coordinated autoplay mechanism for images and videos.
 *
 * Renderers report facts (ready / ended / failed). From the latest fact an ABSOLUTE deadline is
 * derived (computeDwellDeadline); a single effect owns a single timeout towards that deadline.
 * - image: leaves `intervalMs` after it was actually on screen (loaded + decoded)
 * - video: no timer while playing; leaves as soon as it fires `ended`
 * - failure: leaves after a short error dwell, so autoplay can never get stuck
 * - not ready yet: no deadline at all, however long the interval has expired
 *
 * Two gates, both required to advance:
 *   1. the deadline of the CURRENT post has passed (it was really shown for its dwell), and
 *   2. `canAdvance`: the NEXT post is loaded and its media is settled (ready or failed).
 * When the deadline passes first, the timer only logs and waits; when `canAdvance` flips later,
 * the effect re-arms with the (already passed) absolute deadline and advances immediately.
 */
export const useAutoplay = ({
  post,
  currentIndex,
  canAdvance,
  isEndOfFeed,
  defaultIntervalMs,
  onAdvance,
}: UseAutoplayParams): UseAutoplayResult => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [intervalMs, setIntervalMsState] = useState(() => clampInterval(defaultIntervalMs));
  const [playStartedAt, setPlayStartedAt] = useState(0);
  const [signal, setSignal] = useState<MediaSignal | null>(null);

  const postId = post?.id;
  const latestRef = useLatestRef({ postId, canAdvance, isEndOfFeed, onAdvance });

  const deadline = computeDwellDeadline({
    post,
    signal,
    playStartedAt,
    intervalMs,
    errorDwellMs: MEDIA_ERROR_DWELL_MS,
  });

  useEffect(() => {
    if (!isPlaying || deadline === null) return;

    const armedIndex = currentIndex;
    const timerId = window.setTimeout(
      () => {
        const latest = latestRef.current;
        if (latest.isEndOfFeed) {
          logEvent(MEDIA_VIEWER_LOG_SCOPE, 'Autoplay reached the end of the feed - stopping');
          setIsPlaying(false);
          return;
        }
        if (!latest.canAdvance) {
          // Dwell is over, but the next post (page or media) is not ready: hold the current post.
          logEvent(
            MEDIA_VIEWER_LOG_SCOPE,
            `Autoplay waits on #${armedIndex + 1}: next post/media not ready yet`,
          );
          return;
        }
        logEvent(MEDIA_VIEWER_LOG_SCOPE, `Autoplay advances from #${armedIndex + 1}`);
        latest.onAdvance(armedIndex);
      },
      Math.max(0, deadline - performance.now()),
    );

    return () => {
      window.clearTimeout(timerId);
    };
  }, [isPlaying, deadline, canAdvance, isEndOfFeed, currentIndex, latestRef]);

  // Reports about a post that is no longer displayed are dropped (identity guard).
  const report = useCallback(
    (reportedPostId: string, kind: MediaSignalKind) => {
      if (reportedPostId !== latestRef.current.postId) return;
      setSignal({ postId: reportedPostId, kind, at: performance.now() });
    },
    [latestRef],
  );

  const reportReady = useCallback(
    (reportedPostId: string) => {
      report(reportedPostId, MEDIA_SIGNAL.READY);
    },
    [report],
  );
  const reportEnded = useCallback(
    (reportedPostId: string) => {
      report(reportedPostId, MEDIA_SIGNAL.ENDED);
    },
    [report],
  );
  const reportFailed = useCallback(
    (reportedPostId: string) => {
      report(reportedPostId, MEDIA_SIGNAL.FAILED);
    },
    [report],
  );

  const toggle = useCallback(() => {
    logEvent(MEDIA_VIEWER_LOG_SCOPE, isPlaying ? 'Autoplay paused' : 'Autoplay started');
    setIsPlaying(!isPlaying);
    // The current image gets a full interval from the moment autoplay is switched on.
    setPlayStartedAt(performance.now());
  }, [isPlaying]);

  const setIntervalMs = useCallback((nextIntervalMs: number) => {
    setIntervalMsState(clampInterval(nextIntervalMs));
  }, []);

  return { isPlaying, intervalMs, toggle, setIntervalMs, reportReady, reportEnded, reportFailed };
};
