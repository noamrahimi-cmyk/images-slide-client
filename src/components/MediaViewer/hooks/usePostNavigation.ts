// React
import { useCallback, useState } from 'react';

// Local Interfaces
import { UsePostNavigationParams, UsePostNavigationResult } from './interfaces';

/**
 * Owns `currentIndex` — the ONLY navigation state in the viewer.
 * The displayed post is always derived as posts[currentIndex]; it is never stored.
 * Appending pages only increases `count`, so the current position is never touched.
 */
export const usePostNavigation = ({ count }: UsePostNavigationParams): UsePostNavigationResult => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const lastIndex = Math.max(count - 1, 0);

  const goPrevious = useCallback(() => {
    setCurrentIndex((index) => Math.max(index - 1, 0));
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((index) => Math.min(index + 1, lastIndex));
  }, [lastIndex]);

  // Compare-and-set: if the user navigated in the same tick, the automated advance is dropped,
  // so "timer fired" + "user clicked Next" can never skip a post.
  const advanceFrom = useCallback(
    (expectedIndex: number) => {
      setCurrentIndex((index) =>
        index === expectedIndex && expectedIndex < lastIndex ? expectedIndex + 1 : index,
      );
    },
    [lastIndex],
  );

  return {
    currentIndex,
    canGoPrevious: currentIndex > 0,
    canGoNext: currentIndex < count - 1,
    goPrevious,
    goNext,
    advanceFrom,
  };
};
