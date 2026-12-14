// MUI
import { createTheme } from '@mui/material';

/** Dark theme — media viewers read best on a dark background. */
export const theme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#0b0b0f',
      paper: '#16161d',
    },
  },
  shape: {
    borderRadius: 10,
  },
});
