// Local Utils
import { clamp } from './clamp';

// Local Interfaces
import { LookaheadParams } from './interfaces';

/**
 * How many posts must be buffered ahead so that `budgetMs` of consumption is covered at the
 * current pace. Manual browsing (msPerPost = Infinity) yields `min`.
 */
export const computeLookahead = ({ budgetMs, msPerPost, min, max }: LookaheadParams): number =>
  clamp(Math.ceil(budgetMs / msPerPost), min, max);
