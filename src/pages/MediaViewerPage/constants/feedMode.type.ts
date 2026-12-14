// Local Constants
import { FEED_MODE } from './feedMode.constants';

export type FeedMode = (typeof FEED_MODE)[keyof typeof FEED_MODE];
