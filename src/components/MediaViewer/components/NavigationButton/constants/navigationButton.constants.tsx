// MUI Icons
import { ChevronLeft, ChevronRight } from '@mui/icons-material';

// Local Interfaces
import { NavigationButtonConfig } from '../interfaces';

// Local Constants
import { NAVIGATION_DIRECTION, NavigationDirection } from '../../../constants';

export const NAVIGATION_BUTTON_CONFIG: Record<NavigationDirection, NavigationButtonConfig> = {
  [NAVIGATION_DIRECTION.PREVIOUS]: {
    label: 'Previous post',
    icon: <ChevronLeft fontSize="large" />,
  },
  [NAVIGATION_DIRECTION.NEXT]: {
    label: 'Next post',
    icon: <ChevronRight fontSize="large" />,
  },
};

export const NAVIGATION_BUTTON_SPINNER_SIZE = 28;
