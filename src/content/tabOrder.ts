// "See the Tab Order" tool: outlines every keyboard stop on the page
// and puts a number label on each one, in the order Tab visits them.

// storing all focusable elements ia a variable for future use
const focusable =
  "a[href], button, input, select, textarea, details, [tabindex]:not([tabindex='-1'])";

// filters out things that match the selector but can't actually be tabbed to
const isFocusable = (el: HTMLElement) => {
  if (el.hasAttribute("disabled")) return false;
  if (el.getAttribute("aria-hidden") === "true") return false;
  if (el.closest("[inert]")) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const style = getComputedStyle(el);
  if (style.visibility === "hidden" || style.display === "none") return false;
  return true;
};

// positive tabindex jumps the queue; everything else keeps DOM order
const byTabOrder = (a: HTMLElement, b: HTMLElement) => {
  const ta = Number(a.getAttribute("tabindex")) || 0;
  const tb = Number(b.getAttribute("tabindex")) || 0;
  if (ta > 0 && tb > 0) return ta - tb;
  if (ta > 0) return -1;
  if (tb > 0) return 1;
  return 0;
};

let overlay: HTMLElement | null = null; // one container holding every number label
let outlined: HTMLElement[] = []; // the exact elements we outlined

export const clearHighlightNumbers = () => {
  overlay?.remove();
  overlay = null;
  outlined.forEach((el) => (el.style.outline = ""));
  outlined = [];
};

// draws the outlines and number labels. returns how many keyboard stops it found.
export const showTabOrder = () => {
  clearHighlightNumbers(); // reset if it was already run

  overlay = document.createElement("div");
  overlay.id = "orbit-tab-overlay";
  overlay.style.cssText =
    "position: absolute; top: 0; left: 0; width: 0; height: 0; z-index: 2147483647; pointer-events: none;";
  document.body.appendChild(overlay);

  const elements = Array.from(document.querySelectorAll<HTMLElement>(focusable))
    .filter(isFocusable)
    .sort(byTabOrder);

  elements.forEach((el, index) => {
    el.style.outline = "2px solid blue";
    outlined.push(el);

    const rect = el.getBoundingClientRect();
    const label = document.createElement("span");
    label.textContent = String(index + 1);
    label.style.cssText = `
      position: absolute;
      left: ${rect.left + window.scrollX}px;
      top: ${rect.top + window.scrollY}px;
      transform: translate(-50%, -50%);
      background: blue; color: white;
      min-width: 18px; height: 18px;
      display: flex; align-items: center; justify-content: center;
      border-radius: 9999px;
      font: 12px/1 sans-serif;
      pointer-events: none;
    `;
    overlay!.appendChild(label);
  });

  return elements.length;
};
