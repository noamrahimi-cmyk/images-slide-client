// MUI
import { styled } from '@mui/material';

// Local Constants
import { MEDIA_VIEWER_MAX_WIDTH_PX } from './constants';

export const ViewerRoot = styled('section')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(2),
  width: '100%',
  maxWidth: MEDIA_VIEWER_MAX_WIDTH_PX,
  margin: '0 auto',
}));
