// Local Interfaces
import { Post } from './Post';

/** One page of the posts feed (cursor pagination). */
export interface PostsPage {
  items: Post[];
  /** Opaque cursor of the next page; `null` means this is the last page. */
  nextCursor: string | null;
}
