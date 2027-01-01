import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { CodForm } from './components/CodForm'; import { comboPath, findGiftFromUrl, inspiredName, RelatedGifts, RelatedOils, StickyBuyBar, TrackOrderPage, TrustStrip, ScentQuiz, FreeDeliveryBar } from './components/Features'; import { RadarChart } from './components/RadarChart';

import {
  BagItem,
  CPD,
  FAM_I18N,
  FAQ_ITEMS,
  FamilyKey,
  fmtTaka, repairBag, safeNum, safeQty, bagSubtotal,
  GIFTS, GiftSet,
  HERO_CHIPS,
  I18N,
  LangKey,
  LB,
  LT,
  mediaUrl,
  OCC_MAP,
  OCCASIONS,
  OccasionKey,
  Oil,
  OILS,
  PAL,
  RIT,
  RITUAL_STEPS,
  SB,
  SHORTS,
  SizeKey,
  oilSlug,
  oilPrice,
  VAULT,
  VESSEL_IMAGES,
  WA,
} from './data/catalog';

const DEFAULT_TITLE_EN = 'Sharifi Attar BD | 100% Pure Alcohol-Free Attar Oils in Bangladesh';
const DEFAULT_TITLE_BN = 'শরীফি আতর বিডি | ১০০% খাঁটি অ্যালকোহল-মুক্ত আতর তেল বাংলাদেশ';

function findOilFromUrl(): Oil | null {
  try {
    const path = window.location.pathname.replace(/\/+$/, '');
    const m = path.match(/^\/attar\/([a-z0-9-]+)$/i);
    if (m) {
      const slug = m[1].toLowerCase();
      return OILS.find((o) => oilSlug(o) === slug) || null;
    }
    const params = new URLSearchParams(window.location.search);
    const qOil = params.get('oil');
    if (qOil) {
      const slug = qOil.toLowerCase();
      return OILS.find((o) => oilSlug(o) === slug || o.id.toLowerCase() === slug) || null;
    }
  } catch {
    /* ignore */
  }
  return null;
}

