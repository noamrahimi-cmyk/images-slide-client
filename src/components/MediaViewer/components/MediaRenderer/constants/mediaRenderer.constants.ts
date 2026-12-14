// React
import { ComponentType } from 'react';

// Constants
import { MEDIA_TYPE, MediaType } from '@/constants';

// Local Components
import { ImageMedia } from '../../ImageMedia';
import { VideoMedia } from '../../VideoMedia';

// Local Interfaces
import { MediaRendererProps } from '../../../interfaces';

/**
 * Renderer registry. Typed as a full Record, so adding a media type does not compile until a
 * renderer is registered for it (Open/Closed: extend here, no conditionals elsewhere).
 */
export const MEDIA_RENDERERS: Record<MediaType, ComponentType<MediaRendererProps>> = {
  [MEDIA_TYPE.IMAGE]: ImageMedia,
  [MEDIA_TYPE.VIDEO]: VideoMedia,
};
