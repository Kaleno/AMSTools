/** Tells the browser to drop the HTTP cache for this origin. Service-worker caches are cleared by postMessage. */
export const LOGOUT_CACHE_HEADER = "Clear-Site-Data";
export const LOGOUT_CACHE_HEADER_VALUE = '"cache"';
