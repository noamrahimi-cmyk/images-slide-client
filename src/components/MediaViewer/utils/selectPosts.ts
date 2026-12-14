// TanStack
import { InfiniteData } from '@tanstack/react-query';

// Interfaces
import { Post, PostsPage } from '@/interfaces';

/**
 * React Query `select`: all loaded pages as ONE flat posts array.
 * Module-level (stable reference) so it only re-runs when the data changes.
 * Pages are only ever appended, so existing indices never move.
 */
export const selectPosts = (data: InfiniteData<PostsPage, string | null>): readonly Post[] =>
  data.pages.flatMap((page) => page.items);
