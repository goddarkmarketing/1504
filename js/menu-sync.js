/**
 * Sync HEADER/FOOTER menus and home banners from CMS.
 */
(function () {
  // Hide non-footer chrome ASAP when editing footer in CMS preview
  if (location.search.indexOf('cms_focus=footer') !== -1) {
    document.documentElement.setAttribute('data-cms-footer-only', '1');
    var early = document.createElement('style');
    early.id = 'cms-footer-only-style';
    early.textContent =
      'html[data-cms-footer-only="1"] body{margin:0;background:#0b2e59;min-height:100vh;overflow-x:hidden}' +
      'html[data-cms-footer-only="1"] body > *:not(.site-footer):not(script):not(style):not(link){display:none!important}' +
      'html[data-cms-footer-only="1"] footer.site-footer{display:block!important;position:relative!important;z-index:1!important;margin:0!important;min-height:100vh}';
    (document.head || document.documentElement).appendChild(early);
  }

  function normalizeUrl(url) {
    var u = String(url || '').replace(/^\//, '');
    if (u === '' || u === '/') return 'index.html';
    return u;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function parseColKey(url) {
    var m = String(url || '').match(/^#col:(office|plans|services|customer)$/);
    return m ? m[1] : null;
  }

  function buildFooterTree(items) {
    if (!Array.isArray(items)) return [];
    var roots = items
      .filter(function (i) {
        return !i.parentId;
      })
      .sort(function (a, b) {
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });

    return roots.map(function (root) {
      var children = items
        .filter(function (i) {
          return i.parentId === root.id;
        })
        .sort(function (a, b) {
          return (a.sortOrder || 0) - (b.sortOrder || 0);
        });
      return {
        id: root.id,
        key: parseColKey(root.url),
        label: root.label || '',
        children: children,
      };
    });
  }

  function getTopLevelNavLinks(nav) {
    var links = [];
    Array.prototype.forEach.call(nav.children, function (child) {
      if (!child || child.nodeType !== 1) return;
      if (child.tagName === 'A') {
        links.push(child);
        return;
      }
      var direct = child.querySelector(':scope > a');
      if (direct) links.push(direct);
    });
    return links;
  }

  function updateNavLabel(anchor, label) {
    if (!anchor || !label) return;
    var svg = anchor.querySelector('svg');
    if (svg) {
      anchor.innerHTML = escapeHtml(label) + ' ' + svg.outerHTML;
      return;
    }
    if (!anchor.querySelector('*')) {
      anchor.textContent = label;
    }
  }

  function applyHeader(items) {
    if (!Array.isArray(items) || !items.length) return;
    var nav = document.querySelector('#mainNav, .main-nav, nav.site-nav');
    if (!nav) return;

    var roots = items
      .filter(function (item) {
        return !item.parentId && item.isVisible !== false;
      })
      .sort(function (a, b) {
        return (a.sortOrder || 0) - (b.sortOrder || 0);
      });

    var topLinks = getTopLevelNavLinks(nav);
    roots.forEach(function (item) {
      var target = normalizeUrl(item.url).split('#')[0];
      var matched = null;
      topLinks.forEach(function (a) {
        var href = normalizeUrl(a.getAttribute('href')).split('#')[0];
        if (href === target) matched = a;
      });
      if (matched) {
        matched.setAttribute('href', normalizeUrl(item.url));
        updateNavLabel(matched, item.label);
        return;
      }
      // CMS has a header item the HTML is missing — append it
      var a = document.createElement('a');
      a.href = normalizeUrl(item.url);
      a.className =
        'text-sm font-medium text-foreground/80 transition-colors hover:text-foreground';
      a.textContent = item.label || '';
      nav.appendChild(a);
    });

    var cmsNav = document.querySelector('[data-cms-menu="header"]');
    if (cmsNav) {
      cmsNav.innerHTML = roots
        .map(function (item) {
          return (
            '<li><a href="' +
            normalizeUrl(item.url) +
            '">' +
            escapeHtml(item.label || '') +
            '</a></li>'
          );
        })
        .join('');
    }
  }

  function applyFooter(items) {
    // When CMS responds with an array, replace footer columns even if empty
    if (!Array.isArray(items)) return;
    if (!items.length) return;

    var tree = buildFooterTree(items);
    var hasColumns = tree.some(function (col) {
      return col.key;
    });

    if (hasColumns) {
      var indexCols = document.querySelectorAll(
        '.site-footer-col:not(.site-footer-contact)'
      );
      tree.forEach(function (col, index) {
        var el = col.key
          ? document.querySelector(
              '.site-footer-col[data-cms-footer-col="' + col.key + '"]'
            )
          : null;
        if (!el) el = indexCols[index];
        if (!el) return;

        if (col.key) el.setAttribute('data-cms-footer-col', col.key);

        var h4 = el.querySelector('h4');
        if (h4 && col.label) h4.textContent = col.label;

        var ul = el.querySelector('ul');
        if (!ul) return;
        var links = (col.children || []).filter(function (link) {
          return link.isVisible !== false;
        });
        ul.innerHTML = links.length
          ? links
              .map(function (link) {
                return (
                  '<li><a href="' +
                  escapeHtml(normalizeUrl(link.url)) +
                  '">' +
                  escapeHtml(link.label || '') +
                  '</a></li>'
                );
              })
              .join('')
          : '';
      });
      return;
    }

    // Legacy flat list: soft-update matching links
    var footerLinks = document.querySelectorAll('.site-footer a[href]');
    items.forEach(function (item) {
      if (item.parentId) return;
      var target = normalizeUrl(item.url);
      footerLinks.forEach(function (a) {
        if (normalizeUrl(a.getAttribute('href')) === target) {
          a.textContent = item.label;
        }
      });
    });
  }

  function applyBanners(banners) {
    if (!Array.isArray(banners) || !banners.length) return;
    var banner = banners[0];
    var heroImg = document.querySelector('.hero-visual-photo');
    if (heroImg && banner.media && banner.media.url && window.CmsApi) {
      heroImg.src = CmsApi.mediaUrl(banner.media.url);
      if (banner.title) heroImg.alt = banner.title;
    }
  }

  function lockFooterOnlyPreview() {
    if (location.search.indexOf('cms_focus=footer') === -1) return;
    document.documentElement.setAttribute('data-cms-footer-only', '1');

    if (!document.getElementById('cms-footer-only-style')) {
      var style = document.createElement('style');
      style.id = 'cms-footer-only-style';
      style.textContent =
        'html[data-cms-footer-only="1"] body{margin:0;background:#0b2e59;min-height:100vh;overflow-x:hidden}' +
        'html[data-cms-footer-only="1"] body > *:not(.site-footer):not(script):not(style):not(link){display:none!important}' +
        'html[data-cms-footer-only="1"] footer.site-footer{display:block!important;position:relative!important;z-index:1!important;margin:0!important;min-height:100vh}' +
        'html[data-cms-footer-only="1"] header,#mainNav,.mega-menu,.consult-modal,[data-consult-modal]{display:none!important}';
      (document.head || document.documentElement).appendChild(style);
    }

    // Hide any leftover fixed overlays that are not direct body children
    document
      .querySelectorAll('header, .mega-menu, [class*="modal"], .consult-backdrop')
      .forEach(function (el) {
        if (el.closest('.site-footer')) return;
        el.style.setProperty('display', 'none', 'important');
      });

    window.scrollTo(0, 0);
  }

  function tagFooterPreview() {
    if (location.search.indexOf('cms_preview=1') === -1) return;
    lockFooterOnlyPreview();

    document
      .querySelectorAll('.site-footer-col:not(.site-footer-contact)')
      .forEach(function (el, index) {
        var key = el.getAttribute('data-cms-footer-col') || String(index);
        var title =
          (el.querySelector('h4') && el.querySelector('h4').textContent) ||
          'คอลัมน์';
        el.setAttribute('data-cms-part', 'footer-col-' + key);
        el.setAttribute('data-cms-part-label', 'แก้ไข: ' + title.trim());
      });

    var contact = document.querySelector('.site-footer-contact');
    if (contact) {
      contact.setAttribute('data-cms-part', 'footer-contact');
      contact.setAttribute('data-cms-part-label', 'แก้ไข: ติดต่อตัวแทน');
    }

    if (document.querySelector('script[data-cms-preview-loader]')) return;
    var prev = document.createElement('script');
    prev.src = 'js/cms-preview.js?v=footer3';
    prev.setAttribute('data-cms-preview-loader', '1');
    document.body.appendChild(prev);
  }

  function scrollFooterIntoView() {
    if (location.search.indexOf('cms_focus=footer') === -1) return;
    lockFooterOnlyPreview();
    window.scrollTo(0, 0);
  }

  window.addEventListener('message', function (event) {
    if (!event.data || event.data.type !== 'CMS_PREVIEW_FOOTER') return;
    if (Array.isArray(event.data.items)) applyFooter(event.data.items);
    tagFooterPreview();
  });

  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.CmsApi || !window.CMS_ENABLED) {
      tagFooterPreview();
      scrollFooterIntoView();
      return;
    }

    var results = await Promise.all([
      CmsApi.getMenus('HEADER'),
      CmsApi.getMenus('FOOTER'),
      typeof CmsApi.getBanners === 'function'
        ? CmsApi.getBanners({ pageSlug: 'home' })
        : null,
    ]);

    applyHeader(results[0]);
    applyFooter(results[1]);

    var file = '';
    try {
      file = decodeURIComponent(location.pathname.split('/').pop() || '');
    } catch (e) {}
    if (!file || file === 'index.html' || file === '') {
      applyBanners(results[2]);
    }

    tagFooterPreview();
    scrollFooterIntoView();
  });
})();
