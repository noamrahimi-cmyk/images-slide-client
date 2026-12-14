// Constants
import { MEDIA_TYPE, MediaType } from '@/constants';

// Local Constants
import { MOCK_MISSING_OBJECT_KEY_PREFIX, MOCK_S3, MOCK_VIDEO_OBJECT_KEYS } from './constants';

/**
 * Mock S3 object storage: maps object keys to object URLs.
 * This is the ONLY place a real S3 / CloudFront / presigned-URL integration would replace.
 */
export const getObjectUrl = (objectKey: string): string =>
  `${MOCK_S3.ENDPOINT}/${MOCK_S3.BUCKET}/${objectKey}`;

/** One unique image object per post (served through the mock S3 proxy). */
export const getImageObjectKey = (postId: string): string =>
  `images/${postId}.${MOCK_S3.IMAGE_EXTENSION}`;

/** Rotates over the video objects that exist in the mock bucket. */
export const getVideoObjectKey = (index: number): string =>
  MOCK_VIDEO_OBJECT_KEYS[index % MOCK_VIDEO_OBJECT_KEYS.length];

/**
 * A key that does not exist in the bucket (request fails -> media error path).
 * Keeps the post's media type, so an images-only feed stays images-only.
 */
export const getMissingObjectKey = (postId: string, mediaType: MediaType): string => {
  const extension =
    mediaType === MEDIA_TYPE.VIDEO ? MOCK_S3.VIDEO_EXTENSION : MOCK_S3.IMAGE_EXTENSION;
  return `${MOCK_MISSING_OBJECT_KEY_PREFIX}${postId}.${extension}`;
};
