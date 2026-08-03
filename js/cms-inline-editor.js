/**
 * Inline plan content editor for CMS preview (?cms_preview=1).
 * Mounts the real article RichTextEditor (CMS /embed/rich-text-editor)
 * as an iframe directly above/below the target section — not a popup.
 */
(function () {
  if (location.search.indexOf('cms_preview=1') === -1) return;

  var STYLE_ID = 'cms-inline-editor-style';
  var activeShell = null;
  var hiddenSource = null;
  var activeMeta = null;
  var embedFrame = null;

  function adminBase() {
    try {
      return decodeURIComponent(
        (location.search.match(/[?&]cms_admin=([^&]+)/) || [])[1] || ''
      ).replace(/\/$/, '');
    } catch (e) {
      return '';
    }
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '.cms-inline-editor-slot{position:relative;z-index:10040;margin:24px 0;border:2px solid #c9a227;border-radius:12px;background:#fff;box-shadow:0 6px 20px rgba(11,46,89,.08);overflow:hidden;box-sizing:border-box}' +
      '.cms-inline-editor-slot iframe{display:block;width:100%;height:460px;border:0;background:#fff}' +
      '.cms-inline-editor__hidden-src{display:none!important}';
    document.head.appendChild(style);
  }

  function postToParent(payload) {
    if (window.parent === window) return;
    window.parent.postMessage(payload, '*');
  }

  function postToEmbed(payload) {
    if (!embedFrame || !embedFrame.contentWindow) return;
    embedFrame.contentWindow.postMessage(payload, '*');
  }

  function stripPreviewChrome(root) {
    var clone = root.cloneNode(true);
    clone
      .querySelectorAll(
        '.cms-preview-hit, .cms-inline-editor-slot, [data-cms-inline-editor]'
      )
      .forEach(function (n) {
        n.remove();
      });
    return clone.innerHTML;
  }

  function closeActiveEditor(restore) {
    if (hiddenSource) {
      if (restore) {
        hiddenSource.classList.remove('cms-inline-editor__hidden-src');
        hiddenSource.style.display = '';
      }
      hiddenSource = null;
    }
    if (activeShell && activeShell.parentNode) {
      activeShell.parentNode.removeChild(activeShell);
    }
    activeShell = null;
    embedFrame = null;
    activeMeta = null;
  }

  function buildTitle(opts) {
    if (opts.blockId) return 'แก้ไขเนื้อหาที่แทรก';
    if (opts.insertRelative === 'before') {
      return 'เพิ่มเนื้อหาก่อนบล็อกนี้';
    }
    if (opts.insertRelative === 'after') {
      return 'เพิ่มเนื้อหาหลังบล็อกนี้';
    }
    if (opts.position === 'before') {
      return 'เพิ่มเนื้อหาก่อน' + (opts.label ? ' · ' + opts.label : '');
    }
    return 'เพิ่มเนื้อหาหลัง' + (opts.label ? ' · ' + opts.label : '');
  }

  /**
   * @param {object} opts
   * @param {string} opts.part
   * @param {'before'|'after'} opts.position - relative to section
   * @param {string} [opts.blockId] - edit existing
   * @param {string} [opts.relativeBlockId] - insert next to this block
   * @param {'before'|'after'|null} [opts.insertRelative]
   * @param {string} [opts.html]
   * @param {string} [opts.label]
   * @param {Element} opts.anchorEl
   * @param {boolean} [opts.replaceAnchor]
   */
  function openInlineEditor(opts) {
    ensureStyles();
    closeActiveEditor(true);

    var base = adminBase();
    if (!base) {
      window.alert('ไม่พบที่อยู่ CMS — เปิดพรีวิวจากระบบจัดการอีกครั้ง');
      return;
    }

    var shell = document.createElement('div');
    shell.className = 'cms-inline-editor-slot';
    shell.setAttribute('data-cms-inline-editor', '1');

    var frame = document.createElement('iframe');
    frame.title = 'Rich Text Editor';
    frame.src = base + '/embed/rich-text-editor';
    frame.setAttribute('allow', 'clipboard-write');
    shell.appendChild(frame);
    embedFrame = frame;

    activeMeta = {
      part: opts.part,
      position: opts.position || 'after',
      blockId: opts.blockId || null,
      relativeBlockId: opts.relativeBlockId || null,
      insertRelative: opts.insertRelative || null,
      label: opts.label || '',
      html: opts.html || '',
      title: buildTitle(opts),
      showDelete: Boolean(opts.blockId),
    };

    var anchor = opts.anchorEl;
    if (!anchor || !anchor.parentNode) return;

    if (opts.replaceAnchor) {
      hiddenSource = anchor;
      anchor.classList.add('cms-inline-editor__hidden-src');
      anchor.style.display = 'none';
      if (anchor.nextSibling) {
        anchor.parentNode.insertBefore(shell, anchor.nextSibling);
      } else {
        anchor.parentNode.appendChild(shell);
      }
    } else if (opts.insertRelative === 'before') {
      anchor.parentNode.insertBefore(shell, anchor);
    } else if (opts.insertRelative === 'after') {
      if (anchor.nextSibling) {
        anchor.parentNode.insertBefore(shell, anchor.nextSibling);
      } else {
        anchor.parentNode.appendChild(shell);
      }
    } else if (opts.position === 'before') {
      anchor.parentNode.insertBefore(shell, anchor);
    } else if (anchor.nextSibling) {
      anchor.parentNode.insertBefore(shell, anchor.nextSibling);
    } else {
      anchor.parentNode.appendChild(shell);
    }

    activeShell = shell;

    try {
      shell.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {}

    // Tell CMS parent that inline edit started (close right drawer if open)
    postToParent({
      type: 'CMS_OPEN_PLAN_RTE',
      part: activeMeta.part,
      position: activeMeta.position,
      blockId: activeMeta.blockId,
      relativeBlockId: activeMeta.relativeBlockId,
      insertRelative: activeMeta.insertRelative,
      label: activeMeta.label,
      html: activeMeta.html,
      inlineEmbed: true,
    });
  }

  function sendInitToEmbed() {
    if (!activeMeta) return;
    postToEmbed({
      type: 'CMS_EMBED_RTE_INIT',
      html: activeMeta.html || '',
      title: activeMeta.title,
      showDelete: activeMeta.showDelete,
    });
  }

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || typeof data !== 'object') return;

    if (data.type === 'CMS_EMBED_RTE_READY') {
      sendInitToEmbed();
      return;
    }

    if (data.type === 'CMS_CLOSE_PLAN_RTE') {
      closeActiveEditor(true);
      return;
    }

    if (data.type === 'CMS_INLINE_EDITOR_SAVE_RESULT') {
      postToEmbed(data);
      if (data.ok) closeActiveEditor(false);
      return;
    }

    // Forward save/cancel/delete from embed up to CMS, with placement meta
    if (
      data.type === 'CMS_INLINE_EDITOR_SAVE' ||
      data.type === 'CMS_INLINE_EDITOR_CANCEL' ||
      data.type === 'CMS_INLINE_EDITOR_DELETE'
    ) {
      // Only handle if this preview owns the active editor
      if (!activeMeta) return;

      if (data.type === 'CMS_INLINE_EDITOR_CANCEL') {
        closeActiveEditor(true);
        postToParent({ type: 'CMS_INLINE_EDITOR_CANCEL' });
        return;
      }

      postToParent({
        type: data.type,
        part: activeMeta.part,
        position: activeMeta.position,
        blockId: activeMeta.blockId,
        relativeBlockId: activeMeta.relativeBlockId,
        insertRelative: activeMeta.insertRelative,
        html: data.html || '',
        label: activeMeta.label,
      });
    }
  });

  window.CmsInlineEditor = {
    open: openInlineEditor,
    close: closeActiveEditor,
    stripPreviewChrome: stripPreviewChrome,
  };
})();
