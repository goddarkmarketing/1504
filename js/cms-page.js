/**
 * Generic page-section hydrator for subpages.
 * Set data-cms-page="slug" on <body> (or window.CMS_PAGE_SLUG).
 */
(function () {
  function settings(section) {
    return section && section.settings && typeof section.settings === 'object'
      ? section.settings
      : {};
  }

  function media(path) {
    return window.CmsApi && CmsApi.mediaUrl ? CmsApi.mediaUrl(path) : path || '';
  }

  function text(el, value) {
    if (el && value != null && String(value).length) el.textContent = String(value);
  }

  function html(el, value) {
    if (el && value != null && String(value).length) el.innerHTML = String(value);
  }

  function setImg(el, url, alt) {
    if (!el || !url) return;
    el.src = media(url);
    if (alt) el.alt = alt;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function findByType(sections, type, key) {
    return sections.find(function (s) {
      if (s.type !== type) return false;
      if (!key) return true;
      return settings(s).key === key;
    });
  }

  function hydrateSubpageHero(section) {
    if (!section) return;
    var root = document.querySelector('.subpage-hero');
    if (!root) return;
    text(root.querySelector('h1'), section.title);
    text(root.querySelector('.subpage-hero-subtitle'), section.subtitle);
  }

  function hydrateCta(section) {
    if (!section) return;
    var root = document.querySelector('.services-cta-bar');
    if (!root) return;
    var st = settings(section);
    setImg(root.querySelector('.services-cta-agent img'), st.avatarUrl, st.avatarAlt);
    text(root.querySelector('.services-cta-text h2'), section.title);
    text(root.querySelector('.services-cta-text p'), section.subtitle);
    var phoneBtn = root.querySelector('.btn-secondary');
    if (phoneBtn && st.phone) {
      phoneBtn.setAttribute('href', 'tel:' + String(st.phone).replace(/[^\d+]/g, ''));
    }
    var lineBtn = root.querySelector('.btn-line');
    if (lineBtn && st.lineUrl) lineBtn.setAttribute('href', st.lineUrl);
  }

  function hydrateOnlineBuy(section) {
    if (!section) return;
    var root = document.querySelector('.online-buy-section');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.online-buy-title'), section.title);
    text(root.querySelector('.online-buy-desc'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var cards = root.querySelectorAll('.online-buy-card');
    items.forEach(function (item, i) {
      var el = cards[i];
      if (!el) return;
      if (item.href) el.setAttribute('href', item.href);
      setImg(el.querySelector('img'), item.imageUrl, item.label);
      text(el.querySelector('.online-buy-card-label'), item.label);
      text(el.querySelector('.online-buy-card-sub'), item.sub);
    });
  }

  function hydrateFaq(section) {
    if (!section) return;
    var root = document.querySelector('.faq-section');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.section-title h2'), section.title);
    text(root.querySelector('.section-title p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var list = root.querySelector('.faq-list');
    if (!list || !items.length) return;
    list.innerHTML = items
      .map(function (f) {
        return (
          '<details class="faq-item"><summary>' +
          (f.q || f.question || '') +
          '</summary><div class="faq-answer">' +
          (f.a || f.answer || '') +
          '</div></details>'
        );
      })
      .join('');
  }

  function hydrateProcessServices(section) {
    if (!section) return;
    var root = document.querySelector('#process-section, .services-process');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.section-title h2'), section.title);
    text(root.querySelector('.section-title p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var grid = root.querySelector('.services-process-steps');
    if (!grid || !items.length) return;

    grid.innerHTML = items
      .map(function (item) {
        return (
          '<div class="svc-process-step">' +
          '<div class="step-number">' +
          escapeHtml(item.step) +
          '</div>' +
          '<div class="step-icon-wrap"><i data-lucide="' +
          escapeHtml(item.icon || 'check') +
          '"></i></div>' +
          '<h4>' +
          escapeHtml(item.title) +
          '</h4>' +
          '<p>' +
          escapeHtml(item.body) +
          '</p>' +
          '</div>'
        );
      })
      .join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  function hydrateFeatureWhy(section) {
    if (!section) return;
    var root = document.querySelector('#why-choose');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.wc-label'), section.subtitle || st.label);
    if (st.titleHtml) html(root.querySelector('.why-choose-left h2'), st.titleHtml);
    else text(root.querySelector('.why-choose-left h2'), section.title);

    var bullets = Array.isArray(st.bullets) ? st.bullets : [];
    var lis = root.querySelectorAll('.wc-bullets li');
    bullets.forEach(function (b, i) {
      if (!lis[i]) return;
      var icon = lis[i].querySelector('i');
      lis[i].innerHTML = '';
      if (icon) lis[i].appendChild(icon);
      lis[i].appendChild(document.createTextNode(' ' + b));
    });

    var cards = Array.isArray(st.cards) ? st.cards : [];
    var cardEls = root.querySelectorAll('.wc-card');
    cards.forEach(function (card, i) {
      var el = cardEls[i];
      if (!el) return;
      el.classList.toggle('wc-card--active', !!card.active);
      text(el.querySelector('h4'), card.title);
      var meta = el.querySelector('.wc-card-meta');
      if (meta) {
        var icon = meta.querySelector('i');
        meta.innerHTML = '';
        if (icon) {
          if (card.icon) icon.setAttribute('data-lucide', card.icon);
          meta.appendChild(icon);
        }
        meta.appendChild(document.createTextNode(' ' + (card.meta || '')));
      }
    });

    var cta = st.cta || {};
    var ctaBtn = root.querySelector('.wc-cta-btn');
    if (ctaBtn) {
      if (cta.href) ctaBtn.setAttribute('href', cta.href);
      if (cta.label) {
        var arrow = ctaBtn.querySelector('.wc-cta-arrow');
        ctaBtn.innerHTML = '';
        ctaBtn.appendChild(document.createTextNode(cta.label + ' '));
        if (arrow) ctaBtn.appendChild(arrow);
      }
    }
  }

  function hydrateQuoteForm(section) {
    if (!section) return;
    var root = document.querySelector('.quote-form-section');
    if (!root) return;
    var st = settings(section);
    var badge = root.querySelector('.quote-form-badge');
    if (badge && st.badge) {
      var icon = badge.querySelector('i');
      badge.innerHTML = '';
      if (icon) badge.appendChild(icon);
      badge.appendChild(document.createTextNode(' ' + st.badge));
    }
    if (st.titleHtml) html(root.querySelector('.quote-form-heading'), st.titleHtml);
    else text(root.querySelector('.quote-form-heading'), section.title);
    text(root.querySelector('.quote-form-desc'), section.subtitle);
    var features = Array.isArray(st.features) ? st.features : [];
    var featureEls = root.querySelectorAll('.qf-feature');
    features.forEach(function (f, i) {
      var el = featureEls[i];
      if (!el) return;
      var icon = el.querySelector('i');
      el.innerHTML = '';
      if (icon) el.appendChild(icon);
      el.appendChild(document.createTextNode(' ' + f));
    });
  }

  function hydrateContactAgent(section) {
    if (!section) return;
    var st = settings(section);
    var agent = st.agent || {};
    var card = document.querySelector('.agent-info-card');
    if (card) {
      setImg(card.querySelector('.agent-info-photo'), agent.avatarUrl, agent.name);
      text(card.querySelector('.agent-info-name'), agent.name);
      text(card.querySelector('.agent-info-title'), agent.title);
      text(card.querySelector('.agent-info-desc'), agent.desc);
    }
    text(document.querySelector('.contact-form-header h3'), st.formTitle || section.title);
  }

  function hydrateInsuranceTypes(section) {
    if (!section) return;
    var root = document.querySelector('.insurance-types');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.section-title h2') || root.querySelector('h2'), section.title);
    text(root.querySelector('.section-title p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var cards = root.querySelectorAll('a, .insurance-type-card, article');
    // Prefer grid children
    var grid = root.querySelector('.insurance-types-grid') || root;
    var links = grid.querySelectorAll('a');
    items.forEach(function (item, i) {
      var el = links[i];
      if (!el) return;
      if (item.href) el.setAttribute('href', item.href);
      var icon = el.querySelector('[data-lucide]');
      if (icon && item.icon) icon.setAttribute('data-lucide', item.icon);
      text(el.querySelector('h3, h4, span, p'), item.title);
    });
  }

  function hydrateLegalBody(section) {
    if (!section) return;
    var content = document.querySelector('.legal-content');
    if (!content) return;
    if (section.body) content.innerHTML = section.body;
  }

  function hydrateCareerPinned(section) {
    if (!section) return;
    var root = document.querySelector('#career-pinned, .career-pinned');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('.career-pinned-eyebrow'), st.eyebrow);
    if (st.titleHtml) html(root.querySelector('.career-pinned-content h2'), st.titleHtml);
    else text(root.querySelector('.career-pinned-content h2'), section.title);
    text(root.querySelector('.career-pinned-content > p'), section.subtitle);

    var features = Array.isArray(st.features) ? st.features : [];
    var list = root.querySelector('.career-pinned-features');
    if (list && features.length) {
      list.innerHTML = features
        .map(function (f) {
          return (
            '<li><i data-lucide="' +
            (f.icon || 'check') +
            '"></i> ' +
            (f.label || '') +
            '</li>'
          );
        })
        .join('');
    }

    var btn = root.querySelector('.career-pinned-btn');
    var cta = st.cta || {};
    if (btn) {
      if (cta.href) btn.setAttribute('href', cta.href);
      if (cta.label) {
        var icon = btn.querySelector('i');
        btn.textContent = cta.label + ' ';
        if (icon) btn.appendChild(icon);
        else {
          var i = document.createElement('i');
          i.setAttribute('data-lucide', 'arrow-right');
          btn.appendChild(i);
        }
      }
    }

    setImg(root.querySelector('.career-pinned-visual img'), st.imageUrl, st.imageAlt || section.title);
  }

  function hydrateSectionTitles(sections) {
    var life = findByType(sections, 'CUSTOM', 'life_intro');
    if (life) {
      var lifeRoot = document.querySelector('#life-insurance');
      if (lifeRoot) {
        text(lifeRoot.querySelector('.section-title h2'), life.title);
        text(lifeRoot.querySelector('.section-title p'), life.subtitle);
      }
    }
    var nonlife = findByType(sections, 'CUSTOM', 'nonlife_intro');
    if (nonlife) {
      var nl = document.querySelector('#nonlife-insurance');
      if (nl) {
        text(nl.querySelector('.section-title h2'), nonlife.title);
        text(nl.querySelector('.section-title p'), nonlife.subtitle);
      }
    }
    var featured = findByType(sections, 'CUSTOM', 'featured_heading');
    if (featured) {
      var f = document.querySelector('.featured-articles .section-title h2, .featured-articles h2');
      text(f, featured.title);
    }
    var list = findByType(sections, 'CUSTOM', 'list_heading');
    if (list) {
      var main = document.querySelector('#latest-articles, .articles-main');
      if (main) {
        text(main.querySelector('h2'), list.title);
        text(main.querySelector('.section-title p, .articles-main-desc, p'), list.subtitle);
      }
    }
    var videos = findByType(sections, 'CUSTOM', 'client_videos');
    if (videos) {
      var v = document.querySelector('.videos-section');
      if (v) {
        var vst = settings(videos);
        text(v.querySelector('.video-section-header h2'), videos.title);
        text(v.querySelector('.videos-section-subtitle'), videos.subtitle);
        var viewAll = v.querySelector('.video-readmore-btn');
        if (viewAll) {
          if (vst.viewAllHref) viewAll.setAttribute('href', vst.viewAllHref);
          if (vst.viewAllLabel) {
            var icon = viewAll.querySelector('i');
            viewAll.textContent = vst.viewAllLabel + ' ';
            if (icon) viewAll.appendChild(icon);
          }
        }
      }
    }
    var services = findByType(sections, 'CUSTOM', 'customer_services');
    if (services) {
      var cs = document.querySelector('.customer-services-section');
      if (cs) {
        text(cs.querySelector('h2'), services.title);
        text(cs.querySelector('.section-title p'), services.subtitle);
        var items = settings(services).items || [];
        var cards = cs.querySelectorAll('article, .service-card, a.card');
        items.forEach(function (item, i) {
          var el = cards[i];
          if (!el) return;
          if (item.href && el.tagName === 'A') el.setAttribute('href', item.href);
          var icon = el.querySelector('[data-lucide]');
          if (icon && item.icon) icon.setAttribute('data-lucide', item.icon);
          text(el.querySelector('h3, h4'), item.title);
          text(el.querySelector('p'), item.body);
        });
      }
    }
    var downloads = findByType(sections, 'CUSTOM', 'downloads');
    if (downloads) {
      var d = document.querySelector('.downloads-section-wrap');
      if (d) {
        text(d.querySelector('h2'), downloads.title);
        text(d.querySelector('.section-title p'), downloads.subtitle);
      }
    }
  }

  function pageSlug() {
    if (window.CMS_PAGE_SLUG) return window.CMS_PAGE_SLUG;
    var body = document.body;
    if (body && body.getAttribute('data-cms-page')) return body.getAttribute('data-cms-page');
    return '';
  }

  document.addEventListener('DOMContentLoaded', async function () {
    var slug = pageSlug();
    if (!slug || slug === 'home') return;
    if (!window.CmsApi || !window.CMS_ENABLED) return;

    var page = await CmsApi.getPage(slug);
    if (!page || !Array.isArray(page.sections)) return;
    var sections = page.sections;

    hydrateSubpageHero(findByType(sections, 'HERO'));
    hydrateProcessServices(findByType(sections, 'PROCESS'));
    hydrateFeatureWhy(findByType(sections, 'FEATURE'));
    hydrateQuoteForm(findByType(sections, 'CUSTOM', 'quote_form'));
    hydrateContactAgent(findByType(sections, 'CONTACT'));
    hydrateOnlineBuy(findByType(sections, 'ONLINE_BUY'));
    hydrateInsuranceTypes(findByType(sections, 'CUSTOM', 'insurance_types'));
    hydrateFaq(findByType(sections, 'FAQ'));
    hydrateLegalBody(findByType(sections, 'CUSTOM', 'legal_body'));
    hydrateCta(findByType(sections, 'CTA'));
    hydrateCareerPinned(findByType(sections, 'CUSTOM', 'career_pinned'));
    hydrateSectionTitles(sections);

    tagPageSections(slug, sections);
    loadPreviewScripts();

    if (typeof lucide !== 'undefined') lucide.createIcons();
  });

  function tagSection(el, section) {
    if (el && section && section.id) {
      el.setAttribute('data-cms-section-id', section.id);
      el.setAttribute('data-cms-section-type', section.type);
    }
  }

  function tagLocked(selector, label, href, entityType) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.setAttribute('data-cms-locked', 'true');
      el.setAttribute('data-cms-locked-label', label);
      el.setAttribute('data-cms-locked-href', href);
      el.setAttribute('data-cms-locked-type', entityType || 'article');
    });
  }

  function tagPageSections(slug, sections) {
    if (slug === 'services') {
      tagSection(document.querySelector('.subpage-hero'), findByType(sections, 'HERO'));
      tagSection(document.querySelector('#life-insurance'), findByType(sections, 'CUSTOM', 'life_intro'));
      tagSection(document.querySelector('#nonlife-insurance'), findByType(sections, 'CUSTOM', 'nonlife_intro'));
      tagSection(document.querySelector('#process-section'), findByType(sections, 'PROCESS'));
      tagSection(document.querySelector('#why-choose'), findByType(sections, 'FEATURE'));
      tagSection(document.querySelector('.quote-form-section'), findByType(sections, 'CUSTOM', 'quote_form'));
      tagSection(document.querySelector('.services-cta-bar'), findByType(sections, 'CTA'));
      tagLocked('#life-insurance .life-cards-grid', 'การ์ดประกันชีวิต', '/plans', 'plan');
      tagLocked('#nonlife-insurance .life-cards-grid', 'การ์ดประกันวินาศภัย', '/plans', 'plan');
    } else if (slug === 'contact') {
      tagSection(document.querySelector('.subpage-hero'), findByType(sections, 'HERO'));
      tagSection(document.querySelector('.contact-main'), findByType(sections, 'CONTACT'));
      tagSection(document.querySelector('.online-buy-section'), findByType(sections, 'ONLINE_BUY'));
      tagSection(document.querySelector('.insurance-types'), findByType(sections, 'CUSTOM', 'insurance_types'));
      tagSection(document.querySelector('.faq-section'), findByType(sections, 'FAQ'));
      tagSection(document.querySelector('.services-cta-bar'), findByType(sections, 'CTA'));
    } else if (slug === 'articles') {
      tagSection(document.querySelector('.subpage-hero'), findByType(sections, 'HERO'));
      tagSection(document.querySelector('.featured-articles'), findByType(sections, 'CUSTOM', 'featured_heading'));
      tagSection(document.querySelector('#latest-articles'), findByType(sections, 'CUSTOM', 'list_heading'));
      tagSection(document.querySelector('.videos-section'), findByType(sections, 'CUSTOM', 'client_videos'));
      tagSection(document.querySelector('.customer-services-section'), findByType(sections, 'CUSTOM', 'customer_services'));
      tagSection(document.querySelector('.downloads-section-wrap'), findByType(sections, 'CUSTOM', 'downloads'));
      tagSection(document.querySelector('.quote-form-section'), findByType(sections, 'CUSTOM', 'quote_form'));
      tagSection(document.querySelector('.services-cta-bar'), findByType(sections, 'CTA'));
      tagLocked('#featuredTrack', 'บทความแนะนำ', '/articles', 'article');
      tagLocked('.articles-grid', 'รายการบทความ', '/articles', 'article');
    } else if (slug === 'reviews') {
      tagSection(document.querySelector('.subpage-hero'), findByType(sections, 'HERO'));
      tagSection(document.querySelector('#career-pinned'), findByType(sections, 'CUSTOM', 'career_pinned'));
      tagSection(document.querySelector('.faq-section'), findByType(sections, 'FAQ'));
      tagSection(document.querySelector('.services-cta-bar'), findByType(sections, 'CTA'));
      tagLocked('.news-highlight', 'ข่าวเด่น', '/articles', 'article');
      tagLocked('.portfolio-section', 'ผลงาน / กิจกรรม', '/articles', 'article');
      tagLocked('#career-articles', 'บทความรับสมัคร', '/articles', 'article');
      tagLocked('#claim-reviews', 'รีวิวการเคลม', '/articles', 'article');
    } else if (slug === 'privacy') {
      tagSection(document.querySelector('.subpage-hero'), findByType(sections, 'HERO'));
      tagSection(document.querySelector('.legal-section'), findByType(sections, 'CUSTOM', 'legal_body'));
    }
  }

  function loadPreviewScripts() {
    if (location.search.indexOf('cms_preview=1') === -1) return;
    if (window.__cmsPreviewScripts) return;
    window.__cmsPreviewScripts = true;
    var live = document.createElement('script');
    live.src = 'js/cms-section-live.js';
    live.onload = function () {
      var prev = document.createElement('script');
      prev.src = 'js/cms-preview.js';
      document.body.appendChild(prev);
    };
    document.body.appendChild(live);
  }
})();
