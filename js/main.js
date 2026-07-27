document.addEventListener('DOMContentLoaded', () => {
  lucide.createIcons({
    attrs: {
      'stroke-width': 1.75
    }
  });

  if (typeof initProductCards === 'function') initProductCards();
  initMobileNav();
  initTestimonialsSlider();
  initArticleVideos();
  initCategoryTabs();
  initSidebarFilters();
  initMegaMenu();
  initConsultModal();
  if (typeof hydrateCmsForms === 'function') hydrateCmsForms();
  if (typeof trackPlanPageView === 'function') trackPlanPageView();
  if (typeof trackContentPageView === 'function') trackContentPageView();
  if (typeof initArticleShare === 'function') initArticleShare();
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

function applySidebarFilter(sectionEl, filterVal) {
  if (!sectionEl || !filterVal) return;
  const list = sectionEl.querySelector('.sidebar-filter-list');
  if (!list) return;
  const filters = list.querySelectorAll('.sidebar-filter');
  const cards = sectionEl.querySelectorAll('.life-product-card[data-category]');
  filters.forEach(f => f.classList.toggle('active', f.dataset.filter === filterVal));
  cards.forEach(card => {
    card.style.display = (filterVal === 'all' || card.dataset.category === filterVal) ? '' : 'none';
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
        applySidebarFilter(target, tab.dataset.filter);
        const headerH = document.querySelector('header')?.offsetHeight || 64;
        const navH = document.querySelector('.category-nav-section')?.offsetHeight || 80;
        const y = target.getBoundingClientRect().top + window.scrollY - headerH - navH;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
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
  if (!trigger || !menu || !toggle) return;

  function openMenu() {
    menu.classList.add('open');
    toggle.setAttribute('aria-expanded', 'true');
  }

  function closeMenu() {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }

  toggle.setAttribute('aria-haspopup', 'true');
  toggle.setAttribute('aria-expanded', 'false');

  toggle.addEventListener('click', (e) => {
    e.preventDefault();
    menu.classList.contains('open') ? closeMenu() : openMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  document.addEventListener('click', (e) => {
    if (menu.classList.contains('open') && !trigger.contains(e.target)) {
      closeMenu();
    }
  });

  function activatePrimary(panelId, item) {
    menu.querySelectorAll('.mega-flyout-primary .mega-flyout-item[data-panel]').forEach((el) => {
      el.classList.toggle('active', el === item);
    });
    menu.querySelectorAll('.mega-flyout-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === panelId);
    });
    const panel = document.getElementById(panelId);
    if (!panel) return;
    const firstSecondary = panel.querySelector('.mega-flyout-secondary .mega-flyout-item[data-subpanel]');
    if (firstSecondary) activateSecondary(firstSecondary.dataset.subpanel, firstSecondary, panel);
  }

  function activateSecondary(subpanelId, item, panelEl) {
    const panel = panelEl || item?.closest('.mega-flyout-panel');
    if (!panel) return;
    panel.querySelectorAll('.mega-flyout-secondary .mega-flyout-item[data-subpanel]').forEach((el) => {
      el.classList.toggle('active', el === item);
    });
    panel.querySelectorAll('.mega-flyout-tertiary').forEach((list) => {
      list.classList.toggle('active', list.id === subpanelId);
    });
  }

  menu.querySelectorAll('.mega-flyout-primary .mega-flyout-item[data-panel]').forEach((item) => {
    item.addEventListener('mouseenter', () => activatePrimary(item.dataset.panel, item));
    item.addEventListener('click', (e) => {
      e.preventDefault();
      activatePrimary(item.dataset.panel, item);
    });
  });

  menu.querySelectorAll('.mega-flyout-secondary .mega-flyout-item[data-subpanel]').forEach((item) => {
    item.addEventListener('mouseenter', () => activateSecondary(item.dataset.subpanel, item));
    item.addEventListener('click', (e) => {
      e.preventDefault();
      activateSecondary(item.dataset.subpanel, item);
    });
  });

  menu.querySelectorAll('.mega-flyout-tertiary a, .mega-flyout-all, .mega-flyout-item--link').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });
}
