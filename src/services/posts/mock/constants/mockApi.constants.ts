// Constants
import { MEDIA_TYPE } from '@/constants';

// Local Interfaces
import { MockApiConfig, MockFeedConfig } from '../interfaces';

/** Edit these values to change the simulated backend behaviour (HMR picks them up). */
export const MOCK_API: MockApiConfig = {
  totalPosts: 500,
  latencyMs: { min: 300, max: 900 },
  failureRate: 0,
  brokenMediaEvery: 0,
  baseTimestampMs: Date.UTC(2026, 0, 1, 8, 0, 0),
  postIntervalMs: 60_000,
};

/**
 * Media type per position, repeated over the dataset. Guarantees every transition occurs:
 * image→image, image→video, video→image and video→video.
 */
export const MOCK_MEDIA_TYPE_PATTERN = [
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.VIDEO,
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.VIDEO,
  MEDIA_TYPE.VIDEO,
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.IMAGE,
  MEDIA_TYPE.IMAGE,
] as const;

/** Simulated `GET /posts`: images and videos mixed (MOCK_MEDIA_TYPE_PATTERN). */
export const MOCK_ALL_POSTS_FEED: MockFeedConfig = {
  endpoint: '/posts',
  mediaTypePattern: MOCK_MEDIA_TYPE_PATTERN,
};

/** Simulated `GET /posts?mediaType=image`: a feed made of images only. */
export const MOCK_IMAGE_POSTS_FEED: MockFeedConfig = {
  endpoint: '/posts?mediaType=image',
  mediaTypePattern: [MEDIA_TYPE.IMAGE],
};

/**
 * Simulated S3 bucket, addressed path-style: <ENDPOINT>/<BUCKET>/<objectKey>.
 * Must stay in sync with the mock S3 proxy in vite.config.ts.
 */
export const MOCK_S3 = {
  ENDPOINT: '/mock-s3',
  BUCKET: 'images-slide-media',
  IMAGE_EXTENSION: 'webp',
  VIDEO_EXTENSION: 'mp4',
} as const;

/** Video objects that exist in public/mock-s3/images-slide-media/videos. */
export const MOCK_VIDEO_OBJECT_KEYS = [
  'videos/flower.mp4',
  'videos/big-buck-bunny-10s.mp4',
  'videos/sintel-10s.mp4',
] as const;

/**
 * Key prefix of objects that do NOT exist (broken-media simulation). Deliberately outside
 * `images/`, which the image proxy would rewrite into a valid picsum photo.
 */
export const MOCK_MISSING_OBJECT_KEY_PREFIX = 'missing/';

export const MOCK_API_LOG_SCOPE = 'MockAPI';

export const MOCK_POST_ID_PREFIX = 'post-';
export const MOCK_POST_ID_DIGITS = 4;
export const MOCK_CURSOR_PREFIX = 'offset:';
