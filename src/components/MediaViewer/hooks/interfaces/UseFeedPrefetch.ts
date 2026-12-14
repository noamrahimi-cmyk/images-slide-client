export interface UseFeedPrefetchParams {
  currentIndex: number;
  loadedCount: number;
  pageSize: number;
  hasNextPage: boolean;
  isFetching: boolean;
  isNextPageError: boolean;
  /** Consumption pace: autoplay interval while playing, Infinity while browsing manually. */
  msPerPost: number;
  requestNextPage: () => void;
}
