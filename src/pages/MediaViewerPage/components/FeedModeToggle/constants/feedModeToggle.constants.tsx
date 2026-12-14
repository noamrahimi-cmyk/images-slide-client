// MUI Icons
import { Collections, Image } from '@mui/icons-material';

// Local Interfaces
import { FeedModeOption } from '../interfaces';

// Local Constants
import { FEED_MODE } from '../../../constants';

export const FEED_MODE_TOGGLE_LABEL = 'Feed content';

export const FEED_MODE_OPTIONS: readonly FeedModeOption[] = [
  {
    value: FEED_MODE.ALL,
    label: 'Images & videos',
    icon: <Collections fontSize="small" />,
  },
  {
    value: FEED_MODE.IMAGES_ONLY,
    label: 'Images only',
    icon: <Image fontSize="small" />,
  },
];
