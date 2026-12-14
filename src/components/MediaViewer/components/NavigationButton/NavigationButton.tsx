// MUI
import { CircularProgress, IconButton } from '@mui/material';

// Local Interfaces
import { NavigationButtonProps } from './interfaces';

// Local Constants
import { NAVIGATION_BUTTON_CONFIG, NAVIGATION_BUTTON_SPINNER_SIZE } from './constants';

/** Previous / next control. `isPending`: the target post is still being fetched. */
export const NavigationButton = ({
  direction,
  isDisabled,
  isPending,
  onClick,
}: NavigationButtonProps) => {
  const { label, icon } = NAVIGATION_BUTTON_CONFIG[direction];

  return (
    <IconButton
      aria-label={label}
      aria-busy={isPending}
      disabled={isDisabled}
      onClick={onClick}
      size="large"
    >
      {isPending ? <CircularProgress size={NAVIGATION_BUTTON_SPINNER_SIZE} /> : icon}
    </IconButton>
  );
};
