document.addEventListener('DOMContentLoaded', async () => {
  await hydrateArticlesFromCms();
  initFeaturedSlider();
  initNewsletterForm();
  initArticleFilters();
  initArticleSearch();
  if (typeof window.initProductCards === 'function') {
    await window.initProductCards();
  }
});

async function hydrateArticlesFromCms() {
  if (!window.CmsApi || !window.CMS_ENABLED) return false;

  const [articles, categories] = await Promise.all([
    CmsApi.getArticles({ limit: '50', kind: 'ARTICLE' }),
    CmsApi.getCategories({ type: 'ARTICLE' }),
  ]);

  // CMS responded: always replace static markup (even when empty / unpublished)
  if (!Array.isArray(articles)) return false;

  const mapped = articles.map(CmsApi.mapListArticle);
  // แยกชุด: แนะนำ = ชุดแรก, ล่าสุด = ชุดถัดไป (ไม่โชว์ซ้ำ)
  const featuredCount = Math.min(4, mapped.length);
  const featured = mapped.slice(0, featuredCount);
  const latest =
    mapped.length > featuredCount
      ? mapped.slice(featuredCount)
      : mapped.slice().reverse();

  renderFeaturedFromCms(featured);
  renderArticlesGridFromCms(latest);
  if (Array.isArray(categories)) {
    renderCategoryFiltersFromCms(categories);
  }

  const countEl = document.querySelector('.section-count');
  if (countEl) countEl.textContent = `${mapped.length} บทความ`;

  if (typeof lucide !== 'undefined') lucide.createIcons();
  return true;
}

function articleDetailHref(slug) {
  return `article-detail.html?id=${encodeURIComponent(slug)}`;
}

function renderFeaturedFromCms(articles) {
  const track = document.getElementById('featuredTrack');
  if (!track) return;

  if (!articles.length) {
    track.innerHTML =
      '<p class="cms-empty-note" style="padding:1rem;color:#64748b">ยังไม่มีบทความที่เผยแพร่</p>';
    return;
  }

  track.innerHTML = articles
    .map(
      (a) => `<a href="${articleDetailHref(a.slug)}" class="featured-card">
      <div class="card-image">
        <img src="${escapeAttr(a.image)}" alt="${escapeAttr(a.imageAlt)}">
      </div>
      <div class="card-body">
        <h3>${escapeHtml(a.title)}</h3>
        <p>${escapeHtml(a.excerpt)}</p>
        <div class="card-meta">
          <span class="btn-read">อ่านต่อ <i data-lucide="arrow-right"></i></span>
        </div>
      </div>
    </a>`
    )
    .join('');
}

function renderArticlesGridFromCms(articles) {
  const grid = document.querySelector('.articles-grid');
  if (!grid) return;

  if (!articles.length) {
    grid.innerHTML =
      '<p class="cms-empty-note" style="grid-column:1/-1;padding:1rem;color:#64748b">ยังไม่มีบทความที่เผยแพร่</p>';
    return;
  }

  grid.innerHTML = articles
    .map(
      (a) => `<a href="${articleDetailHref(a.slug)}" class="article-card" data-category="${escapeAttr(a.categorySlug)}" data-title="${escapeAttr(a.title)}">
      <div class="article-card-img">
        <img src="${escapeAttr(a.image)}" alt="${escapeAttr(a.imageAlt)}">
        <span class="article-tag">${escapeHtml(a.category)}</span>
      </div>
      <div class="article-card-body">
        <h3>${escapeHtml(a.title)}</h3>
        <p>${escapeHtml(a.excerpt)}</p>
        <div class="article-card-footer">
          <span class="article-date">${escapeHtml(a.date)}</span>
          <span class="article-views"><i data-lucide="eye"></i> <span data-view-count="article-${escapeAttr(a.slug)}">-</span></span>
        </div>
      </div>
    </a>`
    )
    .join('');
}

