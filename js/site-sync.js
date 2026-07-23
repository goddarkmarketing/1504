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

  function socialHref(icon, url) {
    var v = String(url || '').trim();
    if (!v) return '';
    if (icon === 'email') {
      return v.indexOf('mailto:') === 0 ? v : 'mailto:' + v;
    }
    if (icon === 'phone') return telHref(v);
    if (icon === 'line') return lineHref(v);
    return v;
  }

  function socialSvg(icon) {
    var paths = {
      // ใช้เฉพาะตัว f (ไม่รวมวงกลมใน path) เพื่อให้พื้นหลังสีแบรนด์โชว์ถูกต้อง
      facebook:
        '<path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3.1l.9-3H13v-2c0-.6.4-1 1-1z"/>',
      line:
        '<path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/>',
      tiktok:
        '<path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
      instagram:
        '<path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>',
      youtube:
        '<path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814z"/><path fill="#fff" d="M9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>',
      email:
        '<rect width="20" height="16" x="2" y="4" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" fill="none" stroke="currentColor" stroke-width="2"/>',
      phone:
        '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" fill="none" stroke="currentColor" stroke-width="2"/>',
      website:
        '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" fill="none" stroke="currentColor" stroke-width="2"/>',
    };
    var body = paths[icon] || paths.website;
    var fill = icon === 'email' || icon === 'phone' || icon === 'website' ? 'none' : 'currentColor';
    return (
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="' +
      fill +
      '" aria-hidden="true">' +
      body +
      '</svg>'
    );
  }

  function socialLabel(icon) {
    var labels = {
      facebook: 'Facebook',
      line: 'LINE',
      tiktok: 'TikTok',
      instagram: 'Instagram',
      youtube: 'YouTube',
      email: 'Email',
      phone: 'Phone',
      website: 'Website',
    };
    return labels[icon] || 'Social';
  }

  function normalizeSocials(agent) {
    if (Array.isArray(agent.socials) && agent.socials.length) {
      return agent.socials.filter(function (item) {
        return item && String(item.url || '').trim();
      });
    }
    // Legacy fixed fields
    var list = [];
    if (agent.facebookUrl) list.push({ icon: 'facebook', url: agent.facebookUrl });
    if (agent.lineUrl) list.push({ icon: 'line', url: agent.lineUrl });
    if (agent.tiktokUrl) list.push({ icon: 'tiktok', url: agent.tiktokUrl });
    if (agent.email) list.push({ icon: 'email', url: agent.email });
    return list;
  }

  function renderSocials(root, agent) {
    var wrap = root.querySelector('.site-footer-socials');
    if (!wrap) return;
    var socials = normalizeSocials(agent);
    wrap.innerHTML = socials
      .map(function (item) {
        var icon = String(item.icon || 'website');
        var href = socialHref(icon, item.url);
        if (!href) return '';
        var cls = 'site-footer-social-icon site-footer-social-icon--' + icon;
        var external =
          icon === 'email' || icon === 'phone'
            ? ''
            : ' target="_blank" rel="noopener noreferrer"';
        return (
          '<a href="' +
          href.replace(/"/g, '&quot;') +
          '"' +
          external +
          ' class="' +
          cls +
          '" aria-label="' +
          socialLabel(icon) +
          '">' +
          socialSvg(icon) +
          '</a>'
        );
      })
      .join('');
  }

  function setInfoRow(root, labelText, value, asPhone) {
    if (!root || value == null || value === '') return;
    var rows = root.querySelectorAll('.site-footer-info tr');
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].querySelectorAll('td');
      if (cells.length < 2) continue;
      var label = (cells[0].textContent || '').trim();
      if (label !== labelText) continue;
      var target = cells[1];
      var link = target.querySelector('a');
      if (asPhone) {
        if (link) {
          link.href = telHref(value);
          link.textContent = value;
        } else {
          target.textContent = value;
        }
      } else {
        target.textContent = value;
      }
      return;
    }
  }

  function applyFooterAgent(agent) {
    if (!agent || typeof agent !== 'object') return;
    var roots = document.querySelectorAll('.site-footer-contact');
    if (!roots.length) return;

    roots.forEach(function (root) {
      var h4 = root.querySelector('h4');
      if (h4 && agent.title) h4.textContent = agent.title;

      setInfoRow(root, 'ชื่อ', agent.name, false);
      setInfoRow(root, 'ตำแหน่ง', agent.role, false);
      setInfoRow(root, 'บริษัท', agent.company, false);
      setInfoRow(root, 'โทร', agent.phone, true);
      setInfoRow(root, 'ใบอนุญาต', agent.license, false);
      renderSocials(root, agent);
    });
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
        if (a.closest('.site-footer-contact')) return;
        a.href = telHref(map.phone.value);
        if (
          /^[\d\s\-()+]+$/.test((a.textContent || '').trim()) ||
          a.textContent.indexOf('088') !== -1
        ) {
          a.childNodes.forEach(function (node) {
            if (node.nodeType === 3 && node.textContent.trim()) {
              node.textContent = map.phone.value;
            }
          });
        }
      });
    }

    if (map.line) {
      var href = lineHref(map.line.value);
      document.querySelectorAll('a[href*="line.me"]').forEach(function (a) {
        if (a.closest('.site-footer-contact')) return;
        a.href = href;
      });
    }

    if (map.email) {
      document.querySelectorAll('a[href^="mailto:"]').forEach(function (a) {
        if (a.closest('.site-footer-contact')) return;
        a.href = 'mailto:' + map.email.value;
      });
    }
  }

  function applySettings(settings) {
    if (!settings || typeof settings !== 'object') return;

    var isCmsPreview =
      typeof location !== 'undefined' &&
      location.search.indexOf('cms_preview=1') !== -1;

    // ใน CMS preview ให้ parent ส่ง CMS_PREVIEW_FOOTER_CONTACT คุมเอง
    // กัน API โหลดช้าแล้วทับค่าที่กำลังแก้ในฟอร์ม
    if (settings.footer_agent && !isCmsPreview) {
      applyFooterAgent(settings.footer_agent);
    }

    if (settings.line_url) {
      var line = String(settings.line_url);
      document
        .querySelectorAll('a[href*="line.me"], [data-cms-setting="line_url"]')
        .forEach(function (a) {
          if (a.closest('.site-footer-contact')) return;
          if (a.tagName === 'A') a.href = line;
        });
    }

    if (settings.facebook_url) {
      var fb = String(settings.facebook_url);
      document
        .querySelectorAll(
          'a[href*="facebook.com"], [data-cms-setting="facebook_url"]'
        )
        .forEach(function (a) {
          if (a.closest('.site-footer-contact')) return;
          if (a.tagName === 'A') a.href = fb;
        });
    }

    if (settings.site_name) {
      document.querySelectorAll('[data-cms-setting="site_name"]').forEach(function (el) {
        el.textContent = String(settings.site_name);
      });
    }
  }

  window.addEventListener('message', function (event) {
    if (!event.data || event.data.type !== 'CMS_PREVIEW_FOOTER_CONTACT') return;
    applyFooterAgent(event.data.agent);
  });

  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.CmsApi || !window.CMS_ENABLED) return;
    var results = await Promise.all([CmsApi.getContacts(), CmsApi.getSettings()]);
    applyContacts(results[0]);
    applySettings(results[1]);
  });
})();
