/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/restrict-plus-operands */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
// Constants
import { MEDIA_TYPE } from '@/constants';

// Local Interfaces
import { MediaSlot } from '../interfaces';
import { BufferSlotsParams } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS } from '../constants';

/**
 * The media elements to keep mounted around the current post, and which of them may download.
 *
 * Window: images within [current - imagesBehind, current + imagesAhead]; videos only within
 * `videosAhead` posts ahead. Download permits are handed out in priority order (current, next,
 * next + 1, …, then behind): a download that already started always keeps its permit (never
 * aborted halfway), and a new one starts only while fewer than `maxConcurrentLoads` downloads of
 * HIGHER priority are in flight. The current post comes first, so it always loads.
 * An image stops counting once LOADED; a video keeps counting (it streams while mounted), so
 * buffering never starves the video that is playing.
 *
 * Slots are returned in feed order: sliding the window only adds/removes slots at the ends, so
 * React never moves or recreates a buffered element.
 */
export const getBufferSlots = ({
  posts,
  currentIndex,
  loadStates,
  imagesAhead,
  imagesBehind,
  videosAhead,
  maxConcurrentLoads,
}: BufferSlotsParams): MediaSlot[] => {
  const current = posts.at(currentIndex);
  if (!current) return [];

  const ahead = posts
    .slice(currentIndex + 1, currentIndex + 1 + imagesAhead)
    .filter((post, offset) => post.mediaType === MEDIA_TYPE.IMAGE || offset < videosAhead);
  const behind = posts
    .slice(Math.max(0, currentIndex - imagesBehind), currentIndex)
    .filter((post) => post.mediaType === MEDIA_TYPE.IMAGE);

  const permittedIds = new Set<string>();
  let downloads = 0;
  [current, ...ahead, ...behind.toReversed()].forEach((post) => {
    const status = loadStates.get(post.id) ?? MEDIA_LOAD_STATUS.IDLE;
    if (status === MEDIA_LOAD_STATUS.IDLE && downloads >= maxConcurrentLoads) return;
    const isUsingBandwidth =
      status === MEDIA_LOAD_STATUS.IDLE ||
      status === MEDIA_LOAD_STATUS.LOADING ||
      (status === MEDIA_LOAD_STATUS.LOADED && post.mediaType === MEDIA_TYPE.VIDEO);
    isUsingBandwidth && downloads++;
    permittedIds.add(post.id);
  });

  return [...behind, current, ...ahead].map((post) => ({
    post,
    isActive: post.id === current.id,
    shouldLoad: permittedIds.has(post.id),
  }));
};
