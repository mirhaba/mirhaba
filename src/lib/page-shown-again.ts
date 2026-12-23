/**
 * Call right after sending the browser to another site (the bank, Google). Resolves if this page is shown
 * again: with the Back button, phones restore a page exactly as it was left, a busy button included.
 */
export const pageShownAgain = () => new Promise<void>((done) => window.addEventListener("pageshow", () => done(), { once: true }));
