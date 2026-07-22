/**
 * Hydrate index.html sections from CMS page slug "home".
 * Falls back to static HTML when CMS is offline.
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

  function findByType(sections, type, key) {
    return sections.find(function (s) {
      if (s.type !== type) return false;
      if (!key) return true;
      var st = settings(s);
      return st.key === key;
    });
  }

  function hydrateHero(section) {
    if (!section) return;
    var root = document.querySelector('.hero-split');
    if (!root) return;
    var st = settings(section);
    var title = root.querySelector('.hero-split-title');
    var desc = root.querySelector('.hero-split-desc');
    if (st.titleHtml) html(title, st.titleHtml);
    else if (section.title) text(title, section.title);
    if (section.subtitle) {
      html(desc, String(section.subtitle).replace(/\n/g, '<br>'));
    }
    setImg(root.querySelector('.hero-visual-photo'), st.imageUrl, st.imageAlt);

    var stats = Array.isArray(st.stats) ? st.stats : [];
    var statEls = root.querySelectorAll('.hero-stat');
    stats.forEach(function (stat, i) {
      if (!statEls[i]) return;
      var strong = statEls[i].querySelector('strong');
      var span = statEls[i].querySelector('span');
      text(strong, stat.value);
      text(span, stat.label);
    });

    var cards = Array.isArray(st.floatCards) ? st.floatCards : [];
    var cardEls = root.querySelectorAll('.hero-float-card');
    cards.forEach(function (card, i) {
      var el = cardEls[i];
      if (!el) return;
      if (card.href) el.setAttribute('href', card.href);
      setImg(el.querySelector('img'), card.imageUrl, card.title);
      var ps = el.querySelectorAll('p');
      if (ps[0]) text(ps[0], card.title);
      if (ps[1]) text(ps[1], card.subtitle);
    });

    var primary = st.primaryCta || {};
    var secondary = st.secondaryCta || {};
    var primaryBtn = root.querySelector('.btn-hero-primary');
    var secondaryBtn = root.querySelector('.btn-hero-link');
    if (primaryBtn && primary.label) {
      var span = primaryBtn.querySelector('span:not(.btn-hero-icon)');
      if (span) text(span, primary.label);
      if (primary.href) primaryBtn.setAttribute('href', primary.href);
    }
    if (secondaryBtn && secondary.label) {
      text(secondaryBtn, secondary.label);
      if (secondary.href) secondaryBtn.setAttribute('href', secondary.href);
    }
  }

  function hydrateAbout(section) {
    if (!section) return;
    var root = document.querySelector('.intro-split-section');
    if (!root) return;
    var st = settings(section);
    var agent = st.agent || {};

    text(root.querySelector('.agent-card-header-text h3'), 'ข้อมูลตัวแทน');
    text(root.querySelector('.agent-card-header-text p'), agent.role);
    setImg(root.querySelector('.agent-card-photo'), agent.avatarUrl, agent.name);
    setImg(root.querySelector('.intro-about-photo'), agent.photoUrl, agent.name);

    var stats = Array.isArray(agent.stats) ? agent.stats : [];
    var statEls = root.querySelectorAll('.agent-stat');
    stats.forEach(function (stat, i) {
      if (!statEls[i]) return;
      var label = statEls[i].querySelector('.text-xs');
      var value = statEls[i].querySelector('.text-sm');
      text(label, stat.label);
      if (value) {
        var link = value.querySelector('a');
        if (link && stat.label && String(stat.label).indexOf('เบอร์') !== -1) {
          link.href = 'tel:' + String(stat.value || '').replace(/[^\d+]/g, '');
          text(link, stat.value);
        } else {
          text(value, stat.value);
        }
      }
    });

    text(root.querySelector('.intro-about-title'), section.title);
    text(root.querySelector('.intro-about-desc'), section.subtitle);

    var bullets = Array.isArray(st.bullets) ? st.bullets : [];
    var lis = root.querySelectorAll('.intro-feature-list li');
    bullets.forEach(function (b, i) {
      if (!lis[i]) return;
      var nodes = lis[i].childNodes;
      for (var n = 0; n < nodes.length; n++) {
        if (nodes[n].nodeType === 3 && nodes[n].textContent.trim()) {
          nodes[n].textContent = ' ' + b;
          break;
        }
      }
      // if no text node after check icon, append
      if (![].some.call(nodes, function (x) { return x.nodeType === 3 && x.textContent.trim(); })) {
        lis[i].appendChild(document.createTextNode(' ' + b));
      }
    });
  }

  function hydrateServices(section) {
    if (!section) return;
    var root = document.querySelector('.services-feature-section');
    if (!root) return;
    var st = settings(section);
    var heading = root.querySelector('h2');
    var sub = root.querySelector('.mx-auto p');
    text(heading, section.title);
    text(sub, section.subtitle);

    var items = Array.isArray(st.items) ? st.items : [];
    var cards = root.querySelectorAll('.service-feature-card');
    items.forEach(function (item, i) {
      var card = cards[i];
      if (!card) return;
      card.classList.toggle('service-feature-card--featured', !!item.featured);
      var icon = card.querySelector('[data-lucide]');
      if (icon && item.icon) icon.setAttribute('data-lucide', item.icon);
      text(card.querySelector('h3'), item.title);
      text(card.querySelector('p'), item.body);
      var link = card.querySelector('.service-feature-link');
      if (link && item.href) link.setAttribute('href', item.href);
    });

    var viewAll = root.querySelector('.text-center .btn');
    if (viewAll) {
      if (st.viewAllLabel) text(viewAll, st.viewAllLabel);
      if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
    }
  }

  function hydratePlans(section) {
    if (!section) return;
    var root = document.querySelector('.recommended-plans-section');
    if (!root) return;
    var st = settings(section);
    text(root.querySelector('h2'), section.title);
    text(root.querySelector('.mx-auto p'), section.subtitle);

    var items = Array.isArray(st.items) ? st.items : [];
    var grid = root.querySelector('.recommended-plans-grid');
    if (!grid || !items.length) return;

    grid.innerHTML = items
      .map(function (item) {
        var features = Array.isArray(item.features) ? item.features : [];
        return (
          '<a href="' +
          (item.href || '#') +
          '" class="recommended-plan-card">' +
          '<div class="recommended-plan-media">' +
          '<img src="' +
          media(item.imageUrl) +
          '" alt="' +
          (item.title || '') +
          '">' +
          '<div class="recommended-plan-media-overlay" aria-hidden="true"></div>' +
          '<span class="recommended-plan-badge">' +
          (item.badge || '') +
          '</span></div>' +
          '<div class="recommended-plan-body"><h3>' +
          (item.title || '') +
          '</h3><p>' +
          (item.body || '') +
          '</p><ul class="recommended-plan-features">' +
          features
            .map(function (f) {
              return '<li><i data-lucide="check"></i>' + f + '</li>';
            })
            .join('') +
          '</ul></div></a>'
        );
      })
      .join('');

    var viewAll = root.querySelector('.text-center .btn');
    if (viewAll) {
      if (st.viewAllLabel) text(viewAll, st.viewAllLabel);
      if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
    }
  }

  function hydrateProcess(section) {
    if (!section) return;
    var root = document.querySelector('section.py-20');
    // Prefer the process section that contains the 4-step grid
    var candidates = document.querySelectorAll('section.py-20');
    candidates.forEach(function (sec) {
      if (!sec.querySelector('.badge-accent')) return;
      root = sec;
    });
    if (!root || !root.querySelector('.badge-accent')) return;
    var st = settings(section);
    text(root.querySelector('h2'), section.title);
    var items = Array.isArray(st.items) ? st.items : [];
    var cards = root.querySelectorAll('.card');
    items.forEach(function (item, i) {
      var card = cards[i];
      if (!card) return;
      text(card.querySelector('.badge'), item.step);
      var icon = card.querySelector('[data-lucide]');
      if (icon && item.icon) icon.setAttribute('data-lucide', item.icon);
      text(card.querySelector('h4'), item.title);
      text(card.querySelector('.card-description'), item.body);
    });
  }

  function hydrateArticles(section) {
    if (!section) return;
    var root = document.querySelector('.articles-section');
    if (!root) return;
    var st = settings(section);
    var titleEl = root.querySelector('.articles-feature-title');
    if (titleEl && section.title) {
      // keep highlight span if title contains /
      if (section.title.indexOf('/') !== -1) {
        var parts = section.title.split('/');
        titleEl.innerHTML =
          parts[0].trim() +
          ' / <span class="text-primary">' +
          (parts[1] || '').trim() +
          '</span>';
      } else {
        text(titleEl, section.title);
      }
    }
    text(root.querySelector('.articles-feature-desc'), section.subtitle);

    var cards = Array.isArray(st.cards) ? st.cards : [];
    var cardEls = root.querySelectorAll('.articles-card');
    cards.forEach(function (card, i) {
      var el = cardEls[i];
      if (!el) return;
      if (card.href) el.setAttribute('href', card.href);
      setImg(el.querySelector('img'), card.imageUrl, card.title);
      text(el.querySelector('h3'), card.title);
      text(el.querySelector('p'), card.body);
      text(el.querySelector('.articles-card-date'), card.date);
    });

    var videos = Array.isArray(st.videos) ? st.videos : [];
    var videoCards = root.querySelectorAll('.articles-video-card');
    videos.forEach(function (v, i) {
      var el = videoCards[i];
      if (!el) return;
      var video = el.querySelector('video');
      if (video && v.posterUrl) video.setAttribute('poster', media(v.posterUrl));
      var source = el.querySelector('source');
      if (source && v.src) source.setAttribute('src', v.src);
      text(el.querySelector('.articles-video-overlay p'), v.caption);
    });

    var viewAll = root.querySelector('.text-center .btn');
    if (viewAll) {
      if (st.viewAllLabel) text(viewAll, st.viewAllLabel);
      if (st.viewAllHref) viewAll.setAttribute('href', st.viewAllHref);
    }
  }

  function hydrateReviews(section) {
    if (!section) return;
    var root = document.querySelector('.testimonials-track');
    if (!root) return;
    var st = settings(section);
    var heading = document.querySelector('.bg-muted\\/50 h2, section.bg-muted\\/50 h2');
    // fallback
    var sections = document.querySelectorAll('section');
    sections.forEach(function (sec) {
      if (sec.querySelector('#testimonialsTrack')) {
        text(sec.querySelector('h2'), section.title);
      }
    });

    var items = Array.isArray(st.items) ? st.items : [];
    if (!items.length) return;

    root.innerHTML = items
      .map(function (item) {
        var stars = '';
        var rating = Number(item.rating) || 5;
        for (var i = 0; i < rating; i++) {
          stars += '<i data-lucide="star" class="!size-4 fill-accent"></i>';
        }
        return (
          '<div class="testimonial-card card">' +
          '<div class="card-header">' +
          '<div class="flex gap-0.5 text-accent">' +
          stars +
          '</div>' +
          '<p class="text-sm leading-relaxed text-muted-foreground">"' +
          (item.quote || '') +
          '"</p></div>' +
          '<div class="card-footer gap-3 border-t pt-4">' +
          '<div class="avatar h-10 w-10">' +
          '<img src="' +
          media(item.avatarUrl) +
          '" alt="' +
          (item.name || '') +
          '" class="avatar-image"></div>' +
          '<div><p class="text-sm font-semibold">' +
          (item.name || '') +
          '</p><p class="text-xs text-muted-foreground">' +
          (item.role || '') +
          '</p></div></div></div>'
        );
      })
      .join('');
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
      var nodes = phoneBtn.childNodes;
      for (var i = 0; i < nodes.length; i++) {
        if (nodes[i].nodeType === 3 && nodes[i].textContent.trim()) {
          nodes[i].textContent = '\n            ' + st.phone + '\n          ';
        }
      }
    }
    var lineBtn = root.querySelector('.btn-line');
    if (lineBtn) {
      if (st.lineUrl) lineBtn.setAttribute('href', st.lineUrl);
      if (st.lineLabel) {
        // keep icon, update trailing text
        var texts = [];
        lineBtn.childNodes.forEach(function (n) {
          if (n.nodeType === 3 && n.textContent.trim()) texts.push(n);
        });
        if (texts.length) texts[texts.length - 1].textContent = '\n            ' + st.lineLabel + '\n          ';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', async function () {
    if (!window.CmsApi || !window.CMS_ENABLED) return;
    var page = await CmsApi.getPage('home');
    if (!page || !Array.isArray(page.sections)) return;

    var sections = page.sections;
    hydrateHero(findByType(sections, 'HERO'));
    hydrateAbout(findByType(sections, 'ABOUT'));
    hydrateServices(findByType(sections, 'SERVICE'));
    hydratePlans(findByType(sections, 'PLANS'));
    hydrateProcess(findByType(sections, 'PROCESS'));
    hydrateArticles(findByType(sections, 'CUSTOM', 'articles_teaser') || findByType(sections, 'CUSTOM'));
    hydrateReviews(findByType(sections, 'REVIEW'));
    hydrateOnlineBuy(findByType(sections, 'ONLINE_BUY'));
    hydrateCta(findByType(sections, 'CTA'));

    if (typeof lucide !== 'undefined') lucide.createIcons();
  });
})();
