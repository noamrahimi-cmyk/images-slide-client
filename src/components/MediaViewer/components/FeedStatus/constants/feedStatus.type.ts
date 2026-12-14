// Local Constants
import { FEED_STATUS_KIND } from './feedStatus.constants';

export type FeedStatusKind = (typeof FEED_STATUS_KIND)[keyof typeof FEED_STATUS_KIND];
