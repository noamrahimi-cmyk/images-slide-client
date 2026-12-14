// React
import { RefObject, useLayoutEffect, useRef } from 'react';

/**
 * Returns a ref that always holds the latest `value`.
 *
 * Lets long-lived callbacks (timers, DOM listeners) read fresh props/state without being
 * re-created or re-subscribed on every render — the React 19.0-compatible equivalent of
 * `useEffectEvent` (which only exists from React 19.2).
 *
 * Rules: read `ref.current` only inside effects, timers and event listeners — never during render.
 */
export const useLatestRef = <T>(value: T): RefObject<T> => {
  const ref = useRef(value);

  useLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
};
