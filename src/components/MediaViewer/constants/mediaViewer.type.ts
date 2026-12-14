// Local Constants
import { MEDIA_LOAD_STATUS, MEDIA_SIGNAL, NAVIGATION_DIRECTION } from './mediaViewer.constants';

export type MediaSignalKind = (typeof MEDIA_SIGNAL)[keyof typeof MEDIA_SIGNAL];

export type MediaLoadStatus = (typeof MEDIA_LOAD_STATUS)[keyof typeof MEDIA_LOAD_STATUS];

export type NavigationDirection = (typeof NAVIGATION_DIRECTION)[keyof typeof NAVIGATION_DIRECTION];
