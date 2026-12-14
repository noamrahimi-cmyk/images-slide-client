export const MEDIA_STAGE = {
  /** Portrait 4:5 (the classic feed format). Other ratios are letterboxed (object-fit: contain). */
  ASPECT_RATIO: 4 / 5,
  /** The frame never grows taller than this share of the viewport. */
  MAX_HEIGHT_VH: 68,
} as const;
