// Interfaces
import { Post, PostsFeedSource } from '@/interfaces';

export interface UsePostsFeedParams {
  source: PostsFeedSource;
  pageSize: number;
}

export interface UsePostsFeedResult {
  /** ALL loaded posts, one flat append-only array. */
  posts: readonly Post[];
  /** No data yet (first page loading). */
  isPending: boolean;
  /** The first page failed — there is nothing to show. */
  isInitialError: boolean;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isNextPageError: boolean;
  /** Fetch paused (offline / hidden-tab retries). */
  isPaused: boolean;
  hasNextPage: boolean;
  /** Deduplicated next-page request (joins an in-flight fetch instead of cancelling it). */
  requestNextPage: () => void;
  /** Retries the initial load or the failed next page. */
  retry: () => void;
}
