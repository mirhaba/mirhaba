// Which device is this? Browser only.

/** iPhone or iPad. An iPad introduces itself as a Mac; its touch screen gives it away. */
export function isAppleMobile(): boolean {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
