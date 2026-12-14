export interface FeedStatusFlags {
  isFetchingNextPage: boolean;
  isNextPageError: boolean;
  /** Fetch paused (offline / hidden tab). */
  isPaused: boolean;
  isEndOfFeed: boolean;
}

export interface FeedStatusProps extends FeedStatusFlags {
  onRetry: () => void;
}
