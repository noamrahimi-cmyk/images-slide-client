// Local Constants
import { MOCK_CURSOR_PREFIX } from '../constants';

/** Opaque cursor, like a real API would return (clients must never parse it). */
export const encodeCursor = (offset: number): string => btoa(`${MOCK_CURSOR_PREFIX}${offset}`);

/** `null` = first page. */
export const decodeCursor = (cursor: string | null): number => {
  if (cursor === null) return 0;

  const decoded = atob(cursor);
  const offset = Number(decoded.slice(MOCK_CURSOR_PREFIX.length));
  if (!decoded.startsWith(MOCK_CURSOR_PREFIX) || !Number.isInteger(offset) || offset < 0) {
    throw new Error(`Mock API: invalid cursor "${cursor}"`);
  }
  return offset;
};
