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
const tk = (n) => `৳${n.toLocaleString('en-IN')}`;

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
  return gifts;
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
  if (content) html = html.replace('<div id="root"></div>', `<div id="root">${content}</div>`);
  return html;
}

const style = 'max-width:880px;margin:0 auto;padding:2rem 1.2rem 4rem;color:#f7f1e5;background:#071510;font-family:Georgia,serif;line-height:1.65';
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
