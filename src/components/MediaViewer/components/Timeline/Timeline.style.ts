// MUI
import { styled, Typography } from '@mui/material';

export const TimelineRoot = styled('div')(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  gap: theme.spacing(1),
}));

export const TimelineHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: theme.spacing(2),
}));

export const TimeText = styled(Typography)({
  display: 'block',
  fontVariantNumeric: 'tabular-nums',
  lineHeight: 1.1,
}) as typeof Typography;

export const RangeRow = styled('div')({
  display: 'flex',
  justifyContent: 'space-between',
  fontVariantNumeric: 'tabular-nums',
});
