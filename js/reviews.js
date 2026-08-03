document.addEventListener('DOMContentLoaded', async () => {
  await hydrateNewsFromCms();
  initNewsSlider();
  initTagFilter();
  if (typeof window.initProductCards === 'function') {
    await window.initProductCards();
  }
});

function newsDetailHref(slug, type) {
  const t = type || 'news';
  return `reviews-detail.html?type=${encodeURIComponent(t)}&id=${encodeURIComponent(slug)}`;
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function isCareerPost(post) {
  return post.categorySlug === 'news-career' || post.category === 'แนะนำอาชีพ';
}

function newsCardHtml(post, type) {
  const img = escapeHtml(post.image || 'assets/images/logo.jpg');
  const alt = escapeHtml(post.imageAlt || post.title);
  const title = escapeHtml(post.title);
  const excerpt = escapeHtml(post.excerpt || '');
  const date = escapeHtml(post.date || '');
  const cardType = type || (isCareerPost(post) ? 'career' : 'news');
  return `<a href="${newsDetailHref(post.id, cardType)}" class="featured-card">
    <div class="card-image">
      <img src="${img}" alt="${alt}">
    </div>
    <div class="card-body">
      <h3>${title}</h3>
      <p>${excerpt}</p>
      <div class="card-meta">
        <span class="card-views"><i data-lucide="calendar"></i> ${date}</span>
        <span class="btn-read">อ่านต่อ <i data-lucide="arrow-right"></i></span>
      </div>
    </div>
  </a>`;
}

function careerCardHtml(post) {
  const img = escapeHtml(post.image || 'assets/images/logo.jpg');
  const alt = escapeHtml(post.imageAlt || post.title);
  const title = escapeHtml(post.title);
  const excerpt = escapeHtml(post.excerpt || '');
  const date = escapeHtml(post.date || '');
  return `<a href="${newsDetailHref(post.id, 'career')}" class="article-card">
    <div class="article-card-img">
      <img src="${img}" alt="${alt}">
      <span class="article-tag">แนะนำอาชีพ</span>
    </div>
    <div class="article-card-body">
      <h3>${title}</h3>
      <p>${excerpt}</p>
      <div class="article-card-footer">
        <span class="article-date">${date}</span>
        <span class="btn-read">อ่านต่อ <i data-lucide="arrow-right"></i></span>
      </div>
    </div>
  </a>`;
}

async function hydrateNewsFromCms() {
  if (!window.CmsApi || !window.CMS_ENABLED) return false;

  const items = await CmsApi.getArticles({ limit: '50', kind: 'NEWS' });
  // CMS responded: always replace static markup (even when empty / unpublished)
  if (!Array.isArray(items)) return false;

  const mapped = items.map(CmsApi.mapListArticle);
  const newsItems = mapped.filter((p) => !isCareerPost(p));
  const careerItems = mapped.filter(isCareerPost);
  const emptyNote =
    '<p class="cms-empty-note" style="padding:1rem;color:#64748b">ยังไม่มีรายการที่เผยแพร่</p>';

  const track = document.getElementById('newsTrack');
  if (track) {
    track.innerHTML = newsItems.length
      ? newsItems.slice(0, 8).map((p) => newsCardHtml(p, 'news')).join('')
      : emptyNote;
  }

  const grid = document.querySelector('.news-cards-grid');
  if (grid) {
    grid.innerHTML = newsItems.length
      ? newsItems.map((p) => newsCardHtml(p, 'news')).join('')
      : emptyNote;
  }

  const careerGrid = document.querySelector('.career-articles-grid');
  if (careerGrid) {
    careerGrid.innerHTML = careerItems.length
      ? careerItems.map(careerCardHtml).join('')
      : emptyNote;
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();
  return true;
}

function initTagFilter() {
  const params = new URLSearchParams(location.search);
  const tag = params.get('tag');
  const typeFilter = params.get('type');
  if (!tag || typeof REVIEWS_POSTS === 'undefined') return;

  const cards = document.querySelectorAll('a[href*="reviews-detail.html"]');
  let matchCount = 0;

  cards.forEach((card) => {
    try {
      const url = new URL(card.getAttribute('href'), location.href);
      const type = url.searchParams.get('type') || 'news';
      const id = url.searchParams.get('id');
      if (typeFilter && type !== typeFilter) {
        card.style.display = 'none';
        return;
      }
      const post = REVIEWS_POSTS[type]?.[id];
      const matches = post?.tags?.includes(tag);
      card.style.display = matches ? '' : 'none';
      if (matches) matchCount++;
    } catch {
      card.style.display = 'none';
    }
  });

  const label = typeFilter === 'career' ? 'แนะนำอาชีพ' : 'ข่าวสารและกิจกรรม';
  const banner = document.createElement('div');
  banner.className = 'reviews-tag-banner';
  banner.innerHTML = `
    <div class="container reviews-tag-banner-inner">
      <span>แสดง${label}ที่มีแท็ก <strong>${tag}</strong> (${matchCount} รายการ)</span>
      <a href="reviews.html${typeFilter === 'career' ? '#career-articles' : ''}" class="reviews-tag-banner-clear">ล้างตัวกรอง</a>
    </div>`;

  const hero = document.querySelector('.subpage-hero');
  if (hero) hero.insertAdjacentElement('afterend', banner);
  else document.querySelector('main')?.prepend(banner);

  if (typeFilter === 'career') {
    document.getElementById('career-articles')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  hideEmptyTagSections();
}

function hideEmptyTagSections() {
  const sections = [
    { parent: '#newsTrack', section: '.news-highlight' },
    { parent: '.news-cards-grid', section: '.portfolio-section' },
    { parent: '.career-articles-grid', section: '.career-section' },
  ];

  sections.forEach(({ parent, section }) => {
    const container = document.querySelector(parent);
    const wrapper = container?.closest(section);
    if (!container || !wrapper) return;
    const cards = container.querySelectorAll('a[href*="reviews-detail.html"]');
    const hasVisible = [...cards].some((c) => c.style.display !== 'none');
    wrapper.style.display = hasVisible ? '' : 'none';
  });
}

function initNewsSlider() {
  const track = document.getElementById('newsTrack');
  const dotsContainer = document.getElementById('newsDots');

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
      dot.setAttribute('aria-label', `ไปข่าวหน้า ${i + 1}`);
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
