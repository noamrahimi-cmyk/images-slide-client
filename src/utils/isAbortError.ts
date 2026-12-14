/** True for the `AbortError` thrown by aborted fetches and by interrupted `HTMLMediaElement.play()`. */
export const isAbortError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'AbortError';
