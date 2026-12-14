export const TIMELINE_TEXT = {
  PLACEHOLDER: '—',
  PROGRESS_LABEL: 'Position within the loaded posts',
  POSITION: (position: number, loadedCount: number) =>
    loadedCount > 0 ? `Post ${position} · ${loadedCount} loaded` : '—',
} as const;

/** Posts are one minute apart: hours and minutes identify a post. */
export const TIME_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
};

export const DATE_FORMAT_OPTIONS: Intl.DateTimeFormatOptions = {
  weekday: 'short',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};
