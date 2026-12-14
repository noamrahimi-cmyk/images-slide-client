export interface LookaheadParams {
  /** Time the buffer must cover (e.g. one page fetch). */
  budgetMs: number;
  /** Current consumption pace; Infinity when the user browses manually. */
  msPerPost: number;
  min: number;
  max: number;
}
