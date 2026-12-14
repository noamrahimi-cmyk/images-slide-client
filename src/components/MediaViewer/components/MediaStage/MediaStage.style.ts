// MUI
import { styled } from '@mui/material';

// Local Constants
import { MEDIA_STAGE } from './constants';

export const StageRoot = styled('div')(({ theme }) => ({
  display: 'grid',
  gridTemplateColumns: 'auto minmax(0, 1fr) auto',
  alignItems: 'center',
  gap: theme.spacing(1),
}));

/** Fixed aspect ratio: switching between differently sized media never shifts the layout. */
export const StageFrame = styled('div')(({ theme }) => ({
  position: 'relative',
  justifySelf: 'center',
  width: `min(100%, calc(${MEDIA_STAGE.MAX_HEIGHT_VH}vh * ${MEDIA_STAGE.ASPECT_RATIO}))`,
  aspectRatio: MEDIA_STAGE.ASPECT_RATIO,
  overflow: 'hidden',
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.common.black,
}));
