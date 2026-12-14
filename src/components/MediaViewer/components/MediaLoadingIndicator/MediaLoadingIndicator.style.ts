// MUI
import { keyframes, styled } from '@mui/material';

// Local Constants
import { MEDIA_LOADING_INDICATOR } from './constants';

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

export const IndicatorRoot = styled('div')({
  position: 'absolute',
  inset: 0,
  display: 'grid',
  placeItems: 'center',
  pointerEvents: 'none',
  animation: `${fadeIn} 150ms ease-out ${MEDIA_LOADING_INDICATOR.DELAY_MS}ms both`,
});
