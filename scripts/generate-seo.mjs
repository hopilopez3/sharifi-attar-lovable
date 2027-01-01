import fs from 'node:fs';
import path from 'node:path';

const SITE = 'https://sharifiattar.com';
const CDN = 'https://cdn.pathao.com/uploads/enterprise/';
const DIST = path.resolve('dist');
const CATALOG_PATH = path.resolve('src/data/catalog.ts');
const TODAY = new Date().toISOString().slice(0, 10);
const TIER = { 299: { '3ML': 299, '6ML': 499, '12ML': 899 }, 349: { '3ML': 349, '6ML': 599, '12ML': 1099 }, 449: { '3ML': 449, '6ML': 799, '12ML': 1399 }, 599: { '3ML': 599, '6ML': 999, '12ML': 1800 } };
const INSPIRED = new Set(['Tygar','Khamrah','Hugo Boss','Versace Eros','Prada Paradoxe','Paris Hilton Style','Dunhill Desire','Althair','Vibrato','Pacific Chill','Silver Mountain','Most Wanted','Madawi']);
const slugify = (t) => t.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const disp = (name) => INSPIRED.has(name) ? `${name} Inspired` : name;
const tk = (n) => `৳${n.toLocaleString('en-IN')} BDT`;

function extractOils(src) {
  const oils = [];
  const re = /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*(?:p12:\s*(\d+),\s*)?img:\s*'([^']+)',\s*family:\s*'([^']+)',\s*tier:\s*(\d+),\s*acc:\s*'([^']+)',\s*top:\s*'([^']+)',\s*heart:\s*'([^']+)',\s*base:\s*'([^']+)',\s*long:\s*'([^']+)'(?:,\s*slug:\s*'([^']+)')?(?:,\s*alias:\s*'([^']+)')?(?:,\s*disclaimer:\s*'([^']+)')?/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const tier = Number(m[6]);
    const prices = { ...TIER[tier] };
    if (m[3]) prices['12ML'] = Number(m[3]);
    oils.push({ id: m[1], name: m[2], img: m[4].startsWith('http') ? m[4] : CDN + m[4], family: m[5], tier, acc: m[7], top: m[8], heart: m[9], base: m[10], long: m[11], slug: m[12], alias: m[13], disclaimer: m[14], prices });
  }
  return oils;
}

function extractGifts(src) {
  const gifts = [{ id: 'PP9VZ6TQ', name: 'All-Rounder Discovery Pack', img: CDN + '585f1520-ba1f-457d-8a57-8d84fff0033c.webp', occ: 'Best-Seller Pack', inc: 'Jannatul Ferdous + Dunhill Desire + Versace Eros + Pacific Chill + Baccarat Rouge (5 x 3ML)', vars: [{ l: '5 x 3ML', p: 1499 }] }];
  const re = /\{\s*id:\s*'([^']+)',\s*name:\s*'([^']+)',\s*img:\s*'([^']+)',\s*occ:\s*'([^']+)',\s*inc:\s*'([^']+)',\s*vars:\s*\[([^\]]+)\]/g;
  let m;
  while ((m = re.exec(src)) !== null) {
    const vars = [];
    const vre = /l:\s*'([^']+)',\s*p:\s*(\d+)/g;
    let v;
    while ((v = vre.exec(m[6])) !== null) vars.push({ l: v[1], p: Number(v[2]) });
    gifts.push({ id: m[1], name: m[2], img: m[3].startsWith('http') ? m[3] : CDN + m[3], occ: m[4], inc: m[5], vars });
  }
  return [...new Map(gifts.map(g=>[g.id,g])).values()];
}

const shipping = [
  { '@type': 'OfferShippingDetails', name: 'Dhaka City delivery', shippingRate: { '@type': 'MonetaryAmount', value: 60, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD', addressRegion: 'Dhaka City' }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' } } },
  { '@type': 'OfferShippingDetails', name: 'Outside Dhaka City incl. Gazipur/suburban delivery', shippingRate: { '@type': 'MonetaryAmount', value: 120, currency: 'BDT' }, shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'BD' }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 3, unitCode: 'DAY' } } },
];
const returnPolicy = { '@type': 'MerchantReturnPolicy', applicableCountry: 'BD', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 7, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn', description: '7-day replacement for damaged, broken, leaking or wrong items, verified with an unboxing video.' };
const offer = (name, price, url) => ({ '@type': 'Offer', name, price, priceCurrency: 'BDT', availability: 'https://schema.org/InStock', url, itemCondition: 'https://schema.org/NewCondition', shippingDetails: shipping, hasMerchantReturnPolicy: returnPolicy });
const breadcrumb = (name, url) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` }, { '@type': 'ListItem', position: 2, name: 'Attar Price in Bangladesh', item: `${SITE}/attar/` }, { '@type': 'ListItem', position: 3, name, item: url }] });
const faqSchema = (faqs) => ({ '@type': 'FAQPage', mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

function buildHtml(template, { title, description, canonical, image, schema, content }) {
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
  const meta = (attr, key, val) => {
    const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*" ?/?>`);
    const tag = `<meta ${attr}="${key}" content="${esc(val)}" />`;
    html = re.test(html) ? html.replace(re, tag) : html.replace('</head>', `${tag}</head>`);
  };
  meta('name', 'description', description);
  meta('property', 'og:title', title); meta('property', 'og:description', description);
  meta('property', 'og:url', canonical); meta('property', 'og:image', image);
  meta('name', 'twitter:title', title); meta('name', 'twitter:description', description); meta('name', 'twitter:image', image);
  const canRe = /<link rel="canonical" href="[^"]*" ?\/?>/;
  html = canRe.test(html) ? html.replace(canRe, `<link rel="canonical" href="${canonical}" />`) : html.replace('</head>', `<link rel="canonical" href="${canonical}" /></head>`);
  const ld = Array.isArray(schema) ? schema : [schema];
  html = html.replace('</head>', ld.map((s) => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('') + '</head>');
  if (content) { const nav = `<header style="position:sticky;top:0;z-index:50;background:#06231b;color:#f3e9d2;padding:12px 16px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;font-family:Georgia,'Noto Sans Bengali','Hind Siliguri',serif"><a href="/" style="color:#d4af37;font-weight:700;text-decoration:none">Sharifi Attar BD</a><nav style="display:flex;flex-wrap:wrap;gap:10px 14px;font-size:14px"><a style="color:inherit" href="/#occasions">Occasions</a><a style="color:inherit" href="/#vault">Vault</a><a style="color:inherit" href="/#layering">Layering</a><a style="color:inherit" href="/#collection">Collection</a><a style="color:inherit" href="/#combo">Combo</a><a style="color:inherit" href="/#faq">FAQ</a><a style="color:inherit" href="/track-order/">Track</a><a style="color:inherit" href="/?search=1">Search</a><a style="color:inherit" href="/?bag=1">Bag</a></nav></header>`; const foot = `<footer style="background:#06231b;color:#f3e9d2;padding:24px 16px;font-family:Georgia,'Noto Sans Bengali','Hind Siliguri',serif;font-size:14px"><p>Free delivery on orders ৳2,500+ · সারাদেশে ক্যাশ অন ডেলিভারি</p><p><a style="color:#d4af37" href="/guides/best-attar-in-bangladesh-by-occasion/">Attar guides</a> · <a style="color:#d4af37" href="/return-policy/">Return policy / রিটার্ন নীতি</a> · <a style="color:#d4af37" href="mailto:info@sharifiattar.com">info@sharifiattar.com</a></p><p>© ${new Date().getFullYear()} Sharifi Attar BD</p></footer>`; html = html.replace('<div id="root"></div>', `<div id="root">${nav}<main style="max-width:860px;margin:0 auto;padding:24px 16px;font-family:Georgia,'Noto Sans Bengali','Hind Siliguri',serif;line-height:1.7">${content}</main>${foot}</div>`); }
  return html;
}

