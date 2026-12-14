/**
 * Single logging entry point (console.log, per project decision).
 * Uniform `[scope] message` format makes timing issues easy to follow in the browser console.
 */
export const logEvent = (scope: string, message: string, ...details: unknown[]): void => {
  console.log(`[${scope}] ${message}`, ...details);
};
