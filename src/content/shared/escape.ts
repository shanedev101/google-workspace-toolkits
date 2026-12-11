/** The page window, plus the hidden frame where Google Docs receives key presses. */
function keyTargets(): Window[] {
  const frame = document.querySelector<HTMLIFrameElement>('.docs-texteventtarget-iframe');
  return frame?.contentWindow ? [window, frame.contentWindow] : [window];
}

/** Listens for key presses wherever the page receives them. Returns a function that stops. */
export function onKeyDown(handler: (event: KeyboardEvent) => void): () => void {
  const targets = keyTargets();
  targets.forEach((target) => target.addEventListener('keydown', handler, true));
  return () => targets.forEach((target) => target.removeEventListener('keydown', handler, true));
}

/** Calls `close` once when Escape is pressed while `element` is on the page. */
export function closeOnEscape(element: HTMLElement, close: () => void): void {
  const stop = onKeyDown((event) => {
    if (element.isConnected && event.key !== 'Escape') return;
    stop();
    if (!element.isConnected) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    close();
  });
}
