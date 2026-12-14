// React
import { useEffect, useRef, useState } from 'react';

// Hooks
import { useLatestRef } from '@/hooks';

// Utils
import { isAbortError, logEvent } from '@/utils';

// Local Hooks
import { useReportLoadState } from '../../../hooks';

// Local Interfaces
import { UseVideoPlaybackParams, UseVideoPlaybackResult } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS, MEDIA_VIEWER_LOG_SCOPE, MediaLoadStatus } from '../../../constants';
import { VIDEO_PROGRESS_EVENTS, VIDEO_WATCHDOG_MS } from '../constants';

/**
 * Imperative lifecycle of ONE <video> element (VideoMedia is keyed by post id), in two parts:
 *
 * 1. LOAD (buffered or active): once permitted, the source is attached with preload="auto";
 *    `canplay` → LOADED, `error` → FAILED. Reported to the buffer registry.
 * 2. PLAYBACK (active only): play() explicitly (muted, so autoplay policies allow it); `playing`
 *    → ready, `ended` → ended. A watchdog fails the video only after VIDEO_WATCHDOG_MS without any
 *    progress. Becoming inactive pauses and rewinds; unmounting releases decoder + connection.
 *
 * The source is set in an effect, not via JSX: StrictMode re-runs setup on the SAME node after
 * cleanup removed the source, so the setup must (re)attach it.
 */
export const useVideoPlayback = ({
  src,
  postId,
  isActive,
  shouldLoad,
  onLoadStateChange,
  onReady,
  onEnded,
  onError,
}: UseVideoPlaybackParams): UseVideoPlaybackResult => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isLoadStarted, setIsLoadStarted] = useState(false);
  const [loadStatus, setLoadStatus] = useState<MediaLoadStatus>(MEDIA_LOAD_STATUS.IDLE);
  const [playbackStatus, setPlaybackStatus] = useState<MediaLoadStatus>(MEDIA_LOAD_STATUS.LOADING);
  const callbacksRef = useLatestRef({ onReady, onEnded, onError });

  // Buffer permit granted → start; sticky, so a started download is never aborted halfway.
  shouldLoad && !isLoadStarted && setIsLoadStarted(true);

  useReportLoadState({ postId, status: loadStatus, onLoadStateChange });

  // 1. LOAD
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isLoadStarted) return;

    const handleCanPlay = () => {
      setLoadStatus(MEDIA_LOAD_STATUS.LOADED);
    };
    const handleError = () => {
      setLoadStatus(MEDIA_LOAD_STATUS.FAILED);
    };

    video.addEventListener('canplay', handleCanPlay);
    video.addEventListener('error', handleError);
    video.muted = true;
    video.preload = 'auto';
    video.src = src;
    setLoadStatus(MEDIA_LOAD_STATUS.LOADING);

    return () => {
      video.removeEventListener('canplay', handleCanPlay);
      video.removeEventListener('error', handleError);
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  }, [src, isLoadStarted]);

  // 2. PLAYBACK
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !isActive || !isLoadStarted) return;

    let isDisposed = false;
    let hasStarted = false;
    let hasFailed = false;
    let watchdogId: number | undefined;

    const clearWatchdog = () => {
      window.clearTimeout(watchdogId);
    };

    const fail = (reason: string) => {
      if (isDisposed || hasFailed) return;
      hasFailed = true;
      clearWatchdog();
      logEvent(MEDIA_VIEWER_LOG_SCOPE, `Video failed (${postId}): ${reason}`);
      setPlaybackStatus(MEDIA_LOAD_STATUS.FAILED);
      callbacksRef.current.onError(postId);
    };

    const armWatchdog = () => {
      clearWatchdog();
      watchdogId = window.setTimeout(() => {
        // Browsers may legitimately hold playback in a background tab: wait, don't fail.
        if (document.hidden) {
          armWatchdog();
          return;
        }
        fail(hasStarted ? 'playback stalled' : 'no download progress');
      }, VIDEO_WATCHDOG_MS);
    };

    const handleProgress = () => {
      hasFailed || armWatchdog();
    };

    const handlePlaying = () => {
      armWatchdog();
      if (hasStarted) return;
      hasStarted = true;
      setPlaybackStatus(MEDIA_LOAD_STATUS.LOADED);
      callbacksRef.current.onReady(postId);
    };

    const handleEnded = () => {
      clearWatchdog();
      callbacksRef.current.onEnded(postId);
    };

    const handleError = () => {
      fail(video.error?.message ?? 'media error');
    };

    VIDEO_PROGRESS_EVENTS.forEach((eventName) => {
      video.addEventListener(eventName, handleProgress);
    });
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    setPlaybackStatus(MEDIA_LOAD_STATUS.LOADING);
    if (video.error) {
      // Already failed while it was buffered.
      fail(video.error.message || 'media error');
    } else {
      armWatchdog();
      video.play().catch((error: unknown) => {
        isAbortError(error) || fail(String(error));
      });
    }

    return () => {
      isDisposed = true;
      clearWatchdog();
      VIDEO_PROGRESS_EVENTS.forEach((eventName) => {
        video.removeEventListener(eventName, handleProgress);
      });
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
      // Navigated away but still buffered (e.g. it became "next" again): restart from the top.
      video.pause();
      video.currentTime = 0;
    };
  }, [isActive, isLoadStarted, postId, callbacksRef]);

  return { videoRef, playbackStatus };
};
