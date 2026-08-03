(function () {
  const LOCAL_API = 'api/views.php';
  const REMOTE_NS = 'goddarkmarketing-1504';
  const REMOTE_BASE = 'https://abacus.jasoncameron.dev';
  const PUBLIC_BASE = 'https://goddarkmarketing.github.io/1504';

  const EYE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
  const SHARE_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" x2="12" y1="2" y2="15"/></svg>';

  function formatCount(n) {
    return (Number(n) || 0).toLocaleString('th-TH');
  }

  function absoluteUrl(href) {
    try {
      return new URL(href, location.href).href;
    } catch {
      return href;
    }
  }

  /** Always share a public URL so Facebook/LINE can generate a preview. */
  function publicShareUrl(href) {
    const canonical = document.querySelector('link[rel="canonical"]')?.href;
    if (canonical && !/localhost|127\.0\.0\.1/i.test(canonical)) {
      return canonical.split('#')[0];
    }
    try {
      const u = new URL(href || location.href, location.href);
      const file = u.pathname.split('/').pop() || 'index.html';
      return `${PUBLIC_BASE}/${file}${u.search}`;
    } catch {
      return absoluteUrl(href || location.href);
    }
  }

  function openSharePopup(url) {
    const w = 640;
    const h = 580;
    const dualScreenLeft = window.screenLeft !== undefined ? window.screenLeft : window.screenX;
    const dualScreenTop = window.screenTop !== undefined ? window.screenTop : window.screenY;
    const width = window.innerWidth || document.documentElement.clientWidth || screen.width;
    const height = window.innerHeight || document.documentElement.clientHeight || screen.height;
    const left = Math.max(0, (width - w) / 2 + dualScreenLeft);
    const top = Math.max(0, (height - h) / 2 + dualScreenTop);
    const popup = window.open(
      url,
      'kaeSharePopup',
      `scrollbars=yes,resizable=yes,width=${w},height=${h},top=${top},left=${left}`
    );
    if (popup) {
      try { popup.opener = null; } catch (_) { /* ignore */ }
      popup.focus();
      return true;
    }
    return false;
  }

  function shareTargets(url, title) {
    const shareUrl = publicShareUrl(url);
    const u = encodeURIComponent(shareUrl);
    const t = encodeURIComponent(title || document.title);
    const body = encodeURIComponent(`${title || document.title}\n\n${shareUrl}`);
    return {
      url: shareUrl,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      line: `https://social-plugins.line.me/lineit/share?url=${u}`,
      email: `mailto:?subject=${t}&body=${body}`
    };
  }

  async function doShare(type, targets, statsId) {
    if (statsId) {
      try {
        const stats = await hitShare(statsId);
        updateStatEls(statsId, stats);
      } catch (_) { /* ignore */ }
    }
    if (type === 'email') {
      location.href = targets.email;
      return;
    }
    const link = targets[type];
    if (!link) return;
    if (!openSharePopup(link)) {
      // Popup blocked — copy public URL as fallback
      try {
        await navigator.clipboard.writeText(targets.url);
        alert('เปิดหน้าต่างแชร์ไม่ได้ จึงคัดลอกลิงก์ไว้แล้ว\n' + targets.url);
      } catch (_) {
        window.location.href = link;
      }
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

  function statsIdFromHref(href) {
    try {
      const url = new URL(href, location.href);
      const file = (url.pathname.split('/').pop() || '').replace(/\.html$/i, '');
      const qid = url.searchParams.get('id');
      if (file === 'article-detail' && qid) return `article-${qid}`;
      if (file === 'reviews-detail' && qid) return qid;
      if (file) return file;
      return qid || 'page';
    } catch {
      return 'page';
    }
  }

  async function fetchStats(id) {
    try {
      const data = await fetchJson(`${LOCAL_API}?action=get&id=${encodeURIComponent(id)}`);
      const views = Number(data.views ?? data.count ?? 0) || 0;
      const shares = Number(data.shares ?? 0) || 0;
      localStorage.setItem(`views:${id}`, String(views));
      localStorage.setItem(`shares:${id}`, String(shares));
      return { views, shares };
    } catch (_) { /* fall through */ }

    try {
      const [vData, sData] = await Promise.all([
        fetchJson(`${REMOTE_BASE}/get/${REMOTE_NS}/${encodeURIComponent(id)}`),
        fetchJson(`${REMOTE_BASE}/get/${REMOTE_NS}/${encodeURIComponent(id + '-shares')}`)
      ]);
      const views = Number(vData.value ?? vData.count ?? 0) || 0;
      const shares = Number(sData.value ?? sData.count ?? 0) || 0;
      localStorage.setItem(`views:${id}`, String(views));
      localStorage.setItem(`shares:${id}`, String(shares));
      return { views, shares };
    } catch (_) { /* fall through */ }

    return {
      views: Number(localStorage.getItem(`views:${id}`) || 0),
      shares: Number(localStorage.getItem(`shares:${id}`) || 0)
    };
  }

  async function hitMetric(id, metric) {
    const key = metric === 'shares' ? 'shares' : 'views';
    try {
      const data = await fetchJson(
        `${LOCAL_API}?action=hit&metric=${key}&id=${encodeURIComponent(id)}`
      );
      const views = Number(data.views ?? 0) || 0;
      const shares = Number(data.shares ?? 0) || 0;
      localStorage.setItem(`views:${id}`, String(views));
      localStorage.setItem(`shares:${id}`, String(shares));
      return { views, shares };
    } catch (_) { /* fall through */ }

    try {
      const remoteKey = key === 'shares' ? `${id}-shares` : id;
      const data = await fetchJson(`${REMOTE_BASE}/hit/${REMOTE_NS}/${encodeURIComponent(remoteKey)}`);
      const count = Number(data.value ?? data.count ?? 0) || 0;
      localStorage.setItem(`${key}:${id}`, String(count));
      return {
        views: Number(localStorage.getItem(`views:${id}`) || 0),
        shares: Number(localStorage.getItem(`shares:${id}`) || 0),
        [key]: count
      };
    } catch (_) { /* fall through */ }

    const next = Number(localStorage.getItem(`${key}:${id}`) || 0) + 1;
    localStorage.setItem(`${key}:${id}`, String(next));
    return {
      views: Number(localStorage.getItem(`views:${id}`) || 0),
      shares: Number(localStorage.getItem(`shares:${id}`) || 0)
    };
  }

  async function hitView(id) {
    return hitMetric(id, 'views');
  }

  async function hitShare(id) {
    return hitMetric(id, 'shares');
  }

  function updateStatEls(id, stats) {
    document.querySelectorAll(`[data-view-count="${id}"]`).forEach((el) => {
      el.textContent = formatCount(stats.views);
    });
    document.querySelectorAll(`[data-share-count="${id}"]`).forEach((el) => {
      el.textContent = formatCount(stats.shares);
    });
  }

  function statsPairHtml(id) {
    return `
      <span class="stat-pair" data-stats-id="${id}">
        <span class="stat-item stat-views" title="ยอดเข้าชม">${EYE_SVG}<span class="view-num" data-view-count="${id}">-</span><span class="view-label">วิว</span></span>
        <span class="stat-item stat-shares" title="ยอดแชร์">${SHARE_SVG}<span class="share-num" data-share-count="${id}">-</span><span class="share-label">แชร์</span></span>
      </span>
    `;
  }

  function shareMenuHtml() {
    return `
      <div class="card-share">
        <button type="button" class="card-share-btn" aria-expanded="false" aria-label="แชร์">
          ${SHARE_SVG}
          <span>แชร์</span>
        </button>
        <div class="card-share-menu" hidden>
          <button type="button" class="card-share-item" data-share="facebook">Facebook</button>
          <button type="button" class="card-share-item" data-share="line">LINE</button>
          <button type="button" class="card-share-item" data-share="email">Email</button>
        </div>
      </div>
    `;
  }

  function bindShareMenu(shareRoot, shareUrl, title, statsId) {
    const btn = shareRoot.querySelector('.card-share-btn');
    const menu = shareRoot.querySelector('.card-share-menu');
    if (!btn || !menu) return;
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
        menu.hidden = true;
        btn.setAttribute('aria-expanded', 'false');
        doShare(type, targets, statsId);
      });
    });
  }

  async function fillStats(ids) {
    const unique = [...new Set(ids.filter(Boolean))];
    await Promise.all(unique.map(async (id) => {
      const stats = await fetchStats(id);
      updateStatEls(id, stats);
    }));
  }

  function enhanceProductCards() {
    document.querySelectorAll('a.life-product-card').forEach((card) => {
      const href = card.getAttribute('href') || '#';
      const planId = statsIdFromHref(href);
      const title = card.querySelector('h3')?.textContent?.trim() || document.title;
      const shareUrl = publicShareUrl(href);
      const linkText = card.querySelector('.life-product-link')?.textContent?.trim() || 'อ่านต่อ →';

      const article = document.createElement('article');
      article.className = card.className;
      if (card.dataset.category) article.dataset.category = card.dataset.category;
      article.dataset.planId = planId;
      article.dataset.statsReady = '1';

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
        top.insertAdjacentHTML('beforeend', statsPairHtml(planId));
      }

      const footer = document.createElement('div');
      footer.className = 'life-product-footer';
      footer.innerHTML = `
        <a href="${href}" class="life-product-link">${linkText}</a>
        ${shareMenuHtml()}
      `;
      bindShareMenu(footer, shareUrl, title, planId);

      article.appendChild(main);
      article.appendChild(footer);
      card.replaceWith(article);
    });

    if (!window.__kaeShareMenuBound) {
      window.__kaeShareMenuBound = true;
      document.addEventListener('click', (e) => {
        if (e.target.closest('.card-share')) return;
        document.querySelectorAll('.card-share-menu').forEach((m) => { m.hidden = true; });
        document.querySelectorAll('.card-share-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      });
    }
  }

  function injectStatsIntoMeta(target, id) {
    if (!target) return;

    // ลบปุ่มแชร์ที่ซ้ำ (เหลือแค่ยอดวิว/ยอดแชร์)
    target.querySelectorAll('.card-share').forEach((el) => el.remove());

    if (!target.querySelector('[data-stats-id]')) {
      const viewEl = target.querySelector(
        '.card-views, .article-views, .articles-card-views, .card-date'
      );
      const isDate =
        viewEl &&
        (viewEl.classList.contains('card-date') ||
          viewEl.querySelector('[data-lucide="calendar"]') ||
          /ม\.ค\.|ก\.พ\.|มี\.ค\.|เม\.ย\.|พ\.ค\.|มิ\.ย\.|ก\.ค\.|ส\.ค\.|ก\.ย\.|ต\.ค\.|พ\.ย\.|ธ\.ค\./.test(
            viewEl.textContent || ''
          ));

      if (viewEl && !isDate) {
        viewEl.outerHTML = statsPairHtml(id);
      } else {
        // ใส่วิว/แชร์ท้ายแถว (ชิดขวา) — คงวันที่/ปุ่มอ่านต่อไว้ทางซ้าย
        target.insertAdjacentHTML('beforeend', statsPairHtml(id));
      }
    } else if (!target.querySelector('[data-share-count]')) {
      const pair = target.querySelector('[data-stats-id]');
      if (pair && !pair.querySelector('.stat-shares')) {
        pair.insertAdjacentHTML(
          'beforeend',
          `<span class="stat-item stat-shares" title="ยอดแชร์">${SHARE_SVG}<span class="share-num" data-share-count="${id}">-</span><span class="share-label">แชร์</span></span>`
        );
      }
    }
  }

  function uniqueCardStatsId(href, title, card) {
    let id = statsIdFromHref(href);
    const generic = /^(articles|reviews|services|index|page)$/i.test(id);
    if (generic) {
      const slug = String(title || 'item')
        .trim()
        .toLowerCase()
        .replace(/[^\w\u0E00-\u0E7F]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48);
      id = `${id}-${slug || 'card'}`;
    }
    card.setAttribute('data-stats-id', id);
    return id;
  }

  function cardNeedsStatsEnhance(card, id) {
    if (card.dataset.statsReady !== '1') return true;
    const pair = card.querySelector('[data-stats-id]');
    if (!pair || pair.getAttribute('data-stats-id') !== id) return true;
    if (!card.querySelector('[data-share-count]')) return true;
    if (card.querySelector('.card-share')) return true;
    const body = card.querySelector('.card-body, .article-card-body');
    if (body && Array.from(body.children).some((el) => el.classList && el.classList.contains('btn-read'))) {
      return true; // ปุ่มยังอยู่นอกแถว meta — ต้องย้ายเข้าไป
    }
    return false;
  }

  function clearInjectedStats(target) {
    if (!target) return;
    target.querySelectorAll('[data-stats-id], .card-share').forEach((el) => el.remove());
  }

  function ensureBtnInMetaRow(card, target) {
    if (!card || !target) return;
    const body = card.querySelector('.card-body, .article-card-body, .articles-card-body');
    if (!body) return;
    const btn = Array.from(body.children).find((el) => el.classList && el.classList.contains('btn-read'));
    if (btn && !target.contains(btn)) {
      target.insertAdjacentElement('afterbegin', btn);
    }
  }

  function enhanceListCards() {
    const cards = document.querySelectorAll(
      [
        'a.featured-card[href*="article-detail"]',
        'a.article-card[href*="article-detail"]',
        'a.featured-card[href*="reviews-detail"]',
        'a.article-card[href*="reviews-detail"]',
        'a.articles-card',
      ].join(', ')
    );

    cards.forEach((card) => {
      const href = card.getAttribute('href') || '#';
      const title = card.querySelector('h3')?.textContent?.trim() || document.title;
      const id = uniqueCardStatsId(href, title, card);
      if (!cardNeedsStatsEnhance(card, id)) return;
      card.dataset.statsReady = '1';

      let target =
        card.querySelector('.card-meta') ||
        card.querySelector('.article-card-footer') ||
        card.querySelector('.articles-card-meta');

      if (!target && card.classList.contains('articles-card')) {
        const body = card.querySelector('.articles-card-body');
        if (body) {
          target = document.createElement('div');
          target.className = 'articles-card-meta';
          const dateEl = body.querySelector('.articles-card-date');
          if (dateEl) {
            target.appendChild(dateEl);
          }
          body.appendChild(target);
        }
      }

      ensureBtnInMetaRow(card, target);
      clearInjectedStats(target);
      injectStatsIntoMeta(target, id);
    });
  }

  function enhanceRecommendedPlanCards() {
    document.querySelectorAll('a.recommended-plan-card').forEach((card) => {
      const href = card.getAttribute('href') || '#';
      const id = statsIdFromHref(href);
      const title = card.querySelector('h3')?.textContent?.trim() || document.title;
      if (!cardNeedsStatsEnhance(card, id)) return;
      card.dataset.statsReady = '1';
      card.setAttribute('data-stats-id', id);

      const body = card.querySelector('.recommended-plan-body');
      if (!body) return;

      let meta = body.querySelector('.recommended-plan-meta');
      if (!meta) {
        meta = document.createElement('div');
        meta.className = 'recommended-plan-meta';
        body.appendChild(meta);
      }

      clearInjectedStats(meta);
      injectStatsIntoMeta(meta, id);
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
    const targets = shareTargets(location.href, title);

    const bar = document.createElement('div');
    bar.className = 'plan-hero-meta-right';
    bar.innerHTML = `
      ${statsPairHtml(file)}
      <div class="plan-share-icons" aria-label="แชร์">
        <button type="button" class="plan-share-icon plan-share-facebook" data-share="facebook" title="แชร์ Facebook" aria-label="แชร์ Facebook">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
        </button>
        <button type="button" class="plan-share-icon plan-share-line" data-share="line" title="แชร์ LINE" aria-label="แชร์ LINE">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314"/></svg>
        </button>
        <button type="button" class="plan-share-icon plan-share-email" data-share="email" title="แชร์ Email" aria-label="แชร์ Email">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
        </button>
      </div>
    `;

    actions.insertAdjacentElement('afterend', bar);

    bar.querySelectorAll('.plan-share-icons [data-share]').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        doShare(item.dataset.share, targets, file);
      });
    });
  }

  async function trackPlanPageView() {
    const file = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
    if (!file || !/^plan-/.test(file)) return;

    initPlanHeroShare();

    const sessionKey = `viewed:${file}`;
    if (sessionStorage.getItem(sessionKey)) {
      updateStatEls(file, await fetchStats(file));
      return;
    }

    sessionStorage.setItem(sessionKey, '1');
    updateStatEls(file, await hitView(file));
  }

  async function trackContentPageView() {
    const file = (location.pathname.split('/').pop() || '').replace(/\.html$/i, '');
    const params = new URLSearchParams(location.search);
    const qid = params.get('id');
    let id = null;

    if (file === 'article-detail' && qid) id = `article-${qid}`;
    else if (file === 'reviews-detail' && qid) id = qid;
    if (!id) return;

    const viewsHost = document.getElementById('articleViews') || document.getElementById('reviewsViews');
    if (viewsHost) viewsHost.setAttribute('data-view-count', id);

    const sharesHost = document.getElementById('articleShares') || document.getElementById('reviewsShares');
    if (sharesHost) sharesHost.setAttribute('data-share-count', id);

    const sessionKey = `viewed:${id}`;
    if (sessionStorage.getItem(sessionKey)) {
      updateStatEls(id, await fetchStats(id));
      return;
    }
    sessionStorage.setItem(sessionKey, '1');
    updateStatEls(id, await hitView(id));
  }

  function initArticleShare() {
    // Detail pages use article-share.js for #articleShare / #reviewsShare
    const buttons = document.querySelectorAll('.article-share [data-share]');
    if (!buttons.length) return;
    const title = document.title;
    const targets = shareTargets(location.href, title);
    const id = statsIdFromHref(location.href);

    buttons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        doShare(btn.dataset.share, targets, id);
      });
    });
  }

  async function initAllContentStats() {
    enhanceProductCards();
    enhanceListCards();
    enhanceRecommendedPlanCards();
    const ids = [...document.querySelectorAll('[data-view-count], [data-share-count], [data-stats-id]')]
      .map((el) => el.dataset.viewCount || el.dataset.shareCount || el.dataset.statsId)
      .filter(Boolean);
    await fillStats(ids);
  }

  window.initProductCards = initAllContentStats;
  window.trackPlanPageView = trackPlanPageView;
  window.trackContentPageView = trackContentPageView;
  window.initArticleShare = initArticleShare;
  window.hitShareCount = hitShare;
  window.fetchContentStats = fetchStats;
  window.updateContentStats = updateStatEls;
})();
