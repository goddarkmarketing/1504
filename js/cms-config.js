/**
 * CMS Public API config for the static site.
 * Override before this script loads, e.g.:
 *   <script>window.CMS_API_BASE = 'https://your-cms.example.com';</script>
 *
 * On GitHub Pages (no local CMS), leave unset or empty — pages keep static fallback.
 */
(function (global) {
  var host = typeof location !== 'undefined' ? location.hostname : '';
  var isLocal =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '' ||
    /^192\.168\./.test(host) ||
    /^10\./.test(host);

  var defaultBase = isLocal ? 'http://localhost:3000' : '';

  // Production site → CMS subdomain
  if (
    host === 'kaewealthcenter.com' ||
    host === 'www.kaewealthcenter.com'
  ) {
    defaultBase = 'https://cms.kaewealthcenter.com';
  }

  // CMS visual preview iframe passes ?cms_admin=http://localhost:3000
  try {
    var adminMatch =
      typeof location !== 'undefined'
        ? location.search.match(/[?&]cms_admin=([^&]+)/)
        : null;
    if (adminMatch && adminMatch[1]) {
      defaultBase = decodeURIComponent(adminMatch[1]).replace(/\/$/, '');
    }
  } catch (e) {}

  global.CMS_API_BASE =
    typeof global.CMS_API_BASE === 'string' && global.CMS_API_BASE
      ? global.CMS_API_BASE
      : defaultBase;

  global.CMS_ENABLED = Boolean(global.CMS_API_BASE);
})(typeof window !== 'undefined' ? window : globalThis);
