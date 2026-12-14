// React
import { useEffect } from 'react';

// Hooks
import { useLatestRef } from '@/hooks';

// Local Utils
import { hasModifierKey, isEditableTarget } from '../utils';

// Local Interfaces
import { UseArrowKeyNavigationParams } from './interfaces';

// Local Constants
import { NAVIGATION_KEYS } from '../constants';

/**
 * Left/Right arrow navigation. Exactly one window listener while enabled (subscribed once;
 * handlers are read through a latest-ref, so new handler identities never re-subscribe).
 */
export const useArrowKeyNavigation = ({
  onPrevious,
  onNext,
  isEnabled,
}: UseArrowKeyNavigationParams): void => {
  const handlersRef = useLatestRef({ onPrevious, onNext });

  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || hasModifierKey(event) || isEditableTarget(event.target)) return;

      if (event.key === NAVIGATION_KEYS.PREVIOUS) {
        event.preventDefault();
        handlersRef.current.onPrevious();
        return;
      }
      if (event.key === NAVIGATION_KEYS.NEXT) {
        event.preventDefault();
        handlersRef.current.onNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEnabled, handlersRef]);
};