function renderCategoryFiltersFromCms(categories) {
  const list = document.querySelector('.sidebar-filter-list');
  if (!list) return;

  const buttons = [
    '<button class="sidebar-filter active" data-filter="all">ทั้งหมด</button>',
    ...categories.map(
      (c) =>
        `<button class="sidebar-filter" data-filter="${escapeAttr(c.slug)}">${escapeHtml(c.name)}</button>`
    ),
  ];
  list.innerHTML = buttons.join('');
}

function initFeaturedSlider() {
  const track = document.getElementById('featuredTrack');
  const dotsContainer = document.getElementById('featuredDots');
  const prevBtn = document.getElementById('prevFeatured');
  const nextBtn = document.getElementById('nextFeatured');

  if (!track || !dotsContainer) return;

  const cards = track.querySelectorAll('.featured-card');
  if (!cards.length) return;

  let currentIndex = 0;
  let slidesPerView = getSlidesPerView();
  let totalSlides = Math.max(1, cards.length - slidesPerView + 1);

  function getSlidesPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 4;
  }

  function createDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `ไปบทความหน้า ${i + 1}`);
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateSlider() {
    const gap = 16;
    const cardWidth = cards[0].offsetWidth + gap;
    track.style.transform = `translateX(-${currentIndex * cardWidth}px)`;

    dotsContainer.querySelectorAll('button').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goToSlide(index) {
    if (index < 0) currentIndex = totalSlides - 1;
    else if (index >= totalSlides) currentIndex = 0;
    else currentIndex = index;
    updateSlider();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => goToSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goToSlide(currentIndex + 1));

  createDots();
  updateSlider();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newSlides = getSlidesPerView();
      if (newSlides !== slidesPerView) {
        slidesPerView = newSlides;
        totalSlides = Math.max(1, cards.length - slidesPerView + 1);
        currentIndex = 0;
        createDots();
        updateSlider();
      }
    }, 200);
  });

  const slider = track.closest('.featured-slider');
  let autoplay = setInterval(() => goToSlide(currentIndex + 1), 6000);

  if (slider) {
    slider.addEventListener('mouseenter', () => clearInterval(autoplay));
    slider.addEventListener('mouseleave', () => {
      autoplay = setInterval(() => goToSlide(currentIndex + 1), 6000);
    });
  }
}

function initArticleFilters() {
  const list = document.querySelector('.articles-sidebar .sidebar-filter-list');
  const grid = document.querySelector('.articles-grid');
  if (!list || !grid) return;

  list.addEventListener('click', (e) => {
    const btn = e.target.closest('.sidebar-filter');
    if (!btn) return;

    list.querySelectorAll('.sidebar-filter').forEach((f) => f.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.filter;
    const cards = grid.querySelectorAll('.article-card');

    cards.forEach((card) => {
      if (cat === 'all' || card.dataset.category === cat) {
        card.style.display = '';
        card.style.opacity = '0';
        card.style.transform = 'translateY(12px)';
        requestAnimationFrame(() => {
          card.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
      } else {
        card.style.display = 'none';
      }
    });
  });
}

function initArticleSearch() {
  const input = document.getElementById('articleSearchInput');
  const grid = document.querySelector('.articles-grid');
  if (!input || !grid) return;

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    grid.querySelectorAll('.article-card').forEach((card) => {
      const title = (card.querySelector('h3')?.textContent || '').toLowerCase();
      const excerpt = (card.querySelector('p')?.textContent || '').toLowerCase();
      const match = !q || title.includes(q) || excerpt.includes(q);
      card.style.display = match ? '' : 'none';
    });
  });
}

function initNewsletterForm() {
  const form = document.getElementById('newsletterForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = form.querySelector('[name="email"]').value;
    if (!email) {
      alert('กรุณากรอกอีเมล');
      return;
    }
    form.style.display = 'none';
    const success = document.getElementById('newsletterSuccess');
    if (success) success.classList.add('show');
  });
}

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeAttr(value) {
  return escapeHtml(value).replace(/'/g, '&#39;');
}
