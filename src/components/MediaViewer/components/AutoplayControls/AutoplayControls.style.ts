// MUI
import { styled } from '@mui/material';

export const ControlsRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(3),
  padding: theme.spacing(1, 2),
  borderRadius: theme.shape.borderRadius,
  backgroundColor: theme.palette.background.paper,
}));

export const SliderGroup = styled('div')(({ theme }) => ({
  flex: 1,
  minWidth: 0,
  // Room for the mark labels under the rail.
  paddingBottom: theme.spacing(1),
}));
