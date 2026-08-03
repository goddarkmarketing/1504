(function () {
  function getParams() {
    const p = new URLSearchParams(location.search);
    return { type: p.get('type') || 'news', id: p.get('id') };
  }

  function postUrl(type, id) {
    return `reviews-detail.html?type=${encodeURIComponent(type)}&id=${encodeURIComponent(id)}`;
  }

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function buildToc(sections) {
    if (!sections || !sections.length) return '';
    const items = sections
      .map((s, i) => `<li><a href="#section-${i + 1}">${s.h}</a></li>`)
      .join('');
    return `<h4><i data-lucide="list"></i> สารบัญ</h4><ol>${items}</ol>`;
  }

  function buildTags(tags, type) {
    if (!tags || !tags.length) {
      return '<span class="tag-label">แท็ก:</span><span class="tag-empty">ไม่มีแท็ก</span>';
    }
    const items = tags
      .map((t) => {
        const href = `reviews.html?tag=${encodeURIComponent(t)}&type=${encodeURIComponent(type)}`;
        return `<a href="${href}" class="article-tag">${t}</a>`;
      })
      .join('');
    return `<span class="tag-label">แท็ก:</span>${items}`;
  }

  function renderRelatedCms(type, currentId, cmsList) {
    const list = document.getElementById('reviewsRelatedList');
    if (!list) return;
    const others = (cmsList || []).filter((p) => p.id !== currentId).slice(0, 5);
    list.innerHTML = others
      .map(
        (p) => `<a href="${postUrl(type, p.id)}" class="sidebar-article-item">
          <img src="${(p.image || '').replace('w=1200', 'w=200')}" alt="${p.imageAlt || p.title}">
          <div>
            <h5>${p.title}</h5>
            <span><i data-lucide="calendar"></i> ${p.date || ''}</span>
          </div>
        </a>`
      )
      .join('');
  }

  function renderRelated(type, currentId) {
    const list = document.getElementById('reviewsRelatedList');
    if (!list) return;
    const order = REVIEWS_POST_ORDER[type] || [];
    const others = order.filter((id) => id !== currentId).slice(0, 5);
    list.innerHTML = others
      .map((id) => {
        const p = REVIEWS_POSTS[type][id];
        if (!p) return '';
        return `<a href="${postUrl(type, id)}" class="sidebar-article-item">
          <img src="${p.image.replace('w=1200', 'w=200')}" alt="${p.imageAlt}">
          <div>
            <h5>${p.title}</h5>
            <span><i data-lucide="calendar"></i> ${p.date}</span>
          </div>
        </a>`;
      })
      .join('');
  }

  function renderPrevNextCms(type, currentId, cmsList) {
    const order = (cmsList || []).map((p) => p.id);
    const idx = order.indexOf(currentId);
    const prev = idx > 0 ? cmsList[idx - 1] : null;
    const next = idx >= 0 && idx < cmsList.length - 1 ? cmsList[idx + 1] : null;
    const prevEl = document.getElementById('reviewsPrevLink');
    const nextEl = document.getElementById('reviewsNextLink');

    if (prevEl && prev) {
      prevEl.href = postUrl(type, prev.id);
      prevEl.style.display = '';
      prevEl.querySelector('.pn-tag').textContent = prev.category || 'ข่าวสาร';
      prevEl.querySelector('.pn-title').textContent = prev.title;
      prevEl.querySelector('.pn-img').src = (prev.image || '').replace('w=1200', 'w=200');
      prevEl.querySelector('.pn-img').alt = prev.imageAlt || prev.title;
    } else if (prevEl) {
      prevEl.style.display = 'none';
    }

    if (nextEl && next) {
      nextEl.href = postUrl(type, next.id);
      nextEl.style.display = '';
      nextEl.querySelector('.pn-tag').textContent = next.category || 'ข่าวสาร';
      nextEl.querySelector('.pn-title').textContent = next.title;
      nextEl.querySelector('.pn-img').src = (next.image || '').replace('w=1200', 'w=200');
      nextEl.querySelector('.pn-img').alt = next.imageAlt || next.title;
    } else if (nextEl) {
      nextEl.style.display = 'none';
    }
  }

  function renderPrevNext(type, currentId) {
    const order = REVIEWS_POST_ORDER[type] || [];
    const idx = order.indexOf(currentId);
    const prevId = idx > 0 ? order[idx - 1] : null;
    const nextId = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : null;
    const prevEl = document.getElementById('reviewsPrevLink');
    const nextEl = document.getElementById('reviewsNextLink');

    if (prevEl && prevId) {
      const p = REVIEWS_POSTS[type][prevId];
      prevEl.href = postUrl(type, prevId);
      prevEl.style.display = '';
      prevEl.querySelector('.pn-tag').textContent = p.category;
      prevEl.querySelector('.pn-title').textContent = p.title;
      prevEl.querySelector('.pn-img').src = p.image.replace('w=1200', 'w=200');
      prevEl.querySelector('.pn-img').alt = p.imageAlt;
    } else if (prevEl) {
      prevEl.style.display = 'none';
    }

    if (nextEl && nextId) {
      const p = REVIEWS_POSTS[type][nextId];
      nextEl.href = postUrl(type, nextId);
      nextEl.style.display = '';
      nextEl.querySelector('.pn-tag').textContent = p.category;
      nextEl.querySelector('.pn-title').textContent = p.title;
      nextEl.querySelector('.pn-img').src = p.image.replace('w=1200', 'w=200');
      nextEl.querySelector('.pn-img').alt = p.imageAlt;
    } else if (nextEl) {
      nextEl.style.display = 'none';
    }
  }

  function showNotFound(type) {
    const main = document.querySelector('.article-main');
    if (!main) return;
    const label = type === 'career' ? 'แนะนำอาชีพ' : 'ข่าวสารและกิจกรรม';
    main.innerHTML = `<section class="article-hero-section"><div class="article-hero-inner">
      <h1>ไม่พบเนื้อหา</h1>
      <p class="article-hero-excerpt">ไม่พบ${label}ที่คุณต้องการ กรุณากลับไปเลือกเรื่องอื่น</p>
      <a href="reviews.html" class="btn btn-primary" style="margin-top:1rem;display:inline-flex">กลับไปหน้า${label}</a>
    </div></section>`;
    document.title = 'ไม่พบเนื้อหา | KAE Wealth & Insurance Center';
  }

  function renderPost(type, id, post, cmsList) {
    const listLabel = type === 'career' ? 'แนะนำอาชีพ' : 'ข่าวสารและกิจกรรม';

    document.title = `${post.title} | KAE Wealth & Insurance Center`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = post.excerpt;

    setText(document.getElementById('reviewsBreadcrumbCat'), post.category);
    setText(document.getElementById('reviewsBreadcrumbTitle'), post.title);
    setText(document.getElementById('reviewsCategory'), post.category);
    setText(document.getElementById('reviewsTitle'), post.title);
    setText(document.getElementById('reviewsExcerpt'), post.excerpt);
    setText(document.getElementById('reviewsDate'), post.date);
    setText(document.getElementById('reviewsReadTime'), `อ่าน ${post.readTime} นาที`);

    const viewsEl = document.getElementById('reviewsViews');
    const sharesEl = document.getElementById('reviewsShares');
    if (viewsEl) {
      viewsEl.setAttribute('data-view-count', id);
      viewsEl.textContent = '-';
    }
    if (sharesEl) {
      sharesEl.setAttribute('data-share-count', id);
      sharesEl.textContent = '-';
    }

    const coverImg = document.getElementById('reviewsCoverImg');
    if (coverImg) {
      coverImg.src = post.image;
      coverImg.alt = post.imageAlt;
    }

    const toc = document.getElementById('reviewsToc');
    if (toc) toc.innerHTML = buildToc(post.sections);

    const body = document.getElementById('reviewsBody');
    if (body) body.innerHTML = post.body;

    const tags = document.getElementById('reviewsTags');
    if (tags) tags.innerHTML = buildTags(post.tags, type);

    const sidebarTitle = document.getElementById('reviewsSidebarTitle');
    if (sidebarTitle) sidebarTitle.textContent = type === 'career' ? 'บทความแนะนำอาชีพ' : 'ข่าวสารแนะนำ';

    const ctaTitle = document.getElementById('reviewsCtaTitle');
    const ctaText = document.getElementById('reviewsCtaText');
    const ctaBtn = document.getElementById('reviewsCtaBtn');
    if (type === 'career') {
      if (ctaTitle) ctaTitle.textContent = 'สนใจร่วมงานกับเรา?';
      if (ctaText) ctaText.textContent = 'ปรึกษาเส้นทางอาชีพที่ปรึกษาประกันชีวิต ฟรี! ไม่มีค่าใช้จ่าย';
      if (ctaBtn) {
        ctaBtn.textContent = '';
        ctaBtn.innerHTML = '<i data-lucide="message-circle"></i> สนใจร่วมงาน';
        ctaBtn.removeAttribute('data-default-insurance');
        ctaBtn.onclick = function () {
          window.location.href = 'contact.html';
        };
      }
    }

    const listLink = document.getElementById('reviewsListLink');
    if (listLink) {
      listLink.textContent = listLabel;
      listLink.href = type === 'career' ? 'reviews.html#career-articles' : 'reviews.html';
    }

    if (cmsList && cmsList.length) {
      renderRelatedCms(type, id, cmsList);
      renderPrevNextCms(type, id, cmsList);
    } else {
      renderRelated(type, id);
      renderPrevNext(type, id);
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
    if (typeof window.trackContentPageView === 'function') window.trackContentPageView();
  }

  async function resolvePost(type, id) {
    let cmsList = null;

    if ((type === 'news' || type === 'career') && window.CmsApi && window.CMS_ENABLED) {
      const [detail, list] = await Promise.all([
        CmsApi.getArticle(id),
        CmsApi.getArticles({ limit: '50', kind: 'NEWS' }),
      ]);

      const cmsReachable = Array.isArray(list);
      if (cmsReachable && list.length) {
        const mapped = list.map(CmsApi.mapListArticle);
        cmsList =
          type === 'career'
            ? mapped.filter(
                (p) => p.categorySlug === 'news-career' || p.category === 'แนะนำอาชีพ'
              )
            : mapped.filter(
                (p) => p.categorySlug !== 'news-career' && p.category !== 'แนะนำอาชีพ'
              );
      }

      if (detail && detail.slug && (!detail.kind || detail.kind === 'NEWS')) {
        return { post: CmsApi.mapDetailArticle(detail), cmsList, source: 'cms' };
      }

      if (cmsReachable) {
        // Prefer static for known IDs when CMS has no published match
      } else {
        // CMS unreachable — fall through to static
      }
    }

    if (typeof REVIEWS_POSTS !== 'undefined') {
      if (REVIEWS_POSTS[type] && REVIEWS_POSTS[type][id]) {
        return { post: REVIEWS_POSTS[type][id], cmsList, source: 'static' };
      }
      // Career items may be opened with type=news from CMS preview
      if (type === 'news' && REVIEWS_POSTS.career && REVIEWS_POSTS.career[id]) {
        return { post: REVIEWS_POSTS.career[id], cmsList, source: 'static' };
      }
      if (type === 'career' && REVIEWS_POSTS.news && REVIEWS_POSTS.news[id]) {
        return { post: REVIEWS_POSTS.news[id], cmsList, source: 'static' };
      }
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
    const category = draft.category || 'ข่าวสาร';

    if (!document.getElementById('reviewsTitle')) return;

    setText(document.getElementById('reviewsBreadcrumbCat'), category);
    setText(document.getElementById('reviewsCategory'), category);
    setText(document.getElementById('reviewsTitle'), draft.title || '');
    setText(document.getElementById('reviewsExcerpt'), draft.excerpt || '');
    setText(
      document.getElementById('reviewsReadTime'),
      `อ่าน ${estimateReadTime(bodyHtml)} นาที`
    );

    const coverImg = document.getElementById('reviewsCoverImg');
    if (coverImg) {
      let image = draft.image || coverImg.src;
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
      coverImg.src = image;
      coverImg.alt = draft.imageAlt || draft.title || '';
    }

    const toc = document.getElementById('reviewsToc');
    if (toc) toc.innerHTML = buildToc(sections);

    const body = document.getElementById('reviewsBody');
    if (body) body.innerHTML = bodyHtml;

    document.title = `${draft.title || ''} | KAE Wealth & Insurance Center`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = draft.metaDescription || draft.excerpt || '';
    }

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  document.addEventListener('DOMContentLoaded', async function () {
    const { type, id } = getParams();
    const isPreview = location.search.indexOf('cms_preview=1') !== -1;
    if (!id) {
      showNotFound(type);
      if (typeof lucide !== 'undefined') lucide.createIcons();
      return;
    }

    const { post, cmsList } = await resolvePost(type, id);
    if (!post) {
      if (!isPreview) {
        showNotFound(type);
        if (typeof lucide !== 'undefined') lucide.createIcons();
        return;
      }
    } else {
      renderPost(type, id, post, cmsList);
    }
  });

  window.addEventListener('message', function (event) {
    if (event.data && event.data.type === 'CMS_PREVIEW_ARTICLE' && event.data.article) {
      applyLiveDraft(event.data.article);
    }
  });
})();
