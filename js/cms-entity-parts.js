/**
 * Tag editable regions on plan / article detail pages for CMS visual preview.
 * Loaded when ?cms_preview=1 — independent of hydrate success.
 */
(function () {
  if (location.search.indexOf('cms_preview=1') === -1) return;

  function tagPart(selector, part, label) {
    var el = document.querySelector(selector);
    if (!el) return;
    el.setAttribute('data-cms-part', part);
    el.setAttribute('data-cms-part-label', label);
  }

  function tagPlanParts() {
    tagPart('.plan-hero-info', 'overview', 'แก้ไข: ภาพรวม / หัวข้อ');
    tagPart('.plan-hero-img', 'images', 'แก้ไข: รูปภาพ');
    tagPart('.plan-stats', 'stats', 'แก้ไข: ตัวเลขเด่น');
    tagPart('#highlights', 'highlights', 'แก้ไข: จุดเด่น');
    tagPart('#plan-info', 'planInfo', 'แก้ไข: ข้อมูลแผน');
    tagPart('#suitable', 'suitable', 'แก้ไข: เหมาะกับใคร');
    tagPart('#faq', 'faq', 'แก้ไข: คำถามที่พบบ่อย');
    tagPart('.plan-cta', 'cta', 'แก้ไข: สนใจแผนนี้');
  }

  function tagArticleParts() {
    tagPart('.article-hero-section', 'hero', 'แก้ไข: หัวข้อ / คำโปรย');
    tagPart('.article-cover-section', 'cover', 'แก้ไข: ภาพปก');
    tagPart('.article-content-section', 'body', 'แก้ไข: เนื้อหา');
    tagPart('.article-tags', 'meta', 'แก้ไข: SEO');
  }

  function loadPreviewOverlays() {
    if (document.querySelector('script[data-cms-preview-loader]')) return;
    var prev = document.createElement('script');
    prev.src = 'js/cms-preview.js?v=entity2';
    prev.setAttribute('data-cms-preview-loader', '1');
    document.body.appendChild(prev);
  }

  function run() {
    var file = '';
    try {
      file = decodeURIComponent((location.pathname.split('/').pop() || '').toLowerCase());
    } catch (e) {
      file = '';
    }

    if (file.indexOf('article-detail') !== -1) {
      tagArticleParts();
    } else {
      tagPlanParts();
    }

    loadPreviewOverlays();
  }

  function schedule() {
    run();
    setTimeout(run, 400);
    setTimeout(run, 1200);
    setTimeout(run, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule);
  } else {
    schedule();
  }
})();
