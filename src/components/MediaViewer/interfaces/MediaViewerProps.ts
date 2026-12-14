// Interfaces
import { PostsFeedSource } from '@/interfaces';

/** Public API of the reusable MediaViewer. */
export interface MediaViewerProps {
  /** Data source (mock or real backend) — injected, never imported by the viewer. */
  source: PostsFeedSource;
  /** Posts per page. Default: POSTS_PAGE_SIZE (20). */
  pageSize?: number;
  /** Initial autoplay interval for images, clamped to [100, 60 000] ms. Default 3 000. */
  defaultAutoplayIntervalMs?: number;
  /** Left/Right arrow keys navigate. Disable when the host app owns those keys. Default true. */
  isKeyboardNavigationEnabled?: boolean;
}
