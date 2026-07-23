/**
 * Visual CMS preview overlays — active when ?cms_preview=1
 */
(function () {
  if (location.search.indexOf('cms_preview=1') === -1) return;

  var adminBase = '';
  try {
    adminBase = decodeURIComponent(
      (location.search.match(/[?&]cms_admin=([^&]+)/) || [])[1] || ''
    ).replace(/\/$/, '');
  } catch (e) {}

  var style = document.createElement('style');
  style.textContent =
    '[data-cms-section-id],[data-cms-part]{position:relative}' +
    '.cms-preview-overlay{position:absolute;inset:0;z-index:9998;pointer-events:none}' +
    '.cms-preview-hit{position:absolute;inset:0;z-index:9999;cursor:pointer;border:2px solid transparent;border-radius:4px;transition:border-color .15s,background .15s}' +
    '.cms-preview-hit:hover{border-color:#c9a227;background:rgba(201,162,39,.08)}' +
    '.cms-preview-hit.is-locked{cursor:pointer;border-style:dashed}' +
    '.cms-preview-hit.is-locked:hover{border-color:#c9a227;background:rgba(201,162,39,.08)}' +
    '.cms-preview-badge{position:absolute;top:8px;right:8px;z-index:10000;display:none;padding:4px 10px;border-radius:999px;font:600 11px/1.4 system-ui,sans-serif;color:#fff;background:#0b2e59;box-shadow:0 2px 8px rgba(0,0,0,.2)}' +
    '.cms-preview-hit:hover .cms-preview-badge{display:inline-flex;align-items:center;gap:4px}' +
    '.cms-preview-hit.is-locked .cms-preview-badge{background:#0b2e59}' +
    '[data-cms-section-id].cms-preview-live-active,[data-cms-part].cms-preview-live-active{outline:2px solid #c9a227;outline-offset:2px}';
  document.head.appendChild(style);

  function attachOverlay(el, opts) {
    if (!el) return;
    // Hydrate may wipe innerHTML and remove the hit layer — allow re-bind
    var existingHit = null;
    for (var i = 0; i < el.children.length; i++) {
      if (el.children[i].classList && el.children[i].classList.contains('cms-preview-hit')) {
        existingHit = el.children[i];
        break;
      }
    }
    if (existingHit) return;
    el.removeAttribute('data-cms-preview-bound');
    el.setAttribute('data-cms-preview-bound', '1');
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';

    var hit = document.createElement('div');
    hit.className = 'cms-preview-hit' + (opts.locked ? ' is-locked' : '');
    var badge = document.createElement('span');
    badge.className = 'cms-preview-badge';
    badge.textContent = opts.label || (opts.locked ? 'ดูได้อย่างเดียว' : 'คลิกเพื่อแก้ไข');
    hit.appendChild(badge);

    hit.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (opts.locked && window.parent !== window) {
        window.parent.postMessage(
          {
            type: 'CMS_EDIT_COLLECTION',
            entityType: opts.entityType || 'article',
            label: opts.label || 'แก้ไขรายการ',
            adminPath: opts.adminPath || '/articles',
          },
          '*'
        );
        return;
      }
      if (opts.part && window.parent !== window) {
        window.parent.postMessage(
          {
            type: 'CMS_EDIT_ENTITY_PART',
            part: opts.part,
            label: opts.label || 'แก้ไขส่วนนี้',
          },
          '*'
        );
        return;
      }
      if (opts.sectionId && window.parent !== window) {
        window.parent.postMessage(
          { type: 'CMS_EDIT_SECTION', sectionId: opts.sectionId },
          '*'
        );
      }
    });

    el.appendChild(hit);
  }

  function scan() {
    document.querySelectorAll('[data-cms-section-id]').forEach(function (el) {
      attachOverlay(el, {
        sectionId: el.getAttribute('data-cms-section-id'),
        label: 'แก้ไขส่วนนี้',
        locked: false,
      });
    });

    document.querySelectorAll('[data-cms-part]').forEach(function (el) {
      attachOverlay(el, {
        part: el.getAttribute('data-cms-part'),
        label: el.getAttribute('data-cms-part-label') || 'แก้ไขส่วนนี้',
        locked: false,
      });
    });

    document.querySelectorAll('[data-cms-locked]').forEach(function (el) {
      attachOverlay(el, {
        locked: true,
        label: 'แก้ไข: ' + (el.getAttribute('data-cms-locked-label') || 'รายการ'),
        adminPath: el.getAttribute('data-cms-locked-href') || '/articles',
        entityType: el.getAttribute('data-cms-locked-type') || 'article',
      });
    });
  }

  function waitAndScan() {
    scan();
    var tries = 0;
    var timer = setInterval(function () {
      scan();
      tries += 1;
      if (tries > 30) clearInterval(timer);
    }, 400);
  }

  // Run ASAP — entity parts may be tagged just before/after this script loads
  scan();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      setTimeout(waitAndScan, 200);
    });
  } else {
    setTimeout(waitAndScan, 200);
  }

  if (typeof MutationObserver !== 'undefined') {
    var obs = new MutationObserver(function () {
      scan();
    });
    obs.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['data-cms-part', 'data-cms-section-id', 'data-cms-locked'],
    });
  }
})();
