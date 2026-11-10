import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { PLOT_WIDTH } from "./plot.ts";

/**
 * Which point of a line chart is being inspected, and the handlers that move it.
 *
 * - A mouse or pen moves it by hovering and clears it on leaving.
 * - A finger sets it by tapping the plot; tapping elsewhere on the plot moves
 *   it, and a tap outside the plot, Escape or leaving the chart dismisses it.
 * - The arrow keys, Home and End move it from the focused plot.
 *
 * `known` lists the indexes that have a figure, in order, and `xAt` gives each
 * one's place across the drawing's width.
 */
export function useInspect(known: number[], xAt: (index: number) => number) {
  const [chosen, setChosen] = useState<number | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  // An index that no longer has a figure (new data, a hidden line) reads as none.
  const active = chosen !== null && known.includes(chosen) ? chosen : null;
  const isOpen = active !== null;

  // Measured against the svg's own box on screen, whichever child is under the
  // pointer, then scaled into the drawing's space: it is drawn at any width.
  function nearestTo(event: PointerEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    if (!box.width || known.length === 0) return;
    const scaled = ((event.clientX - box.left) / box.width) * PLOT_WIDTH;
    let best = known[0]!;
    for (const index of known) if (Math.abs(xAt(index) - scaled) < Math.abs(xAt(best) - scaled)) best = index;
    setChosen(best);
  }

  function moveTo(target: number | undefined) {
    if (target !== undefined) setChosen(target);
  }

  useEffect(() => {
    if (!isOpen) return;
    const dismiss = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "touch" && !canvasRef.current?.contains(event.target as Node)) setChosen(null);
    };
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [isOpen]);

  const svgProps = {
    tabIndex: 0,
    onFocus: () => setChosen((current) => (current !== null && known.includes(current) ? current : (known[0] ?? null))),
    onBlur: () => setChosen(null),
    onKeyDown: (event: KeyboardEvent<SVGSVGElement>) => {
      const at = active === null ? -1 : known.indexOf(active);
      // With nothing shown, the first arrow shows the first point rather than skipping it.
      if (event.key === "ArrowRight") moveTo(known[Math.min(known.length - 1, at + 1)]);
      else if (event.key === "ArrowLeft") moveTo(known[Math.max(0, at - 1)]);
      else if (event.key === "Home") moveTo(known[0]);
      else if (event.key === "End") moveTo(known[known.length - 1]);
      else if (event.key === "Escape") setChosen(null);
      else return;
      event.preventDefault();
    },
    onPointerMove: (event: PointerEvent<SVGSVGElement>) => {
      if (event.pointerType !== "touch") nearestTo(event);
    },
    onPointerLeave: (event: PointerEvent<SVGSVGElement>) => {
      if (event.pointerType !== "touch") setChosen(null);
    },
    // A tap, not a drag: a scroll that starts on the plot is cancelled, not released.
    onPointerUp: (event: PointerEvent<SVGSVGElement>) => {
      if (event.pointerType === "touch") nearestTo(event);
    },
  };

  return { active, canvasRef, svgProps };
}
