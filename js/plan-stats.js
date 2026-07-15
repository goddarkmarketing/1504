(function () {
  const LOCAL_API = 'api/views.php';
  const REMOTE_NS = 'goddarkmarketing-1504';
  const REMOTE_BASE = 'https://abacus.jasoncameron.dev';

  function formatCount(n) {
    return (Number(n) || 0).toLocaleString('th-TH');
  }

  function planIdFromHref(href) {
    try {
      const path = new URL(href, location.href).pathname;
      const file = path.split('/').pop() || '';
      return file.replace(/\.html$/i, '') || 'page';
    } catch {
      return String(href || 'page').replace(/\.html$/i, '');
    }
  }

  function absoluteUrl(href) {
    try {
      return new URL(href, location.href).href;
    } catch {
      return href;
    }
  }

  function withTimeout(promise, ms) {
    return Promise.race([
      promise,
      new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), ms))
    ]);
  }

  async function fetchJson(url) {
    const res = await withTimeout(fetch(url, { cache: 'no-store' }), 4000);
    if (!res.ok) throw new Error('bad status');
    return res.json();
  }

  async function fetchCount(planId) {
    // 1) Local PHP API (XAMPP / PHP hosting) — real shared counts
    try {
      const data = await fetchJson(`${LOCAL_API}?action=get&id=${encodeURIComponent(planId)}`);
      if (typeof data.count === 'number') {
        localStorage.setItem(`views:${planId}`, String(data.count));
        return data.count;
      }
    } catch (_) { /* fall through */ }

    // 2) Public counter mirror for static hosts (GitHub Pages)
    try {
      const data = await fetchJson(`${REMOTE_BASE}/get/${REMOTE_NS}/${encodeURIComponent(planId)}`);
      const count = data.value ?? data.count ?? 0;
      localStorage.setItem(`views:${planId}`, String(count));
      return Number(count) || 0;
    } catch (_) { /* fall through */ }

    return Number(localStorage.getItem(`views:${planId}`) || 0);
  }

  async function hitCount(planId) {
    try {
      const data = await fetchJson(`${LOCAL_API}?action=hit&id=${encodeURIComponent(planId)}`);
      if (typeof data.count === 'number') {
        localStorage.setItem(`views:${planId}`, String(data.count));
        return data.count;
      }
    } catch (_) { /* fall through */ }

    try {
      const data = await fetchJson(`${REMOTE_BASE}/hit/${REMOTE_NS}/${encodeURIComponent(planId)}`);
      const count = data.value ?? data.count ?? 0;
      localStorage.setItem(`views:${planId}`, String(count));
      return Number(count) || 0;
    } catch (_) { /* fall through */ }

    const next = Number(localStorage.getItem(`views:${planId}`) || 0) + 1;
    localStorage.setItem(`views:${planId}`, String(next));
    return next;
  }

  function shareTargets(url, title) {
    const u = encodeURIComponent(url);
    const t = encodeURIComponent(title);
    return {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      line: `https://social-plugins.line.me/lineit/share?url=${u}`,
      email: `mailto:?subject=${t}&body=${encodeURIComponent(title + '\n\n' + url)}`
    };
  }

  function bindShareMenu(shareRoot, shareUrl, title) {
    const btn = shareRoot.querySelector('.card-share-btn');
    const menu = shareRoot.querySelector('.card-share-menu');
    const targets = shareTargets(shareUrl, title);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = menu.hidden;
      document.querySelectorAll('.card-share-menu').forEach((m) => { m.hidden = true; });
      document.querySelectorAll('.card-share-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      menu.hidden = !willOpen;
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    });

    shareRoot.querySelectorAll('.card-share-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const type = item.dataset.share;
        const link = targets[type];
        if (!link) return;
        if (type === 'email') {
          location.href = link;
        } else {
          window.open(link, '_blank', 'noopener,noreferrer,width=600,height=500');
        }
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function viewsHtml(planId) {
    return `
      <span class="life-product-views" title="ยอดเข้าชม">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
        <span class="view-num" data-view-count="${planId}">-</span>
        <span class="view-label">วิว</span>
      </span>
    `;
  }

  function shareHtml() {
    return `
      <div class="card-share">
        <button type="button" class="card-share-btn" aria-expanded="false" aria-label="แชร์">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>
          <span>แชร์</span>
        </button>
        <div class="card-share-menu" hidden>
          <a href="#" class="card-share-item" data-share="facebook">Facebook</a>
          <a href="#" class="card-share-item" data-share="line">LINE</a>
          <a href="#" class="card-share-item" data-share="email">Email</a>
        </div>
      </div>
    `;
  }

  function enhanceProductCards() {
    document.querySelectorAll('a.life-product-card').forEach((card) => {
      const href = card.getAttribute('href') || '#';
      const planId = planIdFromHref(href);
      const title = card.querySelector('h3')?.textContent?.trim() || document.title;
      const shareUrl = absoluteUrl(href);
      const linkText = card.querySelector('.life-product-link')?.textContent?.trim() || 'อ่านต่อ →';

      const article = document.createElement('article');
      article.className = card.className;
      if (card.dataset.category) article.dataset.category = card.dataset.category;
      article.dataset.planId = planId;

      const main = document.createElement('a');
      main.href = href;
      main.className = 'life-product-main';
      main.innerHTML = card.innerHTML;

      const body = main.querySelector('.life-product-body');
      const tag = body?.querySelector('.life-product-tag');
      const oldLink = body?.querySelector('.life-product-link');
      if (oldLink) oldLink.remove();

      if (body && tag) {
        const top = document.createElement('div');
        top.className = 'life-product-top';
        tag.replaceWith(top);
        top.appendChild(tag);
        top.insertAdjacentHTML('beforeend', viewsHtml(planId));
      }

      const footer = document.createElement('div');
      footer.className = 'life-product-footer';
      footer.innerHTML = `
        <a href="${href}" class="life-product-link">${linkText}</a>
        ${shareHtml()}
      `;
      bindShareMenu(footer, shareUrl, title);

      article.appendChild(main);
      article.appendChild(footer);
      card.replaceWith(article);
    });

    document.addEventListener('click', (e) => {
      if (e.target.closest('.card-share')) return;
      document.querySelectorAll('.card-share-menu').forEach((m) => { m.hidden = true; });
      document.querySelectorAll('.card-share-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    });

    document.querySelectorAll('[data-view-count]').forEach(async (el) => {
      const planId = el.dataset.viewCount;
      el.textContent = formatCount(await fetchCount(planId));
    });
  }

  function initPlanHeroShare() {
    const info = document.querySelector('.plan-hero-info');
    const actions = info?.querySelector('.plan-hero-actions');
    if (!info || !actions) return;

    const oldMeta = info.querySelector('.plan-hero-meta');
    if (oldMeta) {
      const oldTag = oldMeta.querySelector('.plan-tag');
      if (oldTag) oldMeta.replaceWith(oldTag);
      else oldMeta.remove();
    }
    info.querySelectorAll('.plan-hero-meta-right').forEach((el) => el.remove());

    const file = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
    const title = info.querySelector('h1')?.textContent?.trim() || document.title;
    const canonical = document.querySelector('link[rel="canonical"]')?.href;
    const shareUrl = (canonical || location.href).split('#')[0];
    const targets = shareTargets(shareUrl, title);

    const bar = document.createElement('div');
    bar.className = 'plan-hero-meta-right';
    bar.innerHTML = `
      <span class="plan-views" title="ยอดเข้าชม">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>
        <span class="view-num" data-view-count="${file}">-</span>
        <span class="view-label">วิว</span>
      </span>
      <div class="plan-share-icons" aria-label="แชร์">
        <a class="plan-share-icon plan-share-facebook" data-share="facebook" href="${targets.facebook}" target="_blank" rel="noopener noreferrer" title="แชร์ Facebook" aria-label="แชร์ Facebook">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
        </a>
        <a class="plan-share-icon plan-share-line" data-share="line" href="${targets.line}" target="_blank" rel="noopener noreferrer" title="แชร์ LINE" aria-label="แชร์ LINE">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/></svg>
        </a>
        <a class="plan-share-icon plan-share-email" data-share="email" href="${targets.email}" title="แชร์ Email" aria-label="แชร์ Email">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        </a>
      </div>
    `;

    actions.insertAdjacentElement('afterend', bar);

    bar.querySelectorAll('[data-share]').forEach((item) => {
      item.addEventListener('click', (e) => {
        const type = item.dataset.share;
        const link = item.getAttribute('href') || targets[type];
        if (!link || link === '#') {
          e.preventDefault();
          return;
        }
        if (type === 'email') return; // native mailto
        e.preventDefault();
        window.open(link, '_blank', 'noopener,noreferrer,width=640,height=560');
      });
    });
  }

  async function trackPlanPageView() {
    const file = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
    if (!file || !/^plan-/.test(file)) return;

    initPlanHeroShare();

    const sessionKey = `viewed:${file}`;
    if (sessionStorage.getItem(sessionKey)) {
      const count = await fetchCount(file);
      document.querySelectorAll(`[data-view-count="${file}"]`).forEach((el) => {
        el.textContent = formatCount(count);
      });
      return;
    }

    sessionStorage.setItem(sessionKey, '1');
    const count = await hitCount(file);
    document.querySelectorAll(`[data-view-count="${file}"]`).forEach((el) => {
      el.textContent = formatCount(count);
    });
  }

  function initArticleShare() {
    const buttons = document.querySelectorAll('.article-share [data-share]');
    if (!buttons.length) return;
    const title = document.title;
    const shareUrl = (document.querySelector('link[rel="canonical"]')?.href || location.href).split('#')[0];
    const targets = shareTargets(shareUrl, title);
    buttons.forEach((btn) => {
      const type = btn.dataset.share;
      const link = targets[type];
      if (!link) return;
      btn.setAttribute('href', link);
      btn.addEventListener('click', (e) => {
        if (type === 'email') return;
        e.preventDefault();
        window.open(link, '_blank', 'noopener,noreferrer,width=640,height=560');
      });
    });
  }

  window.initProductCards = enhanceProductCards;
  window.trackPlanPageView = trackPlanPageView;
  window.initArticleShare = initArticleShare;
})();
