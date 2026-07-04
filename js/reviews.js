document.addEventListener('DOMContentLoaded', () => {
  initReviewsSlider();
});

function initReviewsSlider() {
  const track = document.getElementById('reviewsTrack');
  const dotsContainer = document.getElementById('reviewsDots');
  const prevBtn = document.getElementById('prevReview');
  const nextBtn = document.getElementById('nextReview');

  if (!track || !dotsContainer) return;

  const cards = track.querySelectorAll('.review-card');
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
      dot.setAttribute('aria-label', `ไปรีวิวหน้า ${i + 1}`);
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

  const slider = track.closest('.reviews-slider');
  let autoplay = setInterval(() => goToSlide(currentIndex + 1), 6000);

  if (slider) {
    slider.addEventListener('mouseenter', () => clearInterval(autoplay));
    slider.addEventListener('mouseleave', () => {
      autoplay = setInterval(() => goToSlide(currentIndex + 1), 6000);
    });
  }
}
