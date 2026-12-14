export interface UsePostNavigationParams {
  /** Number of loaded posts. */
  count: number;
}

export interface UsePostNavigationResult {
  /** THE single source of truth for the displayed post: posts[currentIndex]. */
  currentIndex: number;
  canGoPrevious: boolean;
  canGoNext: boolean;
  /** Manual navigation (buttons / keyboard). */
  goPrevious: () => void;
  goNext: () => void;
  /** Automated navigation: advances only if the index is still `expectedIndex` (compare-and-set). */
  advanceFrom: (expectedIndex: number) => void;
}
