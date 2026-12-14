// Utils
import { isAbortError, logEvent } from '@/utils';

// Interfaces
import { PostsPage, PostsPageRequest } from '@/interfaces';

// Local Utils
import { decodeCursor, encodeCursor, randomInt, wait } from './utils';

// Local Services
import { createMockPost } from './mockPostFactory';

// Local Interfaces
import { MockFeedConfig } from './interfaces';

// Local Constants
import {
  MOCK_ALL_POSTS_FEED,
  MOCK_API,
  MOCK_API_LOG_SCOPE,
  MOCK_IMAGE_POSTS_FEED,
} from './constants';

/**
 * Simulated paginated endpoint (`GET <endpoint>&cursor=&limit=`): cursor pagination over a finite,
 * deterministic dataset, with random latency, optional failures and AbortSignal support.
 */
const createMockPostsFetcher =
  ({ endpoint, mediaTypePattern }: MockFeedConfig) =>
  async ({ cursor, limit, signal }: PostsPageRequest): Promise<PostsPage> => {
    const offset = decodeCursor(cursor);
    const latencyMs = randomInt(MOCK_API.latencyMs.min, MOCK_API.latencyMs.max);
    logEvent(
      MOCK_API_LOG_SCOPE,
      `GET ${endpoint} offset=${offset} limit=${limit} (~${latencyMs} ms)`,
    );

    try {
      await wait(latencyMs, signal);
    } catch (error) {
      isAbortError(error) && logEvent(MOCK_API_LOG_SCOPE, `aborted ${endpoint} offset=${offset}`);
      throw error;
    }

    if (Math.random() < MOCK_API.failureRate) {
      logEvent(MOCK_API_LOG_SCOPE, `503 simulated failure ${endpoint} offset=${offset}`);
      throw new Error('Mock API: simulated network failure');
    }

    const end = Math.min(offset + limit, MOCK_API.totalPosts);
    const items = Array.from({ length: Math.max(end - offset, 0) }, (_, i) =>
      createMockPost(offset + i, mediaTypePattern),
    );
    const nextCursor = end < MOCK_API.totalPosts ? encodeCursor(end) : null;

    logEvent(MOCK_API_LOG_SCOPE, `200 OK ${endpoint} ${items.length} posts offset=${offset}`, {
      hasNextPage: nextCursor !== null,
    });
    return { items, nextCursor };
  };

/** Simulated `GET /posts` — images and videos. */
export const fetchMockPostsPage = createMockPostsFetcher(MOCK_ALL_POSTS_FEED);

/** Simulated `GET /posts?mediaType=image` — images only. */
export const fetchMockImagePostsPage = createMockPostsFetcher(MOCK_IMAGE_POSTS_FEED);
