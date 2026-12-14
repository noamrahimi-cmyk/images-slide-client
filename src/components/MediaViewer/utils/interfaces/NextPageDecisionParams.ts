export interface NextPageDecisionParams {
  currentIndex: number;
  loadedCount: number;
  /** Loaded posts that must remain ahead of the viewer. */
  lookahead: number;
  hasNextPage: boolean;
  /** Any fetch of this query in flight (next page or other). */
  isFetching: boolean;
  /** The last next-page fetch failed — recovery is explicit (Retry), never an automatic loop. */
  isNextPageError: boolean;
}
