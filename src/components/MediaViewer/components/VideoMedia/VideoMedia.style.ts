// MUI
import { styled } from '@mui/material';

/** Like MediaImage: a buffered (next) video is mounted but hidden until it is active and playing. */
export const MediaVideo = styled('video', {
  shouldForwardProp: (prop) => prop !== 'isVisible',
})<{ isVisible: boolean }>(({ isVisible }) => ({
  position: 'absolute',
  inset: 0,
  display: 'block',
  width: '100%',
  height: '100%',
  objectFit: 'contain',
  visibility: isVisible ? 'visible' : 'hidden',
}));
