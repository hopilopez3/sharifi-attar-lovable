import React, { useState } from 'react';
import { fmtTaka, GIFTS, GiftSet, LangKey, mediaUrl, Oil, OILS, oilPrice, slugify } from '../data/catalog';

export const comboPath = (g: GiftSet) => `/attar/combo-${slugify(g.name)}/`; export const INSPIRED = new Set(['Baccarat Rouge','Tygar','Khamrah','Hugo Boss','Versace Eros','Prada Paradoxe','Paris Hilton Style','Dunhill Desire','Althair','Vibrato','Pacific Chill','Silver Mountain','Most Wanted','Madawi']); export const inspiredName = (name: string) => INSPIRED.has(name) ? `${name} Inspired` : name;

export function findGiftFromUrl(): GiftSet | null {
  try {
    const path = window.location.pathname.replace(/\/+$/, '');
    const m = path.match(/^\/(?:attar\/combo|combos)\/([a-z0-9-]+)$/i) || path.match(/^\/attar\/(combo-[a-z0-9-]+)$/i);
    if (!m) return null;
    const slug = m[1].toLowerCase().replace(/^combo-/, '');
    return GIFTS.find((g) => slugify(g.name) === slug) || null;
  } catch { return null; }
}

export function TrustStrip({ lang }: { lang: LangKey }) {
  const items = lang === 'bn' ? [
    '১০০% খাঁটি — কিছু মেশানো নেই', 'অ্যালকোহল-মুক্ত', 'ক্যাশ অন ডেলিভারি',
    'ঢাকা সিটি ৳৬০ · ২ দিন', 'ঢাকা সিটির বাইরে (গাজীপুর/শহরতলিসহ) ৳১২০ · ৩ দিন',
    '৭ দিনের রিপ্লেসমেন্ট', 'হোয়াটসঅ্যাপ সাহায্য',
  ] : [
    '100% Pure — Nothing Mixed', 'Alcohol-Free', 'Cash on Delivery',
    'Dhaka City ৳60 · 2 days', 'Outside Dhaka City incl. Gazipur/suburban ৳120 · 3 days',
    '7-Day Replacement', 'WhatsApp Help',
  ];
  return (<section className="trust-strip" aria-label="Why buy from Sharifi Attar BD"><div className="wrap trust-strip__in">
    {items.map((x) => <span key={x}><i aria-hidden="true">✦</i>{x}</span>)}
  </div></section>);
}

export function TrackOrderPage({ lang }: { lang: LangKey }) {
  const [id, setId] = useState('');
  const [err, setErr] = useState('');
  const bn = lang === 'bn';
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = id.trim().toUpperCase().replace(/\s+/g, '');
    if (!/^[A-Z0-9][A-Z0-9-]{5,31}$/.test(v)) {
      setErr(bn ? 'অনুগ্রহ করে সঠিক কনসাইনমেন্ট আইডি দিন (অক্ষর, সংখ্যা ও হাইফেন)।' : 'Please enter a valid consignment ID (letters, numbers and hyphens only).');
      return;
    }
    setErr('');
    window.open(`https://merchant.pathao.com/public-tracking?consignment_id=${encodeURIComponent(v)}`, '_blank', 'noopener,noreferrer');
  };
  return (<main className="track-page" id="top"><div className="wrap track-page__in">
    <span className="eyebrow">{bn ? 'অর্ডার ট্র্যাকিং' : 'Order tracking'}</span>
    <h1 className="h2" style={{ marginTop: '.8rem' }}>{bn ? 'আপনার অর্ডার ট্র্যাক করুন' : 'Track your order'}</h1>
    <p className="lead" style={{ marginTop: '1rem', color: 'var(--ivory-2)' }}>
      {bn ? 'আপনার ডিজিটাল রিসিট ইমেইলে থাকা Pathao কনসাইনমেন্ট আইডিটি দিন। ট্র্যাকিং Pathao-এর পাবলিক পেজে খুলবে।' : 'Enter the Pathao consignment ID from your digital receipt email. Tracking opens on Pathao’s public tracking page.'}
    </p>
    <form className="track-form" onSubmit={submit} noValidate>
      <label htmlFor="consignment-id">{bn ? 'কনসাইনমেন্ট আইডি' : 'Consignment ID'}</label>
      <div className="track-form__row">
        <input id="consignment-id" value={id} onChange={(e) => setId(e.target.value)} placeholder="e.g. DT123456789" autoComplete="off" inputMode="text" aria-invalid={!!err} />
        <button type="submit" className="btn btn--gold">{bn ? 'ট্র্যাক করুন' : 'Track order'}</button>
      </div>
      {err && <p className="track-err" role="alert">{err}</p>}
    </form>
    <p className="track-help">
      {bn ? 'আইডি হারিয়ে ফেলেছেন? হোয়াটসঅ্যাপে আমাদের মেসেজ করুন: ' : 'Lost your ID? Message us on WhatsApp: '}
      <a href="https://wa.me/8801620413401" target="_blank" rel="noopener noreferrer">+8801620413401</a>
    </p>
    <p className="track-help">{bn ? 'ঢাকা সিটি ডেলিভারি ৳৬০ (২ দিন) · ঢাকা সিটির বাইরে গাজীপুর/শহরতলিসহ ৳১২০ (৩ দিন) · ক্যাশ অন ডেলিভারি' : 'Dhaka City delivery ৳60 (2 days) · Outside Dhaka City incl. Gazipur/suburban ৳120 (3 days) · Cash on Delivery'}</p>
  </div></main>);
}

