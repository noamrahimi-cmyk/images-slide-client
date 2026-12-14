// Local Interfaces
import { NextPageDecisionParams } from './interfaces';

/**
 * Prefetch policy: keep at least `lookahead` loaded posts ahead of the viewer.
 * Never overlaps a fetch, never loops on errors, never fetches past the end of the feed.
 */
export const shouldFetchNextPage = ({
  currentIndex,
  loadedCount,
  lookahead,
  hasNextPage,
  isFetching,
  isNextPageError,
}: NextPageDecisionParams): boolean => {
  const remaining = loadedCount - 1 - currentIndex;
  return hasNextPage && !isFetching && !isNextPageError && remaining < lookahead;
};
