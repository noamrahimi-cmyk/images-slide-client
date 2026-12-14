/** React Query cache keys, grouped by feature. */
export const QUERY_KEYS = {
  POSTS_FEED: {
    ALL: ['posts', 'feed', 'all'],
    IMAGES_ONLY: ['posts', 'feed', 'images-only'],
  },
} as const;
