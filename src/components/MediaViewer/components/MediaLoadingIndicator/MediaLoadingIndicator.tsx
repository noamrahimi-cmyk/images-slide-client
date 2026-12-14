// MUI
import { CircularProgress } from '@mui/material';

// Local Constants
import { MEDIA_LOADING_INDICATOR } from './constants';

// Local Styles
import { IndicatorRoot } from './MediaLoadingIndicator.style';

/** Centered spinner that only becomes visible after a short delay (no flicker for cached media). */
export const MediaLoadingIndicator = () => (
  <IndicatorRoot>
    <CircularProgress
      size={MEDIA_LOADING_INDICATOR.SIZE}
      aria-label={MEDIA_LOADING_INDICATOR.LABEL}
    />
  </IndicatorRoot>
);
