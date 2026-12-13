// Stops the whole page from zooming with a pinch, like a native app (Alan, Dec 12).
// iPhone Safari ignores user-scalable=no in the viewport tag, so we block its gesture events too.
// The Replay video still zooms: it uses pointer events, which this does not touch.

export function blockPageZoom(doc: Document = document) {
  const block = (e: Event) => e.preventDefault()
  // Safari's own pinch events (WebKit only).
  for (const type of ['gesturestart', 'gesturechange', 'gestureend']) doc.addEventListener(type, block, { passive: false })
  // Two fingers moving = a pinch. Stop the page from zooming.
  doc.addEventListener(
    'touchmove',
    (e) => {
      if ((e as TouchEvent).touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )
}
