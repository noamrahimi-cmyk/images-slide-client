/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// React
import { useEffect } from 'react';

// Utils
import { logEvent } from '@/utils';

// Constants
import { POSTS_PAGE_SIZE } from '@/constants';

// Local Hooks
import { useArrowKeyNavigation } from './useArrowKeyNavigation';
import { useAutoplay } from './useAutoplay';
import { useFeedPrefetch } from './useFeedPrefetch';
import { useMediaLoadStates } from './useMediaLoadStates';
import { usePostNavigation } from './usePostNavigation';
import { usePostsFeed } from './usePostsFeed';

// Local Utils
import { computeLookahead, getBufferSlots, isMediaSettled } from '../utils';

// Local Interfaces
import { MediaViewerProps } from '../interfaces';
import { MediaViewerModel } from './interfaces';

// Local Constants
import { AUTOPLAY_INTERVAL_MS, MEDIA_BUFFER, MEDIA_VIEWER_LOG_SCOPE } from '../constants';

/**
 * Facade: wires the independent hooks together and returns the view model.
 * Order (no cycles): feed -> navigation -> media load states -> autoplay -> prefetch
 * -> media buffer -> keyboard.
 */
export const useMediaViewer = ({
  source,
  pageSize = POSTS_PAGE_SIZE,
  defaultAutoplayIntervalMs = AUTOPLAY_INTERVAL_MS.DEFAULT,
  isKeyboardNavigationEnabled = true,
}: MediaViewerProps): MediaViewerModel => {
  const feed = usePostsFeed({ source, pageSize });
  const { posts } = feed;
  const loadedCount = posts.length;

  const { currentIndex, canGoPrevious, canGoNext, goPrevious, goNext, advanceFrom } =
    usePostNavigation({ count: loadedCount });

  // Always derived from the index — never stored.
  const currentPost = posts.at(currentIndex);
  const hasPosts = loadedCount > 0;
  const isEndOfFeed = hasPosts && !canGoNext && !feed.hasNextPage;
  const isWaitingForNextPage = hasPosts && !canGoNext && feed.hasNextPage;

  // Real media state, reported by the mounted elements (never inferred from having a URL).
  const { loadStates, reportLoadState } = useMediaLoadStates();
  const nextPost = posts.at(currentIndex + 1);
  const isNextMediaSettled = nextPost !== undefined && isMediaSettled(loadStates.get(nextPost.id));

  const autoplay = useAutoplay({
    post: currentPost,
    currentIndex,
    canAdvance: canGoNext && isNextMediaSettled,
    isEndOfFeed,
    defaultIntervalMs: defaultAutoplayIntervalMs,
    onAdvance: advanceFrom,
  });

  const msPerPost = autoplay.isPlaying ? autoplay.intervalMs : Number.POSITIVE_INFINITY;
 
  useFeedPrefetch({
    currentIndex,
    loadedCount,
    pageSize,
    hasNextPage: feed.hasNextPage,
    isFetching: feed.isFetching,
    isNextPageError: feed.isNextPageError,
    msPerPost,
    requestNextPage: feed.requestNextPage,
  });

  // Buffer: which media elements stay mounted around the current post, and which may download.
  const mediaSlots = getBufferSlots({
    posts,
    currentIndex,
    loadStates,
    imagesAhead: computeLookahead({
      budgetMs: MEDIA_BUFFER.BUDGET_MS,
      msPerPost,
      min: MEDIA_BUFFER.MIN_IMAGES_AHEAD,
      max: MEDIA_BUFFER.MAX_IMAGES_AHEAD,
    }),
    imagesBehind: MEDIA_BUFFER.IMAGES_BEHIND,
    videosAhead: MEDIA_BUFFER.VIDEOS_AHEAD,
    maxConcurrentLoads: MEDIA_BUFFER.MAX_CONCURRENT_LOADS,
  });

  useArrowKeyNavigation({
    onPrevious: goPrevious,
    onNext: goNext,
    isEnabled: isKeyboardNavigationEnabled,
  });

  const currentPostId = currentPost?.id;
  const currentMediaType = currentPost?.mediaType;
  useEffect(() => {
    currentPostId !== undefined &&
      logEvent(
        MEDIA_VIEWER_LOG_SCOPE,
        `Showing #${currentIndex + 1} (${currentPostId}, ${String(currentMediaType)})`,
      );
  }, [currentIndex, currentPostId, currentMediaType]);

  useEffect(() => {
    hasPosts && logEvent(MEDIA_VIEWER_LOG_SCOPE, `Loaded posts: ${loadedCount}`);
  }, [hasPosts, loadedCount]);

  return {
    currentPost,
    currentIndex,
    loadedCount,
    firstLoadedTimestamp: posts.at(0)?.timestamp,
    lastLoadedTimestamp: posts.at(-1)?.timestamp,

    isPending: feed.isPending,
    isInitialError: feed.isInitialError,
    isFetching: feed.isFetching,
    isFetchingNextPage: feed.isFetchingNextPage,
    isNextPageError: feed.isNextPageError,
    isPaused: feed.isPaused,
    isEndOfFeed,
    isWaitingForNextPage,

    canGoPrevious,
    canGoNext,
    goPrevious,
    goNext,

    isAutoplayEnabled: autoplay.isPlaying,
    autoplayIntervalMs: autoplay.intervalMs,
    toggleAutoplay: autoplay.toggle,
    setAutoplayIntervalMs: autoplay.setIntervalMs,

    mediaSlots,
    onMediaLoadStateChange: reportLoadState,
    onMediaReady: autoplay.reportReady,
    onMediaEnded: autoplay.reportEnded,
    onMediaError: autoplay.reportFailed,

    retry: feed.retry,
  };
};
