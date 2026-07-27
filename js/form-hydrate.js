/**
 * Hydrate public lead forms (consult / contact / quote) from CMS.
 */
(function (global) {
  function text(el, value) {
    if (!el || value == null) return;
    el.textContent = String(value);
  }

  function setAttr(el, name, value) {
    if (!el) return;
    if (value == null || value === '') el.removeAttribute(name);
    else el.setAttribute(name, String(value));
  }

  function fieldByName(root, name) {
    if (!root || !name) return null;
    return (
      root.querySelector('[name="' + name + '"]') ||
      root.querySelector('#' + name) ||
      root.querySelector('#consult' + name.charAt(0).toUpperCase() + name.slice(1))
    );
  }

  function groupOf(input) {
    if (!input) return null;
    return input.closest('.form-group') || input.parentElement;
  }

  function applyFields(root, fields) {
    if (!root || !Array.isArray(fields)) return;
    fields.forEach(function (field) {
      var input = fieldByName(root, field.name);
      if (!input) return;
      var group = groupOf(input);
      if (field.enabled === false) {
        if (group) group.style.display = 'none';
        return;
      }
      if (group) group.style.display = '';
      var label = group ? group.querySelector('label') : null;
      if (label && field.label) text(label, field.label);
      if (field.placeholder != null) setAttr(input, 'placeholder', field.placeholder);
      if (field.required) setAttr(input, 'required', 'required');
      else input.removeAttribute('required');
    });
  }

  function applyInsuranceSelect(select, options, placeholder) {
    if (!select || !Array.isArray(options)) return;
    var current = select.value;
    select.innerHTML = '';
    var empty = document.createElement('option');
    empty.value = '';
    empty.textContent = placeholder || 'เลือกประเภทประกัน';
    select.appendChild(empty);
    options.forEach(function (opt) {
      var o = document.createElement('option');
      o.value = opt.value;
      o.textContent = opt.label;
      select.appendChild(o);
    });
    if (current && options.some(function (o) { return o.value === current; })) {
      select.value = current;
    }
  }

  function applyConsultOrContact(root, cfg, titleSel, successSel) {
    if (!root || !cfg) return;
    var card = root.closest('.contact-form-card') || root.parentElement;
    if (titleSel) {
      var titleEl = typeof titleSel === 'string' ? document.querySelector(titleSel) : titleSel;
      if (titleEl && cfg.title) text(titleEl, cfg.title);
    } else if (card) {
      var h3 = card.querySelector('.contact-form-header h3, h3');
      if (h3 && cfg.title) text(h3, cfg.title);
    }

    applyFields(root, cfg.fields);
    var insuranceField = (cfg.fields || []).find(function (f) { return f.name === 'insurance'; });
    var select = root.querySelector('[name="insurance"]');
    applyInsuranceSelect(
      select,
      cfg.insuranceOptions,
      insuranceField && insuranceField.placeholder
    );

    var submit = root.querySelector('button[type="submit"], .btn-submit');
    if (submit && cfg.submitLabel) {
      var icon = submit.querySelector('i, svg');
      submit.innerHTML = '';
      if (icon) submit.appendChild(icon.cloneNode(true));
      submit.appendChild(document.createTextNode(' ' + cfg.submitLabel));
    }

    var success =
      (typeof successSel === 'string' ? document.querySelector(successSel) : successSel) ||
      (card && card.querySelector('.form-success'));
    if (success && cfg.successMessage) {
      var p = success.querySelector('p');
      if (p) text(p, cfg.successMessage);
      else text(success, cfg.successMessage);
    }
  }

  function applyQuoteForm(form, cfg) {
    if (!form || !cfg) return;
    var card = form.closest('.quote-form-card') || form.parentElement;
    if (card) {
      var h3 = card.querySelector('.quote-form-card-header h3, h3');
      var sub = card.querySelector('.quote-form-card-header p');
      if (h3 && cfg.title) text(h3, cfg.title);
      if (sub && cfg.subtitle != null) text(sub, cfg.subtitle);
    }

    var plansLabel = form.querySelector('.quote-label');
    if (plansLabel && cfg.plansLabel) text(plansLabel, cfg.plansLabel);

    var grid = form.querySelector('.quote-plan-grid');
    if (grid && Array.isArray(cfg.planOptions) && cfg.planOptions.length) {
      grid.innerHTML = cfg.planOptions
        .map(function (opt) {
          var icon = opt.icon || 'shield';
          return (
            '<label class="quote-plan-option">' +
            '<input type="checkbox" name="plan" value="' +
            String(opt.value).replace(/"/g, '&quot;') +
            '">' +
            '<span><i data-lucide="' +
            String(icon).replace(/"/g, '') +
            '"></i> ' +
            String(opt.label)
              .replace(/&/g, '&amp;')
              .replace(/</g, '&lt;')
              .replace(/>/g, '&gt;') +
            '</span></label>'
          );
        })
        .join('');
    }

    // Quote form inputs often lack name attrs — match by label order / placeholders
    var groups = form.querySelectorAll('.form-group');
    (cfg.fields || []).forEach(function (field, index) {
      var group = null;
      if (field.name === 'name') group = groups[0] || null;
      else if (field.name === 'phone') group = groups[1] || null;
      else if (field.name === 'line') group = groups[2] || null;
      else if (field.name === 'details') group = groups[3] || null;
      if (!group && groups[index]) group = groups[index];
      if (!group) return;
      if (field.enabled === false) {
        group.style.display = 'none';
        return;
      }
      group.style.display = '';
      var label = group.querySelector('label');
      var input = group.querySelector('input, textarea');
      if (label && field.label) text(label, field.label);
      if (input && field.placeholder != null) setAttr(input, 'placeholder', field.placeholder);
      if (input) {
        if (field.required) setAttr(input, 'required', 'required');
        else input.removeAttribute('required');
        if (!input.getAttribute('name')) setAttr(input, 'name', field.name);
      }
    });

    var submit = form.querySelector('button[type="submit"], .btn-submit');
    if (submit && cfg.submitLabel) {
      var icon = submit.querySelector('i, svg');
      submit.innerHTML = '';
      if (icon) submit.appendChild(icon.cloneNode(true));
      submit.appendChild(document.createTextNode(' ' + cfg.submitLabel));
    }
  }

  async function hydrateAllForms() {
    if (!global.CmsApi || !global.CMS_ENABLED || typeof global.CmsApi.getForms !== 'function') {
      return false;
    }
    var forms = await global.CmsApi.getForms();
    if (!forms || typeof forms !== 'object') return false;

    if (forms.consult) {
      var consultForm = document.getElementById('consultModalForm');
      applyConsultOrContact(
        consultForm,
        forms.consult,
        '#consultModalTitle',
        '#consultFormSuccess'
      );
    }

    if (forms.contact) {
      applyConsultOrContact(
        document.getElementById('contactForm'),
        forms.contact,
        null,
        '#formSuccess'
      );
    }

    if (forms.quote) {
      document.querySelectorAll('form.quote-form').forEach(function (form) {
        applyQuoteForm(form, forms.quote);
      });
    }

    if (typeof lucide !== 'undefined') {
      try {
        lucide.createIcons();
      } catch (e) {}
    }
    return true;
  }

  global.hydrateCmsForms = hydrateAllForms;
})(typeof window !== 'undefined' ? window : globalThis);
