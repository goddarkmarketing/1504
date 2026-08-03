/**
 * Lightweight CMS Public API client with graceful fallback.
 */
(function (global) {
  function baseUrl() {
    return (global.CMS_API_BASE || '').replace(/\/$/, '');
  }

  function mediaUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//i.test(path) || path.startsWith('data:')) return path;
    // Keep site-relative asset paths pointing at the static site
    if (path.startsWith('assets/')) return path;
    var base = baseUrl();
    if (!base) {
      // When CMS is off, map API site-assets back to local assets folder
      var m = path.match(/^\/api\/site-assets\/(.+)$/);
      if (m) return 'assets/images/' + decodeURIComponent(m[1]);
      return path;
    }
    if (path.startsWith('/')) return base + path;
    return path;
  }

  async function cmsFetch(path, options) {
    var base = baseUrl();
    if (!base) return null;
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    var isPreview =
      typeof location !== 'undefined' && location.search.indexOf('cms_preview=1') !== -1;
    var fetchPath = path;
    if (isPreview) {
      fetchPath += (path.indexOf('?') === -1 ? '?' : '&') + '_t=' + Date.now();
    }
    try {
      if (controller) {
        timer = setTimeout(function () {
          controller.abort();
        }, 20000);
      }
      var res = await fetch(base + fetchPath, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller ? controller.signal : undefined,
        ...(options || {}),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch (err) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function formatThaiDate(value) {
    if (!value) return '';
    var d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    return new Intl.DateTimeFormat('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  }

  function estimateReadTime(htmlOrText) {
    var text = String(htmlOrText || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    var words = text ? text.split(' ').length : 0;
    return Math.max(1, Math.round(words / 180));
  }

  function extractSectionsFromHtml(html) {
    var sections = [];
    var re = /<h2[^>]*>([\s\S]*?)<\/h2>/gi;
    var match;
    var index = 0;
    while ((match = re.exec(html))) {
      index += 1;
      var title = match[1].replace(/<[^>]+>/g, '').trim();
      sections.push({ h: title || 'หัวข้อ ' + index });
    }
    return sections;
  }

  function ensureHeadingIds(html) {
    var i = 0;
    return String(html || '').replace(/<h2(\s[^>]*)?>/gi, function (full, attrs) {
      i += 1;
      attrs = attrs || '';
      if (/\sid\s*=/.test(attrs)) return full;
      return '<h2 id="section-' + i + '"' + attrs + '>';
    });
  }

  function plainTextToHtml(text) {
    return String(text || '')
      .split(/\n{2,}/)
      .map(function (p) {
        return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
      })
      .join('');
  }

  function normalizeArticleBody(body) {
    if (!body) return { html: '', sections: [] };
    var html = String(body);
    if (!/<[a-z][\s\S]*>/i.test(html)) {
      html = plainTextToHtml(html);
    }
    html = ensureHeadingIds(html);
    return { html: html, sections: extractSectionsFromHtml(html) };
  }

  function mapListArticle(a) {
    var cover = a.coverMedia && a.coverMedia.url ? mediaUrl(a.coverMedia.url) : '';
    return {
      id: a.slug,
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt || '',
      category: (a.category && a.category.name) || 'บทความ',
      categorySlug: (a.category && a.category.slug) || 'other',
      date: formatThaiDate(a.publishedAt || a.updatedAt),
      image: cover || 'assets/images/logo.jpg',
      imageAlt: (a.coverMedia && a.coverMedia.alt) || a.title,
      author: (a.author && a.author.name) || '',
      isPinned: Boolean(a.isPinned),
    };
  }

  function mapDetailArticle(a) {
    var mapped = mapListArticle(a);
    var bodyInfo = normalizeArticleBody(a.body);
    mapped.body = bodyInfo.html;
    mapped.sections = bodyInfo.sections;
    mapped.readTime = String(estimateReadTime(a.body));
    mapped.tags = a.category ? [a.category.name] : [];
    mapped.metaTitle = a.metaTitle || a.title;
    mapped.metaDescription = a.metaDescription || a.excerpt || '';
    mapped.consultType = '';
    return mapped;
  }

  global.CmsApi = {
    mediaUrl: mediaUrl,
    formatThaiDate: formatThaiDate,
    mapListArticle: mapListArticle,
    mapDetailArticle: mapDetailArticle,
    getArticles: function (params) {
      var q = new URLSearchParams(params || { limit: '50' }).toString();
      return cmsFetch('/api/public/articles?' + q);
    },
    getArticle: function (slug) {
      var extra = '';
      if (
        typeof location !== 'undefined' &&
        location.search.indexOf('cms_preview=1') !== -1
      ) {
        extra = '?cms_preview=1';
      }
      return cmsFetch('/api/public/articles/' + encodeURIComponent(slug) + extra);
    },
    getCategories: function (params) {
      var q = new URLSearchParams(params || { type: 'ARTICLE' }).toString();
      return cmsFetch('/api/public/categories?' + q);
    },
    getContacts: function () {
      return cmsFetch('/api/public/contacts');
    },
    getMenus: function (location) {
      var q = location ? '?location=' + encodeURIComponent(location) : '';
      return cmsFetch('/api/public/menus' + q);
    },
    getSettings: function () {
      return cmsFetch('/api/public/settings');
    },
    getForms: function () {
      return cmsFetch('/api/public/forms');
    },
    getPlans: function (params) {
      var q = new URLSearchParams(params || {}).toString();
      return cmsFetch('/api/public/plans' + (q ? '?' + q : ''));
    },
    getPlan: function (slug) {
      var extra = '';
      if (
        typeof location !== 'undefined' &&
        location.search.indexOf('cms_preview=1') !== -1
      ) {
        extra = '?cms_preview=1';
      }
      return cmsFetch(
        '/api/public/plans/' + encodeURIComponent(slug) + extra
      );
    },
    getPage: function (slug) {
      return cmsFetch('/api/public/pages/' + encodeURIComponent(slug));
    },
    getBanners: function (params) {
      var q = new URLSearchParams(params || {}).toString();
      return cmsFetch('/api/public/banners' + (q ? '?' + q : ''));
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
