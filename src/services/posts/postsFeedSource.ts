/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// Interfaces
import { PostsFeedSource } from '@/interfaces';

// Constants
import { QUERY_KEYS } from '@/constants';

// Local Services
import { fetchMockImagePostsPage, fetchMockPostsPage } from './mock';

/*
 * THE swap point between mock and real backend.
 * A real backend = another `fetchPage` implementing the same contract (fetch + DTO mapping).
 * Nothing in the UI or the MediaViewer hooks changes.
 * Each source has its own query key, so the feeds are cached independently.
 */

/** All posts: images and videos. */
export const postsFeedSource: PostsFeedSource = {
  queryKey: QUERY_KEYS.POSTS_FEED.ALL,
  fetchPage: fetchMockPostsPage,
};

/** Image posts only. */
export const imagePostsFeedSource: PostsFeedSource = {
  queryKey: QUERY_KEYS.POSTS_FEED.IMAGES_ONLY,
  fetchPage: fetchMockImagePostsPage,
};
