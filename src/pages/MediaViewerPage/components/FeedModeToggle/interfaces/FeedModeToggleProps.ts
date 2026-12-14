// Local Constants
import { FeedMode } from '../../../constants';

export interface FeedModeToggleProps {
  value: FeedMode;
  onChange: (feedMode: FeedMode) => void;
}
