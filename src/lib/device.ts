// Which device is this? Browser only.

/** iPhone or iPad. An iPad introduces itself as a Mac; its touch screen gives it away. */
export function isAppleMobile(): boolean {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** Opened from the home screen, like an app. */
export function isInstalledApp(): boolean {
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

/** The small browser inside another app (a link tapped in Instagram, Facebook, TikTok…). It can't add anything to the home screen. */
export function isInAppBrowser(): boolean {
  const ua = navigator.userAgent;
  if (/FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|TikTok|Snapchat|Pinterest|LinkedInApp|Twitter|\bLine\//i.test(ua)) return true;
  if (/Android/i.test(ua)) return /; wv\)/.test(ua);
  // On an iPhone every real browser says "Safari/…"; the ones inside apps leave it out.
  return /iPhone|iPad|iPod/i.test(ua) && !/Safari\//.test(ua);
}
