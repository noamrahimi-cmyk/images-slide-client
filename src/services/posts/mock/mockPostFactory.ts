// Interfaces
import { Post } from '@/interfaces';

// Constants
import { MEDIA_TYPE, MediaType } from '@/constants';

// Local Services
import {
  getImageObjectKey,
  getMissingObjectKey,
  getObjectUrl,
  getVideoObjectKey,
} from './mockObjectStorage';

// Local Constants
import { MOCK_API, MOCK_POST_ID_DIGITS, MOCK_POST_ID_PREFIX } from './constants';

const isBrokenMediaIndex = (index: number): boolean =>
  MOCK_API.brokenMediaEvery > 0 && (index + 1) % MOCK_API.brokenMediaEvery === 0;

const getObjectKey = (index: number, id: string, mediaType: MediaType): string => {
  if (isBrokenMediaIndex(index)) return getMissingObjectKey(id, mediaType);
  return mediaType === MEDIA_TYPE.VIDEO ? getVideoObjectKey(index) : getImageObjectKey(id);
};

/**
 * Deterministic post for a dataset position — the same index and pattern always yield the same
 * post. The media type comes from `mediaTypePattern`, repeated over the dataset.
 */
export const createMockPost = (index: number, mediaTypePattern: readonly MediaType[]): Post => {
  const postNumber = index + 1;
  const id = `${MOCK_POST_ID_PREFIX}${String(postNumber).padStart(MOCK_POST_ID_DIGITS, '0')}`;
  const mediaType = mediaTypePattern[index % mediaTypePattern.length];

  return {
    id,
    title: `Post #${postNumber}`,
    mediaUrl: getObjectUrl(getObjectKey(index, id, mediaType)),
    mediaType,
    timestamp: new Date(MOCK_API.baseTimestampMs + index * MOCK_API.postIntervalMs).toISOString(),
  };
};
