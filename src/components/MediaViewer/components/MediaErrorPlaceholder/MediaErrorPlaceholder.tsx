// MUI
import { Typography } from '@mui/material';

// MUI Icons
import { BrokenImageOutlined } from '@mui/icons-material';

// Local Interfaces
import { MediaErrorPlaceholderProps } from './interfaces';

// Local Constants
import { MEDIA_ERROR_PLACEHOLDER_TEXT } from './constants';

// Local Styles
import { PlaceholderRoot } from './MediaErrorPlaceholder.style';

/** Shown in place of media that failed to load or play. */
export const MediaErrorPlaceholder = ({ title }: MediaErrorPlaceholderProps) => (
  <PlaceholderRoot>
    <BrokenImageOutlined fontSize="large" />
    <Typography variant="body2">{MEDIA_ERROR_PLACEHOLDER_TEXT.MESSAGE}</Typography>
    <Typography variant="caption">{title}</Typography>
  </PlaceholderRoot>
);
