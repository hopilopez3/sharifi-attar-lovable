import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://sharifiattar.com';
const CDN = 'https://cdn.pathao.com/uploads/enterprise/';
const DIST = path.resolve('dist');
const CATALOG_PATH = path.resolve('src/data/catalog.ts');

const TIER = {
  299: { '3ML': 299, '6ML': 499, '12ML': 899 },
  349: { '3ML': 349, '6ML': 599, '12ML': 1099 },
  449: { '3ML': 449, '6ML': 799, '12ML': 1399 },
  599: { '3ML': 599, '6ML': 999, '12ML': 1800 },
};

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractOils(tsSource) {
  const oils = [];
  const oilRegex =
    /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*(?:p12:\s*\d+,\s*)?img:\s*'([^']+)',\s*family:\s*'([^']+)',\s*tier:\s*(\d+),\s*acc:\s*'([^']+)',\s*top:\s*'([^']+)',\s*heart:\s*'([^']+)',\s*base:\s*'([^']+)',\s*long:\s*'([^']+)'/g;
  let m;
  while ((m = oilRegex.exec(tsSource)) !== null) {
    oils.push({
      id: m[1],
      name: m[2],
      img: m[3].startsWith('http') ? m[3] : CDN + m[3],
      family: m[4],
      tier: Number(m[5]),
      acc: m[6],
      top: m[7],
      heart: m[8],
      base: m[9],
      long: m[10],
    });
  }
  return oils;
}

function extractGifts(tsSource) {
  const gifts = [
    {
      id: 'PP9VZ6TQ',
      name: 'All-Rounder Discovery Pack',
      img: CDN + '585f1520-ba1f-457d-8a57-8d84fff0033c.webp',
      occ: 'Best-Seller Pack',
      inc: 'Jannatul Ferdous + Dunhill Desire + Versace Eros + Pacific Chill + Baccarat Rouge (5 x 3ML)',
      price: 1499,
    },
  ];
  const giftRegex =
    /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*(?:p12:\s*\d+,\s*)?img:\s*'([^']+)',\s*occ:\s*'([^']+)',\s*inc:\s*'([^']+)',\s*vars:\s*\[\{\s*l:\s*'([^']+)',\s*p:\s*(\d+)/g;
  let m;
  while ((m = giftRegex.exec(tsSource)) !== null) {
    gifts.push({
      id: m[1],
      name: m[2],
      img: m[3].startsWith('http') ? m[3] : CDN + m[3],
      occ: m[4],
      inc: `${m[5]} (${m[6]})`,
      price: Number(m[7]),
    });
  }
  return gifts;
}

function buildHtml(template, { title, description, canonical, image, schema, noscriptHtml }) {
  let html = template;
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"[\s\S]*?\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"[\s\S]*?\/>/,
    `<link rel="canonical" href="${canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"[\s\S]*?\/>/,
    `<meta property="og:url" content="${canonical}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"[\s\S]*?\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"[\s\S]*?\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"[\s\S]*?\/>/,
    `<meta property="og:image" content="${image}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"[\s\S]*?\/>/,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"[\s\S]*?\/>/,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"[\s\S]*?\/>/,
    `<meta name="twitter:image" content="${image}" />`
  );
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n    </script>`
  );
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root"></div>\n    <noscript>${noscriptHtml}</noscript>`
  );
  return html;
}

