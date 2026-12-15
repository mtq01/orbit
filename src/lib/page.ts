import type { PageMessage } from "../messages";

// Helpers for talking to the web page the user is looking at.
// The side panel, Tools and result cards all need the same steps,
// so they live here once instead of being copied into each feature.

// Finds the browser tab the user is actually looking at.
// lastFocusedWindow is critical here: the side panel is its own window context,
// so without it we'd be targeting the panel itself, not the browser tab.
// source: https://developer.chrome.com/docs/extensions/reference/api/tabs#method-query
export const getActiveTab = async () => {
  const [tab] = await chrome.tabs.query({
    lastFocusedWindow: true,
    active: true,
  });
  return tab;
};

// Chrome doesn't let extensions run on its own pages (like the new tab page or
// chrome://extensions), so a scan there would always fail.
export const isBlockedPage = (url?: string) =>
  !url || url.startsWith("chrome://") || url.startsWith("chrome-extension://");

// Gets the page ready for Orbit:
// 1. injects content.js on demand, so it works on ANY tab, even ones opened before
//    the extension loaded. source: https://developer.chrome.com/docs/extensions/reference/api/scripting/#method-executeScript
// 2. opens the "orbit-panel" port. When the panel closes, the port disconnects
//    and content.ts cleans up everything it added to the page.
export const preparePage = async (tabId: number) => {
  await chrome.scripting.executeScript({
    target: { tabId },
    files: ["content.js"],
  });
  chrome.tabs.connect(tabId, { name: "orbit-panel" });
};

// Sends a message to content.ts on the page.
// Only messages from messages.ts are allowed, so a typo'd message won't compile.
// <T> is the shape of the response we expect back. sendMessage returns "any",
// so this just tells TypeScript what to expect. It does NOT check it at runtime.
export const sendToPage = <T = unknown>(tabId: number, message: PageMessage) =>
  chrome.tabs.sendMessage(tabId, message) as Promise<T>;
