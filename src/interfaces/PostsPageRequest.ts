/** Parameters for fetching one page of posts. */
export interface PostsPageRequest {
  /** `null` requests the first page. */
  cursor: string | null;
  limit: number;
  /** Aborted by React Query when the request is no longer needed. Implementations must honour it. */
  signal: AbortSignal;
}
