const fs = require('fs');
const path = require('path');

const ROUTES = [
  { path: '/about', key: 'about' },
  { path: '/gallery', key: 'gallery' },
  { path: '/events', key: 'events' },
  { path: '/services/weekly-programs', key: 'weeklyPrograms' },
  { path: '/services/religious-services', key: 'religiousServices' },
  { path: '/services/akhand-path', key: 'akhandPath' },
  { path: '/services/sehaj-path', key: 'sehajPath' },
  { path: '/services/sukhmani-sahib', key: 'sukhmaniSahib' },
  { path: '/services/anand-karaj', key: 'anandKaraj' },
  { path: '/services/antim-ardas-ceremony', key: 'antimArdas' },
  { path: '/contact', key: 'contact' },
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function interpolate(template, templeName) {
  return String(template).replace(/\{\{temple\}\}/g, templeName);
}

function replaceMetaContent(html, attrName, attrValue, newContent) {
  const escaped = escapeHtml(newContent);
  const tagPattern = new RegExp(
    `<meta\\b[^>]*\\b${attrName}\\s*=\\s*["']?${attrValue}["']?(?=[\\s/>])[^>]*>`,
    'i'
  );
  return html.replace(tagPattern, tag => {
    if (/\bcontent\s*=\s*"[^"]*"/i.test(tag)) {
      return tag.replace(/\bcontent\s*=\s*"[^"]*"/i, `content="${escaped}"`);
    }
    if (/\bcontent\s*=\s*'[^']*'/i.test(tag)) {
      return tag.replace(/\bcontent\s*=\s*'[^']*'/i, `content="${escaped}"`);
    }
    return tag.replace(/\/?>$/, ` content="${escaped}">`);
  });
}

function generateSeoPages(docsPath) {
  const settingsPath = path.join(__dirname, '../public/assets/config/app-settings.json');
  const localePath = path.join(__dirname, '../public/assets/i18n/en.json');
  const indexHtmlPath = path.join(docsPath, 'index.html');

  const settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8'));
  const locale = JSON.parse(fs.readFileSync(localePath, 'utf8'));
  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');

  const templeName = settings.temple.name;
  const siteUrl = (settings.seo?.siteUrl || 'https://ricgurudwara.org').replace(/\/+$/, '');

  for (const route of ROUTES) {
    const meta = locale.meta?.[route.key];
    if (!meta?.title || !meta?.description) {
      throw new Error(`Missing meta.${route.key} title or description in en.json`);
    }

    const rawTitle = interpolate(meta.title, templeName);
    const title = `${rawTitle} - ${templeName}`;
    const description = interpolate(meta.description, templeName);
    const canonicalUrl = `${siteUrl}${route.path}`;

    let html = baseHtml;
    html = html.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
    html = replaceMetaContent(html, 'name', 'description', description);
    html = replaceMetaContent(html, 'property', 'og:title', title);
    html = replaceMetaContent(html, 'property', 'og:description', description);
    html = replaceMetaContent(html, 'property', 'og:url', canonicalUrl);
    html = replaceMetaContent(html, 'name', 'twitter:title', title);
    html = replaceMetaContent(html, 'name', 'twitter:description', description);
    html = html.replace(
      /(<link\s+rel="canonical"\s+href=")[^"]*("[^>]*>)/i,
      `$1${escapeHtml(canonicalUrl)}$2`
    );

    const routeDir = path.join(docsPath, route.path.replace(/^\/+/, ''));
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, 'index.html'), html, 'utf8');
  }

  console.log(`✓ Generated SEO HTML for ${ROUTES.length} routes`);

  const sitemapPath = path.join(docsPath, 'sitemap.xml');
  if (fs.existsSync(sitemapPath)) {
    const today = new Date().toISOString().slice(0, 10);
    const sitemap = fs
      .readFileSync(sitemapPath, 'utf8')
      .replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`);
    fs.writeFileSync(sitemapPath, sitemap, 'utf8');
    console.log(`✓ Updated sitemap.xml <lastmod> to ${today}`);
  }
}

if (require.main === module) {
  generateSeoPages(path.join(__dirname, '../docs'));
}

module.exports = { generateSeoPages, ROUTES };
