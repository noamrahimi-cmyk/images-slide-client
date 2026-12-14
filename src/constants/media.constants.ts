/** Supported media kinds. `as const` object instead of an enum (erasableSyntaxOnly). */
export const MEDIA_TYPE = {
  IMAGE: 'image',
  VIDEO: 'video',
} as const;
