/**
 * Hydrate plan-*.html detail pages from CMS Public API.
 * Falls back to static HTML when CMS is offline or plan not found.
 */
(function () {
  function fileName() {
    try {
      return decodeURIComponent(location.pathname.split('/').pop() || '');
    } catch {
      return '';
    }
  }

  function slugFromFile(file) {
    if (!file) return '';
    if (file === 'plan-detail.html') return 'life';
    var m = file.match(/^plan-(.+)\.html$/i);
    return m ? m[1] : '';
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function text(value) {
    return value == null ? '' : String(value);
  }

  function escapeHtml(value) {
    return text(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  async function resolvePlan() {
    if (!window.CmsApi || !window.CMS_ENABLED) return null;

    var params = new URLSearchParams(location.search);
    var slugParam = params.get('slug') || params.get('id');
    if (slugParam) {
      var byQuery = await CmsApi.getPlan(slugParam);
      if (byQuery && byQuery.slug) return byQuery;
    }

    var file = fileName();
    var slug = slugFromFile(file);

    var bySlug = slug ? await CmsApi.getPlan(slug) : null;
    if (bySlug && bySlug.slug) return bySlug;

    var list = await CmsApi.getPlans();
    if (!Array.isArray(list) || !list.length) return null;

    return (
      list.find(function (p) {
        return p.pageUrl === file || p.pageUrl === '/' + file;
      }) ||
      list.find(function (p) {
        return p.slug === slug;
      }) ||
      null
    );
  }

  function applyHero(plan) {
    var img = document.querySelector('.plan-hero-img img');
    var tag = document.querySelector('.plan-tag');
    var title = document.querySelector('.plan-hero-info h1');
    var desc = document.querySelector('.plan-hero-desc');
    var crumb = document.querySelector('.breadcrumb-current');

    if (title) title.textContent = plan.title;
    if (desc) desc.textContent = plan.excerpt || '';
    if (crumb) crumb.textContent = plan.title;
    if (tag) {
      if (plan.tagLabel) tag.textContent = plan.tagLabel;
      if (plan.tagColor) tag.style.setProperty('--tag-color', plan.tagColor);
    }
    if (img) {
      var src = CmsApi.mediaUrl(plan.imageUrl);
      if (src) {
        img.src = src;
        img.alt = plan.title;
      }
    }

    document.title = (plan.metaTitle || plan.title) + ' | KAE Wealth & Insurance Center';
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && (plan.metaDescription || plan.excerpt)) {
      metaDesc.setAttribute('content', plan.metaDescription || plan.excerpt);
    }

    if (plan.consultType) {
      document.querySelectorAll('[data-consult-modal]').forEach(function (el) {
        el.setAttribute('data-default-insurance', plan.consultType);
      });
    }
  }

  function applyStats(plan) {
    var wrap = document.querySelector('.plan-stats');
    if (!wrap) return;
    if (!Array.isArray(plan.stats)) return;
    var stats = asArray(plan.stats);
    if (!stats.length) {
      wrap.innerHTML = '';
      return;
    }
    wrap.innerHTML = stats
      .map(function (s) {
        return (
          '<div class="plan-stat">' +
          '<div class="plan-stat-num">' +
          escapeHtml(s.num || s.value || '') +
          '</div>' +
          '<div class="plan-stat-label">' +
          escapeHtml(s.label || '') +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function applyHighlights(plan) {
    var grid = document.querySelector('.plan-highlights-grid');
    if (!grid) return;
    if (!Array.isArray(plan.highlights)) return;
    var items = asArray(plan.highlights);
    if (!items.length) {
      grid.innerHTML = '';
      return;
    }
    grid.innerHTML = items
      .map(function (h) {
        var icon = escapeHtml(h.icon || 'shield-check');
        return (
          '<div class="plan-highlight">' +
          '<div class="plan-highlight-icon"><i data-lucide="' +
          icon +
          '"></i></div>' +
          '<h4>' +
          escapeHtml(h.title || '') +
          '</h4>' +
          '<p>' +
          escapeHtml(h.body || h.description || '') +
          '</p>' +
          '</div>'
        );
      })
      .join('');
  }

  function applyPlanInfo(plan) {
    var tbody = document.querySelector('.plan-info-table tbody');
    if (!tbody) return;
    if (!Array.isArray(plan.planInfo)) return;
    var rows = asArray(plan.planInfo);
    if (!rows.length) {
      tbody.innerHTML = '';
      return;
    }
    tbody.innerHTML = rows
      .map(function (r) {
        return (
          '<tr><td class="plan-info-label">' +
          escapeHtml(r.label || r.key || '') +
          '</td><td>' +
          escapeHtml(r.value || '') +
          '</td></tr>'
        );
      })
      .join('');
  }

  function applySuitable(plan) {
    var list = document.querySelector('.plan-suitable-list');
    if (!list) return;
    if (!Array.isArray(plan.suitable)) return;
    var items = asArray(plan.suitable);
    if (!items.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = items
      .map(function (item) {
        var title = '';
        var body = '';
        if (typeof item === 'string') {
          title = item;
        } else {
          title = item.title || item.text || item.label || '';
          body = item.body || item.description || '';
        }
        return (
          '<div class="plan-suitable-item">' +
          '<i data-lucide="check-circle-2"></i>' +
          '<div><h4>' +
          escapeHtml(title) +
          '</h4>' +
          (body ? '<p>' + escapeHtml(body) + '</p>' : '') +
          '</div></div>'
        );
      })
      .join('');
  }

  function applyFaq(plan) {
    var list = document.querySelector('.plan-faq-list');
    if (!list) return;
    if (!Array.isArray(plan.faq)) return;
    var items = asArray(plan.faq);
    if (!items.length) {
      list.innerHTML = '';
      return;
    }
    list.innerHTML = items
      .map(function (f) {
        return (
          '<details class="plan-faq-item">' +
          '<summary>' +
          escapeHtml(f.q || f.question || '') +
          '</summary>' +
          '<div class="plan-faq-answer"><p>' +
          escapeHtml(f.a || f.answer || '') +
          '</p></div></details>'
        );
      })
      .join('');
  }

  function applyCta(plan) {
    var root = document.querySelector('.plan-cta-inner');
    if (!root) return;
    var cta = plan.cta && typeof plan.cta === 'object' ? plan.cta : null;
    if (!cta) return;

    var titleEl = root.querySelector('h3');
    var bodyEl = root.querySelector('p');
    var primary = root.querySelector('.btn-accent');
    var line = root.querySelector('a.btn-line');

    if (titleEl && cta.title) titleEl.textContent = cta.title;
    if (bodyEl && cta.body) bodyEl.textContent = cta.body;
    if (primary && cta.primaryLabel) primary.textContent = cta.primaryLabel;
    if (line) {
      if (cta.lineUrl) {
        line.setAttribute('href', cta.lineUrl);
        line.setAttribute('target', '_blank');
        line.setAttribute('rel', 'noopener');
      }
      if (cta.lineLabel) {
        var svg = line.querySelector('svg');
        line.textContent = '';
        if (svg) line.appendChild(svg);
        line.appendChild(document.createTextNode(' ' + cta.lineLabel));
      }
    }
  }


  var livePreviewActive = false;

  function applyPlan(plan) {
    applyHero(plan);
    applyStats(plan);
    applyHighlights(plan);
    applyPlanInfo(plan);
    applySuitable(plan);
    applyFaq(plan);
    applyCta(plan);
    if (typeof lucide !== 'undefined') {
      try { lucide.createIcons(); } catch (e) {}
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var plan = await resolvePlan();
    if (!plan) return;
    // In CMS preview, wait briefly so parent can push the live draft first
    if (location.search.indexOf('cms_preview=1') !== -1) {
      await new Promise(function (r) { setTimeout(r, 150); });
      if (livePreviewActive) return;
    }
    applyPlan(plan);
  });

  window.addEventListener('message', function (event) {
    if (event.data && event.data.type === 'CMS_PREVIEW_PLAN' && event.data.plan) {
      livePreviewActive = true;
      applyPlan(event.data.plan);
    }
  });
})();