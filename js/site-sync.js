/**
 * Sync contacts + site settings from CMS onto common page elements.
 */
(function () {
  function telHref(value) {
    return 'tel:' + String(value || '').replace(/[^\d+]/g, '');
  }

  function lineHref(value) {
    var v = String(value || '').trim();
    if (!v) return '';
    if (/^https?:\/\//i.test(v)) return v;
    if (v.startsWith('@')) return 'https://line.me/ti/p/' + v;
    return 'https://line.me/ti/p/@' + v.replace(/^@/, '');
  }

  function applyContacts(contacts) {
    if (!Array.isArray(contacts)) return;
    var map = {};
    contacts.forEach(function (c) {
      map[c.key] = c;
    });

    document.querySelectorAll('[data-cms-contact]').forEach(function (el) {
      var key = el.getAttribute('data-cms-contact');
      var item = map[key];
      if (!item) return;
      var value = item.value;
      if (el.tagName === 'A') {
        if (key === 'phone') el.href = telHref(value);
        else if (key === 'email') el.href = 'mailto:' + value;
        else if (key === 'line') el.href = lineHref(value);
      }
      var handle = el.querySelector('[data-cms-contact-value], .social-card-handle');
      if (handle) handle.textContent = value;
    });

    if (map.phone) {
      document.querySelectorAll('a[href^="tel:"]').forEach(function (a) {
        a.href = telHref(map.phone.value);
        if (/^[\d\s\-()+]+$/.test((a.textContent || '').trim()) || a.textContent.indexOf('088') !== -1) {
          a.childNodes.forEach(function (node) {
            if (node.nodeType === 3 && node.textContent.trim()) {
              node.textContent = map.phone.value;
            }
          });
          var span = a.querySelector('span:not([class])');
          // keep icon, update plain text nodes only
        }
      });
    }

    if (map.line) {
      var href = lineHref(map.line.value);
      document.querySelectorAll('a[href*="line.me"]').forEach(function (a) {
        a.href = href;
      });
    }

    if (map.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
        a.href = 'mailto:' + map.email.value;
      });
    }
  }

  function applySettings(settings) {
    if (!settings || typeof settings !== 'object') return;

    if (settings.line_url) {
      var line = String(settings.line_url);
      document.querySelectorAll('a[href*="line.me"], [data-cms-setting="line_url"]').forEach(function (a) {
        if (a.tagName === 'A') a.href = line;
      });
    }

    if (settings.facebook_url) {
      var fb = String(settings.facebook_url);
      document.querySelectorAll('a[href*="facebook.com"], [data-cms-setting="facebook_url"]').forEach(function (a) {
        if (a.tagName === 'A') a.href = fb;
      });
    }

    if (settings.site_name) {
      document.querySelectorAll('[data-cms-setting="site_name"]').forEach(function (el) {
        el.textContent = String(settings.site_name);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.CmsApi || !window.CMS_ENABLED) return;
    var results = await Promise.all([CmsApi.getContacts(), CmsApi.getSettings()]);
    applyContacts(results[0]);
    applySettings(results[1]);
  });
})();
