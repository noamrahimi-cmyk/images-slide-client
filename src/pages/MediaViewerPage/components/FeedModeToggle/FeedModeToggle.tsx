// React
import { MouseEvent } from 'react';

// MUI
import { ToggleButtonGroup } from '@mui/material';

// Local Interfaces
import { FeedModeToggleProps } from './interfaces';

// Local Constants
import { FeedMode } from '../../constants';
import { FEED_MODE_OPTIONS, FEED_MODE_TOGGLE_LABEL } from './constants';

// Local Styles
import { FeedModeButton } from './FeedModeToggle.style';

/** Switches the page between the mixed feed and the images-only feed. */
export const FeedModeToggle = ({ value, onChange }: FeedModeToggleProps) => {
  // Clicking the already selected option yields null: keep the current mode.
  const handleChange = (_event: MouseEvent<HTMLElement>, nextValue: FeedMode | null) => {
    nextValue !== null && onChange(nextValue);
  };

  return (
    <ToggleButtonGroup
      exclusive
      size="small"
      value={value}
      onChange={handleChange}
      aria-label={FEED_MODE_TOGGLE_LABEL}
    >
      {FEED_MODE_OPTIONS.map((option) => (
        <FeedModeButton key={option.value} value={option.value}>
          {option.icon}
          {option.label}
        </FeedModeButton>
      ))}
    </ToggleButtonGroup>
  );
};
