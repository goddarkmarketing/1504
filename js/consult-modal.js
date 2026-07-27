const CONSULT_MODAL_HTML = `
  <div id="consultModal" class="consult-modal" hidden aria-hidden="true">
    <div class="consult-modal-overlay" data-consult-close></div>
    <div class="consult-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="consultModalTitle">
      <button type="button" class="consult-modal-close" data-consult-close aria-label="ปิด">
        <i data-lucide="x"></i>
      </button>
      <div class="contact-form-card">
        <div class="contact-form-header">
          <i data-lucide="calendar-check"></i>
          <h3 id="consultModalTitle">นัดหมายรับคำปรึกษาฟรี</h3>
        </div>
        <form class="contact-form" id="consultModalForm">
          <div class="form-row">
            <div class="form-group">
              <label for="consultName">ชื่อ - นามสกุล</label>
              <input type="text" id="consultName" name="name" placeholder="กรอกชื่อ-นามสกุล" required>
            </div>
            <div class="form-group">
              <label for="consultPhone">เบอร์โทรศัพท์</label>
              <input type="tel" id="consultPhone" name="phone" placeholder="08X-XXX-XXXX" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="consultEmail">อีเมล</label>
              <input type="email" id="consultEmail" name="email" placeholder="example@email.com">
            </div>
            <div class="form-group">
              <label for="consultInsurance">ประเภทประกันที่สนใจ</label>
              <select id="consultInsurance" name="insurance">
                <option value="">เลือกประเภทประกัน</option>
                <option value="life">ประกันชีวิต</option>
                <option value="health">ประกันสุขภาพ</option>
                <option value="car">ประกันรถยนต์</option>
                <option value="home">ประกันบ้าน</option>
                <option value="savings">ออมทรัพย์</option>
                <option value="other">อื่น ๆ</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label for="consultDetails">รายละเอียดเพิ่มเติม (ถ้ามี)</label>
            <textarea id="consultDetails" name="details" placeholder="บอกความต้องการของคุณ..."></textarea>
          </div>
          <button type="submit" class="btn btn-accent btn-submit">
            <i data-lucide="send"></i>
            ส่งข้อมูล
          </button>
        </form>
        <div class="form-success" id="consultFormSuccess">
          <i data-lucide="check-circle"></i>
          <p>ส่งข้อมูลเรียบร้อยแล้ว เราจะติดต่อกลับโดยเร็วที่สุด</p>
        </div>
      </div>
    </div>
  </div>
`;

function initConsultModal() {
  if (!document.getElementById('consultModal')) {
    document.body.insertAdjacentHTML('beforeend', CONSULT_MODAL_HTML);
  }

  const modal = document.getElementById('consultModal');
  const form = document.getElementById('consultModalForm');
  const success = document.getElementById('consultFormSuccess');
  if (!modal || !form) return;

  const openTriggers = document.querySelectorAll('[data-consult-modal]');
  if (!openTriggers.length) return;

  const closeTriggers = modal.querySelectorAll('[data-consult-close]');
  let activeDefaultInsurance = modal.dataset.defaultInsurance || '';

  function openModal() {
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    if (typeof lucide !== 'undefined') lucide.createIcons();
    const firstInput = form.querySelector('input, select, textarea');
    if (firstInput) firstInput.focus();
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.hidden = true;
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function resetForm() {
    form.reset();
    form.style.display = '';
    if (success) success.classList.remove('show');
    const insurance = form.querySelector('[name="insurance"]');
    if (insurance && activeDefaultInsurance) {
      insurance.value = activeDefaultInsurance;
    }
  }

  openTriggers.forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      activeDefaultInsurance = trigger.dataset.defaultInsurance || modal.dataset.defaultInsurance || '';
      resetForm();
      openModal();
    });
  });

  closeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) {
      closeModal();
    }
  });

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
    if (success) success.classList.add('show');
    if (typeof lucide !== 'undefined') lucide.createIcons();
  });

  if (typeof window.hydrateCmsForms === 'function') {
    window.hydrateCmsForms();
  }
}
