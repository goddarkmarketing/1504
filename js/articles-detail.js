(function () {
  function articleUrl(id) {
    return `article-detail.html?id=${encodeURIComponent(id)}`;
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function buildToc(sections) {
    if (!sections || !sections.length) return '';
    const items = sections.map((s, i) => `<li><a href="#section-${i + 1}">${s.h}</a></li>`).join('');
    return `<h4><i data-lucide="list"></i> สารบัญ</h4><ol>${items}</ol>`;
  }

  function buildTags(tags) {
    if (!tags || !tags.length) return '<span class="tag-label">แท็ก:</span>';
    const items = tags
      .map((t) => `<a href="articles.html" class="article-tag">${t}</a>`)
      .join('');
    return `<span class="tag-label">แท็ก:</span>${items}`;
  }

  function renderRelated(currentId) {
    const list = document.getElementById('articleRelatedList');
    if (!list) return;
    const others = ARTICLES_POST_ORDER.filter((id) => id !== currentId).slice(0, 5);
    list.innerHTML = others
      .map((id) => {
        const p = ARTICLES_POSTS[id];
        return `<a href="${articleUrl(id)}" class="sidebar-article-item">
          <img src="${p.image.replace('w=1200', 'w=200')}" alt="${p.imageAlt}">
          <div>
            <h5>${p.title}</h5>
            <span><i data-lucide="eye"></i> ${p.views}</span>
          </div>
        </a>`;
      })
      .join('');
  }

  function renderPrevNext(currentId) {
    const idx = ARTICLES_POST_ORDER.indexOf(currentId);
    const prevId = idx > 0 ? ARTICLES_POST_ORDER[idx - 1] : null;
    const nextId = idx >= 0 && idx < ARTICLES_POST_ORDER.length - 1 ? ARTICLES_POST_ORDER[idx + 1] : null;
    const prevEl = document.getElementById('articlePrevLink');
    const nextEl = document.getElementById('articleNextLink');

    if (prevEl && prevId) {
      const p = ARTICLES_POSTS[prevId];
      prevEl.href = articleUrl(prevId);
      prevEl.style.display = '';
      prevEl.querySelector('.pn-tag').textContent = p.category;
      prevEl.querySelector('.pn-title').textContent = p.title;
      prevEl.querySelector('.pn-img').src = p.image.replace('w=1200', 'w=200');
      prevEl.querySelector('.pn-img').alt = p.imageAlt;
    } else if (prevEl) {
      prevEl.style.display = 'none';
    }

    if (nextEl && nextId) {
      const p = ARTICLES_POSTS[nextId];
      nextEl.href = articleUrl(nextId);
      nextEl.style.display = '';
      nextEl.querySelector('.pn-tag').textContent = p.category;
      nextEl.querySelector('.pn-title').textContent = p.title;
      nextEl.querySelector('.pn-img').src = p.image.replace('w=1200', 'w=200');
      nextEl.querySelector('.pn-img').alt = p.imageAlt;
    } else if (nextEl) {
      nextEl.style.display = 'none';
    }
  }

  function showNotFound() {
    const main = document.querySelector('.article-main');
    if (!main) return;
    main.innerHTML = `<section class="article-hero-section"><div class="article-hero-inner">
      <h1>ไม่พบบทความ</h1>
      <p class="article-hero-excerpt">ไม่พบบทความที่คุณต้องการ กรุณากลับไปเลือกเรื่องอื่น</p>
      <a href="articles.html" class="btn btn-primary" style="margin-top:1rem;display:inline-flex">กลับไปหน้าบทความ</a>
    </div></section>`;
    document.title = 'ไม่พบบทความ | KAE Wealth & Insurance Center';
  }

  document.addEventListener('DOMContentLoaded', function () {
    const id = new URLSearchParams(location.search).get('id') || 'copayment';
    if (!ARTICLES_POSTS[id]) {
      showNotFound();
      if (typeof lucide !== 'undefined') lucide.createIcons();
      return;
    }

    const post = ARTICLES_POSTS[id];

    document.title = `${post.title} | KAE Wealth & Insurance Center`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = post.excerpt;

    setText(document.getElementById('articleBreadcrumbCat'), post.category);
    setText(document.getElementById('articleCategory'), post.category);
    setText(document.getElementById('articleTitle'), post.title);
    setText(document.getElementById('articleExcerpt'), post.excerpt);
    setText(document.getElementById('articleDate'), post.date);
    setText(document.getElementById('articleReadTime'), `อ่าน ${post.readTime} นาที`);
    setText(document.getElementById('articleViews'), post.views);

    const coverImg = document.getElementById('articleCoverImg');
    if (coverImg) {
      coverImg.src = post.image;
      coverImg.alt = post.imageAlt;
    }

    const toc = document.getElementById('articleToc');
    if (toc) toc.innerHTML = buildToc(post.sections);

    const body = document.getElementById('articleBody');
    if (body) body.innerHTML = post.body;

    const tags = document.getElementById('articleTags');
    if (tags) tags.innerHTML = buildTags(post.tags);

    const ctaBtn = document.querySelector('.sidebar-cta-btn[data-consult-modal]');
    if (ctaBtn && post.consultType) {
      ctaBtn.setAttribute('data-default-insurance', post.consultType);
    }

    renderRelated(id);
    renderPrevNext(id);

    if (typeof lucide !== 'undefined') lucide.createIcons();
  });
})();
