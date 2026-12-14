// MUI
import { styled } from '@mui/material';

/**
 * Buffered images are stacked in the frame and hidden; only the active, loaded one is visible.
 * No fade: the image is fully on screen in the same frame its autoplay dwell starts.
 */
export const MediaImage = styled('img', {
  shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>(({ isVisible }) => ({
  position: 'absolute',
  inset: 0,
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  userSelect: 'none',
  visibility: isVisible ? 'visible' : 'hidden',
}));
