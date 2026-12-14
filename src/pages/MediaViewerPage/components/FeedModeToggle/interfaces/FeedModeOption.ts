// React
import { ReactNode } from 'react';

// Local Constants
import { FeedMode } from '../../../constants';

export interface FeedModeOption {
  value: FeedMode;
  label: string;
  icon: ReactNode;
}
