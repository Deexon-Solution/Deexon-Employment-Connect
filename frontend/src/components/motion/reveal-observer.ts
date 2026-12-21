/** Selector for elements that should animate in once they scroll into view. */
const REVEAL_SELECTOR = "[data-reveal]:not([data-revealed])";
/** Children of these containers reveal one after another. */
const GROUP_SELECTOR = "[data-reveal-children] > *:not([data-reveal]):not([data-reveal-done])";
/** Largest stagger step, so items never wait too long. */
const MAX_STEP = 6;

/** Returns true when the visitor asked their device for less motion. */
export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Returns true when scroll reveals can run on this device. */
export function canAnimate(): boolean {
  return !prefersReducedMotion() && "IntersectionObserver" in window;
}

/** How long a reveal takes, including the longest stagger delay. */
const REVEAL_TIME = 1500;

/**
 * Marks an element as shown so its reveal transition runs, then hands the
 * element back to its own transitions (such as a hover lift) once done.
 */
function reveal(element: Element): void {
  element.setAttribute("data-revealed", "");
  window.setTimeout(() => {
    element.removeAttribute("data-reveal");
    element.removeAttribute("data-revealed");
    element.setAttribute("data-reveal-done", "");
    if (element instanceof HTMLElement) {
      element.style.removeProperty("--reveal-step");
    }
  }, REVEAL_TIME);
}

/**
 * Watches the whole page for elements with `data-reveal` and shows each one
 * the first time it enters the screen. Returns a function that stops watching.
 * Only call it when motion is allowed (see `canAnimate`).
 */
export function startRevealObserver(root: HTMLElement): () => void {
  const seen = new IntersectionObserver(
    (entries) => {
      const shown = entries.filter((entry) => entry.isIntersecting);
      shown.forEach((entry, index) => {
        const step = String(Math.min(index, MAX_STEP));
        (entry.target as HTMLElement).style.setProperty("--reveal-step", step);
        reveal(entry.target);
        seen.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  const watchWithin = (node: ParentNode) => {
    node.querySelectorAll(GROUP_SELECTOR).forEach((child) => {
      child.setAttribute("data-reveal", "");
    });
    node.querySelectorAll(REVEAL_SELECTOR).forEach((element) => seen.observe(element));
  };
  watchWithin(root);
  const added = new MutationObserver(() => watchWithin(root));
  added.observe(root, { childList: true, subtree: true });
  return () => {
    added.disconnect();
    seen.disconnect();
  };
}
