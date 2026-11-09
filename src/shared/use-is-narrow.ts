import { useSyncExternalStore } from "react";

// Fixed in CSS as well: CSS variables cannot be used in media queries.
const NARROW_QUERY = "(max-width: 600px)";

function subscribe(onChange: () => void): () => void {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(NARROW_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(NARROW_QUERY).matches;
}

/**
 * Whether the screen is phone-width. It is false on the server and while
 * hydrating, so the server's markup always matches, and follows the media
 * query once mounted. It stops listening when the component unmounts.
 */
export function useIsNarrow(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
