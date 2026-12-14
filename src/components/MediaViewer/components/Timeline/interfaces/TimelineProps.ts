export interface TimelineProps {
  /** ISO-8601 timestamp of the current post. */
  timestamp: string | undefined;
  title: string | undefined;
  /** 1-based position of the current post. */
  position: number;
  loadedCount: number;
  /** Timestamps of the first / last loaded posts. */
  rangeStart: string | undefined;
  rangeEnd: string | undefined;
}
