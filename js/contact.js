document.addEventListener('DOMContentLoaded', async () => {
  await hydrateContactsFromCms();
  if (typeof window.hydrateCmsForms === 'function') {
    await window.hydrateCmsForms();
  }

  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const formData = new FormData(form);
    const name = formData.get('name');
    const phone = formData.get('phone');

    if (!name || !phone) {
      alert('กรุณากรอกชื่อ-นามสกุล และเบอร์โทรศัพท์');
      return;
    }

    form.style.display = 'none';
    const success = document.getElementById('formSuccess');
    if (success) success.classList.add('show');
  });
});

async function hydrateContactsFromCms() {
  if (!window.CmsApi || !window.CMS_ENABLED) return false;

  const [contacts, settings] = await Promise.all([
    CmsApi.getContacts(),
    CmsApi.getSettings(),
  ]);

  if (!Array.isArray(contacts) || !contacts.length) return false;

  const map = Object.fromEntries(contacts.map((c) => [c.key, c]));

  document.querySelectorAll('[data-cms-contact]').forEach((el) => {
    const key = el.getAttribute('data-cms-contact');
    const item = map[key];
    if (!item) return;

    const value = item.value;
    if (el.tagName === 'A') {
      if (key === 'phone') el.href = 'tel:' + value.replace(/[^\d+]/g, '');
      else if (key === 'email') el.href = 'mailto:' + value;
      else if (key === 'line' || key === 'line_url') {
        el.href = value.startsWith('http') ? value : `https://line.me/ti/p/${value.replace(/^@/, '@')}`;
      } else if (key === 'facebook' || key === 'facebook_url') {
        el.href = value;
      }
    }

    const handle = el.querySelector('.social-card-handle, [data-cms-contact-value]');
    if (handle) handle.textContent = item.label ? value : value;
    else if (!el.querySelector('*')) el.textContent = value;
  });

  if (settings) {
    if (settings.line_url) {
      document.querySelectorAll('[data-cms-setting="line_url"]').forEach((el) => {
        if (el.tagName === 'A') el.href = String(settings.line_url);
      });
    }
    if (settings.facebook_url) {
      document.querySelectorAll('[data-cms-setting="facebook_url"]').forEach((el) => {
        if (el.tagName === 'A') el.href = String(settings.facebook_url);
      });
    }
    if (settings.site_name) {
      document.querySelectorAll('[data-cms-setting="site_name"]').forEach((el) => {
        el.textContent = String(settings.site_name);
      });
    }
  }

  if (typeof lucide !== 'undefined') lucide.createIcons();
  return true;
}
