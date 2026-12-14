/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
// MUI
import { Button, Typography } from '@mui/material';

// Local Components
import { MediaRenderer } from '../MediaRenderer';

// Local Interfaces
import { StageContentProps } from './interfaces';

// Local Constants
import { STAGE_CONTENT_TEXT } from './constants';

// Local Styles
import { StageMessage, StageSkeleton } from './StageContent.style';

/**
 * What fills the media frame: skeleton, initial-load error, empty feed, or the media buffer
 * (the current post visible, its buffered neighbours mounted but hidden).
 */
export const StageContent = ({
  slots,
  isPending,
  isInitialError,
  isRetrying,
  onRetry,
  onMediaLoadStateChange,
  onMediaReady,
  onMediaEnded,
  onMediaError,
}: StageContentProps) => {
  if (isPending) return <StageSkeleton variant="rectangular" animation="wave" />;

  if (isInitialError) {
    return (
      <StageMessage role="alert">
        <Typography>{STAGE_CONTENT_TEXT.LOAD_ERROR}</Typography>
        <Button variant="outlined" onClick={onRetry} loading={isRetrying}>
          {STAGE_CONTENT_TEXT.RETRY}
        </Button>
      </StageMessage>
    );
  }

  if (slots.length === 0) {
    return (
      <StageMessage>
        <Typography color="text.secondary">{STAGE_CONTENT_TEXT.EMPTY}</Typography>
      </StageMessage>
    );
  }

  return slots.map((slot) => (
    <MediaRenderer
      key={slot.post.id}
      post={slot.post}
      isActive={slot.isActive}
      shouldLoad={slot.shouldLoad}
      onLoadStateChange={onMediaLoadStateChange}
      onReady={onMediaReady}
      onEnded={onMediaEnded}
      onError={onMediaError}
    />
  ));
};
