import fs from 'fs';
import path from 'path';

const root = path.resolve(import.meta.dirname, '..');
const footer = fs.readFileSync(path.join(root, 'partials/site-footer.html'), 'utf8');

const navItems = [
  { href: 'index.html', label: 'หน้าแรก', key: 'index' },
  { href: 'services.html', label: 'บริการของเรา', key: 'services' },
  { href: 'articles.html', label: 'บทความและความรู้', key: 'articles' },
  { href: 'reviews.html', label: 'ข่าวสาร/กิจกรรม', key: 'reviews' },
  { href: 'contact.html', label: 'ติดต่อเรา', key: 'contact' },
];

function header(active) {
  const links = navItems.map(({ href, label, key }) => {
    const cls = key === active
      ? 'text-sm font-medium text-accent transition-colors'
      : 'text-sm font-medium text-foreground/80 transition-colors hover:text-foreground';
    return `        <a href="${href}" class="${cls}">${label}</a>`;
  }).join('\n');

  return `  <!-- Header -->
  <header class="fixed top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
    <div class="container flex h-16 items-center justify-between gap-6">
      <a href="index.html" class="flex shrink-0 items-center">
        <img src="assets/images/logo.jpg" alt="KAE Wealth & Insurance Center" class="h-12 w-auto object-contain">
      </a>
      <nav id="mainNav" class="hidden items-center gap-8 md:flex">
${links}
      </nav>
      <div class="header-actions-desktop hidden items-center gap-2 md:flex">
        <a href="tel:0881509596" class="btn btn-outline btn-sm">
          <i data-lucide="phone"></i>
          088-150-9596
        </a>
        <a href="https://line.me/ti/p/@377oddcr" target="_blank" rel="noopener" class="btn btn-line btn-sm">
          <i data-lucide="message-circle"></i>
          @377oddcr
        </a>
      </div>
      <button id="mobileToggle" class="mobile-toggle btn btn-ghost btn-icon md:hidden" aria-label="เปิดเมนู">
        <i data-lucide="menu"></i>
      </button>
    </div>
  </header>

  <main class="pt-16">`;
}

function patchHead(html, pageCss = '') {
  const pageLink = pageCss ? `\n  <link rel="stylesheet" href="css/${pageCss}">` : '';
  return html.replace(
    /<link rel="stylesheet" href="css\/fonts\.css">[\s\S]*?<\/head>/,
    `<link rel="stylesheet" href="css/fonts.css">
  <link rel="stylesheet" href="css/shadcn.css">
  <link rel="stylesheet" href="css/home.css">
  <link rel="stylesheet" href="css/pages.css">${pageLink}
</head>`
  );
}

function patchBody(html) {
  return html.replace(/<body[^>]*>/, '<body class="min-h-screen bg-background font-sans antialiased">');
}

function patchButtons(html) {
  return html
    .replace(/\bbtn btn-gold\b/g, 'btn btn-accent')
    .replace(/\bbtn-gold\b/g, 'btn btn-accent')
    .replace(/\bbtn btn-navy\b/g, 'btn btn-default')
    .replace(/\bbtn-navy\b/g, 'btn btn-default')
    .replace(/\bbtn btn-outline-navy\b/g, 'btn btn-outline')
    .replace(/\bbtn-outline-navy\b/g, 'btn btn-outline')
    .replace(/\bbtn btn-outline-gold\b/g, 'btn btn-outline')
    .replace(/\bbtn-outline-gold\b/g, 'btn btn-outline')
    .replace(/\bbtn btn-phone\b/g, 'btn btn-secondary')
    .replace(/\bbtn-phone\b/g, 'btn btn-secondary')
    .replace(/\bbtn btn-line\b/g, 'btn btn-line')
    .replace(/class="btn btn-line btn-line-full"/g, 'class="btn btn-line w-full"')
    .replace(/class="btn btn-submit"/g, 'class="btn btn-accent w-full"');
}

function addCardClasses(html) {
  const cardSelectors = [
    'contact-card', 'life-card', 'nonlife-card', 'category-card', 'article-card',
    'faq-card', 'online-card', 'insurance-type-item', 'social-link',
    'profile-card', 'testimonial-card', 'portfolio-card', 'reviews-why-card',
    'why-choose-item', 'featured-slide', 'download-card', 'newsletter-box',
    'license-card', 'award-card', 'success-story-card', 'stat-item'
  ];
  let result = html;
  for (const cls of cardSelectors) {
    result = result.replace(
      new RegExp(`class="(${cls})"`, 'g'),
      `class="card $1"`
    );
    result = result.replace(
      new RegExp(`class="(${cls}) ([^"]+)"`, 'g'),
      `class="card $1 $2"`
    );
  }
  return result;
}

function patchPage(file, active, pageCss = '') {
  const filePath = path.join(root, file);
  let html = fs.readFileSync(filePath, 'utf8');

  html = patchHead(html, pageCss);
  html = patchBody(html);
  html = html.replace(/<!-- Header -->[\s\S]*?<\/header>\s*/, header(active) + '\n\n');
  html = html.replace(/<!-- Footer -->[\s\S]*?<\/footer>\s*/, footer + '\n');
  html = patchButtons(html);
  html = addCardClasses(html);

  // Remove duplicate main if script re-run
  html = html.replace(/<main class="pt-16">\s*<main class="pt-16">/g, '<main class="pt-16">');

  fs.writeFileSync(filePath, html, 'utf8');
  console.log('Patched', file);
}

patchPage('contact.html', 'contact', 'contact.css');
patchPage('services.html', 'services', 'services.css');
patchPage('articles.html', 'articles', 'articles.css');
patchPage('reviews.html', 'reviews', 'reviews.css');
