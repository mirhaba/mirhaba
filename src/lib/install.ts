// Adding Mirhaba to the home screen. Shared by the root layout and the pop-up (no "use client": the layout needs
// the real string, not a client reference).

/** Fired when the browser offers to install the site; the offer itself waits in `window.__mirhabaInstall`. */
export const INSTALLABLE_EVENT = "mirhaba:installable";
/** Opens the pop-up from anywhere, e.g. "Phone app" in the footer. */
export const OPEN_APP_EVENT = "mirhaba:open-app";

/**
 * Inline in <head>. Chrome makes its offer once, as soon as it likes: on a phone often before the app's own code has
 * loaded. Nobody was listening then, and the pop-up never came.
 */
export const INSTALL_BOOT_SCRIPT = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__mirhabaInstall=e;dispatchEvent(new Event("${INSTALLABLE_EVENT}"))})`;
