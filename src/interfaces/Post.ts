// Constants
import { MediaType } from '@/constants';

/** A single post, as delivered by any posts data source (mock or real backend). */
export interface Post {
  id: string;
  title: string;
  /** URL of the media object (simulated S3 object URL in the mock). */
  mediaUrl: string;
  mediaType: MediaType;
  /** ISO-8601 UTC timestamp. Consecutive posts are exactly one minute apart. */
  timestamp: string;
}
