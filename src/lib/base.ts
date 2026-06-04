const base = import.meta.env.BASE_URL;

/**
 * Join the configured GitHub Pages base path with a route or asset path,
 * tolerant of whether `base` was written with a trailing slash.
 *   base "/REPO"  + "meet"         → "/REPO/meet"
 *   base "/REPO/" + "/favicon.svg" → "/REPO/favicon.svg"
 *   base "/"      + ""             → "/"
 */
export const withBase = (path = ''): string =>
  `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;
