// TanStack
import { QueryKey } from '@tanstack/react-query';

// Local Interfaces
import { PostsPage } from './PostsPage';
import { PostsPageRequest } from './PostsPageRequest';

/**
 * Data-source contract consumed by the MediaViewer (Dependency Inversion).
 * The mock backend implements it today; a real HTTP backend implements the same contract tomorrow.
 */
export interface PostsFeedSource {
  /** Cache identity of this feed in React Query. */
  queryKey: QueryKey;
  /** Fetches one page. Must reject with an AbortError when `request.signal` aborts. */
  fetchPage: (request: PostsPageRequest) => Promise<PostsPage>;
}
