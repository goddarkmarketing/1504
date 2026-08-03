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

  function getStaticOrder() {
    return typeof ARTICLES_POST_ORDER !== 'undefined' ? ARTICLES_POST_ORDER : [];
  }

  function getStaticPosts() {
    return typeof ARTICLES_POSTS !== 'undefined' ? ARTICLES_POSTS : {};
  }

  function renderRelated(currentId, cmsList) {
    const list = document.getElementById('articleRelatedList');
    if (!list) return;

    let others = [];
    if (Array.isArray(cmsList) && cmsList.length) {
      others = cmsList.filter((a) => a.slug !== currentId).slice(0, 5);
      list.innerHTML = others
        .map((p) => {
          return `<a href="${articleUrl(p.slug)}" class="sidebar-article-item">
          <img src="${p.image}" alt="${p.imageAlt}">
          <div>
            <h5>${p.title}</h5>
            <span><i data-lucide="eye"></i> <span data-view-count="article-${p.slug}">-</span></span>
          </div>
        </a>`;
        })
        .join('');
      return;
    }

    others = getStaticOrder().filter((id) => id !== currentId).slice(0, 5);
    list.innerHTML = others
      .map((id) => {
        const p = getStaticPosts()[id];
        return `<a href="${articleUrl(id)}" class="sidebar-article-item">
          <img src="${p.image.replace('w=1200', 'w=200')}" alt="${p.imageAlt}">
          <div>
            <h5>${p.title}</h5>
            <span><i data-lucide="eye"></i> <span data-view-count="article-${id}">-</span></span>
          </div>
        </a>`;
      })
      .join('');
  }

  function renderPrevNext(currentId, cmsList) {
    const prevEl = document.getElementById('articlePrevLink');
    const nextEl = document.getElementById('articleNextLink');

    let prev = null;
    let next = null;

    if (Array.isArray(cmsList) && cmsList.length) {
      const idx = cmsList.findIndex((a) => a.slug === currentId);
      prev = idx > 0 ? cmsList[idx - 1] : null;
      next = idx >= 0 && idx < cmsList.length - 1 ? cmsList[idx + 1] : null;
    } else {
      const order = getStaticOrder();
      const posts = getStaticPosts();
      const idx = order.indexOf(currentId);
      const prevId = idx > 0 ? order[idx - 1] : null;
      const nextId = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
      prev = prevId
        ? {
            slug: prevId,
            category: posts[prevId].category,
            title: posts[prevId].title,
            image: posts[prevId].image.replace('w=1200', 'w=200'),
            imageAlt: posts[prevId].imageAlt,
          }
        : null;
      next = nextId
        ? {
            slug: nextId,
            category: posts[nextId].category,
            title: posts[nextId].title,
            image: posts[nextId].image.replace('w=1200', 'w=200'),
            imageAlt: posts[nextId].imageAlt,
          }
        : null;
    }

    if (prevEl && prev) {
      prevEl.href = articleUrl(prev.slug);
      prevEl.style.display = '';
      prevEl.querySelector('.pn-tag').textContent = prev.category;
      prevEl.querySelector('.pn-title').textContent = prev.title;
      prevEl.querySelector('.pn-img').src = prev.image;
      prevEl.querySelector('.pn-img').alt = prev.imageAlt;
    } else if (prevEl) {
      prevEl.style.display = 'none';
    }

    if (nextEl && next) {
      nextEl.href = articleUrl(next.slug);
      nextEl.style.display = '';
      nextEl.querySelector('.pn-tag').textContent = next.category;
      nextEl.querySelector('.pn-title').textContent = next.title;
      nextEl.querySelector('.pn-img').src = next.image;
      nextEl.querySelector('.pn-img').alt = next.imageAlt;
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

  function renderPost(id, post, cmsList) {
    document.title = `${post.title} | KAE Wealth & Insurance Center`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = post.metaDescription || post.excerpt;

    setText(document.getElementById('articleBreadcrumbCat'), post.category);
    setText(document.getElementById('articleCategory'), post.category);
    setText(document.getElementById('articleTitle'), post.title);
    setText(document.getElementById('articleExcerpt'), post.excerpt);
    setText(document.getElementById('articleDate'), post.date);
    setText(document.getElementById('articleReadTime'), `อ่าน ${post.readTime} นาที`);

    const statsId = `article-${id}`;
    const viewsEl = document.getElementById('articleViews');
    const sharesEl = document.getElementById('articleShares');
    if (viewsEl) {
      viewsEl.setAttribute('data-view-count', statsId);
      viewsEl.textContent = '-';
    }
    if (sharesEl) {
      sharesEl.setAttribute('data-share-count', statsId);
      sharesEl.textContent = '-';
    }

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

    renderRelated(id, cmsList);
    renderPrevNext(id, cmsList);

    if (typeof lucide !== 'undefined') lucide.createIcons();
    if (typeof window.trackContentPageView === 'function') window.trackContentPageView();
  }

  async function resolvePost(id) {
    let cmsList = null;

    if (window.CmsApi && window.CMS_ENABLED) {
      const [detail, list] = await Promise.all([
        CmsApi.getArticle(id),
        CmsApi.getArticles({ limit: '50', kind: 'ARTICLE' }),
      ]);

      const cmsReachable = Array.isArray(list);
      if (cmsReachable && list.length) {
        cmsList = list.map(CmsApi.mapListArticle);
      }

      if (detail && detail.slug) {
        return { post: CmsApi.mapDetailArticle(detail), cmsList, source: 'cms' };
      }

      // CMS reachable but this slug is missing/unpublished — try static, else not found
      if (cmsReachable) {
        const staticPosts = getStaticPosts();
        if (staticPosts[id]) {
          return { post: staticPosts[id], cmsList, source: 'static' };
        }
        return { post: null, cmsList, source: 'cms-missing' };
      }

      // CMS unreachable (timeout/5xx) — fall back to static content
    }

    const staticPosts = getStaticPosts();
    if (staticPosts[id]) {
      return { post: staticPosts[id], cmsList, source: 'static' };
    }

    return { post: null, cmsList, source: 'none' };
  }

  function estimateReadTime(html) {
    const text = String(html || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = text ? text.split(' ').length : 0;
    return Math.max(1, Math.round(words / 180));
  }

  function sectionsFromHtml(html) {
    const sections = [];
    const re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
    let match;
    let index = 0;
    while ((match = re.exec(html))) {
      index += 1;
      const title = match[1].replace(/<[^>]+>/g, '').trim();
      sections.push({ h: title || 'หัวข้อ ' + index });
    }
    return sections;
  }

  function ensureHeadingIds(html) {
    let i = 0;
    return String(html || '').replace(/<h2(\s[^>]*)?>/gi, function (full, attrs) {
      i += 1;
      attrs = attrs || '';
      if (/\sid\s*=/.test(attrs)) return full;
      return '<h2 id="section-' + i + '"' + attrs + '>';
    });
  }

  function applyLiveDraft(draft) {
    if (!draft) return;
    const bodyHtml = ensureHeadingIds(draft.body || '');
    const sections = sectionsFromHtml(bodyHtml);
    let image = draft.image || '';
    if (image && image.charAt(0) === '/' && !/^https?:\/\//i.test(image)) {
      if (window.CmsApi && typeof CmsApi.mediaUrl === 'function') {
        image = CmsApi.mediaUrl(image);
      } else {
        try {
          const adminMatch = location.search.match(/[?&]cms_admin=([^&]+)/);
          if (adminMatch && adminMatch[1]) {
            image =
              decodeURIComponent(adminMatch[1]).replace(/\/$/, '') + image;
          }
        } catch (e) {}
      }
    }
    const post = {
      title: draft.title || '',
      excerpt: draft.excerpt || '',
      category: draft.category || 'บทความ',
      body: bodyHtml,
      sections,
      image: image || 'assets/images/logo.jpg',
      imageAlt: draft.imageAlt || draft.title || '',
      date: '',
      readTime: String(estimateReadTime(bodyHtml)),
      tags: draft.category ? [draft.category] : [],
      metaDescription: draft.metaDescription || draft.excerpt || '',
      consultType: '',
    };

    // Undo "not found" shell if CMS draft arrives after a failed fetch
    if (!document.getElementById('articleTitle')) return;

    setText(document.getElementById('articleBreadcrumbCat'), post.category);
    setText(document.getElementById('articleCategory'), post.category);
    setText(document.getElementById('articleTitle'), post.title);
    setText(document.getElementById('articleExcerpt'), post.excerpt);
    if (post.date) setText(document.getElementById('articleDate'), post.date);
    setText(document.getElementById('articleReadTime'), `อ่าน ${post.readTime} นาที`);

    const coverImg = document.getElementById('articleCoverImg');
    if (coverImg && post.image) {
      coverImg.src = post.image;
      coverImg.alt = post.imageAlt;
    }

    const toc = document.getElementById('articleToc');
    if (toc) toc.innerHTML = buildToc(post.sections);

    const body = document.getElementById('articleBody');
    if (body) body.innerHTML = post.body;

    document.title = `${post.title} | KAE Wealth & Insurance Center`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = post.metaDescription;

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const id = new URLSearchParams(location.search).get('id') || 'copayment';
    const isPreview = location.search.indexOf('cms_preview=1') !== -1;
    const { post, cmsList } = await resolvePost(id);

    if (!post) {
      if (!isPreview) {
        showNotFound();
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
      }
      // Keep shell for live CMS draft push
    } else {
      renderPost(id, post, cmsList);
    }
  });

  window.addEventListener('message', function (event) {
    if (event.data && event.data.type === 'CMS_PREVIEW_ARTICLE' && event.data.article) {
      applyLiveDraft(event.data.article);
    }
  });
})();
