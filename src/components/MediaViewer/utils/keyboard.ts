// Local Constants
import { EDITABLE_TAG_NAMES, SLIDER_ROLE_SELECTOR } from '../constants';

/** True when the key event targets a control that uses arrow keys itself (inputs, sliders...). */
export const isEditableTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    EDITABLE_TAG_NAMES.includes(target.tagName) ||
    target.closest(SLIDER_ROLE_SELECTOR) !== null);

/** Modifier combos (e.g. Alt+Left = browser back) are left to the browser. */
export const hasModifierKey = (event: KeyboardEvent): boolean =>
  event.altKey || event.ctrlKey || event.metaKey || event.shiftKey;
