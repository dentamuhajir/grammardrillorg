import { flushSync } from "react-dom";

export type ViewTransitionKind = "fade" | "forward" | "back" | "subtle" | "sheet-close";

let activeTransitionToken = 0;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Runs a React state update inside the browser's View Transitions API when available,
 * falling back immediately to a normal synchronous update otherwise.
 */
export function runViewTransition(update: () => void, kind: ViewTransitionKind = "fade"): void {
  if (typeof document === "undefined" || prefersReducedMotion()) {
    update();
    return;
  }

  if (typeof document.startViewTransition !== "function") {
    update();
    return;
  }

  const root = document.documentElement;
  const token = ++activeTransitionToken;
  root.dataset.viewTransition = kind;

  try {
    const transition = document.startViewTransition(() => {
      flushSync(update);
    });
    void transition.finished.finally(() => {
      if (activeTransitionToken === token) {
        delete root.dataset.viewTransition;
      }
    });
  } catch {
    if (activeTransitionToken === token) {
      delete root.dataset.viewTransition;
    }
    update();
  }
}