const style = 'max-width:880px;margin:0 auto;padding:2rem 1.2rem 4rem;color:#f7f1e5;background:#071510;font-family:Georgia,'Noto Sans Bengali','Hind Siliguri',serif;line-height:1.65';
const table = (rows) => `<table style="border-collapse:collapse;width:100%;margin:1rem 0"><thead><tr><th align="left">Size</th><th align="left">Price (BDT)</th><th align="left">Total with Dhaka City delivery (৳60)</th><th align="left">Total outside Dhaka City incl. Gazipur (৳120)</th></tr></thead><tbody>${rows.map(([s, p]) => `<tr><td>${esc(s)}</td><td>${tk(p)}</td><td>${tk(p + 60)}</td><td>${tk(p + 120)}</td></tr>`).join('')}</tbody></table>`;
const faqHtml = (faqs) => `<section><h2>Frequently asked questions</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}</section>`;
const deliveryText = 'Cash on Delivery across Bangladesh. Dhaka City delivery is ৳60 within 2 days. Outside Dhaka City, including Gazipur and suburban areas, delivery is ৳120 within 3 days. Pay only when your parcel arrives.';
const bottleText = 'You receive the actual Sharifi Attar ornate pocket roll-on bottle in the size you choose (3ML, 6ML or 12ML). Bottle colour may vary, so no colour is promised in the listing text. The oil inside is 100% pure and alcohol-free, with nothing mixed.';

function oilFaqs(o) {
  const d = disp(o.name); const p = o.prices;
  return [
    [`What is the ${d} attar price in Bangladesh?`, `${d} attar price in Bangladesh is ${tk(p['3ML'])} for 3ML, ${tk(p['6ML'])} for 6ML and ${tk(p['12ML'])} for 12ML at Sharifi Attar BD, with Cash on Delivery.`],
    [`${o.name} আতরের দাম কত?`, `${o.name} আতরের দাম 3ML ${tk(p['3ML'])}, 6ML ${tk(p['6ML'])} এবং 12ML ${tk(p['12ML'])}। ক্যাশ অন ডেলিভারিতে সারাদেশে পাঠানো হয়।`],
    [`What sizes is ${d} available in?`, `${d} is available in 3ML (${tk(p['3ML'])}), 6ML (${tk(p['6ML'])}) and 12ML (${tk(p['12ML'])}) ornate pocket roll-on bottles.`],
    [`Is ${d} pure and alcohol-free?`, `Yes. Sharifi Attar ${d} is 100% pure attar oil, alcohol-free, with nothing mixed. Notes: top ${o.top}; heart ${o.heart}; base ${o.base}.`],
    [`How much is delivery for ${d} in BD?`, deliveryText],
    [`Can I buy ${d} from a Dhaka shop?`, `Sharifi Attar BD sells online with Cash on Delivery. Dhaka City delivery is ৳60 within 2 days; outside Dhaka City including Gazipur/suburban is ৳120 within 3 days. Order on this page or WhatsApp +8801620413401.`],
    [`What if my ${d} bottle arrives damaged?`, 'We offer 7-day replacement for damaged, broken, leaking or wrong items, verified with an unboxing video.'],
  ];
}

