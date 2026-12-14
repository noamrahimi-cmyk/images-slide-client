// React
import { useEffect } from 'react';

// Local Utils
import { computeLookahead, shouldFetchNextPage } from '../utils';

// Local Interfaces
import { UseFeedPrefetchParams } from './interfaces';

// Local Constants
import { PREFETCH } from '../constants';

/**
 * Keeps enough loaded posts ahead of the viewer (TikTok-like: the next page is there before it's
 * needed). The runway adapts to the pace: half a page when browsing manually, up to a full page
 * at 0.1 s autoplay.
 *
 * Duplicate requests are impossible: the effect depends on a boolean (no re-run while it stays
 * true), the policy requires !isFetching, and requestNextPage joins any in-flight fetch.
 */
export const useFeedPrefetch = ({
  currentIndex,
  loadedCount,
  pageSize,
  hasNextPage,
  isFetching,
  isNextPageError,
  msPerPost,
  requestNextPage,
}: UseFeedPrefetchParams): void => {
  const lookahead = computeLookahead({
    budgetMs: PREFETCH.LATENCY_BUDGET_MS,
    msPerPost,
    min: PREFETCH.MIN_RUNWAY_POSTS,
    max: pageSize,
  });

  const shouldFetch = shouldFetchNextPage({
    currentIndex,
    loadedCount,
    lookahead,
    hasNextPage,
    isFetching,
    isNextPageError,
  });

  useEffect(() => {
    shouldFetch && requestNextPage();
  }, [shouldFetch, requestNextPage]);
};
