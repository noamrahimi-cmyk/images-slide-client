// Interfaces
import { Post } from '@/interfaces';

/** Autoplay interval bounds for image posts (videos always use their real duration). */
export const AUTOPLAY_INTERVAL_MS = {
  MIN: 100,
  MAX: 60_000,
  DEFAULT: 3_000,
} as const;

/**
 * Page prefetch policy (see utils/shouldFetchNextPage):
 * lookahead = clamp(ceil(LATENCY_BUDGET_MS / msPerPost), MIN_RUNWAY_POSTS, pageSize)
 */
export const PREFETCH = {
  /** ≈ 2x the worst expected page latency. */
  LATENCY_BUDGET_MS: 2_000,
  /** Manual browsing: fetch once fewer than this many loaded posts remain (half a page). */
  MIN_RUNWAY_POSTS: 10,
} as const;

/**
 * Media buffer (see utils/getBufferSlots): the posts around the current one whose media elements
 * stay mounted, so the element that finished loading is the very element that gets displayed.
 */
export const MEDIA_BUFFER = {
  /** Time of consumption the buffer should cover: imagesAhead = clamp(ceil(BUDGET / msPerPost)). */
  BUDGET_MS: 1_500,
  MIN_IMAGES_AHEAD: 3,
  MAX_IMAGES_AHEAD: 8,
  IMAGES_BEHIND: 1,
  /** Videos are expensive: only the immediate next post is buffered. */
  VIDEOS_AHEAD: 1,
  /**
   * Downloads started at once, in priority order (current → next → … → behind). Low on purpose:
   * on a slow network, bandwidth shared by many parallel downloads delays the post that matters.
   */
  MAX_CONCURRENT_LOADS: 2,
} as const;

/** How long a failed media item is shown before autoplay moves on (capped by the interval). */
export const MEDIA_ERROR_DWELL_MS = 2_000;

/** Facts that media renderers report about the current post. */
export const MEDIA_SIGNAL = {
  READY: 'ready',
  ENDED: 'ended',
  FAILED: 'failed',
} as const;

/**
 * Load state of one post's media element.
 * IDLE: not requested yet (waiting for a buffer slot) or released · LOADING: downloading (or
 * waiting to retry) · LOADED: image downloaded AND decoded / video can start playing ·
 * FAILED: definitive failure, after retries.
 */
export const MEDIA_LOAD_STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  LOADED: 'loaded',
  FAILED: 'failed',
} as const;

export const NAVIGATION_DIRECTION = {
  PREVIOUS: 'previous',
  NEXT: 'next',
} as const;

export const NAVIGATION_KEYS = {
  PREVIOUS: 'ArrowLeft',
  NEXT: 'ArrowRight',
} as const;

/** Keyboard navigation is ignored while typing / adjusting form controls. */
export const EDITABLE_TAG_NAMES: readonly string[] = ['INPUT', 'TEXTAREA', 'SELECT'];
export const SLIDER_ROLE_SELECTOR = '[role="slider"]';

/** Cursor of the first page. */
export const INITIAL_CURSOR: string | null = null;

/** Stable empty array (avoids a new reference on every render while data is pending). */
export const EMPTY_POSTS: readonly Post[] = [];

export const MEDIA_VIEWER_LOG_SCOPE = 'MediaViewer';

/** Layout: the viewer column never gets wider than this. */
export const MEDIA_VIEWER_MAX_WIDTH_PX = 640;
