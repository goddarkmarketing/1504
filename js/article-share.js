(function () {
  const PUBLIC_BASE = 'https://goddarkmarketing.github.io/1504';

  function publicShareUrl() {
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && canonical.href && !/localhost|127\.0\.0\.1/i.test(canonical.href)) {
      return canonical.href.split('#')[0];
    }
    try {
      var u = new URL(window.location.href);
      var file = u.pathname.split('/').pop() || 'index.html';
      return PUBLIC_BASE + '/' + file + u.search;
    } catch (e) {
      return window.location.href.split('#')[0];
    }
  }

  function openSharePopup(url) {
    var w = 640;
    var h = 580;
    var dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX;
    var dualScreenTop = window.screenTop !== undefined ? window.screenTop : window.screenY;
    var width = window.innerWidth || document.documentElement.clientWidth || screen.width;
    var height = window.innerHeight || document.documentElement.clientHeight || screen.height;
    var left = Math.max(0, (width - w) / 2 + dualScreenLeft);
    var top = Math.max(0, (height - h) / 2 + dualScreenTop);
    var popup = window.open(
      url,
      'kaeSharePopup',
      'scrollbars=yes,resizable=yes,width=' + w + ',height=' + h + ',top=' + top + ',left=' + left
    );
    if (popup) {
      try { popup.opener = null; } catch (e) { /* ignore */ }
      popup.focus();
      return true;
    }
    return false;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const shareEl = document.getElementById('reviewsShare') || document.getElementById('articleShare');
    if (!shareEl) return;

    const url = publicShareUrl();
    const toast = document.getElementById('shareToast');

    function showToast(message) {
      if (!toast) return;
      toast.textContent = message;
      toast.hidden = false;
      clearTimeout(showToast._timer);
      showToast._timer = setTimeout(function () { toast.hidden = true; }, 2200);
    }

    function copyUrl() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(url);
      }
      return new Promise(function (resolve, reject) {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand('copy') ? resolve() : reject();
        } catch (e) {
          reject(e);
        }
        document.body.removeChild(ta);
      });
    }

    function countShare() {
      if (typeof window.hitShareCount !== 'function') return Promise.resolve();
      var params = new URLSearchParams(window.location.search);
      var qid = params.get('id');
      var file = (window.location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
      var id = null;
      if (file === 'article-detail' && qid) id = 'article-' + qid;
      else if (file === 'reviews-detail' && qid) id = qid;
      if (!id) return Promise.resolve();
      return window.hitShareCount(id).then(function (stats) {
        if (typeof window.updateContentStats === 'function') {
          window.updateContentStats(id, stats);
        }
      });
    }

    shareEl.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        const kind = btn.dataset.share;

        if (kind === 'facebook') {
          countShare();
          if (!openSharePopup('https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url))) {
            showToast('เปิดหน้าต่างแชร์ไม่ได้');
          }
        } else if (kind === 'line') {
          countShare();
          if (!openSharePopup('https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url))) {
            showToast('เปิดหน้าต่างแชร์ไม่ได้');
          }
        } else if (kind === 'copy') {
          countShare();
          copyUrl()
            .then(function () {
              btn.classList.add('is-copied');
              showToast('คัดลอกลิงก์แล้ว');
              setTimeout(function () { btn.classList.remove('is-copied'); }, 1500);
            })
            .catch(function () { showToast('ไม่สามารถคัดลอกลิงก์ได้'); });
        } else if (kind === 'email') {
          countShare();
          location.href = 'mailto:?subject=' + encodeURIComponent(document.title) +
            '&body=' + encodeURIComponent(document.title + '\n\n' + url);
        }
      });
    });
  });
})();
