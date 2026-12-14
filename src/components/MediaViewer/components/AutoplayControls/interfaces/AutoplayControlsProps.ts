export interface AutoplayControlsProps {
  isPlaying: boolean;
  intervalMs: number;
  /** Nothing to play yet (loading / error / empty feed). */
  isDisabled: boolean;
  onToggle: () => void;
  onIntervalChange: (intervalMs: number) => void;
}