function main() {
  if (!fs.existsSync(DIST)) { console.warn('[seo] dist/ not found, skipping'); return; }
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const src = fs.readFileSync(CATALOG_PATH, 'utf8');
  const oils = extractOils(src); const gifts = extractGifts(src);
  const urls = [{ loc: `${SITE}/`, priority: '1.0', changefreq: 'weekly' }, { loc: `${SITE}/attar/`, priority: '0.95', changefreq: 'weekly' }, { loc: `${SITE}/track-order/`, priority: '0.60', changefreq: 'monthly' }];
  const write = (dir, html) => { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'index.html'), html); };

  for (const o of oils) {
    const slug = (o.slug || slugify(o.name)); const canonical = `${SITE}/attar/${slug}/`; const d = disp(o.name); const p = o.prices;
    const title = `${d} Attar Price in Bangladesh (${tk(p['3ML'])}) | Sharifi Attar BD`;
    const description = `${d} attar price in Bangladesh: 3ML ${tk(p['3ML'])}, 6ML ${tk(p['6ML'])}, 12ML ${tk(p['12ML'])}. 100% pure, alcohol-free. Cash on Delivery — Dhaka City ৳60, outside incl. Gazipur ৳120.`;
    const related = oils.filter((x) => x.id !== o.id && x.family === o.family).concat(oils.filter((x) => x.id !== o.id && x.family !== o.family)).slice(0, 3);
    const faqs = oilFaqs(o); if (o.alias) faqs.push([`Is ${o.name} also known as ${o.alias}?`, `Yes. ${o.name} is the same attar previously listed as ${o.alias}; only the display name has been corrected.`]); if (o.disclaimer) faqs.push([`Is ${o.name} an original designer perfume?`, o.disclaimer]);
    const content = `<main style="${style}"><nav><a href="/">Home</a> / <a href="/attar/">Attar Price in Bangladesh</a> / ${esc(d)}</nav>`
      + `<h1>${esc(d)} Attar Price in Bangladesh</h1>`
      + `<p>${esc(d)} attar price in Bangladesh is <strong>${tk(p['3ML'])} for 3ML</strong>, ${tk(p['6ML'])} for 6ML and ${tk(p['12ML'])} for 12ML at Sharifi Attar BD. It is a 100% pure, alcohol-free ${esc(o.family.toLowerCase())} attar oil with ${esc(o.acc.toLowerCase())} character, available with Cash on Delivery across Bangladesh.</p>`
      + (INSPIRED.has(o.name) ? `<p><strong>Inspired fragrance:</strong> ${esc(d)} is our inspired interpretation, honestly labelled Inspired. It is not the original designer product and Sharifi Attar BD is not affiliated with the original brand.</p>` : '')
      + `<img src="/images/bottle_3ml_emerald.webp" alt="${esc(d)} attar price in Bangladesh — actual Sharifi Attar ornate pocket roll-on bottle" width="174" height="387" />`
      + `<img src="${esc(o.img)}" alt="${esc(d)} attar oil price in Bangladesh ${tk(p['3ML'])} 3ML roll-on" loading="lazy" />`
      + `<h2>${esc(d)} price list (BDT)</h2>${table([['3ML', p['3ML']], ['6ML', p['6ML']], ['12ML', p['12ML']]])}`
      + `<h2>Notes</h2><p>Top: ${esc(o.top)}. Heart: ${esc(o.heart)}. Base: ${esc(o.base)}. Family: ${esc(o.family)}. Longevity: ${esc(o.long)}.</p>`
      + `<h2>Delivery and Cash on Delivery</h2><p>${deliveryText}</p><h2>Bottle you receive</h2><p>${bottleText}</p>`
      + `<section lang="bn"><h2>${esc(o.name)} আতরের দাম</h2><p>${esc(o.name)} আতরের দাম কত? 3ML ${tk(p['3ML'])}, 6ML ${tk(p['6ML'])}, 12ML ${tk(p['12ML'])}। এটি ১০০% খাঁটি, অ্যালকোহল-মুক্ত আতর। ঢাকা সিটিতে ডেলিভারি ৳60 (২ দিন), ঢাকা সিটির বাইরে গাজীপুর/শহরতলিসহ ৳120 (৩ দিন)। ক্যাশ অন ডেলিভারি।</p></section>`
      + faqHtml(faqs)
      + `<h2>Related attars</h2><ul>${related.map((r) => `<li><a href="/attar/${(r.slug || slugify(r.name))}/">${esc(disp(r.name))} attar price in Bangladesh — from ${tk(r.prices['3ML'])}</a></li>`).join('')}</ul>`
      + `<p><a href="/attar/">See the full attar price list in Bangladesh</a> · <a href="/attar/combo-designer-luxury-trio/">Designer Luxury Trio combo price</a> · <a href="/#faq">Attar buying guide and FAQ</a> · <a href="/track-order/">Track your order</a></p></main>`;
    const schema = [
      { '@context': 'https://schema.org', '@type': 'Product', name: `${d} Attar Oil`, description, image: [o.img, `${SITE}/images/bottle_3ml_emerald.webp`], brand: { '@type': 'Brand', name: 'Sharifi Attar BD' }, category: 'Attar Oil', sku: o.id, offers: ['3ML', '6ML', '12ML'].map((s) => offer(`${d} ${s}`, p[s], canonical)) },
      { '@context': 'https://schema.org', ...breadcrumb(`${d} Attar Price in Bangladesh`, canonical) },
      { '@context': 'https://schema.org', ...faqSchema(faqs) },
    ];
    write(path.join(DIST, 'attar', slug), buildHtml(template, { title, description, canonical, image: o.img, schema, content }));
    urls.push({ loc: canonical, priority: '0.85', changefreq: 'weekly' });
  }

  for (const g of gifts) {
    const slug = slugify(g.name); const canonical = `${SITE}/attar/combo-${slug}/`;
    const min = Math.min(...g.vars.map((v) => v.p));
    const title = `${g.name} Combo Attar Price in Bangladesh (${tk(min)}) | Sharifi Attar BD`;
    const description = `${g.name} combo attar price in Bangladesh: ${g.vars.map((v) => `${v.l} ${tk(v.p)}`).join(', ')}. Includes ${g.inc}. 100% pure, alcohol-free. Cash on Delivery — Dhaka City ৳60, outside incl. Gazipur ৳120.`;
    const faqs = [
      [`What is the ${g.name} combo price in Bangladesh?`, `${g.name} combo price in Bangladesh is ${g.vars.map((v) => `${tk(v.p)} for ${v.l}`).join(', ')} at Sharifi Attar BD, with Cash on Delivery.`],
      [`${g.name} কম্বোর দাম কত?`, `${g.name} কম্বোর দাম ${g.vars.map((v) => `${v.l} ${tk(v.p)}`).join(', ')}। ক্যাশ অন ডেলিভারিতে সারাদেশে পাঠানো হয়।`],
      [`What is included in ${g.name}?`, `Includes: ${g.inc}. Occasion: ${g.occ}.`],
      [`Is the ${g.name} combo pure and alcohol-free?`, 'Yes. Every Sharifi Attar oil in this combo is 100% pure, alcohol-free, with nothing mixed.'],
      [`How much is delivery for ${g.name} in BD?`, deliveryText],
      [`Can I buy ${g.name} from a Dhaka shop?`, 'Sharifi Attar BD sells online with Cash on Delivery. Dhaka City delivery is ৳60 within 2 days; outside Dhaka City including Gazipur/suburban is ৳120 within 3 days. WhatsApp +8801620413401.'],
      [`What if my ${g.name} arrives damaged?`, 'We offer 7-day replacement for damaged, broken, leaking or wrong items, verified with an unboxing video.'],
    ];
    const content = `<main style="${style}"><nav><a href="/">Home</a> / <a href="/attar/">Attar Price in Bangladesh</a> / ${esc(g.name)}</nav>`
      + `<h1>${esc(g.name)} Combo Attar Price in Bangladesh</h1>`
      + `<p>${esc(g.name)} combo attar price in Bangladesh starts at <strong>${tk(min)}</strong> at Sharifi Attar BD. Includes ${esc(g.inc)}. All oils are 100% pure and alcohol-free, with Cash on Delivery across Bangladesh.</p>`
      + `<img src="/images/bottle_3ml_emerald.webp" alt="${esc(g.name)} combo attar price in Bangladesh — actual Sharifi Attar ornate pocket roll-on bottle" width="174" height="387" />`
      + `<img src="${esc(g.img)}" alt="${esc(g.name)} combo attar price in Bangladesh from ${tk(min)}" loading="lazy" />`
      + `<h2>${esc(g.name)} price list (BDT)</h2>${table(g.vars.map((v) => [v.l, v.p]))}`
      + `<h2>What is included</h2><p>${esc(g.inc)}. Occasion: ${esc(g.occ)}.</p>`
      + `<h2>Delivery and Cash on Delivery</h2><p>${deliveryText}</p><h2>Bottles you receive</h2><p>${bottleText}</p>`
      + `<section lang="bn"><h2>${esc(g.name)} কম্বোর দাম</h2><p>দাম কত? ${g.vars.map((v) => `${esc(v.l)} ${tk(v.p)}`).join(', ')}। ঢাকা সিটিতে ডেলিভারি ৳60 (২ দিন), ঢাকা সিটির বাইরে গাজীপুর/শহরতলিসহ ৳120 (৩ দিন)। ক্যাশ অন ডেলিভারি।</p></section>`
      + faqHtml(faqs)
      + `<h2>Related combos and attars</h2><ul>${gifts.filter((x) => x.id !== g.id).slice(0, 3).map((r) => `<li><a href="/attar/combo-${(r.slug || slugify(r.name))}/">${esc(r.name)} combo attar price in Bangladesh — from ${tk(Math.min(...r.vars.map((v) => v.p)))}</a></li>`).join('')}${oils.slice(0, 2).map((r) => `<li><a href="/attar/${(r.slug || slugify(r.name))}/">${esc(disp(r.name))} attar price in Bangladesh — from ${tk(r.prices['3ML'])}</a></li>`).join('')}</ul>`
      + `<p><a href="/attar/">See the full attar price list in Bangladesh</a> · <a href="/#faq">Attar buying guide and FAQ</a> · <a href="/track-order/">Track your order</a></p></main>`;
    const schema = [
      { '@context': 'https://schema.org', '@type': 'Product', name: `${g.name} Combo Attar`, description, image: [g.img], brand: { '@type': 'Brand', name: 'Sharifi Attar BD' }, category: 'Attar Combo Pack', sku: g.id, offers: g.vars.map((v) => offer(`${g.name} ${v.l}`, v.p, canonical)) },
      { '@context': 'https://schema.org', ...breadcrumb(`${g.name} Combo Attar Price in Bangladesh`, canonical) },
      { '@context': 'https://schema.org', ...faqSchema(faqs) },
    ];
    write(path.join(DIST, 'attar', `combo-${slug}`), buildHtml(template, { title, description, canonical, image: g.img, schema, content }));
    urls.push({ loc: canonical, priority: '0.80', changefreq: 'weekly' });
  }

  const hubTitle = 'Attar Price in Bangladesh — Full Price List | Sharifi Attar BD';
  const hubDesc = `Attar price in Bangladesh: full Sharifi Attar BD price list for ${oils.length} pure alcohol-free attar oils (3ML/6ML/12ML) and ${gifts.length} combos. Cash on Delivery — Dhaka City ৳60, outside incl. Gazipur ৳120.`;
  const hubFaqs = [
    ['What is the attar price in Bangladesh?', `Sharifi Attar BD pure alcohol-free attar prices in Bangladesh start from ${tk(Math.min(...oils.map((o) => o.prices['3ML'])))} for 3ML. See the full price list table on this page for every attar and combo.`],
    ['বাংলাদেশে আতরের দাম কত?', 'শরীফি আতর বিডি-তে ১০০% খাঁটি অ্যালকোহল-মুক্ত আতরের দাম 3ML থেকে শুরু। এই পেজের টেবিলে সব আতর ও কম্বোর দাম দেওয়া আছে। ক্যাশ অন ডেলিভারি।'],
    ['How much is attar delivery in BD?', deliveryText],
    ['Are Sharifi attars pure and alcohol-free?', 'Yes. All Sharifi Attar oils are 100% pure, alcohol-free, with nothing mixed.'],
    ['Can I buy attar from a Dhaka shop?', 'Sharifi Attar BD sells online with Cash on Delivery. Dhaka City delivery is ৳60 within 2 days; outside Dhaka City including Gazipur/suburban is ৳120 within 3 days. WhatsApp +8801620413401.'],
  ];
  const hubContent = `<main style="${style};max-width:1040px"><nav><a href="/">Home</a> / Attar Price in Bangladesh</nav>`
    + `<h1>Attar Price in Bangladesh</h1><p>Full Sharifi Attar BD price list, updated ${TODAY}. ${oils.length} 100% pure, alcohol-free attar oils in 3ML, 6ML and 12ML ornate pocket roll-on bottles, plus ${gifts.length} combo packs. ${deliveryText}</p>`
    + `<h2>Single attar price list (BDT)</h2><table style="border-collapse:collapse;width:100%"><thead><tr><th align="left">Attar</th><th align="left">3ML</th><th align="left">6ML</th><th align="left">12ML</th></tr></thead><tbody>${oils.map((o) => `<tr><td><a href="/attar/${(o.slug || slugify(o.name))}/">${esc(disp(o.name))} attar price</a></td><td>${tk(o.prices['3ML'])}</td><td>${tk(o.prices['6ML'])}</td><td>${tk(o.prices['12ML'])}</td></tr>`).join('')}</tbody></table>`
    + `<h2>Combo attar price list (BDT)</h2><table style="border-collapse:collapse;width:100%"><thead><tr><th align="left">Combo</th><th align="left">Options and price</th></tr></thead><tbody>${gifts.map((g) => `<tr><td><a href="/attar/combo-${slugify(g.name)}/">${esc(g.name)} combo attar price</a></td><td>${g.vars.map((v) => `${esc(v.l)} ${tk(v.p)}`).join(' · ')}</td></tr>`).join('')}</tbody></table>`
    + `<section lang="bn"><h2>বাংলাদেশে আতরের দাম</h2><p>আতরের দাম কত? উপরের টেবিলে সব আতর ও কম্বোর দাম দেওয়া আছে। ঢাকা সিটিতে ডেলিভারি ৳60 (২ দিন), ঢাকা সিটির বাইরে গাজীপুর/শহরতলিসহ ৳120 (৩ দিন)। ক্যাশ অন ডেলিভারি।</p></section>`
    + faqHtml(hubFaqs) + `<p><a href="/#faq">Attar buying guide and FAQ</a> · <a href="/track-order/">Track your order</a></p></main>`;
  write(path.join(DIST, 'attar'), buildHtml(template, { title: hubTitle, description: hubDesc, canonical: `${SITE}/attar/`, image: `${SITE}/android-chrome-512x512.png`, schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Attar Price in Bangladesh', url: `${SITE}/attar/`, description: hubDesc }, { '@context': 'https://schema.org', ...faqSchema(hubFaqs) }], content: hubContent }));

  const trackContent = `<main style="${style}"><h1>Track your Sharifi Attar BD order</h1><p>Enter the Pathao consignment ID from your digital receipt email to open Pathao public tracking. Lost your ID? WhatsApp +8801620413401.</p><p>${deliveryText}</p></main>`;
  write(path.join(DIST, 'track-order'), buildHtml(template, { title: 'Track Your Order | Sharifi Attar BD', description: 'Track your Sharifi Attar BD order with the Pathao consignment ID from your digital receipt email. Dhaka City delivery ৳60 in 2 days; outside Dhaka City including Gazipur and suburban areas ৳120 in 3 days. Cash on Delivery.', canonical: `${SITE}/track-order/`, image: `${SITE}/android-chrome-512x512.png`, schema: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Track Your Order', url: `${SITE}/track-order/` }, content: trackContent }));

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u.loc}</loc><lastmod>${TODAY}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'), sitemap);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
  console.log(`[seo] prerendered ${oils.length} oils, ${gifts.length} combos, hub, track-order; sitemap ${urls.length} urls`);
}
main();


// Collections, guides and Bangla pages (real catalogue prices/notes only; no reviews or longevity claims).
function extraPages() {
  const template = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
  const src = fs.readFileSync(CATALOG_PATH, 'utf8');
  const oils = extractOils(src);
  const slugOf = (o) => o.slug || slugify(o.name);
  if (!oils.some((o) => o.slug === 'ghilaf-e-kaaba')) oils.push({ name: 'Ghilaf e Kaaba', slug: 'ghilaf-e-kaaba', img: 'https://sharifiattar.com/android-chrome-512x512.png', family: 'prayer', tier: 599, acc: 'Deep white oud, saffron and sacred musk', top: 'Saffron, White Oud', heart: 'Rose, Amber', base: 'Musk, Agarwood', prices: { '3ML': 599, '6ML': 999, '12ML': 1800 } });   const byName = (n) => oils.find((o) => o.name === n || o.alias === n || disp(o.name) === n);
  const pick = (names) => names.map(byName).filter(Boolean);
  const prices = (o) => `3ML ${tk(o.prices['3ML'])}, 6ML ${tk(o.prices['6ML'])}, 12ML ${tk(o.prices['12ML'])}`;
  const style = 'max-width:860px;margin:0 auto;padding:28px 18px 56px;font-family:Georgia,'Noto Sans Bengali','Hind Siliguri',serif;background:#f7f1e5;color:#1c2420;line-height:1.65';
  const added = [];
  const nav = `<nav aria-label="Collections and guides"><h2>Attar collections, guides and Bangla pages</h2><ul>`
    + [['/collections/oud-attar/','Oud attar collection'],['/collections/musk-attar/','Musk attar collection'],['/collections/fresh-attar/','Fresh attar collection'],['/collections/sweet-attar/','Sweet attar collection'],['/collections/prayer-sunnah-attar/','Prayer and Sunnah attar'],['/collections/wedding-biye-attar/','Wedding and biye attar'],['/collections/designer-inspired-attar/','Designer-inspired attar'],['/collections/attar-under-500-taka/','Attar under \u09f3500 (3ML)'],['/guides/attar-price-in-bangladesh/','Guide: attar price in Bangladesh'],['/guides/best-attar-in-bangladesh-by-occasion/','Guide: best attar by occasion'],['/guides/pure-vs-diluted-attar/','Guide: pure vs diluted attar'],['/guides/attar-size-3ml-6ml-12ml/','Guide: 3ML, 6ML or 12ML?'],['/guides/khamrah-vs-baccarat-rouge-inspired/','Guide: Khamrah vs Baccarat Rouge Inspired'],['/bn/','\u09ac\u09be\u0982\u09b2\u09be\u09af\u09bc \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae'],['/attar/','Full attar price list in Bangladesh']]
      .map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('') + `</ul></nav>`;
  const card = (o) => `<article><h3><a href="/attar/${slugOf(o)}/">${esc(disp(o.name))} attar price in Bangladesh \u2014 ${prices(o)}</a></h3>`
    + `<p>${esc(o.acc)}. Notes: top ${esc(o.top)}; heart ${esc(o.heart)}; base ${esc(o.base)}.</p></article>`;
  const cards = (list) => list.map(card).join('');
  const delivery = 'Cash on Delivery across Bangladesh. Dhaka City delivery \u09f360 within 2 days; outside Dhaka City including Gazipur/suburban delivery \u09f3120 within 3 days.';
  function write(route, { title, description, image, schema, content, lang = 'en', alternates = '' }) {
    const canonical = `${SITE}/${route}`;
    let html = buildHtml(template, { title, description, canonical, image: image || `${SITE}/android-chrome-512x512.png`, schema, content });
    html = html.replace(/<script[^>]*src="\/assets\/[^"]*"[^>]*><\/script>/g, '').replace(/<link[^>]*rel="modulepreload"[^>]*>/g, '');    if (lang !== 'en') html = html.replace('<html lang="en">', `<html lang="${lang}">`);
    if (alternates) html = html.replace('</head>', `${alternates}</head>`);
    const dir = path.join(DIST, route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    added.push(canonical);
    return canonical;
  }
  const crumb = (name, url) => ({ '@context': 'https://schema.org', ...breadcrumb(name, url) });
  const itemList = (list) => ({ '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: list.map((o, i) => ({ '@type': 'ListItem', position: i + 1, name: `${disp(o.name)} attar price in Bangladesh \u2014 ${prices(o)}`, url: `${SITE}/attar/${slugOf(o)}/` })) });
  const collections = [
    ['collections/oud-attar/', 'Oud Attar in Bangladesh \u2014 Prices and Notes', 'Oud attar prices in Bangladesh at Sharifi Attar BD: Arabian, Shahi, Kashmiri, White and Oud Rose attar in 3ML, 6ML and 12ML, with Cash on Delivery.', 'Choose by the oud character in the notes below: rose with oud, white oud with musk, or darker oud and amber bases. Prices are the current Sharifi Attar BD list prices for each size.', pick(['Arabian Oud','Shahi Oud','Kashmiri Oud','Oud Night','White Oud','Oud Rose','Ghilaf e Kaaba'])],
    ['collections/musk-attar/', 'Musk Attar in Bangladesh \u2014 Prices and Notes', 'Musk attar prices in Bangladesh: Al Musk, White Musk, Musk Safi, Musk Al Jannah and musk-based Sultan and Jannatul Ferdous, with Cash on Delivery.', 'These are the catalogue attars whose name or base notes centre on musk. Compare the accompanying notes \u2014 rose, saffron, citrus or woods \u2014 before choosing a size.', oils.filter((o) => /musk/i.test(`${o.name} ${o.base}`))],
    ['collections/fresh-attar/', 'Fresh Attar in Bangladesh \u2014 Citrus and Aquatic Prices', 'Fresh attar prices in Bangladesh: citrus, green and aquatic alcohol-free attars in 3ML, 6ML and 12ML from Sharifi Attar BD, with Cash on Delivery.', 'The fresh family in the Sharifi catalogue: citrus, green, tea and aquatic notes. Each link opens that attar\u2019s own price page with all three sizes.', oils.filter((o) => o.family === 'fresh')],
    ['collections/sweet-attar/', 'Sweet Attar in Bangladesh \u2014 Vanilla, Tonka and Dates', 'Sweet attar prices in Bangladesh: vanilla, tonka, dates, praline, honey and fruit-note attars in 3ML, 6ML and 12ML, with Cash on Delivery.', 'Grouped by the sweet notes named in the catalogue \u2014 vanilla, tonka, dates, praline, honey, toffee or ripe fruit. Check the full note list on each product price page.', oils.filter((o) => /vanilla|tonka|dates|praline|honey|toffee|cherry|peach|sweet/i.test(`${o.acc} ${o.top} ${o.heart} ${o.base}`))],
    ['collections/prayer-sunnah-attar/', 'Attar for Prayer and Sunnah in Bangladesh \u2014 Prices', 'Attar for namaz, Jummah and Sunnah use in Bangladesh: Jannatul Ferdous, Ghilaf e Kaaba, White Oud and musk attars with prices and Cash on Delivery.', 'A short, traditional shortlist for prayer and Jummah, chosen from the catalogue\u2019s prayer-occasion attars. All are alcohol-free oils; choose by notes and price, not by claims.', pick(['Jannatul Ferdous','Ghilaf e Kaaba','White Oud','Al Musk','Musk Al Haramain','Shahi Oud','Musk Safi'])],
    ['collections/wedding-biye-attar/', 'Wedding and Biye Attar in Bangladesh \u2014 Prices', 'Wedding and biye attar prices in Bangladesh for bride, groom and guests: Sultan, Khamrah, Baccarat Rouge Inspired, Oud Rose and floral attars, Cash on Delivery.', 'For biye, holud, reception and guest gifting, start with the richer and floral catalogue attars below. Combo packs for gifting are listed on the full price list.', pick(['Sultan','Khamrah','Baccarat Rouge Inspired','Oud Rose','Versace Eros','Prada Paradoxe','Paris Hilton Style','Madawi','Althair'])],
    ['collections/designer-inspired-attar/', 'Designer-Inspired Attar in Bangladesh \u2014 Prices', 'Designer-inspired attar prices in Bangladesh: Khamrah, Baccarat Rouge, Versace Eros, Hugo Boss, Dunhill Desire and more in 3ML, 6ML and 12ML, Cash on Delivery.', 'Alcohol-free attar oils inspired by well-known designer scent profiles. These are inspired interpretations, not the original designer products; each page states its own notes and price.', oils.filter((o) => INSPIRED.has(o.name) || /inspired/i.test(o.name))],
    ['collections/attar-under-500-taka/', 'Attar Under \u09f3500 in Bangladesh \u2014 3ML Prices', 'Attar under \u09f3500 in Bangladesh: every Sharifi Attar BD 3ML bottle priced below \u09f3500, with 6ML and 12ML prices and Cash on Delivery.', 'Every attar below has a 3ML list price under \u09f3500. The 6ML and 12ML prices are shown too, so the saving on a larger bottle is clear before you order.', oils.filter((o) => o.prices['3ML'] < 500)],
  ];
  for (const [route, title, description, intro, list] of collections) {
    const canonical = `${SITE}/${route}`;
    const faqs = [[`What are the ${title.split(' \u2014')[0].toLowerCase()} prices in Bangladesh?`, list.slice(0, 4).map((o) => `${disp(o.name)}: ${prices(o)}`).join('. ') + '.'], ['Is Cash on Delivery available?', delivery]];
    write(route, { title: `${title} | Sharifi Attar BD`, description, image: list[0] && list[0].img,
      schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, description, url: canonical }, itemList(list), crumb(title, canonical), { '@context': 'https://schema.org', ...faqSchema(faqs) }],
      content: `<main style="${style}"><nav><a href="/">Home</a> / <a href="/attar/">Attar Price in Bangladesh</a> / ${esc(title)}</nav><h1>${esc(title)}</h1><p>${esc(intro)}</p><p>${delivery}</p>${cards(list)}${faqHtml(faqs)}${nav}</main>` });
  }
  const guide = (route, title, description, body, faqs, list) => {
    const canonical = `${SITE}/${route}`;
    write(route, { title: `${title} | Sharifi Attar BD`, description, image: list && list[0] && list[0].img,
      schema: [{ '@context': 'https://schema.org', '@type': 'Article', headline: title, description, url: canonical, dateModified: TODAY, author: { '@type': 'Organization', name: 'Sharifi Attar BD' } }, ...(list ? [itemList(list)] : []), crumb(title, canonical), { '@context': 'https://schema.org', ...faqSchema(faqs) }],
      content: `<main style="${style}"><nav><a href="/">Home</a> / <a href="/attar/">Attar Price in Bangladesh</a> / ${esc(title)}</nav><h1>${esc(title)}</h1>${body}${faqHtml(faqs)}${nav}</main>` });
  };
  const tiers = [...new Set(oils.map((o) => o.tier))].sort((a, b) => a - b);
  guide('guides/attar-price-in-bangladesh/', 'Attar Price in Bangladesh: How Sharifi Prices Work',
    'How attar prices in Bangladesh work at Sharifi Attar BD: price tiers, 3ML, 6ML and 12ML sizes, delivery charges and Cash on Delivery, with current prices.',
    `<p>Sharifi Attar BD sells ${oils.length} alcohol-free attar oils in three sizes. The price of an attar depends on its tier and the bottle size, not on the occasion you wear it for.</p>`
    + `<h2>Current price tiers</h2><ul>${tiers.map((t) => { const o = oils.find((x) => x.tier === t); return `<li>From ${prices(o)} \u2014 for example <a href="/attar/${slugOf(o)}/">${esc(disp(o.name))} attar price in Bangladesh, ${prices(o)}</a>.</li>`; }).join('')}</ul>`
    + `<h2>What else to budget for</h2><p>${delivery} There is no separate charge for Cash on Delivery itself.</p>`
    + `<h2>Where to see every price</h2><p>The <a href="/attar/">full attar price list in Bangladesh</a> shows every single attar and combo. If your budget is fixed, start with <a href="/collections/attar-under-500-taka/">attar under \u09f3500 in 3ML</a>.</p>`
    + cards(pick(['Sultan','Khamrah','Jannatul Ferdous','Baccarat Rouge Inspired'])),
    [['How much does attar cost in Bangladesh at Sharifi Attar BD?', `3ML bottles start at ${tk(Math.min(...oils.map((o) => o.prices['3ML'])))}. Each product page lists its 3ML, 6ML and 12ML price.`], ['Is delivery included in the attar price?', delivery]],
    pick(['Sultan','Khamrah','Jannatul Ferdous','Baccarat Rouge Inspired']));
  guide('guides/best-attar-in-bangladesh-by-occasion/', 'Best Attar in Bangladesh by Occasion',
    'Choosing attar in Bangladesh by occasion: prayer and Jummah, wedding and biye, office and daytime, and evening wear, with current prices and notes.',
    `<p>\u201cBest\u201d depends on where you will wear it. Use the occasion shortlists below, then compare notes and prices on each attar\u2019s own page. We do not rank by invented reviews or wear-time claims.</p>`
    + `<h2>Prayer, namaz and Jummah</h2>${cards(pick(['Jannatul Ferdous','Ghilaf e Kaaba','White Oud']))}<p>More in the <a href="/collections/prayer-sunnah-attar/">prayer and Sunnah collection</a>.</p>`
    + `<h2>Wedding and biye</h2>${cards(pick(['Sultan','Khamrah','Oud Rose']))}<p>More in the <a href="/collections/wedding-biye-attar/">wedding and biye collection</a>.</p>`
    + `<h2>Office and daytime</h2>${cards(pick(['Pacific Chill','Silver Mountain','Dunhill Desire']))}<p>More in the <a href="/collections/fresh-attar/">fresh attar collection</a>.</p>`
    + `<h2>Evening and signature wear</h2>${cards(pick(['Baccarat Rouge Inspired','Althair','Madawi']))}<p>More in the <a href="/collections/designer-inspired-attar/">designer-inspired collection</a>.</p>`,
    [['Which attar should I choose for Jummah?', 'Start with the prayer and Sunnah collection and compare notes: Jannatul Ferdous, Ghilaf e Kaaba and White Oud are the traditional shortlist.'], ['Which attar suits a wedding or biye?', 'Richer or floral attars such as Sultan, Khamrah and Oud Rose are in the wedding and biye collection, with all size prices.']],
    pick(['Jannatul Ferdous','Sultan','Pacific Chill','Baccarat Rouge Inspired']));
  guide('guides/pure-vs-diluted-attar/', 'Pure vs Diluted Attar: What to Check Before Buying',
    'Pure vs diluted attar explained for buyers in Bangladesh: what pure alcohol-free attar means, questions to ask any seller, and Sharifi Attar BD prices.',
    `<p>A pure attar is a concentrated fragrance oil sold without alcohol. A diluted product has that oil thinned with a carrier or solvent, so the same bottle size contains less fragrance oil. Sellers use these words differently, so check the details rather than the label alone.</p>`
    + `<h2>Questions to ask any seller</h2><ul><li>Is the attar alcohol-free, and is anything mixed into the oil?</li><li>What is the exact bottle size in millilitres, and the price for that size?</li><li>What are the top, heart and base notes?</li><li>What happens if the bottle arrives damaged, broken or leaking?</li></ul>`
    + `<h2>What Sharifi Attar BD states</h2><p>Sharifi attars are sold as 100% pure, alcohol-free oils with nothing mixed, in 3ML, 6ML and 12ML bottles, with 7-day replacement for damaged, broken, leaking or wrong items verified with an unboxing video. ${delivery}</p>`
    + `<h2>Compare like with like</h2><p>Compare the same size and note family. For example:</p>${cards(pick(['Jannatul Ferdous','Al Musk','White Oud']))}`,
    [['How can I tell if an attar is diluted?', 'Ask the seller directly whether anything is mixed into the oil, confirm the exact millilitre size and price, and compare the same size across sellers.'], ['Are Sharifi attars alcohol-free?', 'Yes. Sharifi Attar BD sells its attars as 100% pure, alcohol-free oils with nothing mixed.']],
    pick(['Jannatul Ferdous','Al Musk','White Oud']));
  guide('guides/attar-size-3ml-6ml-12ml/', '3ML, 6ML or 12ML Attar: Which Size Should You Buy?',
    'Choosing between 3ML, 6ML and 12ML attar bottles in Bangladesh: current prices, price per millilitre by tier, and when each size makes sense.',
    `<p>All three sizes contain the same oil; only the amount changes. The larger bottle costs less per millilitre at every Sharifi price tier:</p>`
    + `<ul>${tiers.map((t) => { const o = oils.find((x) => x.tier === t); const per = (s, ml) => tk(Math.round(o.prices[s] / ml)); return `<li>${prices(o)} \u2014 about ${per('3ML', 3)} per ml in 3ML, ${per('6ML', 6)} per ml in 6ML and ${per('12ML', 12)} per ml in 12ML (for example <a href="/attar/${slugOf(o)}/">${esc(disp(o.name))}</a>).</li>`; }).join('')}</ul>`
    + `<h2>Which size fits you?</h2><ul><li><strong>3ML</strong> \u2014 trying a new scent, travel, or keeping several attars in rotation.</li><li><strong>6ML</strong> \u2014 a scent you already like and wear regularly.</li><li><strong>12ML</strong> \u2014 your established favourite, at the lowest price per millilitre.</li></ul>`
    + `<p>${delivery}</p>${cards(pick(['Sultan','Khamrah','Jannatul Ferdous']))}`,
    [['Is 12ML attar cheaper per millilitre than 3ML?', 'Yes. At every Sharifi price tier the 12ML bottle has the lowest price per millilitre; the guide lists the current figures by tier.'], ['Which attar size is best for trying a new scent?', '3ML, because it is the lowest total price for the same oil.']],
    pick(['Sultan','Khamrah','Jannatul Ferdous']));
  const kh = byName('Khamrah'); const br = byName('Baccarat Rouge Inspired');
  guide('guides/khamrah-vs-baccarat-rouge-inspired/', 'Khamrah vs Baccarat Rouge Inspired Attar',
    'Khamrah vs Baccarat Rouge Inspired attar compared: notes, character, 3ML, 6ML and 12ML prices in Bangladesh and Cash on Delivery.',
    `<p>Both are alcohol-free, designer-inspired attar oils, but they sit in different note families. Choose by the notes you prefer; neither page needs a wear-time claim to make that choice.</p>`
    + `<h2>Khamrah Inspired</h2>${kh ? card(kh) : ''}<p>Warm and sweet in character, built on the spice, dates, praline and vanilla notes listed above.</p>`
    + `<h2>Baccarat Rouge Inspired</h2>${br ? card(br) : ''}<p>Built on the saffron, jasmine, amberwood and resin notes listed above, with a drier amber character.</p>`
    + `<h2>Price comparison</h2><p>${kh ? `Khamrah Inspired: ${prices(kh)}.` : ''} ${br ? `Baccarat Rouge Inspired: ${prices(br)}.` : ''} ${delivery}</p>`
    + `<p>See also the <a href="/collections/designer-inspired-attar/">designer-inspired attar collection</a> and the <a href="/collections/sweet-attar/">sweet attar collection</a>.</p>`,
    [['What is the Khamrah attar price in Bangladesh?', kh ? `Khamrah Inspired at Sharifi Attar BD: ${prices(kh)}, with Cash on Delivery.` : 'See the Khamrah product page for current prices.'], ['What is the Baccarat Rouge Inspired attar price in Bangladesh?', br ? `Baccarat Rouge Inspired at Sharifi Attar BD: ${prices(br)}, with Cash on Delivery.` : 'See the product page for current prices.']],
    [kh, br].filter(Boolean));
  const bnProducts = [
    ['Sultan', '\u09b8\u09c1\u09b2\u09a4\u09be\u09a8'], ['Khamrah', '\u0996\u09be\u09ae\u09b0\u09be'],
    ['Jannatul Ferdous', '\u099c\u09be\u09a8\u09cd\u09a8\u09be\u09a4\u09c1\u09b2 \u09ab\u09c7\u09b0\u09a6\u09be\u0989\u09b8'],
    ['Baccarat Rouge Inspired', '\u09ac\u09cd\u09af\u09be\u0995\u09be\u09b0\u09be \u09b0\u09c1\u099c \u0987\u09a8\u09b8\u09cd\u09aa\u09be\u09af\u09bc\u09be\u09b0\u09cd\u09a1'],
    ['Ghilaf e Kaaba', '\u0997\u09bf\u09b2\u09be\u09ab-\u0987-\u0995\u09be\u09ac\u09be'],
  ];
  const bnDelivery = '\u09b8\u09be\u09b0\u09be \u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0995\u09cd\u09af\u09be\u09b6 \u0985\u09a8 \u09a1\u09c7\u09b2\u09bf\u09ad\u09be\u09b0\u09bf (COD)\u0964 \u09a2\u09be\u0995\u09be \u09b8\u09bf\u099f\u09bf\u09a4\u09c7 \u09a1\u09c7\u09b2\u09bf\u09ad\u09be\u09b0\u09bf \u09ae\u09be\u09b8\u09c1\u09b2 \u09f360 (\u09e8 \u09a6\u09bf\u09a8\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7); \u09a2\u09be\u0995\u09be \u09b8\u09bf\u099f\u09bf\u09b0 \u09ac\u09be\u0987\u09b0\u09c7 \u0997\u09be\u099c\u09c0\u09aa\u09c1\u09b0/\u09b6\u09b9\u09b0\u09a4\u09b2\u09bf\u09b8\u09b9 \u09f3120 (\u09e9 \u09a6\u09bf\u09a8\u09c7\u09b0 \u09ae\u09a7\u09cd\u09af\u09c7)\u0964';
  const bnCards = [];
  for (const [name, bnName] of bnProducts) {
    const o = byName(name); if (!o) continue;
    const route = `bn/attar/${slugOf(o)}/`;
    const enUrl = `${SITE}/attar/${slugOf(o)}/`; const bnUrl = `${SITE}/${route}`;
    const alternates = `<link rel="alternate" hreflang="en" href="${enUrl}"><link rel="alternate" hreflang="bn" href="${bnUrl}"><link rel="alternate" hreflang="x-default" href="${enUrl}">`;
    const title = `${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4? ${prices(o)} | Sharifi Attar BD`;
    const description = `${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7: ${prices(o)}\u0964 \u09f3\u09a6\u09cd\u09a7 \u0985\u09cd\u09af\u09be\u09b2\u0995\u09cb\u09b9\u09b2-\u09ae\u09c1\u0995\u09cd\u09a4 \u0986\u09a4\u09b0, \u0995\u09cd\u09af\u09be\u09b6 \u0985\u09a8 \u09a1\u09c7\u09b2\u09bf\u09ad\u09be\u09b0\u09bf\u0964`;
    const faqs = [[`${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4?`, `${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae: ${prices(o)}\u0964 ${bnDelivery}`],
      [`${bnName} \u0986\u09a4\u09b0\u09c7 \u0995\u09c0 \u09a8\u09cb\u099f \u0986\u099b\u09c7?`, `\u09b6\u09c0\u09b0\u09cd\u09b7 \u09a8\u09cb\u099f: ${o.top}; \u09ae\u09be\u099d\u09c7\u09b0 \u09a8\u09cb\u099f: ${o.heart}; \u09b6\u09c7\u09b7 \u09a8\u09cb\u099f: ${o.base}\u0964`]];
    write(route, { title, description, image: o.img, lang: 'bn', alternates,
      schema: [{ '@context': 'https://schema.org', '@type': 'Product', name: `${disp(o.name)} Attar`, description, image: [o.img], brand: { '@type': 'Brand', name: 'Sharifi Attar BD' }, offers: ['3ML','6ML','12ML'].map((s) => offer(`${disp(o.name)} Attar ${s}`, o.prices[s], enUrl)) }, crumb(title, bnUrl), { '@context': 'https://schema.org', ...faqSchema(faqs) }],
      content: `<main lang="bn" style="${style}"><nav><a href="/bn/">\u09ac\u09be\u0982\u09b2\u09be</a> / <a href="/attar/">Attar Price in Bangladesh</a></nav>`
        + `<h1>${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4?</h1>`
        + `<p>${bnName} (${esc(disp(o.name))}) \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 <strong>${prices(o)}</strong>\u0964 ${esc(o.acc)}\u0964</p>`
        + `<h2>\u09a8\u09cb\u099f</h2><ul><li>\u09b6\u09c0\u09b0\u09cd\u09b7 \u09a8\u09cb\u099f: ${esc(o.top)}</li><li>\u09ae\u09be\u099d\u09c7\u09b0 \u09a8\u09cb\u099f: ${esc(o.heart)}</li><li>\u09b6\u09c7\u09b7 \u09a8\u09cb\u099f: ${esc(o.base)}</li></ul>`
        + `<h2>\u0995\u09cd\u09af\u09be\u09b6 \u0985\u09a8 \u09a1\u09c7\u09b2\u09bf\u09ad\u09be\u09b0\u09bf</h2><p>${bnDelivery}</p>`
        + `<p><a href="/attar/${slugOf(o)}/">${esc(disp(o.name))} attar price in Bangladesh \u2014 ${prices(o)} (\u0985\u09b0\u09cd\u09a1\u09be\u09b0 \u0995\u09b0\u09c1\u09a8)</a> \u00b7 <a href="/bn/">\u0985\u09a8\u09cd\u09af \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u09ac\u09be\u0982\u09b2\u09be\u09af\u09bc</a></p>`
        + `${faqHtml(faqs)}${nav}</main>` });
    bnCards.push(`<article><h2><a href="/${route}">${bnName} \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4? \u2014 ${prices(o)}</a></h2><p>\u09b6\u09c0\u09b0\u09cd\u09b7: ${esc(o.top)}; \u09ae\u09be\u099d\u09c7: ${esc(o.heart)}; \u09b6\u09c7\u09b7: ${esc(o.base)}\u0964</p></article>`);
    const enFile = path.join(DIST, 'attar', slugOf(o), 'index.html');
    if (fs.existsSync(enFile)) {
      let en = fs.readFileSync(enFile, 'utf8');
      if (!en.includes('hreflang="bn"')) { en = en.replace('</head>', `${alternates}</head>`); fs.writeFileSync(enFile, en); }
    }
  }
  write('bn/', { title: '\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4? | Sharifi Attar BD',
    description: '\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae: \u09b8\u09c1\u09b2\u09a4\u09be\u09a8, \u0996\u09be\u09ae\u09b0\u09be, \u099c\u09be\u09a8\u09cd\u09a8\u09be\u09a4\u09c1\u09b2 \u09ab\u09c7\u09b0\u09a6\u09be\u0989\u09b8, \u09ac\u09cd\u09af\u09be\u0995\u09be\u09b0\u09be \u09b0\u09c1\u099c \u0987\u09a8\u09b8\u09cd\u09aa\u09be\u09af\u09bc\u09be\u09b0\u09cd\u09a1 \u0993 \u0997\u09bf\u09b2\u09be\u09ab-\u0987-\u0995\u09be\u09ac\u09be \u0986\u09a4\u09b0\u09c7\u09b0 3ML, 6ML \u0993 12ML \u09a6\u09be\u09ae, \u0995\u09cd\u09af\u09be\u09b6 \u0985\u09a8 \u09a1\u09c7\u09b2\u09bf\u09ad\u09be\u09b0\u09bf\u0964', lang: 'bn',
    alternates: `<link rel="alternate" hreflang="en" href="${SITE}/attar/"><link rel="alternate" hreflang="bn" href="${SITE}/bn/"><link rel="alternate" hreflang="x-default" href="${SITE}/attar/">`,
    schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: '\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae', url: `${SITE}/bn/`, inLanguage: 'bn' }, crumb('\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae', `${SITE}/bn/`)],
    content: `<main lang="bn" style="${style}"><nav><a href="/">Home</a> / <a href="/attar/">Attar Price in Bangladesh</a></nav><h1>\u09ac\u09be\u0982\u09b2\u09be\u09a6\u09c7\u09b6\u09c7 \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae \u0995\u09a4?</h1><p>\u09a8\u09bf\u099a\u09c7 \u09b6\u09c0\u09b0\u09cd\u09b7 \u0986\u09a4\u09b0\u0997\u09c1\u09b2\u09cb\u09b0 3ML, 6ML \u0993 12ML \u09a6\u09be\u09ae \u09a6\u09c7\u0993\u09af\u09bc\u09be \u0986\u099b\u09c7\u0964 ${bnDelivery}</p>${bnCards.join('')}<p><a href="/attar/">\u09b8\u09ac \u0986\u09a4\u09b0\u09c7\u09b0 \u09a6\u09be\u09ae\u09c7\u09b0 \u09a4\u09be\u09b2\u09bf\u0995\u09be</a></p>${nav}</main>` });
  const hubFile = path.join(DIST, 'attar', 'index.html');
  if (fs.existsSync(hubFile)) {
    let hub = fs.readFileSync(hubFile, 'utf8');
    if (!hub.includes('/collections/oud-attar/')) { hub = hub.includes('</main>') ? hub.replace('</main>', `${nav}</main>`) : hub.replace('</body>', `${nav}</body>`); fs.writeFileSync(hubFile, hub); }
  }
  write('return-policy/', { title: 'Return Policy | Sharifi Attar BD', description: 'Sharifi Attar BD return policy: 7-day replacement for damaged, broken, leaking or wrong items. All prices are in Bangladeshi taka (BDT).', schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Return Policy', url: `${SITE}/return-policy/` }, { '@context': 'https://schema.org', ...returnPolicy }], content: `<main style="${style}"><nav><a href="/">Home</a> / Return Policy</nav><h1>Return Policy</h1><p>All Sharifi Attar BD prices are in Bangladeshi taka (BDT, ৳). We offer a <strong>7-day replacement</strong> if your item arrives damaged, broken, leaking, or is the wrong item.</p><h2>How to claim a replacement</h2><p>Contact us within 7 days of receiving your order, with an unboxing video showing the damage, leak or wrong item. Once verified, we will send a replacement.</p><h2>Conditions</h2><ul><li>Opened or used attar cannot be returned for change of mind, for hygiene reasons.</li><li>Wrong items will be replaced with the correct item.</li><li>If a replacement is not possible, an approved refund is processed within 3-5 working days.</li></ul><h2>Contact</h2><p>WhatsApp: <a href="https://wa.me/8801620413401">+880 1620-413401</a> · Email: <a href="mailto:info@sharifiattar.com">info@sharifiattar.com</a></p><p><a href="/attar/">রিটার্ন নীতি (বাংলা): ভাঙা, লিক বা ভুল পণ্য পেলে ৭ দিনের মধ্যে আনবক্সিং ভিডিওসহ জানান, রিপ্লেসমেন্ট পাঠানো হবে। খোলা/ব্যবহৃত আতর ফেরত নেওয়া হয় না। ৳২,৫০০+ অর্ডারে ফ্রি ডেলিভারি। info@sharifiattar.com — See attar prices in BDT</a></p></main>` }); const smFile = path.join(DIST, 'sitemap.xml');
  let sm = fs.readFileSync(smFile, 'utf8');
  const fresh = added.filter((u) => !sm.includes(`<loc>${u}</loc>`));
  sm = sm.replace('</urlset>', fresh.map((u) => `  <url><loc>${u}</loc><lastmod>${TODAY}</lastmod><changefreq>weekly</changefreq><priority>0.80</priority></url>`).join('\n') + '\n</urlset>');
  fs.writeFileSync(smFile, sm);
  console.log(`[seo] extra pages: ${added.length} (collections, guides, bn); sitemap +${fresh.length}`);
}
extraPages();
