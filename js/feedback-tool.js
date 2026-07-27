/**
 * Website Feedback Tool — loads only when ?feedback=1 or preview feedback mode.
 * html2canvas is fetched lazily on first capture.
 */
(function (global) {
  'use strict';

  var API_BASE =
    (global.CMS_API_BASE && String(global.CMS_API_BASE).replace(/\/$/, '')) ||
    (location.hostname === 'localhost' || location.hostname === '127.0.0.1'
      ? 'http://localhost:3000'
      : '');

  var TOKEN_KEY = 'kae_feedback_token';
  var NAME_KEY = 'kae_feedback_client_name';
  var state = {
    active: false,
    authorized: false,
    hoverEl: null,
    selected: null,
    highlight: null,
    banner: null,
    fab: null,
  };

  function qs() {
    return new URLSearchParams(location.search);
  }

  function isFeedbackModeUrl() {
    var p = qs();
    return p.get('feedback') === '1' || p.get('cms_preview') === '1';
  }

  function getQueryToken() {
    return qs().get('token') || qs().get('fb_token') || '';
  }

  function api(path, options) {
    var opts = options || {};
    var headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    var token = sessionStorage.getItem(TOKEN_KEY);
    if (token) headers['X-Feedback-Token'] = token;
    return fetch(API_BASE + path, Object.assign({}, opts, { headers: headers })).then(function (res) {
      return res.json().then(function (data) {
        return { ok: res.ok, status: res.status, data: data };
      });
    });
  }

  function cssEscape(value) {
    if (global.CSS && CSS.escape) return CSS.escape(value);
    return String(value).replace(/[^a-zA-Z0-9_-]/g, '\\$&');
  }

  function buildSelector(el) {
    if (!el || el.nodeType !== 1) return '';
    if (el.id) return '#' + cssEscape(el.id);
    var fb = el.getAttribute('data-feedback-id');
    if (fb) return '[data-feedback-id="' + fb.replace(/"/g, '\\"') + '"]';
    var parts = [];
    var cur = el;
    while (cur && cur.nodeType === 1 && parts.length < 5) {
      var part = cur.tagName.toLowerCase();
      if (cur.classList && cur.classList.length) {
        var cls = Array.prototype.slice.call(cur.classList, 0, 2).join('.');
        if (cls) part += '.' + cls.replace(/\s+/g, '.');
      }
      var parent = cur.parentElement;
      if (parent) {
        var siblings = parent.children;
        var same = 0;
        var index = 0;
        for (var i = 0; i < siblings.length; i++) {
          if (siblings[i].tagName === cur.tagName) {
            same++;
            if (siblings[i] === cur) index = same;
          }
        }
        if (same > 1) part += ':nth-of-type(' + index + ')';
      }
      parts.unshift(part);
      if (cur.getAttribute('data-feedback-id') || cur.id) break;
      cur = parent;
      if (cur === document.body || cur === document.documentElement) break;
    }
    return parts.join(' > ');
  }

  function nearestFeedbackId(el) {
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.getAttribute && cur.getAttribute('data-feedback-id')) {
        return cur.getAttribute('data-feedback-id');
      }
      cur = cur.parentElement;
    }
    return '';
  }

  function guessComponentName(el) {
    var cur = el;
    while (cur && cur !== document.body) {
      if (cur.getAttribute) {
        var fb = cur.getAttribute('data-feedback-id');
        if (fb) return fb;
        var cn = cur.getAttribute('data-component') || cur.getAttribute('data-cms-section-type');
        if (cn) return cn;
      }
      cur = cur.parentElement;
    }
    return '';
  }

  function isToolUi(el) {
    if (!el || !el.closest) return false;
    return !!(
      el.closest('.fb-fab') ||
      el.closest('.fb-modal-root') ||
      el.closest('.fb-overlay-banner') ||
      el.closest('.fb-highlight')
    );
  }

  function redactSensitive(root) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll('input, textarea').forEach(function (input) {
      var type = (input.getAttribute('type') || '').toLowerCase();
      var name = (input.getAttribute('name') || '') + ' ' + (input.id || '');
      if (
        type === 'password' ||
        /password|token|secret|api[_-]?key|authorization/i.test(name)
      ) {
        input.setAttribute('value', '');
        input.value = '';
        input.setAttribute('placeholder', '[hidden]');
      }
    });
  }

  function loadHtml2Canvas() {
    if (global.html2canvas) return Promise.resolve(global.html2canvas);
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js';
      s.async = true;
      s.onload = function () {
        resolve(global.html2canvas);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  function collectMeta(el) {
    var rect = el.getBoundingClientRect();
    var text = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 400);
    return {
      page: document.title || '',
      url: location.href.split('#')[0],
      route: location.pathname + location.search,
      section: nearestFeedbackId(el),
      feedbackId: nearestFeedbackId(el),
      selector: buildSelector(el),
      elementTag: el.tagName ? el.tagName.toLowerCase() : '',
      elementText: text,
      componentName: guessComponentName(el),
      boundingRect: {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        top: rect.top,
        left: rect.left,
      },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scrollPosition: { x: window.scrollX, y: window.scrollY },
      createdAt: new Date().toISOString(),
    };
  }

  function ensureHighlight() {
    if (state.highlight) return state.highlight;
    var box = document.createElement('div');
    box.className = 'fb-highlight';
    box.hidden = true;
    var label = document.createElement('div');
    label.className = 'fb-highlight-label';
    box.appendChild(label);
    document.body.appendChild(box);
    state.highlight = box;
    return box;
  }

  function showHighlight(el) {
    if (!el || isToolUi(el) || el === document.body || el === document.documentElement) {
      ensureHighlight().hidden = true;
      return;
    }
    var box = ensureHighlight();
    var rect = el.getBoundingClientRect();
    box.style.top = rect.top + 'px';
    box.style.left = rect.left + 'px';
    box.style.width = Math.max(rect.width, 2) + 'px';
    box.style.height = Math.max(rect.height, 2) + 'px';
    box.hidden = false;
    var label = box.querySelector('.fb-highlight-label');
    if (label) {
      label.textContent =
        (el.getAttribute('data-feedback-id') || el.tagName.toLowerCase()) +
        (el.className && typeof el.className === 'string'
          ? '.' + el.className.trim().split(/\s+/).slice(0, 1).join('.')
          : '');
    }
  }

  function onMove(e) {
    if (!state.active || state.selected) return;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || isToolUi(el)) return;
    state.hoverEl = el;
    showHighlight(el);
  }

  function onClickCapture(e) {
    if (!state.active) return;
    if (isToolUi(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    var el = document.elementFromPoint(e.clientX, e.clientY);
    if (!el || isToolUi(el)) return;
    state.selected = el;
    showHighlight(el);
    openCommentModal(collectMeta(el), el);
  }

  function setActive(on) {
    state.active = !!on;
    document.body.classList.toggle('fb-mode-on', state.active);
    if (state.fab) state.fab.classList.toggle('is-active', state.active);
    if (state.banner) state.banner.hidden = !state.active;
    if (!state.active) {
      state.selected = null;
      state.hoverEl = null;
      if (state.highlight) state.highlight.hidden = true;
    }
  }

  function createFab() {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fb-fab';
    btn.setAttribute('data-feedback-id', 'feedback-fab');
    btn.innerHTML =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
      '<span>แจ้งแก้ไข</span>';
    btn.addEventListener('click', function () {
      if (!state.authorized) {
        openAuthModal();
        return;
      }
      setActive(!state.active);
    });
    document.body.appendChild(btn);
    state.fab = btn;

    var banner = document.createElement('div');
    banner.className = 'fb-overlay-banner';
    banner.hidden = true;
    banner.innerHTML =
      '<span>โหมดแจ้งแก้ไข: คลิกส่วนที่ต้องการแก้ไข</span>' +
      '<button type="button" data-fb-exit>ปิดโหมด</button>';
    banner.querySelector('[data-fb-exit]').addEventListener('click', function () {
      setActive(false);
    });
    document.body.appendChild(banner);
    state.banner = banner;
  }

  function closeModal() {
    var root = document.querySelector('.fb-modal-root');
    if (root) root.remove();
    state.selected = null;
  }

  function openAuthModal() {
    closeModal();
    var root = document.createElement('div');
    root.className = 'fb-modal-root';
    root.innerHTML =
      '<div class="fb-modal" role="dialog" aria-modal="true">' +
      '<div class="fb-modal-header"><div><h3>เข้าสู่โหมดแจ้งแก้ไข</h3>' +
      '<p>ใส่รหัสผ่านที่ได้รับจากลิงก์ตรวจงาน</p></div>' +
      '<button type="button" class="fb-modal-close" data-fb-cancel aria-label="ปิด">×</button></div>' +
      '<form class="fb-modal-body">' +
      '<label>รหัสผ่าน<input type="password" name="password" autocomplete="current-password" required></label>' +
      '<p class="fb-error" data-fb-error hidden></p>' +
      '</form>' +
      '<div class="fb-modal-footer">' +
      '<button type="button" class="fb-btn fb-btn-ghost" data-fb-cancel>ยกเลิก</button>' +
      '<button type="submit" class="fb-btn fb-btn-primary" form="" data-fb-submit>ยืนยัน</button>' +
      '</div></div>';

    var form = root.querySelector('form');
    var submitBtn = root.querySelector('[data-fb-submit]');
    submitBtn.setAttribute('form', '');
    root.querySelectorAll('[data-fb-cancel]').forEach(function (b) {
      b.addEventListener('click', closeModal);
    });
    submitBtn.addEventListener('click', function (e) {
      e.preventDefault();
      form.requestSubmit();
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var password = form.password.value;
      var err = root.querySelector('[data-fb-error]');
      submitBtn.disabled = true;
      api('/api/public/feedback/auth', {
        method: 'POST',
        body: JSON.stringify({ password: password, token: getQueryToken() }),
      })
        .then(function (res) {
          submitBtn.disabled = false;
          if (!res.ok) {
            err.hidden = false;
            err.textContent = res.data.error || 'รหัสผ่านไม่ถูกต้อง';
            return;
          }
          if (res.data.token) sessionStorage.setItem(TOKEN_KEY, res.data.token);
          state.authorized = true;
          closeModal();
          setActive(true);
        })
        .catch(function () {
          submitBtn.disabled = false;
          err.hidden = false;
          err.textContent = 'เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ';
        });
    });
    document.body.appendChild(root);
  }

  function openCommentModal(meta, el) {
    closeModal();
    var root = document.createElement('div');
    root.className = 'fb-modal-root';
    var savedName = localStorage.getItem(NAME_KEY) || '';
    root.innerHTML =
      '<div class="fb-modal" role="dialog" aria-modal="true">' +
      '<div class="fb-modal-header"><div><h3>แจ้งแก้ไข</h3>' +
      '<p>อธิบายสิ่งที่ต้องการให้ปรับในส่วนที่เลือก</p></div>' +
      '<button type="button" class="fb-modal-close" data-fb-cancel aria-label="ปิด">×</button></div>' +
      '<form class="fb-modal-body" id="fbCommentForm">' +
      '<label>รายละเอียดที่ต้องการแก้ไข<textarea name="comment" required placeholder="เช่น เปลี่ยนข้อความหัวข้อ เป็น ..."></textarea></label>' +
      '<div class="fb-modal-row">' +
      '<label>ประเภท<select name="category" required>' +
      '<option value="text">ข้อความ</option>' +
      '<option value="image">รูปภาพ</option>' +
      '<option value="layout">Layout</option>' +
      '<option value="color">สี</option>' +
      '<option value="function">ฟังก์ชัน</option>' +
      '<option value="mobile">Mobile</option>' +
      '<option value="other">อื่น ๆ</option>' +
      '</select></label>' +
      '<label>ความสำคัญ<select name="priority" required>' +
      '<option value="low">ต่ำ</option>' +
      '<option value="medium" selected>ปานกลาง</option>' +
      '<option value="high">สูง</option>' +
      '</select></label></div>' +
      '<label>ชื่อลูกค้า<input type="text" name="clientName" value="' +
      savedName.replace(/"/g, '&quot;') +
      '" placeholder="ชื่อของคุณ"></label>' +
      '<div class="fb-modal-meta">ส่วน: ' +
      (meta.feedbackId || meta.elementTag || '-') +
      '<br>หน้า: ' +
      (meta.page || '-') +
      '</div>' +
      '<p class="fb-error" data-fb-error hidden></p>' +
      '</form>' +
      '<div class="fb-modal-footer">' +
      '<button type="button" class="fb-btn fb-btn-ghost" data-fb-cancel>ยกเลิก</button>' +
      '<button type="submit" class="fb-btn fb-btn-primary" form="fbCommentForm" data-fb-save>บันทึก</button>' +
      '</div></div>';

    root.querySelectorAll('[data-fb-cancel]').forEach(function (b) {
      b.addEventListener('click', function () {
        closeModal();
        if (state.highlight) state.highlight.hidden = true;
      });
    });

    var form = root.querySelector('#fbCommentForm');
    var saveBtn = root.querySelector('[data-fb-save]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var comment = String(fd.get('comment') || '').trim();
      if (!comment) return;
      var clientName = String(fd.get('clientName') || '').trim();
      if (clientName) localStorage.setItem(NAME_KEY, clientName);

      saveBtn.disabled = true;
      saveBtn.textContent = 'กำลังบันทึก...';
      var err = root.querySelector('[data-fb-error]');

      captureScreenshot(el, meta)
        .catch(function () {
          return '';
        })
        .then(function (screenshot) {
          var payload = Object.assign({}, meta, {
            comment: comment,
            category: String(fd.get('category') || 'other'),
            priority: String(fd.get('priority') || 'medium'),
            clientName: clientName,
            screenshot: screenshot,
            accessToken: getQueryToken(),
          });
          return api('/api/public/feedback', {
            method: 'POST',
            body: JSON.stringify(payload),
          });
        })
        .then(function (res) {
          saveBtn.disabled = false;
          saveBtn.textContent = 'บันทึก';
          if (!res.ok) {
            err.hidden = false;
            err.textContent = res.data.error || 'บันทึกไม่สำเร็จ';
            if (res.status === 401) {
              state.authorized = false;
              sessionStorage.removeItem(TOKEN_KEY);
            }
            return;
          }
          if (res.data.token) sessionStorage.setItem(TOKEN_KEY, res.data.token);
          closeModal();
          setActive(false);
          alert('บันทึกการแจ้งแก้ไขแล้ว (' + (res.data.item && res.data.item.id) + ')');
        })
        .catch(function () {
          saveBtn.disabled = false;
          saveBtn.textContent = 'บันทึก';
          err.hidden = false;
          err.textContent = 'เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ (ตรวจว่า CMS รันที่ localhost:3000)';
        });
    });

    document.body.appendChild(root);
    form.comment.focus();
  }

  function captureScreenshot(el, meta) {
    return loadHtml2Canvas().then(function (html2canvas) {
      // Clone sensitive wipe on a temporary flag via onclone
      return html2canvas(document.body, {
        useCORS: true,
        allowTaint: true,
        scale: Math.min(window.devicePixelRatio || 1, 1.5),
        width: window.innerWidth,
        height: window.innerHeight,
        x: window.scrollX,
        y: window.scrollY,
        scrollX: -window.scrollX,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.clientWidth,
        windowHeight: document.documentElement.clientHeight,
        ignoreElements: function (node) {
          return !!(
            node.classList &&
            (node.classList.contains('fb-fab') ||
              node.classList.contains('fb-modal-root') ||
              node.classList.contains('fb-overlay-banner') ||
              node.classList.contains('fb-highlight'))
          );
        },
        onclone: function (doc) {
          redactSensitive(doc);
        },
      }).then(function (canvas) {
        var ctx = canvas.getContext('2d');
        var r = meta.boundingRect;
        var scaleX = canvas.width / window.innerWidth;
        var scaleY = canvas.height / window.innerHeight;
        ctx.save();
        ctx.strokeStyle = '#c9a227';
        ctx.lineWidth = 3 * scaleX;
        ctx.strokeRect(r.left * scaleX, r.top * scaleY, r.width * scaleX, r.height * scaleY);
        ctx.fillStyle = '#0b2e59';
        var label = 'FB';
        ctx.font = 'bold ' + Math.round(14 * scaleX) + 'px sans-serif';
        var pad = 6 * scaleX;
        var tw = ctx.measureText(label).width + pad * 2;
        var th = 20 * scaleY;
        var lx = r.left * scaleX;
        var ly = Math.max(0, r.top * scaleY - th - 4);
        ctx.fillRect(lx, ly, tw, th);
        ctx.fillStyle = '#fff';
        ctx.fillText(label, lx + pad, ly + th * 0.72);
        ctx.restore();
        return canvas.toDataURL('image/png');
      });
    });
  }

  function bindEvents() {
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClickCapture, true);
    document.addEventListener(
      'keydown',
      function (e) {
        if (e.key === 'Escape') {
          if (document.querySelector('.fb-modal-root')) closeModal();
          else setActive(false);
        }
      },
      true
    );
  }

  function boot() {
    if (!isFeedbackModeUrl()) return;
    if (!API_BASE) {
      console.warn('[feedback] CMS_API_BASE is empty — feedback API unavailable on production host');
    }

    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'css/feedback-tool.css';
    document.head.appendChild(link);

    createFab();
    bindEvents();

    var token = sessionStorage.getItem(TOKEN_KEY);
    var queryToken = getQueryToken();
    api(
      '/api/public/feedback/auth' +
        (queryToken ? '?token=' + encodeURIComponent(queryToken) : ''),
      { method: 'GET' }
    )
      .then(function (res) {
        if (res.ok && res.data.authorized) {
          state.authorized = true;
          // refresh token if query token used
          if (queryToken && !token) {
            return api('/api/public/feedback/auth', {
              method: 'POST',
              body: JSON.stringify({ token: queryToken }),
            }).then(function (r) {
              if (r.ok && r.data.token) sessionStorage.setItem(TOKEN_KEY, r.data.token);
              state.authorized = true;
            });
          }
        }
      })
      .catch(function () {});
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
