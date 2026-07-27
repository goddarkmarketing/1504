/**
 * Tiny loader: only injects feedback-tool when Preview/Feedback mode is active.
 * Keeps production pages free of the heavy feedback logic.
 */
(function () {
  try {
    var q = new URLSearchParams(location.search);
    if (q.get('feedback') !== '1' && q.get('cms_preview') !== '1') return;
    var s = document.createElement('script');
    s.src = 'js/feedback-tool.js';
    s.defer = true;
    document.head.appendChild(s);
  } catch (e) {}
})();
