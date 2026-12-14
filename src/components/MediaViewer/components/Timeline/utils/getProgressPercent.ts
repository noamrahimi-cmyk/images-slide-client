/** Share of the loaded posts already reached, 0–100. */
export const getProgressPercent = (position: number, loadedCount: number): number =>
  loadedCount > 0 ? (position / loadedCount) * 100 : 0;
