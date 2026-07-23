/**
 * Apply CMS section data live inside a tagged section root (preview mode).
 */
(function (global) {
  function settings(section) {
    return section && section.settings && typeof section.settings === 'object'
      ? section.settings
      : {};
  }

  function media(path) {
    if (!path) return '';
    if (global.CmsApi && CmsApi.mediaUrl) return CmsApi.mediaUrl(path);
    if (/^https?:\/\//i.test(path) || path.startsWith('assets/')) return path;
    return path;
  }

  function text(el, value) {
    if (el && value != null) el.textContent = String(value);
  }

  function html(el, value) {
    if (el && value != null) el.innerHTML = String(value);
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function setImg(el, url, alt) {
    if (!el || !url) return;
    el.src = media(url);
    if (alt) el.alt = alt;
  }

  function applyHero(root, section) {
    var st = settings(section);
    if (st.titleHtml) html(root.querySelector('.hero-split-title'), st.titleHtml);
    else text(root.querySelector('.hero-split-title'), section.title);
    if (section.subtitle) {
      html(root.querySelector('.hero-split-desc'), String(section.subtitle).replace(/\n/g, '<br>'));
    }
    setImg(root.querySelector('.hero-visual-photo'), st.imageUrl, st.imageAlt);
    var stats = Array.isArray(st.stats) ? st.stats : [];
    root.querySelectorAll('.hero-stat').forEach(function (el, i) {
      if (!stats[i]) return;
      text(el.querySelector('strong'), stats[i].value);
      text(el.querySelector('span'), stats[i].label);
    });
    var cards = Array.isArray(st.floatCards) ? st.floatCards : [];
    root.querySelectorAll('.hero-float-card').forEach(function (el, i) {
      if (!cards[i]) return;
      if (cards[i].href) el.setAttribute('href', cards[i].href);
      setImg(el.querySelector('img'), cards[i].imageUrl, cards[i].title);
      var ps = el.querySelectorAll('p');
      if (ps[0]) text(ps[0], cards[i].title);
      if (ps[1]) text(ps[1], cards[i].subtitle);
    });
    var primary = st.primaryCta || {};
    var secondary = st.secondaryCta || {};
    var primaryBtn = root.querySelector('.btn-hero-primary');
    if (primaryBtn && primary.label) {
      var span = primaryBtn.querySelector('span:not(.btn-hero-icon)');
      if (span) text(span, primary.label);
      if (primary.href) primaryBtn.setAttribute('href', primary.href);
    }
    var secondaryBtn = root.querySelector('.btn-hero-link');
    if (secondaryBtn && secondary.label) {
      text(secondaryBtn, secondary.label);
      if (secondary.href) secondaryBtn.setAttribute('href', secondary.href);
    }
  }

  function applyAbout(root, section) {
    var st = settings(section);
    var agent = st.agent || {};
    text(root.querySelector('.intro-about-title'), section.title);
    text(root.querySelector('.intro-about-desc'), section.subtitle);
    text(root.querySelector('.agent-card-header-text p'), agent.role);
    setImg(root.querySelector('.agent-card-photo'), agent.avatarUrl, agent.name);
    setImg(root.querySelector('.intro-about-photo'), agent.photoUrl, agent.name);
    var bullets = Array.isArray(st.bullets) ? st.bullets : [];
    root.querySelectorAll('.intro-feature-list li').forEach(function (li, i) {
      if (!bullets[i]) return;
      var icon = li.querySelector('.intro-check, [data-lucide]');
      li.innerHTML = '';
      if (icon) li.appendChild(icon);
      li.appendChild(document.createTextNode(' ' + bullets[i]));
    });
  }

  function applyService(root, section) {
    var st = settings(section);
    text(root.querySelector('h2'), section.title);
    text(root.querySelector('.mx-auto p, .services-feature-inner > .mx-auto p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    root.querySelectorAll('.service-feature-card').forEach(function (card, i) {
      if (!items[i]) return;
      card.classList.toggle('service-feature-card--featured', !!items[i].featured);
      var icon = card.querySelector('[data-lucide]');
      if (icon && items[i].icon) icon.setAttribute('data-lucide', items[i].icon);
      text(card.querySelector('h3'), items[i].title);
      text(card.querySelector('p'), items[i].body);
    });
    var viewAll = root.querySelector('.text-center .btn');
    if (viewAll) {
      if (st.viewAllLabel) text(viewAll, st.viewAllLabel);
      if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
    }
  }

  function applySubpageHero(root, section) {
    text(root.querySelector('h1'), section.title);
    text(root.querySelector('.subpage-hero-subtitle'), section.subtitle);
  }

  function applyCta(root, section) {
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

  function applyOnlineBuy(root, section) {
    var st = settings(section);
    text(root.querySelector('.online-buy-title'), section.title);
    text(root.querySelector('.online-buy-desc'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    root.querySelectorAll('.online-buy-card').forEach(function (el, i) {
      if (!items[i]) return;
      if (items[i].href) el.setAttribute('href', items[i].href);
      setImg(el.querySelector('img'), items[i].imageUrl, items[i].label);
      text(el.querySelector('.online-buy-card-label'), items[i].label);
      text(el.querySelector('.online-buy-card-sub'), items[i].sub);
    });
  }

  function applyFaq(root, section) {
    var st = settings(section);
    text(root.querySelector('.section-title h2, h2'), section.title);
    text(root.querySelector('.section-title p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var list = root.querySelector('.faq-list');
    if (!list) return;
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

  function applyProcess(root, section) {
    var st = settings(section);
    text(root.querySelector('.section-title h2'), section.title);
    text(root.querySelector('.section-title p'), section.subtitle);
    var items = Array.isArray(st.items) ? st.items : [];
    var grid = root.querySelector('.services-process-steps');
    if (grid) {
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
      return;
    }

    // Home-style process cards fallback
    root.querySelectorAll('.card').forEach(function (el, i) {
      if (!items[i]) return;
      text(el.querySelector('.step-number, .badge'), items[i].step);
      var icon = el.querySelector('[data-lucide]');
      if (icon && items[i].icon) icon.setAttribute('data-lucide', items[i].icon);
      text(el.querySelector('h4'), items[i].title);
      text(el.querySelector('p, .card-description'), items[i].body);
    });
  }

  function applyFeature(root, section) {
    var st = settings(section);
    text(root.querySelector('.wc-label'), section.subtitle || st.label);
    if (st.titleHtml) html(root.querySelector('.why-choose-left h2, h2'), st.titleHtml);
    else text(root.querySelector('.why-choose-left h2, h2'), section.title);
    var bullets = Array.isArray(st.bullets) ? st.bullets : [];
    root.querySelectorAll('.wc-bullets li').forEach(function (li, i) {
      if (!bullets[i]) return;
      var icon = li.querySelector('i');
      li.innerHTML = '';
      if (icon) li.appendChild(icon);
      li.appendChild(document.createTextNode(' ' + bullets[i]));
    });
    var cards = Array.isArray(st.cards) ? st.cards : [];
    root.querySelectorAll('.wc-card').forEach(function (el, i) {
      if (!cards[i]) return;
      el.classList.toggle('wc-card--active', !!cards[i].active);
      text(el.querySelector('h4'), cards[i].title);
      var meta = el.querySelector('.wc-card-meta');
      if (meta) {
        var icon = meta.querySelector('i');
        meta.innerHTML = '';
        if (icon) {
          if (cards[i].icon) icon.setAttribute('data-lucide', cards[i].icon);
          meta.appendChild(icon);
        }
        meta.appendChild(document.createTextNode(' ' + (cards[i].meta || '')));
      }
    });
  }

  function applyContact(root, section) {
    var st = settings(section);
    var agent = st.agent || {};
    setImg(root.querySelector('.agent-info-photo'), agent.avatarUrl, agent.name);
    text(root.querySelector('.agent-info-name'), agent.name);
    text(root.querySelector('.agent-info-title'), agent.title);
    text(root.querySelector('.agent-info-desc'), agent.desc);
    text(root.querySelector('.contact-form-header h3'), st.formTitle || section.title);
  }

  function applyQuoteForm(root, section) {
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
    root.querySelectorAll('.qf-feature').forEach(function (el, i) {
      if (!features[i]) return;
      var icon = el.querySelector('i');
      el.innerHTML = '';
      if (icon) el.appendChild(icon);
      el.appendChild(document.createTextNode(' ' + features[i]));
    });
  }

  function applyPlans(root, section) {
    text(root.querySelector('h2'), section.title);
    text(root.querySelector('.mx-auto p, .section-title p'), section.subtitle);
    var st = settings(section);
    var viewAll = root.querySelector('.text-center .btn');
    if (viewAll) {
      if (st.viewAllLabel) text(viewAll, st.viewAllLabel);
      if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
    }
  }

  function applyReview(root, section) {
    text(root.querySelector('h2'), section.title);
    var st = settings(section);
    var items = Array.isArray(st.items) ? st.items : [];
    var track = root.querySelector('.testimonials-track, #testimonialsTrack');
    if (!track || !items.length) return;
    track.innerHTML = items
      .map(function (item) {
        var rating = Number(item.rating) || 5;
        var stars = '';
        for (var i = 0; i < rating; i++) stars += '<i data-lucide="star" class="!size-4 fill-accent"></i>';
        return (
          '<div class="testimonial-card card"><div class="card-header"><div class="flex gap-0.5 text-accent">' +
          stars +
          '</div><p class="text-sm leading-relaxed text-muted-foreground">"' +
          (item.quote || '') +
          '"</p></div><div class="card-footer gap-3 border-t pt-4"><div class="avatar h-10 w-10"><img src="' +
          media(item.avatarUrl) +
          '" alt="' +
          (item.name || '') +
          '" class="avatar-image"></div><div><p class="text-sm font-semibold">' +
          (item.name || '') +
          '</p><p class="text-xs text-muted-foreground">' +
          (item.role || '') +
          '</p></div></div></div>'
        );
      })
      .join('');
    if (global.lucide) global.lucide.createIcons();
  }

  function applyCustom(root, section) {
    var st = settings(section);
    var key = st.key || '';
    if (key === 'legal_body' && section.body) {
      var content = root.querySelector('.legal-content');
      if (content) content.innerHTML = section.body;
      return;
    }
    if (key === 'career_pinned') {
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
        }
      }
      setImg(root.querySelector('.career-pinned-visual img'), st.imageUrl, st.imageAlt || section.title);
      return;
    }
    if (key === 'quote_form') {
      applyQuoteForm(root, section);
      return;
    }
    if (key === 'life_intro' || key === 'nonlife_intro') {
      text(root.querySelector('.section-title h2, h2'), section.title);
      text(root.querySelector('.section-title p, p'), section.subtitle);
      return;
    }
    if (key === 'featured_heading' || key === 'articles_teaser') {
      text(root.querySelector('.articles-feature-title, .section-title h2, h2'), section.title);
      text(root.querySelector('.articles-feature-desc, .section-title p'), section.subtitle);
      return;
    }
    if (key === 'list_heading') {
      text(root.querySelector('h2'), section.title);
      text(root.querySelector('.section-title p, .articles-main-desc, p'), section.subtitle);
      return;
    }
    if (key === 'client_videos') {
      text(root.querySelector('.video-section-header h2'), section.title);
      text(root.querySelector('.videos-section-subtitle'), section.subtitle);
      var viewAll = root.querySelector('.video-readmore-btn');
      if (viewAll) {
        if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
        if (st.viewAllLabel) {
          var icon = viewAll.querySelector('i');
          viewAll.textContent = st.viewAllLabel + ' ';
          if (icon) viewAll.appendChild(icon);
        }
      }
      return;
    }
    if (key === 'customer_services' || key === 'downloads') {
      text(root.querySelector('h2'), section.title);
      text(root.querySelector('.section-title p'), section.subtitle);
      return;
    }
    if (key === 'insurance_types') {
      text(root.querySelector('.section-title h2, h2'), section.title);
      text(root.querySelector('.section-title p'), section.subtitle);
      var items = Array.isArray(st.items) ? st.items : [];
      root.querySelectorAll('.insurance-types-grid a, a').forEach(function (el, i) {
        if (!items[i]) return;
        text(el.querySelector('h3, h4, span'), items[i].title);
      });
      return;
    }
    text(root.querySelector('h2'), section.title);
    text(root.querySelector('p'), section.subtitle);
  }

  function applySection(section) {
    if (!section || !section.id) return;
    var root = document.querySelector('[data-cms-section-id="' + section.id + '"]');
    if (!root) return;

    root.classList.add('cms-preview-live-active');
    window.setTimeout(function () {
      root.classList.remove('cms-preview-live-active');
    }, 300);

    var type = section.type;
    if (type === 'HERO') {
      if (root.classList.contains('hero-split')) applyHero(root, section);
      else applySubpageHero(root, section);
    } else if (type === 'ABOUT') applyAbout(root, section);
    else if (type === 'SERVICE') applyService(root, section);
    else if (type === 'PLANS') applyPlans(root, section);
    else if (type === 'PROCESS') applyProcess(root, section);
    else if (type === 'FEATURE') applyFeature(root, section);
    else if (type === 'REVIEW') applyReview(root, section);
    else if (type === 'ONLINE_BUY') applyOnlineBuy(root, section);
    else if (type === 'CTA') applyCta(root, section);
    else if (type === 'FAQ') applyFaq(root, section);
    else if (type === 'CONTACT') applyContact(root, section);
    else if (type === 'CUSTOM') applyCustom(root, section);

    if (global.lucide) global.lucide.createIcons();
  }

  global.CmsSectionLive = { apply: applySection };

  window.addEventListener('message', function (event) {
    if (event.data && event.data.type === 'CMS_PREVIEW_SECTION' && event.data.section) {
      applySection(event.data.section);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
