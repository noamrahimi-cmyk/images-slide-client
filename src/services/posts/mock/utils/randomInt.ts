/** Random integer in [min, max] (inclusive). */
export const randomInt = (min: number, max: number): number =>
  Math.floor(min + Math.random() * (max - min + 1));
