document.addEventListener('DOMContentLoaded', async () => {
  await hydratePlansFromCms();
  if (typeof lucide !== 'undefined') lucide.createIcons();
  if (typeof window.initProductCards === 'function') {
    await window.initProductCards();
  }
});

async function hydratePlansFromCms() {
  if (!window.CmsApi || !window.CMS_ENABLED) return false;

  const plans = await CmsApi.getPlans();
  // CMS responded: always replace static markup (even when empty / unpublished)
  if (!Array.isArray(plans)) return false;

  const lifeGrid = document.querySelector('#life-insurance .life-cards-grid');
  const nonlifeGrid = document.querySelector('#nonlife-insurance .life-cards-grid');

  const life = plans.filter((p) => p.group === 'LIFE');
  const nonlife = plans.filter((p) => p.group === 'NONLIFE');

  if (lifeGrid) {
    lifeGrid.innerHTML = life.length
      ? life.map(renderPlanCard).join('')
      : '<p class="cms-empty-note" style="grid-column:1/-1;padding:1rem;color:#64748b">ยังไม่มีแผนประกันชีวิตที่เผยแพร่</p>';
  }
  if (nonlifeGrid) {
    // Keep the "อื่นๆ / ติดต่อเรา" card if present in original markup style
    nonlifeGrid.innerHTML =
      (nonlife.length ? nonlife.map(renderPlanCard).join('') : '') + renderOtherCard();
  }

  return true;
}

function renderPlanCard(plan) {
  const href = escapeAttr(plan.pageUrl || `plan-${plan.slug}.html`);
  const img = escapeAttr(CmsApi.mediaUrl(plan.imageUrl) || 'assets/images/logo.jpg');
  const color = escapeAttr(plan.tagColor || '#0B2E59');
  const tag = escapeHtml(plan.tagLabel || plan.categoryKey || 'แผนประกัน');
  const title = escapeHtml(plan.title);
  const excerpt = escapeHtml(plan.excerpt || '');
  const cat = escapeAttr(plan.categoryKey || 'other');

  return `<a href="${href}" class="life-product-card" data-category="${cat}" data-plan-slug="${escapeAttr(plan.slug)}">
    <div class="life-product-img">
      <img src="${img}" alt="${title}">
    </div>
    <div class="life-product-body">
      <span class="life-product-tag" style="--tag-color: ${color}">${tag}</span>
      <h3>${title}</h3>
      <p>${excerpt}</p>
      <span class="life-product-link">รายละเอียด <i data-lucide="arrow-right"></i></span>
    </div>
  </a>`;
}

function renderOtherCard() {
  return `<a href="contact.html" class="life-product-card" data-category="other">
    <div class="life-product-img" style="display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#F0F7FF,#e8f0fe)">
      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--navy)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.4"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
    </div>
    <div class="life-product-body">
      <span class="life-product-tag" style="--tag-color: #7f8c8d">อื่นๆ</span>
      <h3>ประกันภัยอื่นๆ</h3>
      <p>หากยังไม่แน่ใจว่าควรเลือกแบบไหน ทีมงานช่วยคัดตัวเลือกที่เหมาะสมให้คุณ</p>
      <span class="life-product-link">ติดต่อเรา <i data-lucide="arrow-right"></i></span>
    </div>
  </a>`;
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
