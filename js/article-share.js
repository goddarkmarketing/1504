(function () {
  document.addEventListener('DOMContentLoaded', function () {
    const shareEl = document.getElementById('reviewsShare') || document.getElementById('articleShare');
    if (!shareEl) return;

    const url = window.location.href;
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

    shareEl.querySelectorAll('[data-share]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const kind = btn.dataset.share;
        if (kind === 'facebook') {
          window.open(
            'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url),
            'facebook-share',
            'noopener,noreferrer,width=600,height=400'
          );
        } else if (kind === 'line') {
          window.open(
            'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(url),
            'line-share',
            'noopener,noreferrer,width=600,height=400'
          );
        } else if (kind === 'copy') {
          copyUrl()
            .then(function () {
              btn.classList.add('is-copied');
              showToast('คัดลอกลิงก์แล้ว');
              setTimeout(function () { btn.classList.remove('is-copied'); }, 1500);
            })
            .catch(function () { showToast('ไม่สามารถคัดลอกลิงก์ได้'); });
        }
      });
    });
  });
})();
