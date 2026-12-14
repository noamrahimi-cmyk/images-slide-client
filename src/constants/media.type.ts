// Local Constants
import { MEDIA_TYPE } from './media.constants';

export type MediaType = (typeof MEDIA_TYPE)[keyof typeof MEDIA_TYPE];
