// MUI
import { Button, CircularProgress, Typography } from '@mui/material';

// Local Utils
import { getFeedStatusKind } from './utils';

// Local Interfaces
import { FeedStatusProps } from './interfaces';

// Local Constants
import { FEED_STATUS_KIND, FEED_STATUS_SPINNER_SIZE, FEED_STATUS_TEXT } from './constants';

// Local Styles
import { StatusRoot } from './FeedStatus.style';

/** Non-blocking feed messages in a fixed-height row (no layout shift). */
export const FeedStatus = ({ onRetry, ...flags }: FeedStatusProps) => {
  const kind = getFeedStatusKind(flags);

  return (
    <StatusRoot role="status" aria-live="polite">
      {kind === FEED_STATUS_KIND.LOADING && <CircularProgress size={FEED_STATUS_SPINNER_SIZE} />}
      {kind !== null && (
        <Typography
          variant="body2"
          color={kind === FEED_STATUS_KIND.ERROR ? 'error' : 'text.secondary'}
        >
          {FEED_STATUS_TEXT[kind]}
        </Typography>
      )}
      {kind === FEED_STATUS_KIND.ERROR && (
        <Button size="small" onClick={onRetry}>
          {FEED_STATUS_TEXT.RETRY}
        </Button>
      )}
    </StatusRoot>
  );
};
