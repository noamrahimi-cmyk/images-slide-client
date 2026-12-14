// Interfaces
import { PostsFeedSource } from '@/interfaces';

// Services
import { imagePostsFeedSource, postsFeedSource } from '@/services';

// Local Constants
import { FeedMode } from './feedMode.type';

/** Which feed the page shows. Kept in page state only (nothing is stored in the URL). */
export const FEED_MODE = {
  ALL: 'all',
  IMAGES_ONLY: 'imagesOnly',
} as const;

export const DEFAULT_FEED_MODE: FeedMode = FEED_MODE.ALL;

/** Data source injected into the MediaViewer for each mode. */
export const FEED_SOURCES: Record<FeedMode, PostsFeedSource> = {
  [FEED_MODE.ALL]: postsFeedSource,
  [FEED_MODE.IMAGES_ONLY]: imagePostsFeedSource,
};