function main() {
  const indexPath = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }
  const template = fs.readFileSync(indexPath, 'utf-8');
  const tsSource = fs.readFileSync(CATALOG_PATH, 'utf-8');
  const oils = extractOils(tsSource);
  const gifts = extractGifts(tsSource);
  const today = new Date().toISOString().slice(0, 10);

  const sitemapUrls = [
    { loc: `${SITE}/`, priority: '1.0', changefreq: 'weekly' },
  ];

  // 1. Generate 34 individual product pages (/attar/<slug>/index.html)
  for (const oil of oils) {
    const slug = slugify(oil.name);
    const prices = { ...TIER[oil.tier], ...(['Shahi Oud','Tobacco Oud','Oud Rose','Kashmiri Oud'].includes(oil.name) ? { '12ML': 1799 } : {}) };
    const canonical = `${SITE}/attar/${slug}/`;
    const title = `${oil.name} Attar Price in Bangladesh (৳${prices['3ML']}) | 100% Pure Oil | Sharifi Attar BD`;
    const description = `Buy 100% pure alcohol-free ${oil.name} attar oil in Bangladesh from Sharifi Attar BD. Notes: ${oil.acc}. 3ML ৳${prices['3ML']}, 6ML ৳${prices['6ML']}, 12ML ৳${prices['12ML']}. Longevity ${oil.long}. Nationwide Cash on Delivery.`;

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Sharifi Attar BD', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: `${oil.name} Pure Attar Oil`, item: canonical },
          ],
        },
        {
          '@type': 'Product',
          name: `${oil.name} Pure Attar Oil`,
          image: [oil.img],
          description,
          sku: oil.id,
          brand: { '@type': 'Brand', name: 'Sharifi Attar BD' },
          category: 'Attar & Perfume Oil',
          url: canonical,
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: 'BDT',
            lowPrice: String(prices['3ML']),
            highPrice: String(prices['12ML']),
            offerCount: '3',
            availability: 'https://schema.org/InStock', shippingDetails: [{ '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } }, { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } }], hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7 },
            url: canonical,
            offers: [
              { '@type': 'Offer', name: `${oil.name} 3ML Emerald Roll-On`, priceCurrency: 'BDT', price: String(prices['3ML']), availability: 'https://schema.org/InStock', shippingDetails: [{ '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } }, { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } }], hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7 }, url: canonical },
              { '@type': 'Offer', name: `${oil.name} 6ML Amethyst Roll-On`, priceCurrency: 'BDT', price: String(prices['6ML']), availability: 'https://schema.org/InStock', shippingDetails: [{ '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } }, { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } }], hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7 }, url: canonical },
              { '@type': 'Offer', name: `${oil.name} 12ML Crimson Roll-On`, priceCurrency: 'BDT', price: String(prices['12ML']), availability: 'https://schema.org/InStock', shippingDetails: [{ '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } }, { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } }], hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7 }, url: canonical },
            ],
          },
        },
      ],
    };

    const noscriptHtml = `<main style="max-width:720px;margin:2rem auto;padding:1rem;font-family:sans-serif;color:#f7f1e5"><h1>${escapeHtml(oil.name)} Pure Attar Oil - Sharifi Attar BD</h1><p>${escapeHtml(description)}</p><p>Top: ${escapeHtml(oil.top)} | Heart: ${escapeHtml(oil.heart)} | Base: ${escapeHtml(oil.base)}</p><p>Delivered in ornate pocket roll-on bottles (3ML emerald green, 6ML purple amethyst, 12ML crimson red) with ribbed gold dome cap and matte white roll-on tip. Nationwide Cash on Delivery from Bashundhara City, Dhaka.</p><p><a href="${SITE}/">Explore all 34 pure attar oils at Sharifi Attar BD</a></p></main>`;

    const outDir = path.join(DIST, 'attar', slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      buildHtml(template, { title, description, canonical, image: oil.img, schema, noscriptHtml }),
      'utf-8'
    );
    sitemapUrls.push({ loc: canonical, priority: '0.85', changefreq: 'monthly' });
  }

  // 2. Generate 6 gift combo pages (/combos/<slug>/index.html)
  for (const gift of gifts) {
    const slug = slugify(gift.name);
    const canonical = `${SITE}/combos/${slug}/`;
    const title = `${gift.name} (৳${gift.price}) | Pure Attar Combo Pack Bangladesh | Sharifi Attar BD`;
    const description = `Order ${gift.name} by Sharifi Attar BD for ৳${gift.price}. Includes ${gift.inc}. 100% pure alcohol-free attar oils in pocket roll-on bottles with nationwide Cash on Delivery in Bangladesh.`;

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Sharifi Attar BD', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: gift.name, item: canonical },
          ],
        },
        {
          '@type': 'Product',
          name: gift.name,
          image: [gift.img],
          description,
          sku: gift.id,
          brand: { '@type': 'Brand', name: 'Sharifi Attar BD' },
          category: 'Attar Gift Set',
          url: canonical,
          offers: {
            '@type': 'Offer',
            priceCurrency: 'BDT',
            price: String(gift.price),
            availability: 'https://schema.org/InStock', shippingDetails: [{ '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka' } }, { '@type': 'OfferShippingDetails', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' } }], hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7 },
            url: canonical,
          },
        },
      ],
    };

    const noscriptHtml = `<main style="max-width:720px;margin:2rem auto;padding:1rem;font-family:sans-serif;color:#f7f1e5"><h1>${escapeHtml(gift.name)} - Sharifi Attar BD</h1><p>${escapeHtml(description)}</p><p><a href="${SITE}/">Explore all pure attar oils and gift sets at Sharifi Attar BD</a></p></main>`;

    const outDir = path.join(DIST, 'combos', slug);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      buildHtml(template, { title, description, canonical, image: gift.img, schema, noscriptHtml }),
      'utf-8'
    );
    sitemapUrls.push({ loc: canonical, priority: '0.80', changefreq: 'monthly' });
  }

  // 3. Generate full sitemap.xml with all 41 URLs
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls
    .map(
      (u) =>
        `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`SEO generator complete: ${oils.length} attar pages + ${gifts.length} combo pages + sitemap.xml (${sitemapUrls.length} URLs).`);
}

main();
