// MUI
import { LinearProgress, Typography } from '@mui/material';

// Local Utils
import { formatDate, formatTime, getProgressPercent } from './utils';

// Local Interfaces
import { TimelineProps } from './interfaces';

// Local Constants
import { TIMELINE_TEXT } from './constants';

// Local Styles
import { RangeRow, TimelineHeader, TimelineRoot, TimeText } from './Timeline.style';

/** Timestamp of the current post and its position within the loaded range of the feed. */
export const Timeline = ({
  timestamp,
  title,
  position,
  loadedCount,
  rangeStart,
  rangeEnd,
}: TimelineProps) => (
  <TimelineRoot>
    <TimelineHeader>
      <div>
        <TimeText variant="h4" component="time" dateTime={timestamp}>
          {formatTime(timestamp)}
        </TimeText>
        <Typography variant="body2" color="text.secondary">
          {formatDate(timestamp)}
        </Typography>
      </div>
      <div>
        <Typography variant="subtitle1" align="right">
          {title ?? TIMELINE_TEXT.PLACEHOLDER}
        </Typography>
        <Typography variant="body2" color="text.secondary" align="right">
          {TIMELINE_TEXT.POSITION(position, loadedCount)}
        </Typography>
      </div>
    </TimelineHeader>
    <LinearProgress
      variant="determinate"
      value={getProgressPercent(position, loadedCount)}
      aria-label={TIMELINE_TEXT.PROGRESS_LABEL}
    />
    <RangeRow>
      <Typography variant="caption" color="text.secondary">
        {formatTime(rangeStart)}
      </Typography>
      <Typography variant="caption" color="text.secondary">
        {formatTime(rangeEnd)}
      </Typography>
    </RangeRow>
  </TimelineRoot>
);
