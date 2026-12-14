// React
import { useId } from 'react';

// MUI
import { Button, Slider, Typography } from '@mui/material';

// Local Utils
import {
  formatInterval,
  formatSliderPosition,
  intervalMsToPosition,
  positionToIntervalMs,
} from './utils';

// Local Interfaces
import { AutoplayControlsProps } from './interfaces';

// Local Constants
import { AUTOPLAY_CONTROLS_TEXT, AUTOPLAY_ICONS, INTERVAL_MARKS, SLIDER_STEPS } from './constants';

// Local Styles
import { ControlsRoot, SliderGroup } from './AutoplayControls.style';

/** Play/pause toggle + image interval slider (logarithmic: fine control at short intervals). */
export const AutoplayControls = ({
  isPlaying,
  intervalMs,
  isDisabled,
  onToggle,
  onIntervalChange,
}: AutoplayControlsProps) => {
  const labelId = useId();

  const handleSliderChange = (_event: Event, position: number) => {
    onIntervalChange(positionToIntervalMs(position));
  };

  return (
    <ControlsRoot>
      <Button
        variant={isPlaying ? 'outlined' : 'contained'}
        startIcon={isPlaying ? AUTOPLAY_ICONS.PAUSE : AUTOPLAY_ICONS.PLAY}
        onClick={onToggle}
        disabled={isDisabled}
      >
        {isPlaying ? AUTOPLAY_CONTROLS_TEXT.PAUSE : AUTOPLAY_CONTROLS_TEXT.PLAY}
      </Button>
      <SliderGroup>
        <Typography id={labelId} variant="caption" color="text.secondary">
          {AUTOPLAY_CONTROLS_TEXT.INTERVAL_LABEL(formatInterval(intervalMs))}
        </Typography>
        <Slider
          aria-labelledby={labelId}
          size="small"
          min={0}
          max={SLIDER_STEPS}
          step={1}
          marks={INTERVAL_MARKS}
          value={intervalMsToPosition(intervalMs)}
          onChange={handleSliderChange}
          valueLabelDisplay="auto"
          valueLabelFormat={formatSliderPosition}
          getAriaValueText={formatSliderPosition}
        />
      </SliderGroup>
    </ControlsRoot>
  );
};
