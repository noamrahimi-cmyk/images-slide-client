// React
import { ReactNode } from 'react';

export interface MediaStageProps {
  previous: ReactNode;
  next: ReactNode;
  /** Content of the media frame. */
  children: ReactNode;
}
