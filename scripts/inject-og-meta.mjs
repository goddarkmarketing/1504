import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const SITE = 'https://goddarkmarketing.github.io/1504';

const files = [
  ...fs.readdirSync(root).filter((f) => /^plan-.*\.html$/i.test(f)),
  'article-detail.html',
  'articles.html',
].filter((f) => fs.existsSync(path.join(root, f)));

function pick(html, re) {
  const m = html.match(re);
  return m ? m[1].trim() : '';
}

function ogImage(src) {
  if (!src) return `${SITE}/assets/images/hero-family.png`;
  if (/^https?:\/\//i.test(src)) {
    return src.replace(/([?&]w=)\d+/i, '$11200').replace(/([?&]q=)\d+/i, '$180');
  }
  return `${SITE}/${src.replace(/^\.?\//, '')}`;
}

function buildMeta({ title, description, url, image }) {
  const safeTitle = title.replace(/"/g, '&quot;');
  const safeDesc = description.replace(/"/g, '&quot;');
  return `
  <!-- Open Graph / Social Share Preview -->
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="KAE Wealth & Insurance Center">
  <meta property="og:locale" content="th_TH">
  <meta property="og:title" content="${safeTitle}">
  <meta property="og:description" content="${safeDesc}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:secure_url" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${safeTitle}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${safeTitle}">
  <meta name="twitter:description" content="${safeDesc}">
  <meta name="twitter:image" content="${image}">
  <link rel="canonical" href="${url}">`;
}

for (const file of files) {
  const filePath = path.join(root, file);
  let html = fs.readFileSync(filePath, 'utf8');

  // Remove previous injected block
  html = html.replace(/\n?\s*<!-- Open Graph \/ Social Share Preview -->[\s\S]*?<link rel="canonical"[^>]*>\s*/i, '\n');

  const title = pick(html, /<title>([^<]*)<\/title>/i) || 'KAE Wealth & Insurance Center';
  const description =
    pick(html, /<meta\s+name="description"\s+content="([^"]*)"/i) ||
    title;
  const imgSrc =
    pick(html, /plan-hero-img[\s\S]*?<img[^>]+src="([^"]+)"/i) ||
    pick(html, /article-cover-img[\s\S]*?<img[^>]+src="([^"]+)"/i) ||
    pick(html, /hero-[^"]*[\s\S]*?<img[^>]+src="([^"]+\.(?:png|jpe?g|webp)[^"]*)"/i) ||
    'assets/images/hero-articles.png';

  const url = `${SITE}/${file}`;
  const image = ogImage(imgSrc);
  const meta = buildMeta({ title, description, url, image });

  if (!/<meta\s+name="description"/i.test(html)) {
    html = html.replace(/<title>([^<]*)<\/title>/i, `<meta name="description" content="${description.replace(/"/g, '&quot;')}">\n  <title>$1</title>`);
  }

  html = html.replace(/(<title>[^<]*<\/title>)/i, `$1\n${meta}`);
  fs.writeFileSync(filePath, html);
  console.log('ok', file, '->', image.slice(0, 80));
}

console.log('done', files.length, 'files');
