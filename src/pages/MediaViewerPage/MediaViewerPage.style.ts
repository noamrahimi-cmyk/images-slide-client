/* eslint-disable @typescript-eslint/no-unsafe-assignment */
// MUI
import { styled } from '@mui/material';

// Local Constants
import { MEDIA_VIEWER_PAGE_MAX_WIDTH_PX } from './constants';

export const PageRoot = styled('main')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: theme.spacing(2),
  minHeight: '100vh',
  padding: theme.spacing(2),
}));

export const PageHeader = styled('header')(({ theme }) => ({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: theme.spacing(1),
  width: '100%',
  maxWidth: MEDIA_VIEWER_PAGE_MAX_WIDTH_PX,
}));
