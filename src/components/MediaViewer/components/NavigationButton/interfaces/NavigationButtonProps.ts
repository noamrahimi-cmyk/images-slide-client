// Local Constants
import { NavigationDirection } from '../../../constants';

export interface NavigationButtonProps {
  direction: NavigationDirection;
  isDisabled: boolean;
  isPending: boolean;
  onClick: () => void;
}
