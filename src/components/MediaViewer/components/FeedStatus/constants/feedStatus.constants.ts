export const FEED_STATUS_KIND = {
  ERROR: 'error',
  PAUSED: 'paused',
  LOADING: 'loading',
  END: 'end',
} as const;

export const FEED_STATUS_TEXT = {
  [FEED_STATUS_KIND.ERROR]: 'Could not load more posts.',
  [FEED_STATUS_KIND.PAUSED]: 'Waiting for the network…',
  [FEED_STATUS_KIND.LOADING]: 'Loading more posts…',
  [FEED_STATUS_KIND.END]: "You've reached the end of the feed.",
  RETRY: 'Retry',
} as const;

export const FEED_STATUS_SPINNER_SIZE = 14;
