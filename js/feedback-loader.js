/**
 * Tiny loader: only injects feedback-tool when explicit Feedback mode is active.
 * Do NOT load during CMS visual preview (cms_preview=1) — admin already has its own FAB.
 */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('feedback') !== '1') return;
    var s = document.createElement('script');
    s.src = 'js/feedback-tool.js';
    s.defer = true;
    document.head.appendChild(s);
  } catch (e) {}
})();
