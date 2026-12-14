// Local Constants
import { IMAGE_LOAD_ACTION } from './imageMedia.constants';

/** `attempt` ties LOADED / ERROR to the request that produced them, so late events of an older attempt are ignored. */
export type ImageLoadAction =
  | { type: typeof IMAGE_LOAD_ACTION.START }
  | { type: typeof IMAGE_LOAD_ACTION.LOADED; attempt: number }
  | { type: typeof IMAGE_LOAD_ACTION.ERROR; attempt: number; isOnline: boolean }
  | { type: typeof IMAGE_LOAD_ACTION.RETRY };
