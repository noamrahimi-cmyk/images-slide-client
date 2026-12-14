// React
import { useCallback } from 'react';

// TanStack
import { useInfiniteQuery } from '@tanstack/react-query';

// Utils
import { logEvent } from '@/utils';

// Local Utils
import { selectPosts } from '../utils';

// Local Interfaces
import { UsePostsFeedParams, UsePostsFeedResult } from './interfaces';

// Local Constants
import { EMPTY_POSTS, INITIAL_CURSOR, MEDIA_VIEWER_LOG_SCOPE } from '../constants';

/**
 * Server state of the feed: cursor-paginated infinite query flattened into one posts array.
 *
 * The loaded feed is a stable snapshot for the session: no stale/focus/reconnect refetch.
 * A background refetch would re-request every loaded page (shifting items under currentIndex
 * if the backend changed) and keep `isFetching` true, blocking the next-page prefetch.
 * Note: a next-page error marks the query invalidated, so focus/reconnect refetch must be off
 * explicitly — staleTime: Infinity alone is not enough.
 */
export const usePostsFeed = ({ source, pageSize }: UsePostsFeedParams): UsePostsFeedResult => {
  const {
    data,
    isPending,
    isError,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
    isPaused,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: [...source.queryKey, { pageSize }],
    queryFn: ({ pageParam, signal }) =>
      source.fetchPage({ cursor: pageParam, limit: pageSize, signal }),
    initialPageParam: INITIAL_CURSOR,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    select: selectPosts,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const hasData = data !== undefined;

  // `cancelRefetch: false` joins an in-flight fetch. The default (true) cancels it and starts over,
  // which at fast autoplay can starve pagination completely.
  const requestNextPage = useCallback(() => {
    logEvent(MEDIA_VIEWER_LOG_SCOPE, 'Prefetching next page');
    void fetchNextPage({ cancelRefetch: false });
  }, [fetchNextPage]);

  const retry = useCallback(() => {
    logEvent(MEDIA_VIEWER_LOG_SCOPE, hasData ? 'Retrying next page' : 'Retrying initial load');
    if (!hasData) {
      void refetch();
      return;
    }
    void fetchNextPage({ cancelRefetch: false });
  }, [hasData, refetch, fetchNextPage]);

  return {
    posts: data ?? EMPTY_POSTS,
    isPending,
    isInitialError: isError && !hasData,
    isFetching,
    isFetchingNextPage,
    isNextPageError: isFetchNextPageError,
    isPaused,
    hasNextPage,
    requestNextPage,
    retry,
  };
};