export default function App() {
  const [heroId, setHeroId] = useState<string>('3IW87KI9');
  const [occ, setOcc] = useState<OccasionKey>('prayer');
  const [layerBase, setLayerBase] = useState<string>('3IW87KI9');
  const [layerTop, setLayerTop] = useState<string>('OEBD0YDB');
  const [family, setFamily] = useState<'all' | 'favs' | FamilyKey>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'feat' | 'asc' | 'desc'>('feat');
  const [size, setSize] = useState<SizeKey>('3ML');
  const [delivery, setDelivery] = useState<{ fee: number | null; city: string }>({ fee: null, city: '' }); const [modalGift, setModalGift] = useState<GiftSet | null>(findGiftFromUrl); const [modalGiftVar, setModalGiftVar] = useState(0); const [isTrack, setIsTrack] = useState(() => window.location.pathname.replace(/\/+$/, '') === '/track-order');
  const [lang, setLang] = useState<LangKey>(() => {
    try {
      const saved = localStorage.getItem('sh_v5_lang');
      return saved === 'bn' ? 'bn' : 'en';
    } catch {
      return 'en';
    }
  });
  const [scrub, setScrub] = useState<number>(38);
  const [ritStep, setRitStep] = useState<number>(0);
  const [giftVars, setGiftVars] = useState<Record<string, number>>({ '9PKOBQ7S': 1 });

  const [bag, setBag] = useState<BagItem[]>(() => {
    const keys = ['sh_v5_bag', 'sh_v4_bag', 'sh_v3_bag', 'sharifi_bag', 'sa_bag', 'bag', 'cart']; for (const k of keys) { try { const repaired = repairBag(JSON.parse(localStorage.getItem(k) || '[]')); if (repaired.length) return repaired; } catch {} } return [];
  });
  const [favs, setFavs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('sh_v5_fav') || '[]'); } catch { return []; }
  });

  const [bagOpen, setBagOpen] = useState(false); useEffect(() => { const gift = findGiftFromUrl(); const oil = gift ? null : findOilFromUrl(); if (gift) { setModalGift(gift); setModalOil(null); } else if (oil) { setModalOil(oil); setModalGift(null); } }, []); useEffect(()=>{const q=new URLSearchParams(window.location.search); if(q.get('search')) setCmdOpen(true); if(q.get('bag')) setBagOpen(true); const h=window.location.hash; if(h){const id=h==='#combo'?'gifts':h.slice(1); setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth'}),350);} },[]);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [mobOpen, setMobOpen] = useState(false);
  const [modalOil, setModalOil] = useState<Oil | null>(() => findOilFromUrl());
  const [modalSize, setModalSize] = useState<SizeKey>('3ML');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toastMsg, setToastMsg] = useState('');
  const [railDragging, setRailDragging] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({ active: false, startX: 0, startScroll: 0, moved: false });
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimer = useRef<number | null>(null);
  const heroIdRef = useRef(heroId);
  heroIdRef.current = heroId;

  const t = I18N[lang];
  const famLabels = FAM_I18N[lang];

  const toast = (m: string) => {
    setToastMsg(m);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMsg(''), 2400);
  };

  useEffect(() => {
    try { localStorage.setItem('sh_v5_bag', JSON.stringify(bag)); } catch { /* ignore */ }
  }, [bag]);

  useEffect(() => {
    try { localStorage.setItem('sh_v5_fav', JSON.stringify(favs)); } catch { /* ignore */ }
  }, [favs]);

  useEffect(() => {
    try { localStorage.setItem('sh_v5_lang', lang); } catch { /* ignore */ }
    document.body.dataset.lang = lang;
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (modalOil) {
      document.title = `${inspiredName(modalOil.name)} Attar Price in Bangladesh (${fmtTaka(oilPrice(modalOil, '3ML'))}) | Sharifi Attar BD`;
    } else {
      document.title = window.location.pathname.replace(/\/+$/, '') === '/attar' ? 'Attar Price in Bangladesh — Full Price List | Sharifi Attar BD' : lang === 'bn' ? DEFAULT_TITLE_BN : DEFAULT_TITLE_EN;
    }
  }, [modalOil, modalSize, lang]); useEffect(() => { if (isTrack) document.title = lang === 'bn' ? 'অর্ডার ট্র্যাক করুন | শরীফি আতর বিডি' : 'Track Your Order | Sharifi Attar BD'; else if (modalGift && !modalOil) document.title = `${modalGift.name} | Sharifi Attar BD`; }, [isTrack, modalGift, modalOil, lang]);

  useEffect(() => {
    const onPopState = () => {
      setModalOil(findOilFromUrl()); setModalGift(findGiftFromUrl()); setIsTrack(window.location.pathname.replace(/\/+$/, '') === '/track-order');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    const p = PAL[heroId] || PAL['3IW87KI9'];
    if (p[2]) document.documentElement.style.setProperty('--aura', p[2]);
    if (p[3]) document.documentElement.style.setProperty('--aura2', p[3]);
  }, [heroId]);

  useEffect(() => {
    const overlay = bagOpen || cmdOpen || mobOpen || !!modalOil || !!modalGift;
    document.body.classList.toggle('no-scroll', overlay);
  }, [bagOpen, cmdOpen, mobOpen, modalOil, modalGift]);

  const closeModal = useCallback(() => {
    setModalOil(null); setModalGift(null);
    try {
      if ((window.location.pathname.startsWith('/attar/') || window.location.pathname.startsWith('/combo/')) || window.location.search.includes('oil=')) {
        window.history.pushState({}, '', '/');
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 32);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (y / max) * 100) : 0);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen(true);
        setCmdQuery('');
        window.setTimeout(() => cmdInputRef.current?.focus(), 60);
      }
      if (e.key === 'Escape') {
        setBagOpen(false);
        setCmdOpen(false);
        setMobOpen(false);
        closeModal();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('keydown', onKey);
    };
  }, [closeModal]);

  // Desktop mouse drag-to-swipe for the Royal Vault rail
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      const st = dragStateRef.current;
      const rail = railRef.current;
      if (!st.active || !rail) return;
      const dx = e.clientX - st.startX;
      if (Math.abs(dx) > 6) {
        if (!st.moved) setRailDragging(true);
        st.moved = true;
      }
      rail.scrollLeft = st.startScroll - dx * 1.15;
    };
    const onMouseUp = () => {
      const st = dragStateRef.current;
      if (!st.active) return;
      st.active = false;
      setRailDragging(false);
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 60);
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const handleRailMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !railRef.current) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startScroll: railRef.current.scrollLeft,
      moved: false,
    };
  };

  // Layered bokeh & rising gold sparks canvas
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    let w = (cv.width = cv.offsetWidth);
    let h = (cv.height = cv.offsetHeight);
    let raf = 0;
    const rsz = () => { w = cv.width = cv.offsetWidth; h = cv.height = cv.offsetHeight; };
    window.addEventListener('resize', rsz, { passive: true });

    const orbs = Array.from({ length: 6 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 80 + Math.random() * 140,
      vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.14, a: 0.05 + Math.random() * 0.06,
    }));
    const ps = Array.from({ length: 46 }, () => ({
      x: Math.random() * w, y: Math.random() * h, r: 0.6 + Math.random() * 2.3,
      vx: (Math.random() - 0.5) * 0.26, vy: -0.12 - Math.random() * 0.38, a: 0.18 + Math.random() * 0.55,
    }));

    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      const rgb = (PAL[heroIdRef.current] || PAL['3IW87KI9'])[2] || '216,162,62';
      orbs.forEach((o) => {
        o.x += o.vx; o.y += o.vy;
        if (o.x < -o.r || o.x > w + o.r) o.vx *= -1;
        if (o.y < -o.r || o.y > h + o.r) o.vy *= -1;
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r);
        g.addColorStop(0, `rgba(${rgb},${o.a})`);
        g.addColorStop(1, `rgba(${rgb},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2); ctx.fill();
      });
      ps.forEach((p) => {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -8) { p.y = h + 8; p.x = Math.random() * w; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb},${p.a})`; ctx.fill();
      });
      raf = window.requestAnimationFrame(loop);
    };
    raf = window.requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('resize', rsz);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  const heroOil = useMemo(() => OILS.find((o) => o.id === heroId) || OILS[0], [heroId]);
  const baseOil = useMemo(() => OILS.find((o) => o.id === layerBase) || OILS[0], [layerBase]);
  const topOil = useMemo(() => OILS.find((o) => o.id === layerTop) || OILS[3], [layerTop]);

  const filteredOils = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = OILS.filter(
      (o) =>
        (family === 'all' || (family === 'favs' ? favs.includes(o.id) : o.family === family)) &&
        (!q ||
          (o.name + ' ' + (o.alias ?? '')).toLowerCase().includes(q) ||
          o.acc.toLowerCase().includes(q) ||
          o.top.toLowerCase().includes(q) ||
          o.base.toLowerCase().includes(q))
    );
    if (sort === 'asc') list = [...list].sort((a, b) => a.tier - b.tier);
    if (sort === 'desc') list = [...list].sort((a, b) => b.tier - a.tier);
    return list;
  }, [family, query, sort, favs]);

  const cmdMatches = useMemo(() => {
    const term = cmdQuery.trim().toLowerCase();
    return OILS.filter(
      (o) =>
        !term ||
        o.name.toLowerCase().includes(term) ||
        o.acc.toLowerCase().includes(term) ||
        famLabels[o.family].toLowerCase().includes(term)
    ).slice(0, 10);
  }, [cmdQuery, famLabels]);

  const addBag = (item: { id: string; n: string; v: string; p: number }) => {
    const clean = repairBag([{ ...item, q: 1 }])[0]; if (!clean) return; const k = clean.k;
    setBag((prev) => {
      const base = repairBag(prev); const ex = base.find((x) => x.k === k);
      return ex ? base.map((x) => (x.k === k ? { ...x, q: safeQty(safeNum(x.q) + 1) } : x)) : [...base, clean];
    });
    toast(`${t.toastAdded} ${clean.n} (${clean.v})`);
  };

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setFavs((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      toast(t.toastFav);
      return [...prev, id];
    });
  };

  const openModal = (oil: Oil, e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    setBagOpen(false);
    setCmdOpen(false);
    setMobOpen(false);
    setModalGift(null); setModalOil(oil);
    setModalSize(size);
    try {
      const targetPath = `/attar/${oilSlug(oil)}/`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ oil: oil.id }, '', targetPath);
      }
    } catch { /* ignore */ }
  };

  const openGift = (g: GiftSet, idx = 0) => { setModalOil(null); setModalGift(g); setModalGiftVar(idx); window.history.pushState(null, '', comboPath(g)); }; const bagCount = repairBag(bag).reduce((s, i) => s + safeQty(i.q), 0);
  const bagItems = repairBag(bag); const bagSub = bagSubtotal(bagItems);
  useEffect(() => { document.body.classList.toggle('bag-open', bagOpen); document.documentElement.classList.toggle('bag-open', bagOpen); return () => { document.body.classList.remove('bag-open'); document.documentElement.classList.remove('bag-open'); }; }, [bagOpen]);
  const ship = delivery.fee === null ? null : safeNum(delivery.fee);
  const bagTotal = bagItems.length ? safeNum(bagSub) + safeNum(ship || 0) : 0; const bagImg = (id: string) => { const o = OILS.find((x) => x.id === id); if (o) return mediaUrl(o.img); const g = GIFTS.find((x) => x.id === id); if (g) return mediaUrl(g.img); return mediaUrl('585f1520-ba1f-457d-8a57-8d84fff0033c.webp'); };
  const waMessage = [
    'Assalamu Alaikum! Order from Sharifi Attar BD (sharifiattar.com):',
    '',
    ...bagItems.map((i, x) => `${x + 1}. ${i.n} (${i.v}) × ${safeQty(i.q)} - ${fmtTaka(safeNum(i.p) * safeQty(i.q))}`),
    '',
    `Subtotal: ${fmtTaka(bagSub)}`,
    ship === null ? 'Delivery: calculated from address' : `Delivery (${delivery.city}): ${fmtTaka(ship)}`,
    `Total (COD): ${fmtTaka(bagTotal)}`,
  ].join('\n');

  // Sillage curve readings
  const pct = scrub / 100;
  const mkX = 52 + pct * 908;
  const shY = 40 + pct * 74;
  const shP = Math.round(100 - pct * 34);
  const edpP = Math.max(0, Math.round(100 * Math.pow(1 - pct, 2.2)));
  const chP = pct < 0.18 ? Math.round(80 * (1 - pct / 0.18)) : 0;
  const hr = 6 + pct * 17;
  const hh = Math.floor(hr);
  const mm = Math.round((hr - hh) * 60) >= 30 ? '30' : '00';
  const ap = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh > 12 ? hh - 12 : hh;
  const activeRit = RIT[lang][ritStep];

  const selectSize = (s: SizeKey, announce = false) => {
    setSize(s);
    if (announce) toast(`${s} ${t.toastSize}`);
  };

  return (
    <>
      <header className={`hdr ${scrolled ? 'scrolled' : ''}`} id="hdr">
        <div className="hdr__in">
          <a href="/#top" className="brand" aria-label="Sharifi Attar BD">
            <BrandMark size={34} gradId="shHeader" />
            <span>Sharifi Attar</span>
          </a>
          <nav aria-label="Primary">
            <ul className="nav">
              <li><a href="/#occasions">{t.navOcc}</a></li>
              <li><a href="/#vault">{t.navVault}</a></li>
              <li><a href="/#layering">{t.navLayer}</a></li>
              <li><a href="/#collection">{t.navCol}</a></li>
              <li><a href="/#gifts">{t.navGifts}</a></li>
              <li><a href="/#faq">{t.navFaq}</a></li><li><a href="/track-order/">{lang === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order'}</a></li>
            </ul>
          </nav>
          <div className="hdr__act">
            <button
              type="button"
              className="pill-act"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); window.setTimeout(() => cmdInputRef.current?.focus(), 60); }}
              aria-label={t.search}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <span className="lbl-txt">{t.search}</span>
              <span className="kbd">⌘K</span>
            </button>
            <button
              type="button"
              className="pill-act"
              onClick={() => { setFamily('favs'); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }); }}
              aria-label="Saved favorites"
            >
              <span style={{ color: 'var(--ornate)' }}>♥</span>
              <span className="cnt cnt--ornate tab">{favs.length}</span>
            </button>
            <div className="lang-sw" role="group" aria-label="Language switcher">
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
              <button type="button" className={lang === 'bn' ? 'active' : ''} onClick={() => setLang('bn')}>বাংলা</button>
            </div>
            <button type="button" className="bag-btn" onClick={() => setBagOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8h12l1 12H5L6 8Z" /><path d="M9 8V6a3 3 0 1 1 6 0v2" /></svg>
              <span className="bag-lbl">{t.bag}</span>
              <span className="cnt tab">{bagCount}</span>
            </button>
            <button type="button" className="burger" onClick={() => setMobOpen(true)} aria-label="Menu">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </button>
          </div>
        </div>
        <div className="rail" style={{ width: `${progress}%` }} />
      </header>

      <div className={`mob-nav ${mobOpen ? 'open' : ''}`}>
        <button type="button" className="x" onClick={() => setMobOpen(false)} aria-label="Close menu"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f7f1e5" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
        <a href="/#occasions" onClick={() => setMobOpen(false)}>{t.navOcc}</a>
        <a href="/#vault" onClick={() => setMobOpen(false)}>{t.navVault}</a>
        <a href="/#layering" onClick={() => setMobOpen(false)}>{t.navLayer}</a>
        <a href="/#collection" onClick={() => setMobOpen(false)}>{t.navCol}</a>
        <a href="/#gifts" onClick={() => setMobOpen(false)}>{t.navGifts}</a>
        <a href="/#faq" onClick={() => setMobOpen(false)}>{t.navFaq}</a><a href="/track-order/">{lang === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order'}</a>
        <a href="/#boutique" onClick={() => setMobOpen(false)}>{t.navShowroom}</a>
      </div>

      {isTrack ? <TrackOrderPage lang={lang} /> : (<><main id="top">
        {/* 1. ROYAL ornate VELVET & MOLTEN GOLD HERO */}
        <section
          className="hero"
          id="hero"
          onMouseMove={(e) => {
            if (window.innerWidth < 920 || !stageRef.current) return;
            const r = stageRef.current.getBoundingClientRect();
            const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5);
            const dy = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5);
            stageRef.current.style.transform = `rotateY(${dx * 8}deg) rotateX(${-dy * 6}deg)`;
          }}
          onMouseLeave={() => { if (stageRef.current) stageRef.current.style.transform = ''; }}
        >
          <div className="hero__geo" aria-hidden="true" />
          <div className="hero__wm" aria-hidden="true">{heroOil.name.split(' ')[0]}</div>
          <canvas id="incenseCv" ref={canvasRef} aria-hidden="true" />
          <div className="wrap hero__grid">
            <div>
              <span className="eyebrow">{t.hKick}</span>
              <h1 className="hero__h1">
                <span>{t.hT1} </span>
                <em className="foil">{t.hT2}</em>
              </h1>
              <p className="hero__lead">{t.hLead}</p>
              <div className="hero__ctas">
                <a href="/#vault" className="btn btn--gold">{t.hC1}</a>
                <a href="/#layering" className="link-u">{t.hC2}</a>
              </div>
              <div className="hero__stats">
                <div><strong className="tab">{t.stat1v}</strong><span>{t.stat1l}</span></div>
                <div><strong className="tab">{t.stat2v}</strong><span>{t.stat2l}</span></div>
                <div><strong className="tab">{t.stat3v}</strong><span>{t.stat3l}</span></div>
              </div>
            </div>

            <div className="stage">
              <div className="orbit" />
              <div className="orbit2" />
              <div className="float-radar">
                <small>{t.scentProfile}</small>
                <RadarChart values={heroOil.r} size={126} lang={lang} />
              </div>
              <div className="float-tag">
                <small>{t.keyAccord}</small>
                <strong>{heroOil.acc}</strong>
              </div>
              <a
                href={`/attar/${oilSlug(heroOil)}/`}
                className="flacon-stage"
                ref={stageRef as unknown as React.RefObject<HTMLAnchorElement>}
                onClick={(e) => openModal(heroOil, e)}
                title={t.tapNotes}
              >
                <div className="flacon-mask">
                  <img
                    src={mediaUrl(heroOil.img)}
                    alt={`Sharifi Attar ${heroOil.name} Pure Attar Oil`}
                    fetchPriority="high"
                  />
                </div>
              </a>
              <div className="stage-meta">
                <div className="stage-meta__name">{heroOil.name}</div>
                <div className="stage-meta__sub tab">{famLabels[heroOil.family]} · {heroOil.long} · {fmtTaka(heroOil.tier, lang)} (3ML)</div>
              </div>
              <div className="stage-chips">
                {HERO_CHIPS.map((id) => {
                  const o = OILS.find((x) => x.id === id);
                  if (!o) return null;
                  return (
                    <button key={id} type="button" className={`s-chip ${heroId === id ? 'active' : ''}`} onClick={() => setHeroId(id)}>
                      {o.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <TrustStrip lang={lang} /><ScentQuiz lang={lang} addBag={addBag} />{/* 2. MARQUEE */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee__t">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee__g">
                <span>{t.mq1}</span><i>✦</i><span>{t.mq2}</span><i>✦</i><span>{t.mq3}</span><i>✦</i><span>{t.mq4}</span><i>✦</i><span>{t.mq5}</span><i>✦</i><span>{t.mq6}</span><i>✦</i><span>{t.mq7}</span><i>✦</i>
              </div>
            ))}
          </div>
        </div>

        {/* 3. OCCASION DISCOVERY SHELF */}
        <section className="em-band" id="occasions">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.occKick}</span><h2 className="h2">{t.occH1} <em>{t.occH2}</em></h2></div>
              <p className="s-head__r">{t.occSub}</p>
            </div>
            <div className="occ-grid">
              {OCCASIONS[lang].map((item) => (
                <button key={item.key} type="button" className={`occ-card framed ${occ === item.key ? 'active' : ''}`} data-occ={item.key} onClick={() => setOcc(item.key)}>
                  <small>{item.num} · {item.tag}</small>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </button>
              ))}
            </div>
            <div className="occ-shelf">
              {OCC_MAP[occ].map((id) => {
                const o = OILS.find((x) => x.id === id);
                if (!o) return null;
                return (
                  <div key={id} className="shelf-card">
                    <a href={`/attar/${oilSlug(o)}/`} className="shelf-m" onClick={(e) => openModal(o, e)}>
                      <img src={mediaUrl(o.img)} alt={`${inspiredName(o.name)} attar price in Bangladesh`} loading="lazy" decoding="async" />
                    </a>
                    <div>
                      <small>{famLabels[o.family]}</small>
                      <h4>
                        <a href={`/attar/${oilSlug(o)}/`} onClick={(e) => openModal(o, e)}>{o.name}</a>
                      </h4>
                      <div className="shelf-row">
                        <b className="tab">{fmtTaka(oilPrice(o, size), lang)}</b>
                        <button type="button" className="c-add" style={{ padding: '.36rem .65rem' }} onClick={() => addBag({ id: o.id, n: o.name, v: size, p: oilPrice(o, size) })}>{t.add} {size}</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. ROYAL VAULT (Draggable Desktop Swipe + Native Touch Swipe) */}
        <section className="noir-band" id="vault">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.vaultKick}</span><h2 className="h2">{t.vaultH1} <em>{t.vaultH2}</em></h2></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.3rem', flexWrap: 'wrap' }}>
                <div>
                  <p className="s-head__r">{t.vaultSub}</p>
                  <span className="v-hint" style={{ marginTop: '.45rem' }}>↔ {t.vaultDragHint}</span>
                </div>
                <div className="v-arrows">
                  <button type="button" className="v-arr" onClick={() => railRef.current?.scrollBy({ left: -380, behavior: 'smooth' })} aria-label="Previous">←</button>
                  <button type="button" className="v-arr" onClick={() => railRef.current?.scrollBy({ left: 380, behavior: 'smooth' })} aria-label="Next">→</button>
                </div>
              </div>
            </div>
          </div>
          <div
            className={`v-rail ${railDragging ? 'dragging' : ''}`}
            ref={railRef}
            onMouseDown={handleRailMouseDown}
            onDragStart={(e) => e.preventDefault()}
          >
            {VAULT.map((id, i) => {
              const o = OILS.find((x) => x.id === id);
              if (!o) return null;
              return (
                <article key={id} className="v-slide">
                  <div className="v-slide__num">{String(i + 1).padStart(2, '0')} / {famLabels[o.family]}</div>
                  <a
                    href={`/attar/${oilSlug(o)}/`}
                    className="v-slide__m framed"
                    draggable={false}
                    onClick={(e) => {
                      if (dragStateRef.current.moved) {
                        e.preventDefault();
                        return;
                      }
                      openModal(o, e);
                    }}
                  >
                    <img src={mediaUrl(o.img)} alt={`${inspiredName(o.name)} attar price in Bangladesh`} draggable={false} loading="lazy" decoding="async" />
                    <div className="v-slide__ov" />
                    <div className="v-slide__info">
                      <div><h3>{o.name}</h3><small>{o.long} · {size}</small></div>
                      <b className="tab">{fmtTaka(oilPrice(o, size), lang)}</b>
                    </div>
                  </a>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. DUAL-DROP LAYERING STUDIO */}
        <section className="em-band" id="layering">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.layerKick}</span><h2 className="h2">{t.layerH1} <em>{t.layerH2}</em></h2></div>
              <p className="s-head__r">{t.layerSub}</p>
            </div>
            <div className="layer-shell">
              <div className="layer-grid">
                <div className="layer-col">
                  <h3>{t.layerBaseTitle}</h3>
                  <div className="l-list">
                    {LB.map((id) => {
                      const o = OILS.find((x) => x.id === id);
                      if (!o) return null;
                      return (
                        <button key={id} type="button" className={`l-btn ${layerBase === id ? 'active' : ''}`} onClick={() => setLayerBase(id)}>
                          <span>{o.name}</span><small className="tab">{fmtTaka(oilPrice(o, size), lang)}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="l-core">
                  <svg className="drops-svg" viewBox="0 0 200 128" fill="none" aria-hidden="true">
                    <defs>
                      <radialGradient id="dropG1" cx="38%" cy="32%" r="72%"><stop offset="0" stopColor="#fff4c4" stopOpacity=".9" /><stop offset=".5" stopColor={(PAL[baseOil.id] || PAL[baseOil.family] || PAL.oud)[0]} /><stop offset="1" stopColor="#1b1106" /></radialGradient>
                      <radialGradient id="dropG2" cx="38%" cy="32%" r="72%"><stop offset="0" stopColor="#ffdce2" stopOpacity=".9" /><stop offset=".5" stopColor={(PAL[topOil.id] || PAL[topOil.family] || PAL.floral)[0]} /><stop offset="1" stopColor="#1a090d" /></radialGradient>
                    </defs>
                    <path d="M74 14C56 44 42 62 42 82c0 20 15 36 35 36 18 0 33-14 34-32-1-20-16-40-37-72Z" fill="url(#dropG1)" opacity=".92" />
                    <path d="M126 14C108 44 94 62 94 82c0 20 15 36 35 36 19 0 34-16 34-36 0-20-14-38-37-68Z" fill="url(#dropG2)" opacity=".86" style={{ mixBlendMode: 'screen' }} />
                    <circle cx="100" cy="82" r="10" fill="rgba(255,244,200,.42)" />
                  </svg>
                  <small>{t.blendedAccord}</small>
                  <h4>{baseOil.name} × {topOil.name}</h4>
                  <div className="l-radar"><RadarChart values={baseOil.r} overlayValues={topOil.r} size={168} lang={lang} /></div>
                  <p>{famLabels[baseOil.family]} + {famLabels[topOil.family]}</p>
                  <div className="price tab">
                    {fmtTaka(oilPrice(baseOil, size) + oilPrice(topOil, size), lang)}{' '}
                    <span style={{ fontSize: '.82rem', color: 'var(--stone)' }}>(2 × {size})</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--gold"
                    style={{ width: '100%' }}
                    onClick={() => {
                      addBag({ id: baseOil.id, n: baseOil.name, v: size, p: oilPrice(baseOil, size) });
                      addBag({ id: topOil.id, n: topOil.name, v: size, p: oilPrice(topOil, size) });
                      setBagOpen(true);
                    }}
                  >
                    {t.addBoth}
                  </button>
                </div>
                <div className="layer-col">
                  <h3>{t.layerTopTitle}</h3>
                  <div className="l-list">
                    {LT.map((id) => {
                      const o = OILS.find((x) => x.id === id);
                      if (!o) return null;
                      return (
                        <button key={id} type="button" className={`l-btn ${layerTop === id ? 'active' : ''}`} onClick={() => setLayerTop(id)}>
                          <span>{o.name}</span><small className="tab">{fmtTaka(oilPrice(o, size), lang)}</small>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. WARM IVORY SILLAGE CURVE + RITUAL */}
        <section className="light" id="sillage">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow eyebrow--dark">{t.silKick}</span><h2 className="h2">{t.silH1} <em>{t.silH2}</em> {t.silH3}</h2></div>
              <div className="legend">
                <span><i style={{ background: '#b9872a' }} />{t.leg1}</span>
                <span><i style={{ background: '#5c6460' }} />{t.leg2}</span>
                <span><i style={{ background: '#c4b6a0' }} />{t.leg3}</span>
              </div>
            </div>
            <div className="curve-box">
              <svg viewBox="0 0 1000 265" fill="none" style={{ width: '100%', height: 'auto' }}>
                <defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c99a3c" stopOpacity=".42" /><stop offset="1" stopColor="#c99a3c" stopOpacity=".02" /></linearGradient></defs>
                <line x1="52" y1="36" x2="960" y2="36" stroke="rgba(20,24,22,.08)" />
                <line x1="52" y1="92" x2="960" y2="92" stroke="rgba(20,24,22,.08)" />
                <line x1="52" y1="148" x2="960" y2="148" stroke="rgba(20,24,22,.08)" />
                <line x1="52" y1="204" x2="960" y2="204" stroke="rgba(20,24,22,.16)" />
                <text x="10" y="40" fill="#6c736e" fontSize="11" fontFamily="system-ui">100%</text>
                <text x="16" y="152" fill="#6c736e" fontSize="11" fontFamily="system-ui">50%</text>
                <text x="22" y="208" fill="#6c736e" fontSize="11" fontFamily="system-ui">0%</text>
                <path d="M52 72 C110 155, 165 198, 255 204 L960 204" stroke="#c4b6a0" strokeWidth="2" strokeDasharray="4 5" />
                <path d="M52 38 C155 44, 265 110, 415 162 C545 198, 665 203, 960 204" stroke="#5c6460" strokeWidth="2.4" strokeDasharray="7 5" />
                <path d="M52 40 C200 38, 360 48, 530 68 C710 88, 845 104, 960 114 L960 204 L52 204 Z" fill="url(#gArea)" />
                <path d="M52 40 C200 38, 360 48, 530 68 C710 88, 845 104, 960 114" stroke="#b9872a" strokeWidth="3.6" />
                <line x1={mkX} y1="24" x2={mkX} y2="208" stroke="#0d231b" strokeWidth="1.5" strokeDasharray="3 3" />
                <circle cx={mkX} cy={shY} r="8" fill="#b9872a" stroke="#fcf9f2" strokeWidth="3" />
                <text x="52" y="236" fill="#464e4a" fontSize="12" fontFamily="Georgia,serif">6 AM · Fajr</text>
                <text x="275" y="236" fill="#464e4a" fontSize="12" fontFamily="Georgia,serif">10 AM</text>
                <text x="485" y="236" fill="#464e4a" fontSize="12" fontFamily="Georgia,serif">2 PM · Jummah</text>
                <text x="695" y="236" fill="#464e4a" fontSize="12" fontFamily="Georgia,serif">7 PM · Dusk</text>
                <text x="895" y="236" fill="#464e4a" fontSize="12" fontFamily="Georgia,serif">11 PM+</text>
              </svg>
              <div className="scrub">
                <small>{t.slideClock}</small>
                <input type="range" min={0} max={100} value={scrub} onChange={(e) => setScrub(+e.target.value)} aria-label="Time slider" />
                <small className="tab">{`${h12}:${mm} ${ap}`}</small>
              </div>
              <div className="c-read">
                <div><small>{t.activeLayer}</small><strong>{pct < 0.18 ? t.topNotes : pct < 0.55 ? t.heartNotes : t.baseDry}</strong></div>
                <div><small>{t.leg1}</small><strong className="tab">{shP}%</strong></div>
                <div><small>{t.leg2}</small><strong className="tab">{edpP > 12 ? `${edpP}%` : edpP > 0 ? t.faint : '0%'}</strong></div>
                <div><small>{t.leg3}</small><strong className="tab">{chP > 0 ? `${chP}%` : t.gone}</strong></div>
              </div>
            </div>

            <div className="rit-grid">
              <div>
                <span className="eyebrow eyebrow--dark">{t.ritKick}</span>
                <h2 className="h2" style={{ margin: '.75rem 0 1.4rem' }}>{t.ritH1} <em>{t.ritH2}</em></h2>
                <div>
                  {RITUAL_STEPS[lang].map((st, idx) => (
                    <div key={st.num} className={`r-step ${ritStep === idx ? 'active' : ''}`} onClick={() => setRitStep(idx)}>
                      <b>{st.num}</b>
                      <div><h3>{st.title}</h3><p>{st.desc}</p></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rit-art">
                <svg viewBox="0 0 260 220" width="230" style={{ margin: '0 auto' }} fill="none" aria-hidden="true">
                  <circle cx="130" cy="110" r="90" stroke="rgba(216,176,91,.2)" strokeDasharray="4 6" />
                  <path d="M130 34c-18 0-32 16-32 36 0 16 8 30 20 36l-6 18c-34 8-54 34-54 66h144c0-32-20-58-54-66l-6-18c12-6 20-20 20-36 0-20-14-36-32-36Z" stroke="rgba(247,241,229,.4)" strokeWidth="1.5" />
                  <circle cx="68" cy="176" r="10" fill="#f7df9f" opacity={activeRit.p[0]} />
                  <circle cx="192" cy="176" r="10" fill="#f7df9f" opacity={activeRit.p[0]} />
                  <circle cx="102" cy="78" r="8" fill="#f7df9f" opacity={activeRit.p[1]} />
                  <circle cx="158" cy="78" r="8" fill="#f7df9f" opacity={activeRit.p[1]} />
                  <circle cx="130" cy="126" r="9" fill="#f7df9f" opacity={activeRit.p[2]} />
                  <circle cx="130" cy="166" r="11" fill="#f7df9f" opacity={activeRit.p[3]} />
                </svg>
                <small>{activeRit.t}</small>
                <p>{activeRit.d}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FULL 34-OIL COLLECTION */}
        <section className="em-band" id="collection">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.colKick}</span><h2 className="h2">{t.colH1} <em>{t.colH2}</em></h2></div>
              <p className="s-head__r">{t.colSub}</p>
            </div>
            <div className="g-bar">
              <div className="tabs">
                {([
                  ['all', t.tabAll],
                  ['oud', famLabels.oud],
                  ['warm', famLabels.warm],
                  ['fresh', famLabels.fresh],
                  ['floral', famLabels.floral],
                  ['prayer', famLabels.prayer],
                  ['favs', t.tabFavs],
                ] as const).map(([key, label]) => (
                  <button key={key} type="button" className={`t-btn ${family === key ? 'active' : ''}`} onClick={() => setFamily(key)}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="g-tools">
                <div className="srch">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.searchPh} />
                </div>
                <select className="sort-s" value={sort} onChange={(e) => setSort(e.target.value as 'feat' | 'asc' | 'desc')} aria-label="Sort">
                  <option value="feat">{t.sortFeat}</option>
                  <option value="asc">{t.sortAsc}</option>
                  <option value="desc">{t.sortDesc}</option>
                </select>
                <div className="sz-sw">
                  {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                    <button key={s} type="button" className={size === s ? 'active' : ''} onClick={() => selectSize(s)}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="cat-meta">
              <span className="tab">{t.showing} {filteredOils.length} {t.of} {OILS.length} {t.pureOilsPrices} · {size} {t.prices}</span>
              <span>{t.tapRadar}</span>
            </div>
            <div className="b-grid">
              {filteredOils.length ? (
                filteredOils.map((o) => (
                  <article key={o.id} className="b-card">
                    <a href={`/attar/${oilSlug(o)}/`} className="b-media" onClick={(e) => openModal(o, e)}>
                      <img src={mediaUrl(o.img)} alt={`${inspiredName(o.name)} attar price in Bangladesh`} loading="lazy" decoding="async" />
                      <span className="b-tag">{famLabels[o.family]}</span>
                      <button type="button" className={`fav-btn ${favs.includes(o.id) ? 'active' : ''}`} onClick={(e) => toggleFav(o.id, e)} aria-label={`Save ${o.name}`}>♥</button>
                    </a>
                    <div className="b-body">
                      <div className="b-top">
                        <h3 className="b-name">
                          <a href={`/attar/${oilSlug(o)}/`} onClick={(e) => openModal(o, e)}>{o.name}</a>
                        </h3>
                        <span className="b-price tab">{fmtTaka(oilPrice(o, size), lang)}</span>
                      </div>
                      <p className="b-notes">{o.acc}</p>
                      <div className="b-acts">
                        <button type="button" className="c-add" onClick={() => addBag({ id: o.id, n: o.name, v: size, p: oilPrice(o, size) })}>{t.add} {size}</button>
                        <button type="button" className="c-info" onClick={() => openModal(o)}>{t.radarBtn}</button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2.8rem', color: 'var(--ivory-2)' }}>
                  {family === 'favs' ? t.noFavs : t.noMatch}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 8. ACTUAL POCKET ROLL-ON VESSELS */}
        <section className="noir-band" id="sizes">
          <div className="wrap sz-grid">
            <div className="vial-stage framed">
              {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                <button key={s} type="button" className={`vial ${size === s ? 'active' : ''}`} data-psz={s} onClick={() => selectSize(s, true)}>
                  <div className={`vial-crop vial-crop--${s.replace('ML', '')} vial-crop--solo`}>
                    <img src={VESSEL_IMAGES[s]} alt={`${s} Pocket Roll-On Dome Bottle`} loading="lazy" decoding="async" />
                  </div>
                  <span>{s}</span>
                  <small>Pocket roll-on</small>
                </button>
              ))}
            </div>
            <div>
              <span className="eyebrow">{t.szKick}</span>
              <h2 className="h2" style={{ marginTop: '.8rem' }}>{t.szH1} <em>{t.szH2}</em></h2>
              <p className="lead" style={{ marginTop: '.95rem', color: 'var(--ivory-2)' }}>{t.szLead}</p>
              <div className="vessel-note">
                <strong>{t.szNoteTitle}</strong> {t.szNoteBody}
              </div>
              <div style={{ marginTop: '1.45rem' }}>
                {([
                  { s: '3ML' as SizeKey, c: '#1c8a53', t: t.v3title, d: t.v3desc, p: `${fmtTaka(299, lang)} - ${fmtTaka(599, lang)}` },
                  { s: '6ML' as SizeKey, c: '#9a36a8', t: t.v6title, d: t.v6desc, p: `${fmtTaka(499, lang)} - ${fmtTaka(999, lang)}` },
                  { s: '12ML' as SizeKey, c: '#b3252a', t: t.v12title, d: t.v12desc, p: `${fmtTaka(899, lang)} - ${fmtTaka(1800, lang)}` },
                ]).map((row) => (




                  <button key={row.s} type="button" className="vessel-row" onClick={() => setSize(row.s as SizeKey)}><span className="vessel-row__size">{row.s}</span><span><strong>{row.t}</strong><small>{row.d}</small></span><b>{row.p}</b></button>))}</div><div className="cpd-card"><small>{t.cpdLabel} · {size} {t.pureOil}</small><strong className="tab">{CPD[lang][size]}</strong></div>
            </div>
          </div>
        </section>

        {/* 9. GIFT combo packs */}
        <section className="em-band" id="gifts">
          <div className="wrap">
            <div className="gf-hero">
              <div className="gf-hero__m framed" role="button" tabIndex={0} onClick={() => { openGift({ id: 'PP9VZ6TQ', name: 'All-Rounder Discovery Pack', img: '585f1520-ba1f-457d-8a57-8d84fff0033c.webp', occ: 'Discovery', inc: t.gfHeroDesc, vars: [{ l: '5 × 3ML', p: 1499, o: 1895, s: '' }] }); setModalGiftVar(0); }}><img src={mediaUrl('585f1520-ba1f-457d-8a57-8d84fff0033c.webp')} alt="All-Rounder Discovery Pack" loading="lazy" decoding="async" /></div>
              <div>
                <span className="eyebrow">{t.gfKick}</span>
                <h2 className="h2" style={{ marginTop: '.8rem' }}>All-Rounder <em className="foil">Discovery Pack</em></h2>
                <p className="lead" style={{ marginTop: '1rem', color: 'var(--ivory-2)' }}>{t.gfHeroDesc}</p>
                <div className="gf-pr"><b className="tab">{fmtTaka(1499, lang)}</b><s className="tab">{fmtTaka(1895, lang)}</s><span>{t.save21}</span></div>
                <div className="hero__ctas" style={{ marginTop: '1.6rem' }}>
                  <button type="button" className="btn btn--gold" onClick={() => { addBag({ id: 'PP9VZ6TQ', n: 'All-Rounder Discovery Pack', v: '5 × 3ML', p: 1499 }); setBagOpen(true); }}>{t.addDiscovery}</button>
                  <a href={`${SB}PP9VZ6TQ`} target="_blank" rel="noopener noreferrer" className="link-u">{t.pathaoShop}</a>
                </div>
              </div>
            </div>
            <div className="gf-grid">
              {GIFTS.map((g) => {
                const idx = giftVars[g.id] || 0;
                const v = g.vars[idx];
                return (
                  <article key={g.id} className="gf-card">
                    <div className="gf-card__m" role="button" tabIndex={0} onClick={() => openGift(g, idx)}><img src={mediaUrl(g.img)} alt={g.name} loading="lazy" decoding="async" /><span className="gf-card__b tab">{v.o > v.p ? '-' + Math.round((1 - v.p / v.o) * 100) + '%' : ''}</span></div>
                    <div className="gf-card__bd">
                      <span className="gf-card__occ">{g.occ}</span>
                      <h3>
                        <a href={comboPath(g)} onClick={(e) => { e.preventDefault(); openGift(g, idx); }}>{g.name}</a>
                      </h3>
                      <p>{g.inc}</p>
                      <div className="gf-foot">
                        <div className="gf-prow">
                          <div><span className="now tab">{fmtTaka(v.p, lang)}</span><span className="old tab">{fmtTaka(v.o, lang)}</span></div>
                          {g.vars.length > 1 ? (
                            <div className="mini-sw">
                              {g.vars.map((vv, vi) => (
                                <button key={vv.l} type="button" className={vi === idx ? 'active' : ''} onClick={() => setGiftVars((p) => ({ ...p, [g.id]: vi }))}>
                                  {vv.l.replace(' × ', '×')}
                                </button>
                              ))}
                            </div>
                          ) : (
                            <small style={{ color: 'var(--stone)', fontSize: '.66rem' }}>{v.l}</small>
                          )}
                        </div>
                        <button type="button" className="c-add" style={{ width: '100%', padding: '.68rem' }} onClick={() => addBag({ id: g.id, n: g.name, v: v.l, p: v.p })}>{t.addSet}</button>
                      </div>
                    </div>
                  </article>
                );
              })}
              <article className="gf-card gf-conc">
                <span className="eyebrow eyebrow--bare">{t.bespokeKick}</span>
                <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.85rem', fontWeight: 400, marginTop: '.6rem' }}>{t.bespokeTitle}</h3>
                <p style={{ fontSize: '.82rem', color: 'var(--ivory-2)', margin: '.75rem auto 1.4rem', maxWidth: '25ch' }}>{t.bespokeDesc}</p>
                <a className="btn btn--gold" href={`https://wa.me/${WA}?text=${encodeURIComponent('Assalamu Alaikum! Please help me curate a custom Sharifi Attar BD combo pack.')}`} target="_blank" rel="noopener noreferrer">{t.chatWa}</a>
              </article>
            </div>
          </div>
        </section>

        {/* 10. YOUTUBE SHORTS */}
        <section className="noir-band">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.shKick}</span><h2 className="h2">{t.shH1} <em>@sharifiattar.</em></h2></div>
              <a href="https://www.youtube.com/@sharifiattar" target="_blank" rel="noopener noreferrer" className="link-u">{t.shVisit}</a>
            </div>
            <div className="sh-grid">
              {SHORTS[lang].map((s) => (
                <article key={s.href} className="sh-card">
                  <span className="eyebrow eyebrow--bare">{s.kicker}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">{s.cta}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 11. BUYER FAQ (Bilingual + Matches FAQPage Schema) */}
        <section className="em-band" id="faq">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">{t.faqKick}</span><h2 className="h2">{t.faqH1} <em>{t.faqH2}</em></h2></div>
              <p className="s-head__r">{t.faqSub}</p>
            </div>
            <div className="faq-grid">
              {FAQ_ITEMS[lang].map((item, idx) => (
                <details key={idx} className="faq-item" open={idx < 2}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* 12. BOUTIQUE & POLICY LEDGER */}
        <section className="light" id="boutique">
          <div className="wrap bq-grid">
            <div>
              <span className="eyebrow eyebrow--dark">{t.bqKick}</span>
              <h2 className="h2" style={{ marginTop: '.8rem', color: 'var(--ink)' }}>{t.bqH1} <em>{t.bqH2}</em></h2>
              <p className="bq-addr">Bashundhara City Shopping Complex<br />Level 1, Block C, Shop 95<br />Panthapath, Dhaka 1215</p>
              <dl className="i-rows">
                <div className="i-row"><dt>{t.hoursLabel}</dt><dd>{t.hoursVal}<span>{t.hoursSub}</span></dd></div>
                <div className="i-row"><dt>{t.delivLabel}</dt><dd>{t.delivVal}<span>{t.delivSub}</span></dd></div>
                <div className="i-row"><dt>{t.hotlineLabel}</dt><dd><a href="tel:01620413401" style={{ fontWeight: 700 }}>+880 1620-413401</a><span>{t.hotlineSub}</span></dd></div>
              </dl>
              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '.8rem' }}>
                <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" className="btn btn--em">{t.waConcierge}</a>
                <a href="https://sharifiattar.pathao.shop" target="_blank" rel="noopener noreferrer" className="btn btn--ghost-dk">{t.visitPathao}</a>
              </div>
            </div>
            <aside className="pol-box framed">
              <span className="eyebrow eyebrow--bare">{t.polKick}</span>
              <h3>{t.polTitle}</h3>
              <ul className="pol-list">
                <li><span className="pol-n">01</span><div><strong>{t.pol1t}</strong>{t.pol1d}</div></li>
                <li><span className="pol-n">02</span><div><strong>{t.pol2t}</strong>{t.pol2d}</div></li>
                <li><span className="pol-n">03</span><div><strong>{t.pol3t}</strong>{t.pol3d}</div></li>
                <li><span className="pol-n">04</span><div><strong>{t.pol4t}</strong>{t.pol4d}</div></li>
              </ul>
            </aside>
          </div>
        </section>
      </main></>)}

      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-giant foil" aria-hidden="true">Sharifi Attar</div>
          <div className="ftr-top">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.85rem' }}>
                <BrandMark size={46} gradId="shFooter" />
                <div className="ftr-brand">Sharifi Attar BD</div>
              </div>
              <p style={{ marginTop: '.85rem', fontSize: '.85rem', color: 'var(--stone)', maxWidth: '34ch' }}>{t.ftrDesc}</p>
            </div>
            <div className="ftr-col"><h4>{t.ftrExplore}</h4><ul><li><a href="/#occasions">{t.navOcc}</a></li><li><a href="/#vault">{t.navVault}</a></li><li><a href="/#layering">{t.navLayer}</a></li><li><a href="/#collection">{t.navCol}</a></li><li><a href="/guides/best-attar-in-bangladesh-by-occasion/">Guides</a></li><li><a href="/#faq">{t.navFaq}</a></li><li><a href="/track-order/">{lang === 'bn' ? 'অর্ডার ট্র্যাক' : 'Track Order'}</a></li></ul></div>
            <div className="ftr-col"><h4>{t.ftrPolicies}</h4><ul><li><a href="/return-policy/" target="_blank" rel="noopener noreferrer">Return Policy (EN / BN)</a></li><li><a href="https://sharifiattar.pathao.shop/refund-policy" target="_blank" rel="noopener noreferrer">Refund Policy (EN / BN)</a></li><li><a href="https://sharifiattar.pathao.shop" target="_blank" rel="noopener noreferrer">Pathao Shop Store</a></li></ul></div>
            <div className="ftr-col"><h4>{t.ftrConnect}</h4><ul><li><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">WhatsApp · 01620413401</a></li><li><a href="https://facebook.com/sharifiattar" target="_blank" rel="noopener noreferrer">Facebook · @sharifiattar</a></li><li><a href="https://instagram.com/sharifiattar" target="_blank" rel="noopener noreferrer">Instagram · @sharifiattar</a></li><li><a href="https://www.youtube.com/@sharifiattar" target="_blank" rel="noopener noreferrer">YouTube · @sharifiattar</a></li></ul></div>
          </div>
          <div className="ftr-bot"><a href="/track-order/" style={{ color: 'var(--gold-hi)' }}>{lang === 'bn' ? 'অর্ডার ট্র্যাক করুন' : 'Track your order'}</a><span>{t.ftrRights} · <a href="mailto:info@sharifiattar.com">info@sharifiattar.com</a></span><span>Bashundhara City L1, Block C, Shop 95 · Panthapath, Dhaka 1215</span></div>
        </div>
      </footer>

      <div className="mob-bar">
        <div><span style={{ fontSize: '.76rem', color: 'var(--ivory-2)' }}>{bagCount} {bagCount === 1 ? t.item : t.items}</span><strong className="tab">{fmtTaka(bagTotal, lang)}</strong></div>
        <button type="button" className="btn btn--gold" onClick={() => setBagOpen(true)} style={{ padding: '.6rem 1.2rem' }}>{t.viewBag}</button>
      </div>

      {(bagOpen || cmdOpen || mobOpen || !!modalOil) && (
        <div className="backdrop open" onClick={() => { setBagOpen(false); setCmdOpen(false); setMobOpen(false); closeModal(); }} />
      )}

      {/* Command Search Palette */}
      <div className={`cmd-wrap ${cmdOpen ? 'open' : ''}`}>
        <input autoFocus ref={cmdInputRef} className="cmd-in" type="search" value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder={t.cmdPh} autoComplete="off" />
        <div className="cmd-list">
          {cmdMatches.length ? cmdMatches.map((o) => (
            <button key={o.id} type="button" className="cmd-it" onClick={() => openModal(o)}>
              <div><strong>{o.name}</strong><small>{famLabels[o.family]} · {o.acc}</small></div>
              <b className="tab">{fmtTaka(oilPrice(o, size), lang)}</b>
            </button>
          )) : <div style={{ padding: '1.2rem', textAlign: 'center', color: 'var(--stone)' }}>{t.noMatch}</div>}
        </div>
      </div>

      {/* Order Bag Drawer */}
      <aside className={`drawer ${bagOpen ? 'open' : ''}`}>
        <div className="drawer__h"><h2>{t.bagTitle}</h2><button type="button" className="x-btn" onClick={() => setBagOpen(false)} aria-label="Close bag"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f7f1e5" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
        <div className="bag-scroll"><details className="bag-details" open><summary>{bagCount} {lang === 'bn' ? 'টি আইটেম' : 'items'} · {fmtTaka(bagSub, lang)} — {lang === 'bn' ? 'দেখুন / লুকান' : 'view items'}</summary><div className="drawer__list">
          {!bagItems.length ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-m)' }}>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem', color: 'var(--ink)' }}>{t.bagEmpty}</p>
              <span>{t.bagEmptySub}</span>
            </div>
          ) : bagItems.map((i) => (
            <div key={i.k} className="b-it"><img className="b-it__img" src={bagImg(i.id)} alt={i.n} loading="lazy" />
              <div><strong>{i.n}</strong><small>{i.v}</small></div>
              <b className="tab">{fmtTaka(safeNum(i.p) * safeQty(i.q), lang)}</b>
              <div className="b-it__c">
                <div className="qty">
                  <button type="button" onClick={() => setBag((p) => p.map((x) => (x.k === i.k ? { ...x, q: safeNum(x.q) - 1 } : x)).filter((x) => x.q > 0))}>−</button>
                  <span className="tab">{safeQty(i.q)}</span>
                  <button type="button" onClick={() => setBag((p) => p.map((x) => (x.k === i.k ? { ...x, q: safeQty(safeNum(x.q) + 1) } : x)))}>+</button>
                </div>
                <button type="button" onClick={() => setBag((p) => p.filter((x) => x.k !== i.k))} style={{ fontSize: '.68rem', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--ornate)' }}>{t.remove}</button>
              </div>
            </div>
          ))}
        </div></details> {bagItems.length > 0 && (<div className="drawer__f"><div>



            </div>
            <div className="s-line"><span>{t.subtotal}</span><span className="tab">{fmtTaka(bagSub, lang)}</span></div>
<div className="s-line"><span>Delivery</span><span className="tab">{ship === null ? 'Calculated from address' : fmtTaka(ship, lang) + (delivery.city ? ' (' + delivery.city + ')' : '')}</span></div>
            <FreeDeliveryBar lang={lang} subtotal={bagSub} addBag={addBag} /><CodForm bag={bagItems} waMessage={waMessage} subtotal={bagSub} onDelivery={(fee, city) => setDelivery({ fee, city })} onSuccess={() => toast('Order placed')} /><div className="s-line tot" style={{ display: 'none' }}><span>{t.total}</span><span className="tab">{fmtTaka(bagTotal, lang)}</span></div>

          </div>
        )}
      </div></aside>

      {/* Bottle Detail Modal */}
      {modalOil && (
        <div className="modal open" role="dialog" aria-modal="true" aria-label={modalOil.name} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); setModalGift(null); }}>
          <div className="m-card">
            <button type="button" className="x-btn m-x" onClick={closeModal} aria-label="Close modal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f7f1e5" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
            <div className="m-media"><img src={mediaUrl(modalOil.img)} alt={`${inspiredName(modalOil.name)} attar price in Bangladesh`} /></div>
            <div className="m-body">
              <span className="eyebrow eyebrow--bare">{famLabels[modalOil.family]} · {modalOil.long}</span>
              <h2 className="m-title">{modalOil.name}</h2>
              <p style={{ marginTop: '.35rem', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--ivory-2)' }}>{modalOil.acc}</p>
              <div className="m-mid">
                <div className="pyr">
                  <div className="ac"><span>{t.topOpening}</span><strong>{modalOil.top}</strong></div>
                  <div className="ac"><span>{t.heartCore}</span><strong>{modalOil.heart}</strong></div>
                  <div className="ac"><span>{t.baseDrydown}</span><strong>{modalOil.base}</strong></div>
                </div>
                <RadarChart values={modalOil.r} size={156} lang={lang} />
              </div>
              <div className="m-vessel-note">{modalOil.disclaimer ? modalOil.disclaimer + ' ' : ''}{t.modalBottleNote}</div><RelatedOils oil={modalOil} lang={lang} onOpen={(o) => openModal(o)} /><StickyBuyBar label={`${modalOil.name} · ${modalSize}`} price={fmtTaka(oilPrice(modalOil, modalSize), lang)} lang={lang} onAdd={() => { addBag({ id: modalOil.id, n: modalOil.name, v: modalSize, p: oilPrice(modalOil, modalSize) }); closeModal(); setBagOpen(true); }} />
              <div className="m-sz">
                <div className="m-sz-b">
                  {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                    <button key={s} type="button" className={'m-size-card' + (modalSize === s ? ' active' : '')} aria-pressed={modalSize === s} onClick={() => setModalSize(s)}><img src={VESSEL_IMAGES[s]} alt={`${s} roll-on bottle`} loading="lazy" className="m-size-card__img" style={{height:s === '3ML' ? 64 : s === '6ML' ? 84 : 104}} /><span className="m-size-card__size">{s}</span><span className="m-size-card__price tab">{fmtTaka(oilPrice(modalOil, s), lang)}</span></button>
                  ))}
                </div>
                <div className="m-p tab">{fmtTaka(oilPrice(modalOil, modalSize), lang)}</div>
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '1.15rem', display: 'flex', gap: '.55rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--gold" style={{ flex: 1 }} onClick={() => { addBag({ id: modalOil.id, n: modalOil.name, v: modalSize, p: oilPrice(modalOil, modalSize) }); closeModal(); setBagOpen(true); }}>{t.addToBag}</button>
                <a href={`https://wa.me/${WA}?text=${encodeURIComponent(`Assalamu Alaikum! I want to order ${modalOil.name} (${modalSize}) - ${fmtTaka(oilPrice(modalOil, modalSize))} from sharifiattar.com/attar/${oilSlug(modalOil)}/`)}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-dk" style={{ color: 'var(--ivory)' }}>WhatsApp Order</a><a href={`${SB}${modalOil.id}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-dk" style={{ color: 'var(--ivory-2)', borderColor: 'rgba(247,241,229,.22)' }}>{t.pathaoShop}</a>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalGift && (<div className="modal open" role="dialog" aria-modal="true" aria-label={modalGift.name} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}><div className="modal__card"><button className="modal__x modal__close" onClick={closeModal} aria-label="Close modal"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f7f1e5" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button><div className="modal__grid"><div className="modal__img gift-modal__img"><img src={mediaUrl(modalGift.img)} alt={modalGift.name + ' - ' + modalGift.vars[modalGiftVar].l} /><span className="gift-modal__badge">{modalGift.vars[modalGiftVar].l} · {fmtTaka(modalGift.vars[modalGiftVar].p)}</span></div><div className="modal__body"><div className="kicker">{t.gfKicker}</div><h3 className="modal__title">{modalGift.name}</h3><div className="modal__acc">{modalGift.inc}</div>{modalGift.vars.length > 1 ? (<div className="modal__vars gift-modal__vars" role="group" aria-label="Size">{modalGift.vars.map((v, i) => (<button key={v.l} type="button" aria-pressed={modalGiftVar === i} className={'modal__var' + (modalGiftVar === i ? ' is-on' : '')} onClick={() => { setModalGiftVar(i); setGiftVars((prev) => ({ ...prev, [modalGift.id]: i })); }}>{v.l} · {fmtTaka(v.p)}</button>))}</div>) : (<div className="modal__vars gift-modal__vars"><span className="modal__var is-on gift-modal__single">{modalGift.vars[0].l}</span></div>)}<div className="modal__price">{fmtTaka(modalGift.vars[modalGiftVar]?.p ?? modalGift.vars[0].p)} <s>{fmtTaka(modalGift.vars[modalGiftVar]?.o ?? modalGift.vars[0].o)}</s>{modalGift.vars[modalGiftVar]?.s?.startsWith('-') ? <span> {modalGift.vars[modalGiftVar].s}</span> : null}</div><div className="modal__ctas"><button className="btn btn btn--gold" onClick={() => { addBag({id:modalGift.id,k:modalGift.id+modalGift.vars[modalGiftVar].l,n:modalGift.name,v:modalGift.vars[modalGiftVar].l,p:modalGift.vars[modalGiftVar].p}); setModalGift(null); setBagOpen(true); }}>{t.addToBag}</button><a className="btn btn-wa" href={WA+'?text='+encodeURIComponent('Assalamu Alaikum! I want to order '+modalGift.name+' ('+modalGift.vars[modalGiftVar].l+')')} target="_blank" rel="noreferrer">{lang==='bn'?'হোয়াটসঅ্যাপে অর্ডার করুন':'Order on WhatsApp'}</a></div><div className="modal__note">{lang === 'bn' ? 'ডেলিভারিতে পাবেন ' + modalGift.vars[modalGiftVar].l.split(' × ')[0] + 'টি নকশাদার পকেট রোল-অন বোতল (প্রতিটি ' + modalGift.vars[modalGiftVar].l.split(' × ')[1] + '), ডোম ক্যাপ ও ম্যাট রোল-অন টিপসহ।' : 'Delivered in ' + modalGift.vars[modalGiftVar].l.split(' × ')[0] + ' ornate pocket roll-on bottles (' + modalGift.vars[modalGiftVar].l.split(' × ')[1] + ' each) with dome caps & matte roll-on tips.'}</div></div></div></div></div>)} {toastMsg && <div className="toast" role="status">{toastMsg}</div>} </> ); }