function relatedOils(oil: Oil): Oil[] {
  const words = (o: Oil) => `${o.acc} ${o.top} ${o.heart} ${o.base}`.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3);
  const mine = new Set(words(oil));
  return OILS.filter((o) => o.id !== oil.id).map((o) => ({
    o,
    s: (o.family === oil.family ? 4 : 0) + words(o).filter((w) => mine.has(w)).length + (o.tier === oil.tier ? 1 : 0) - Math.abs(o.tier - oil.tier) / 1000,
  })).sort((a, b) => b.s - a.s).slice(0, 3).map((x) => x.o);
}

export function RelatedOils({ oil, lang, onOpen }: { oil: Oil; lang: LangKey; onOpen: (o: Oil) => void }) {
  return (<div className="related"><h3>{lang === 'bn' ? 'আপনার আরও পছন্দ হতে পারে' : 'You may also like'}</h3><div className="related__grid">
    {relatedOils(oil).map((o) => (<button key={o.id} type="button" className="related__card" onClick={() => onOpen(o)}>
      <img src={mediaUrl(o.img)} alt={`${inspiredName(o.name)} attar price in Bangladesh`} loading="lazy" decoding="async" />
      <span><strong>{inspiredName(o.name)}</strong><small>{lang === 'bn' ? 'শুরু ' : 'from '}{fmtTaka(oilPrice(o, '3ML'), lang)}</small></span>
    </button>))}
  </div></div>);
}

export function RelatedGifts({ gift, lang, onOpenGift, onOpenOil }: { gift: GiftSet; lang: LangKey; onOpenGift: (g: GiftSet) => void; onOpenOil: (o: Oil) => void }) {
  const others = GIFTS.filter((g) => g.id !== gift.id).slice(0, 2);
  const single = OILS.find((o) => gift.inc.toLowerCase().includes(o.name.toLowerCase())) || OILS[0];
  return (<div className="related"><h3>{lang === 'bn' ? 'আপনার আরও পছন্দ হতে পারে' : 'You may also like'}</h3><div className="related__grid">
    {others.map((g) => (<button key={g.id} type="button" className="related__card" onClick={() => onOpenGift(g)}>
      <img src={mediaUrl(g.img)} alt={g.name} loading="lazy" decoding="async" />
      <span><strong>{g.name}</strong><small>{lang === 'bn' ? 'শুরু ' : 'from '}{fmtTaka(Math.min(...g.vars.map((v) => v.p)), lang)}</small></span>
    </button>))}
    <button type="button" className="related__card" onClick={() => onOpenOil(single)}>
      <img src={mediaUrl(single.img)} alt={`${inspiredName(single.name)} attar price in Bangladesh`} loading="lazy" decoding="async" />
      <span><strong>{single.name}</strong><small>{lang === 'bn' ? 'শুরু ' : 'from '}{fmtTaka(oilPrice(single, '3ML'), lang)}</small></span>
    </button>
  </div></div>);
}

export function StickyBuyBar({ label, price, lang, onAdd }: { label: string; price: string; lang: LangKey; onAdd: () => void }) {
  return (<div className="sticky-buy" role="region" aria-label="Quick add to bag">
    <span><strong>{label}</strong><small className="tab">{price}</small></span>
    <button type="button" className="btn btn--gold" onClick={onAdd}>{lang === 'bn' ? 'ব্যাগে যোগ করুন' : 'Add to Bag'}</button>
  </div>);
}
