// MUI
import { styled } from '@mui/material';

export const StatusRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: theme.spacing(1),
  minHeight: theme.spacing(4),
}));
