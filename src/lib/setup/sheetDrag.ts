// When a dragged sheet closes on release, like iOS: dragged past a quarter of its height, or flicked down.

/** px per ms. A quick flick closes the sheet even if it moved only a little. */
export const FLICK_SPEED = 0.5

export function shouldDismiss(dragY: number, sheetHeight: number, velocity: number): boolean {
  if (dragY <= 0) return false
  return dragY > sheetHeight * 0.25 || velocity > FLICK_SPEED
}
