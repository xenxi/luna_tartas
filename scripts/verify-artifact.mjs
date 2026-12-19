import { showcase } from '../src/content/showcase.ts';
import { isCommercial } from '../src/config/site-mode.ts';
import { isSkyScript } from './sky-scripts.mjs';
import { access, readdir, readFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve, sep } from 'node:path';

const dist = resolve(process.env.DIST_DIR ?? 'dist');
const siteOrigin = 'https://lunatartas.es';
const deploymentBase =
  (process.env.PAGES_BASE_PATH ?? '/').replace(/\/+$/, '') || '/';
const htmlFiles = [];
const scriptFiles = [];
const stylesheetFiles = new Set();

async function walk(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const pathname = join(directory, entry.name);
    if (entry.isDirectory()) await walk(pathname);
    else if (extname(entry.name) === '.js') scriptFiles.push(pathname);
    else if (extname(entry.name) === '.html') htmlFiles.push(pathname);
  }
}

function routeFor(file) {
  const pathname = relative(dist, file).replaceAll('\\', '/');
  return pathname === 'index.html'
    ? '/'
    : `/${pathname.replace(/index\.html$/, '')}`;
}

function fail(message) {
  throw new Error(`Artifact contract failed: ${message}`);
}

function artifactRoute(href) {
  if (deploymentBase === '/') return href;
  if (href === deploymentBase) return '/';
  return href.startsWith(`${deploymentBase}/`)
    ? href.slice(deploymentBase.length)
    : href;
}

function isAllowedAnalyticsModule(tagName, src) {
  return (
    tagName === 'script' &&
    /^\/_astro\/Analytics(?:Consent|Instrumentation)\.astro_astro_type_script_[^/]+\.js$/i.test(
      src,
    )
  );
}

function isAllowedProductGalleryModule(route, tagName, src) {
  return (
    tagName === 'script' &&
    route.startsWith('/productos/') &&
    /^\/_astro\/ProductGallery\.astro_astro_type_script_[^/]+\.js$/i.test(src)
  );
}

function isAllowedSearchModule(route, tagName, src) {
  return (
    tagName === 'script' &&
    (/^\/_astro\/SearchOverlay\.astro_astro_type_script_[^/]+\.js$/i.test(
      src,
    ) ||
      (route === '/buscar/' &&
        /^\/_astro\/SearchPage\.astro_astro_type_script_[^/]+\.js$/i.test(src)))
  );
}

function isAllowedFavoritesModule(tagName, src) {
  return (
    tagName === 'script' &&
    /^\/_astro\/FavoritesClient\.astro_astro_type_script_[^/]+\.js$/i.test(src)
  );
}

function isAllowedProductListingModule(route, tagName, src) {
  return (
    tagName === 'script' &&
    route === '/productos/' &&
    /^\/_astro\/ProductListing\.astro_astro_type_script_[^/]+\.js$/i.test(src)
  );
}

const inquiryHref = `href="${showcase.contact.href}"`;

function verifyInquiry(html, route) {
  if (
    !html.includes(showcase.notice) ||
    !html.includes(inquiryHref) ||
    !html.includes(showcase.contact.label)
  )
    fail(`${route} is missing the showcase notice or general inquiry link`);
}

