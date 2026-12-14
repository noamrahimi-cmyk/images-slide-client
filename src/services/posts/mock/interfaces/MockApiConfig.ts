/** Tunables of the simulated backend. Typed (not `as const`) so values can be edited freely. */
export interface MockApiConfig {
  /** Size of the finite dataset (end-of-feed is reachable). */
  totalPosts: number;
  /** Simulated network latency range per page request. */
  latencyMs: { min: number; max: number };
  /** 0..1 probability that a page request fails (exercises error + retry UI). */
  failureRate: number;
  /** When > 0, every Nth post points to a missing S3 object (exercises media error handling). */
  brokenMediaEvery: number;
  /** Timestamp of the first post (epoch ms, UTC). */
  baseTimestampMs: number;
  /** Distance between consecutive posts. */
  postIntervalMs: number;
}
