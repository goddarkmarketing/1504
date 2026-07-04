document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons({
    attrs: {
      'stroke-width': 1.75
    }
  });

  initMobileNav();
  initTestimonialsSlider();
  initArticleVideos();
  initCategoryTabs();
  initSidebarFilters();
  initMegaMenu();
});

function initMobileNav() {
  const toggle = document.getElementById('mobileToggle');
  const nav = document.getElementById('mainNav');

  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    nav.classList.toggle('open');
    const isOpen = nav.classList.contains('open');
    toggle.innerHTML = isOpen
      ? '<i data-lucide="x"></i>'
      : '<i data-lucide="menu"></i>';
    lucide.createIcons();
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.innerHTML = '<i data-lucide="menu"></i>';
      lucide.createIcons();
    });
  });
}

function initTestimonialsSlider() {
  const track = document.getElementById('testimonialsTrack');
  const dotsContainer = document.getElementById('testimonialsDots');

  if (!track || !dotsContainer) return;

  const cards = track.querySelectorAll('.testimonial-card');
  let currentIndex = 0;
  let slidesPerView = getSlidesPerView();
  let totalSlides = Math.max(1, cards.length - slidesPerView + 1);

  function getSlidesPerView() {
    if (window.innerWidth <= 768) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function createDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label', `ไปรีวิวหน้า ${i + 1}`);
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => goToSlide(i));
      dotsContainer.appendChild(dot);
    }
  }

  function updateSlider() {
    const gap = 16;
    const cardWidth = cards[0].offsetWidth + gap;
    const offset = currentIndex * cardWidth;
    track.style.transform = `translateX(-${offset}px)`;

    dotsContainer.querySelectorAll('button').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = index;
    if (currentIndex < 0) currentIndex = totalSlides - 1;
    if (currentIndex >= totalSlides) currentIndex = 0;
    updateSlider();
  }

  createDots();
  updateSlider();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const newSlidesPerView = getSlidesPerView();
      if (newSlidesPerView !== slidesPerView) {
        slidesPerView = newSlidesPerView;
        totalSlides = Math.max(1, cards.length - slidesPerView + 1);
        currentIndex = 0;
        createDots();
        updateSlider();
      }
    }, 200);
  });

  let autoplay = setInterval(() => goToSlide(currentIndex + 1), 5000);

  track.closest('.testimonials-slider').addEventListener('mouseenter', () => {
    clearInterval(autoplay);
  });

  track.closest('.testimonials-slider').addEventListener('mouseleave', () => {
    autoplay = setInterval(() => goToSlide(currentIndex + 1), 5000);
  });
}

function initArticleVideos() {
  document.querySelectorAll('.articles-video-card').forEach((card) => {
    const video = card.querySelector('.articles-video-media');
    const playBtn = card.querySelector('.articles-video-play');
    if (!video || !playBtn) return;

    playBtn.addEventListener('click', () => {
      if (video.paused) {
        video.muted = false;
        video.play();
        card.classList.add('is-playing');
      } else {
        video.pause();
        card.classList.remove('is-playing');
      }
    });

    video.addEventListener('ended', () => {
      card.classList.remove('is-playing');
      video.muted = true;
    });
  });
}

function initCategoryTabs() {
  const tabs = document.querySelectorAll('.category-tab');
  if (!tabs.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const target = document.getElementById(tab.dataset.target);
      if (target) {
        const headerH = document.querySelector('header')?.offsetHeight || 64;
        const navH = document.querySelector('.category-nav-section')?.offsetHeight || 80;
        const y = target.getBoundingClientRect().top + window.scrollY - headerH - navH;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });
  });

  const sections = Array.from(tabs).map(t => document.getElementById(t.dataset.target)).filter(Boolean);
  if (!sections.length) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const offset = window.scrollY + 200;
      let current = sections[0];
      sections.forEach(s => { if (s.offsetTop <= offset) current = s; });
      tabs.forEach(t => {
        t.classList.toggle('active', t.dataset.target === current.id);
      });
      ticking = false;
    });
  });
}

function initSidebarFilters() {
  document.querySelectorAll('.sidebar-filter-list').forEach(list => {
    const filters = list.querySelectorAll('.sidebar-filter');
    const section = list.closest('.products-layout');
    if (!section) return;
    const cards = section.querySelectorAll('.life-product-card[data-category]');

    filters.forEach(filter => {
      filter.addEventListener('click', (e) => {
        e.preventDefault();
        list.querySelectorAll('.sidebar-filter').forEach(f => f.classList.remove('active'));
        filter.classList.add('active');
        const val = filter.dataset.filter;
        cards.forEach(card => {
          if (val === 'all' || card.dataset.category === val) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  });
}

function initMegaMenu() {
  const trigger = document.querySelector('.mega-menu-trigger');
  const menu = document.querySelector('.mega-menu');
  const toggle = document.querySelector('.mega-menu-toggle');
  const closeBtn = document.querySelector('.mega-close');
  if (!trigger || !menu || !toggle) return;

  function openMenu() {
    menu.classList.add('open');
  }

  function closeMenu() {
    menu.classList.remove('open');
  }

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    menu.classList.contains('open') ? closeMenu() : openMenu();
  });

  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  menu.addEventListener('click', (e) => {
    if (e.target === menu) closeMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !trigger.contains(e.target)) {
      closeMenu();
    }
  });

  const cats = document.querySelectorAll('.mega-cat[data-panel]');
  cats.forEach(cat => {
    cat.addEventListener('mouseenter', () => {
      const panelId = cat.dataset.panel;
      if (!panelId) return;
      cats.forEach(c => c.classList.remove('active'));
      cat.classList.add('active');
      document.querySelectorAll('.mega-panel').forEach(p => p.classList.remove('active'));
      const target = document.getElementById(panelId);
      if (target) target.classList.add('active');
    });

    cat.addEventListener('click', (e) => {
      if (cat.dataset.panel) e.preventDefault();
      closeMenu();
    });
  });

  menu.querySelectorAll('.mega-col a, .mega-panel-header a').forEach(link => {
    link.addEventListener('click', closeMenu);
  });
}
