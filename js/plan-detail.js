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

    // Match by HTML filename (e.g. plan-detail.html / plan-health.html)
    if (file) {
      var byFile = await CmsApi.getPlan(file);
      if (byFile && byFile.slug) return byFile;
    }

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

  function rewriteCmsMedia(html) {
    var out = text(html);
    if (window.CmsApi && typeof CmsApi.mediaUrl === 'function') {
      out = out.replace(
        /(<img[^>]+src=["'])([^"']+)(["'])/gi,
        function (_m, pre, src, post) {
          return pre + CmsApi.mediaUrl(src) + post;
        }
      );
    }
    return out;
  }

  var lastSectionNav = undefined;
  var isCmsPreview = location.search.indexOf('cms_preview=1') !== -1;

  function applySectionNav(plan) {
    if (plan.sectionNav !== undefined) {
      lastSectionNav = plan.sectionNav;
    } else if (lastSectionNav === undefined) {
      return;
    }

    var source =
      plan.sectionNav !== undefined ? plan.sectionNav : lastSectionNav;

    var defaults = {
      overview: { label: 'ภาพรวม', visible: true },
      highlights: { label: 'จุดเด่น', visible: true },
      planInfo: { label: 'ข้อมูลแผน', visible: true },
      suitable: { label: 'เหมาะกับใคร', visible: true },
      faq: { label: 'คำถามที่พบบ่อย', visible: true },
      cta: { label: 'สนใจแผนนี้', visible: true },
    };

    var raw =
      source && typeof source === 'object' && !Array.isArray(source)
        ? source
        : {};

    Object.keys(defaults).forEach(function (key) {
      var fallback = defaults[key];
      var item = raw[key] && typeof raw[key] === 'object' ? raw[key] : {};
      var label = text(item.label).trim() || fallback.label;
      var visible = item.visible === false ? false : true;

      if (key === 'cta') {
        var cta = document.querySelector('.plan-cta');
        if (!cta) return;
        cta.classList.toggle('is-section-hidden', !visible);
        if (isCmsPreview) {
          cta.style.display = '';
        } else {
          cta.style.display = visible ? '' : 'none';
        }
        cta.setAttribute('aria-hidden', visible ? 'false' : 'true');
        return;
      }

      var domId = key === 'planInfo' ? 'plan-info' : key;
      var link = document.querySelector(
        '.plan-sidebar-link[data-section="' + domId + '"]'
      );
      if (link) {
        link.textContent = label;
        link.classList.toggle('is-nav-hidden', !visible);
        // In CMS preview keep faded label; on public site hide the link
        if (isCmsPreview) {
          link.style.display = '';
        } else {
          link.style.display = visible ? '' : 'none';
        }
        link.setAttribute('aria-hidden', visible ? 'false' : 'true');
        if (!visible) link.classList.remove('active');
      }

      var section = document.getElementById(domId);
      if (section) {
        section.style.display = visible ? '' : 'none';
        section.setAttribute('aria-hidden', visible ? 'false' : 'true');
        // Sync section heading with nav label (except overview hero)
        if (key !== 'overview') {
          var heading = section.querySelector(':scope > h2');
          if (heading) heading.textContent = label;
        }
      }
    });
  }

  function applyOverviewBody(plan) {
    var el = document.getElementById('planOverviewBody');
    if (!el) return;
    var html = text(plan.overviewBody).trim();
    if (!html || html === '<p></p>') {
      el.innerHTML = '';
      el.hidden = true;
      return;
    }
    el.innerHTML = rewriteCmsMedia(html);
    el.hidden = false;
  }

  var CONTENT_BLOCK_ANCHORS = {
    overview: '.plan-hero-info',
    images: '.plan-hero-img',
    stats: '.plan-stats',
    highlights: '#highlights',
    planInfo: '#plan-info',
    suitable: '#suitable',
    faq: '#faq',
    cta: '.plan-cta',
  };

  function makeContentBlockEl(block) {
    var wrap = document.createElement('div');
    wrap.className = 'plan-content-block';
    wrap.setAttribute('data-cms-content-block', text(block.id));
    wrap.setAttribute('data-cms-content-part', text(block.part));
    wrap.setAttribute(
      'data-cms-content-position',
      block.position === 'before' ? 'before' : 'after'
    );
    wrap.innerHTML = rewriteCmsMedia(block.html || '');
    return wrap;
  }

  var lastContentBlocks = undefined;

  function applyContentBlocks(plan) {
    // Live draft may omit contentBlocks — reuse last known blocks
    if (plan.contentBlocks !== undefined) {
      lastContentBlocks = plan.contentBlocks;
    } else if (lastContentBlocks === undefined) {
      return;
    }

    var source =
      plan.contentBlocks !== undefined ? plan.contentBlocks : lastContentBlocks;

    document.querySelectorAll('[data-cms-content-block]').forEach(function (el) {
      el.remove();
    });

    var blocks = asArray(source)
      .slice()
      .filter(function (b) {
        return b && b.id && b.part && text(b.html).trim();
      })
      .sort(function (a, b) {
        var ao = typeof a.sortOrder === 'number' ? a.sortOrder : 0;
        var bo = typeof b.sortOrder === 'number' ? b.sortOrder : 0;
        if (ao !== bo) return ao - bo;
        return text(a.id).localeCompare(text(b.id));
      });

    Object.keys(CONTENT_BLOCK_ANCHORS).forEach(function (part) {
      var anchor = document.querySelector(CONTENT_BLOCK_ANCHORS[part]);
      if (!anchor || !anchor.parentNode) return;

      var before = blocks.filter(function (b) {
        return b.part === part && b.position === 'before';
      });
      var after = blocks.filter(function (b) {
        return b.part === part && (b.position === 'after' || !b.position);
      });

      before.forEach(function (block) {
        anchor.parentNode.insertBefore(makeContentBlockEl(block), anchor);
      });

      var ref = anchor;
      after.forEach(function (block) {
        var wrap = makeContentBlockEl(block);
        if (ref.nextSibling) {
          ref.parentNode.insertBefore(wrap, ref.nextSibling);
        } else {
          ref.parentNode.appendChild(wrap);
        }
        ref = wrap;
      });
    });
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
    applyOverviewBody(plan);
    applyStats(plan);
    applyHighlights(plan);
    applyPlanInfo(plan);
    applySuitable(plan);
    applyFaq(plan);
    applyCta(plan);
    applyContentBlocks(plan);
    applySectionNav(plan);
    if (typeof lucide !== 'undefined') {
      try { lucide.createIcons(); } catch (e) {}
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var plan = await resolvePlan();
    if (!plan) {
      var isPreview = location.search.indexOf('cms_preview=1') !== -1;
      // Keep page empty for live draft preview (parent posts CMS_PREVIEW_PLAN)
      if (window.CMS_ENABLED && !isPreview) {
        var hero = document.querySelector('.plan-hero-info h1');
        var desc = document.querySelector('.plan-hero-desc');
        if (hero) hero.textContent = 'ไม่พบแผนประกัน';
        if (desc) desc.textContent = 'แผนนี้อาจถูกเปลี่ยนเป็นฉบับร่าง หรือยังไม่ได้เผยแพร่';
        document.querySelectorAll(
          '.plan-stats, .plan-highlights, .plan-info, .plan-suitable, .plan-faq, .plan-cta'
        ).forEach(function (el) {
          el.style.display = 'none';
        });
      }
      return;
    }
    // In CMS preview, wait briefly so parent can push the live draft first
    if (location.search.indexOf('cms_preview=1') !== -1) {
      await new Promise(function (r) { setTimeout(r, 150); });
      if (livePreviewActive) return;
    }
    applyPlan(plan);
  });

  window.addEventListener('message', function (event) {
    if (!event.data || typeof event.data !== 'object') return;
    if (event.data.type === 'CMS_APPLY_CONTENT_BLOCKS') {
      applyContentBlocks({ contentBlocks: event.data.contentBlocks });
      return;
    }
    if (event.data.type === 'CMS_PREVIEW_PLAN' && event.data.plan) {
      livePreviewActive = true;
      applyPlan(event.data.plan);
    }
  });
})();