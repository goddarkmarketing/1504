document.addEventListener('DOMContentLoaded', () => {
  initNewsSlider();
  initTagFilter();
});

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
