/**
 * Scrolls `box` sideways, and only `box`, so that `item` sits in the middle of
 * it. A box that does not overflow, or an item already fully in view, is left
 * alone. Unlike `scrollIntoView` this never moves the page.
 */
export function revealInside(box: HTMLElement, item: HTMLElement): void {
  if (box.scrollWidth <= box.clientWidth) return;
  const shown = box.getBoundingClientRect();
  const target = item.getBoundingClientRect();
  if (target.left >= shown.left && target.right <= shown.right) return;
  box.scrollLeft += target.left - shown.left - (shown.width - target.width) / 2;
}
