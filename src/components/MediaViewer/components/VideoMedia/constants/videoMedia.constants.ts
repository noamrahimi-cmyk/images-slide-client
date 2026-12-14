/**
 * The active video fails only when it makes NO progress for this long: no bytes downloaded
 * (`progress`) and no playback (`timeupdate`). A slow download keeps re-arming the watchdog, so a
 * slow video is never skipped. Hidden tabs re-arm instead of failing.
 */
export const VIDEO_WATCHDOG_MS = 15_000;

/** Media events that prove the active video is still moving forward (download or playback). */
export const VIDEO_PROGRESS_EVENTS: readonly string[] = [
  'progress',
  'loadeddata',
  'canplay',
  'timeupdate',
];
