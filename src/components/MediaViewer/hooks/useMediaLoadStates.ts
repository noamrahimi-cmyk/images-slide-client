// React
import { useCallback, useState } from 'react';

// Local Interfaces
import { UseMediaLoadStatesResult } from './interfaces';

// Local Constants
import { MEDIA_LOAD_STATUS, MediaLoadStatus } from '../constants';

const createLoadStates = () => new Map<string, MediaLoadStatus>();

/**
 * Registry of the REAL load state of every buffered media element, reported by the elements
 * themselves. Knowing the URL is not knowing the image: only a `load` + `decode()` (image) or
 * `canplay` (video) of a mounted element turns an entry into LOADED.
 *
 * Entries live exactly as long as their element: an unmounted element reports IDLE and its entry
 * is removed, so a stale LOADED can never be read for an element that no longer exists.
 */
export const useMediaLoadStates = (): UseMediaLoadStatesResult => {
  const [loadStates, setLoadStates] =
    useState<ReadonlyMap<string, MediaLoadStatus>>(createLoadStates);

  const reportLoadState = useCallback((postId: string, status: MediaLoadStatus) => {
    setLoadStates((previous) => {
      if ((previous.get(postId) ?? MEDIA_LOAD_STATUS.IDLE) === status) return previous;
      const next = new Map(previous);
      next.delete(postId);
      status !== MEDIA_LOAD_STATUS.IDLE && next.set(postId, status);
      return next;
    });
  }, []);

  return { loadStates, reportLoadState };
};
