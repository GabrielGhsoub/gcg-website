/**
 * The hidden science surprises. This file is loaded after the page is alive and idle
 * (see App.tsx), so nothing here delays the first paint.
 * Returns a function that removes every listener again.
 */
export function startEggs(): () => void {
  return () => {}
}
