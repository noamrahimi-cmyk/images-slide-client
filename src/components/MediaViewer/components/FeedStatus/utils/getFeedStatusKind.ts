// Local Interfaces
import { FeedStatusFlags } from '../interfaces';

// Local Constants
import { FEED_STATUS_KIND, FeedStatusKind } from '../constants';

/** The single most relevant feed message, by priority; null = nothing to say. */
export const getFeedStatusKind = ({
  isFetchingNextPage,
  isNextPageError,
  isPaused,
  isEndOfFeed,
}: FeedStatusFlags): FeedStatusKind | null => {
  if (isNextPageError) return FEED_STATUS_KIND.ERROR;
  if (isPaused) return FEED_STATUS_KIND.PAUSED;
  if (isFetchingNextPage) return FEED_STATUS_KIND.LOADING;
  if (isEndOfFeed) return FEED_STATUS_KIND.END;
  return null;
};
