// Constants
import { MediaType } from '@/constants';

/** One simulated feed endpoint (e.g. all posts, or posts filtered by media type). */
export interface MockFeedConfig {
  /** Endpoint shown in the logs, e.g. `/posts?mediaType=image`. */
  endpoint: string;
  /** Media type per position, repeated over the dataset. */
  mediaTypePattern: readonly MediaType[];
}
