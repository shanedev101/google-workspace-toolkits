/**
 * Places the floating button under a selection so it never covers the text.
 * In: pointer { x: 400, y: 300 } where the drag ended, lowestY 300, view 1200x800.
 * Out: { left: 320, top: 318 }. Near the bottom edge it goes above instead.
 */
export function placeIndicator(
  pointer: { x: number; y: number },
  lowestY: number,
  highestY: number,
  view: { width: number; height: number }
): { left: number; top: number } {
  const below = lowestY + 18;
  const top = below + 48 <= view.height ? below : highestY - 62;
  const left = Math.max(10, Math.min(view.width - 190, pointer.x - 80));
  return { left, top: Math.max(10, top) };
}
