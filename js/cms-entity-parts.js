/**
 * Tag editable regions on plan / article detail pages for CMS visual preview.
 * Loaded when ?cms_preview=1 — independent of hydrate success.
 */
(function () {
  if (location.search.indexOf('cms_preview=1') === -1) return;

  function tagPart(selector, part, label, allowInsert) {
    var el = document.querySelector(selector);
    if (!el) return;
    el.setAttribute('data-cms-part', part);
    el.setAttribute('data-cms-part-label', label);
    if (allowInsert) el.setAttribute('data-cms-allow-insert', '1');
    else el.removeAttribute('data-cms-allow-insert');
  }

  function tagPlanParts() {
    tagPart('.plan-sidebar-nav', 'sectionNav', 'แก้ไข: เมนูนำทาง', false);
    tagPart('.plan-hero-info', 'overview', 'แก้ไข: ภาพรวม / หัวข้อ', true);
    tagPart('.plan-hero-img', 'images', 'แก้ไข: รูปภาพ', true);
    tagPart('.plan-stats', 'stats', 'แก้ไข: ตัวเลขเด่น', true);
    tagPart('#highlights', 'highlights', 'แก้ไข: จุดเด่น', true);
    tagPart('#plan-info', 'planInfo', 'แก้ไข: ข้อมูลแผน', true);
    tagPart('#suitable', 'suitable', 'แก้ไข: เหมาะกับใคร', true);
    tagPart('#faq', 'faq', 'แก้ไข: คำถามที่พบบ่อย', true);
    tagPart('.plan-cta', 'cta', 'แก้ไข: สนใจแผนนี้', true);
  }

  function tagArticleParts() {
    tagPart('.article-hero-section', 'hero', 'แก้ไข: หัวข้อ / คำโปรย');
    tagPart('.article-cover-section', 'cover', 'แก้ไข: ภาพปก');
    tagPart('.article-content-section', 'body', 'แก้ไข: เนื้อหา');
    tagPart('.article-tags', 'meta', 'แก้ไข: SEO');
  }

  function loadPreviewOverlays() {
    if (document.querySelector('script[data-cms-preview-loader]')) return;

    function loadPreview() {
      if (document.querySelector('script[data-cms-preview-loader]')) return;
      var prev = document.createElement('script');
      prev.src = 'js/cms-preview.js?v=block-insert1';
      prev.setAttribute('data-cms-preview-loader', '1');
      document.body.appendChild(prev);
    }

    if (window.CmsInlineEditor) {
      loadPreview();
      return;
    }

    var existingInline = document.querySelector('script[data-cms-inline-editor]');
    if (existingInline) {
      existingInline.addEventListener('load', loadPreview);
      if (window.CmsInlineEditor) loadPreview();
      return;
    }

    var inline = document.createElement('script');
    inline.src = 'js/cms-inline-editor.js?v=block-insert1';
    inline.setAttribute('data-cms-inline-editor', '1');
    inline.onload = loadPreview;
    inline.onerror = loadPreview;
    document.body.appendChild(inline);
  }

  function run() {
    var file = '';
    try {
      file = decodeURIComponent((location.pathname.split('/').pop() || '').toLowerCase());
    } catch (e) {
      file = '';
    }

    if (
      file.indexOf('article-detail') !== -1 ||
      file.indexOf('reviews-detail') !== -1
    ) {
      // บทความ + ข่าวสาร/รีวิวใช้โครง section เดียวกัน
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