function verifyShowcase(text, file) {
  // Check generated output too: free-text YAML, metadata and photo captions
  // can contain commercial information independent of the structured price.
  const forbidden =
    /€|&euro;|\d\s*(?:eur|euros?)\b|\d['’]\d{2}\b|\bwa\.me\/|api\.whatsapp\.com|data-(?:amount|contact-url|budget|price|minor|review|prepare|analytics-contact-whatsapp)\b|name="hasta"|value="price-(?:asc|desc)"|"offers"\s*:|"(?:lowPrice|priceCurrency|amountMinor)"\s*:|"(?:Aggregate)?Offer"/i;
  const match = text.match(forbidden);
  if (match)
    fail(`${file} exposes commercial data in showcase mode (${match[0]})`);
}

await walk(dist);
if (htmlFiles.length === 0) fail('no HTML pages found');

if (!isCommercial) {
  for (const file of scriptFiles) {
    const script = await readFile(file, 'utf8');
    if (/€|\bwa\.me\/|api\.whatsapp\.com|\d\s*(?:eur|euros?)\b/i.test(script))
      fail(
        `${relative(dist, file)} contains commercial pricing or WhatsApp links`,
      );
  }
}

const available = new Set(htmlFiles.map(routeFor));
const pages = new Map();
for (const file of htmlFiles) {
  const route = routeFor(file);
  const html = await readFile(file, 'utf8');
  pages.set(route, html);
  if (!isCommercial) {
    // Only the exact general inquiry link is allowed. Catalog and JS stay link-free.
    verifyShowcase(html.replaceAll(inquiryHref, ''), route);
    if (
      [
        '/',
        '/contacto/',
        '/envios-y-entregas/',
        '/preguntas-frecuentes/',
      ].includes(route)
    )
      verifyInquiry(html, route);
  }

  if (!/^<!doctype html>/i.test(html)) fail(`${route} has no HTML doctype`);
  if (!/<main(?:\s|>)/i.test(html)) fail(`${route} has no main landmark`);
  if ((html.match(/<h1(?:\s|>)/gi) ?? []).length !== 1) {
    fail(`${route} must have exactly one h1`);
  }
  for (const match of html.matchAll(
    /<(script|style)\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi,
  )) {
    const tagName = match[1].toLowerCase();
    if (
      !(tagName === 'script' && isSkyScript(route, artifactRoute(match[2]))) &&
      !isAllowedAnalyticsModule(tagName, match[2]) &&
      !isAllowedProductGalleryModule(route, tagName, match[2]) &&
      !isAllowedSearchModule(route, tagName, match[2]) &&
      !isAllowedFavoritesModule(tagName, match[2]) &&
      !isAllowedProductListingModule(route, tagName, match[2])
    ) {
      fail(`${route} loads an unexpected client asset`);
    }
  }
  if (/\b(?:TBD|FIXTURE|draft)\b/i.test(html)) {
    fail(`${route} contains a non-public placeholder`);
  }
  for (const match of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
    const reference = match[1].trim();
    if (reference === '') fail(`${route} contains an empty ${match[0]}`);

    if (reference.startsWith('/') && !reference.startsWith('//')) {
      const assetPath = artifactRoute(reference.split('#')[0].split('?')[0]);
      if (assetPath.startsWith('/_astro/')) {
        const file = join(dist, assetPath.slice(1));
        try {
          await access(file);
        } catch {
          fail(`${route} references missing asset ${reference}`);
        }
        if (assetPath.endsWith('.css')) stylesheetFiles.add(file);
      }
    }
  }
}

for (const file of stylesheetFiles) {
  const css = await readFile(file, 'utf8');
  for (const match of css.matchAll(
    /url\(\s*(?:"([^"]+)"|'([^']+)'|([^'"\s)]+))\s*\)/gi,
  )) {
    const reference = (match[1] ?? match[2] ?? match[3]).trim();
    if (
      reference.startsWith('#') ||
      reference.startsWith('//') ||
      /^[a-z][a-z\d+.-]*:/i.test(reference)
    ) {
      continue;
    }

    const pathname = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
    const target = reference.startsWith('/')
      ? resolve(dist, artifactRoute(pathname).slice(1))
      : resolve(dirname(file), pathname);
    if (target !== dist && !target.startsWith(`${dist}${sep}`)) {
      fail(
        `${relative(dist, file)} references asset outside dist ${reference}`,
      );
    }
    try {
      await access(target);
    } catch {
      fail(`${relative(dist, file)} references missing asset ${reference}`);
    }
  }
}

for (const [route, html] of pages) {
  for (const match of html.matchAll(/href="([^"]+)"/g)) {
    const href = match[1];
    if (!href.startsWith('/') || href.startsWith('//')) continue;
    const target = artifactRoute(href.split('#')[0].split('?')[0]);
    if (
      target.startsWith('/_astro/') ||
      target.includes('/_astro/') ||
      target.endsWith('.xml') ||
      target.endsWith('.txt') ||
      target === '/catalog.json'
    )
      continue;
    if (!available.has(target)) fail(`${route} links to missing ${href}`);
  }
}

const home = pages.get('/');
if (home === undefined) fail('homepage is missing');
const productsPath =
  deploymentBase === '/' ? '/productos/' : `${deploymentBase}/productos/`;
if (!home.includes(`href="${productsPath}"`)) {
  fail('homepage has no products discovery CTA');
}

const catalog = JSON.parse(await readFile(join(dist, 'catalog.json'), 'utf8'));
if (!Array.isArray(catalog.products) || catalog.products.length === 0) {
  fail('catalog has no published product for the critical smoke');
}

if (!isCommercial) verifyShowcase(JSON.stringify(catalog), 'catalog.json');
const listing = pages.get('/productos/') ?? '';
if (
  isCommercial &&
  (!listing.includes('data-budget') || !listing.includes('value="price-asc"'))
) {
  fail('commercial listing is missing price controls');
}

for (const product of catalog.products) {
  if (
    typeof product.url !== 'string' ||
    !product.url.startsWith(`${siteOrigin}/`)
  ) {
    fail(`product ${product.id} has no canonical URL`);
  }
  const productPath = new URL(product.url).pathname;
  const productHtml = pages.get(productPath);
  if (productHtml === undefined) fail(`product ${product.id} page is missing`);
  if (!productHtml.includes(`<link rel="canonical" href="${product.url}">`)) {
    fail(`product ${product.id} canonical does not match catalog.json`);
  }
  if (!isCommercial) {
    if (
      product.price?.kind !== 'on_request' ||
      Object.keys(product.price).length !== 1
    )
      fail(`product ${product.id} exposes a price in catalog.json`);
    verifyInquiry(productHtml, productPath);
    continue;
  }
  if (
    product.price.kind !== 'on_request' &&
    (!productHtml.includes('€') || !/"offers"\s*:/.test(productHtml))
  ) {
    fail(
      `product ${product.id} lacks its commercial price or structured offer`,
    );
  }
  if (!/href="https:\/\/wa\.me\/\d+\?text=[^"]+"/i.test(productHtml)) {
    fail(`product ${product.id} has no WhatsApp conversion CTA`);
  }
}

await access(join(dist, 'sitemap.xml'));
await access(join(dist, 'robots.txt'));
console.log(
  `Artifact contract PASS: ${htmlFiles.length} HTML pages, ${catalog.products.length} products, no empty links, placeholders, broken internal links, or missing critical CTAs.`,
);
