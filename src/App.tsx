import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { RadarChart } from './components/RadarChart';
import {
  BagItem,
  CPD,
  FAM,
  FamilyKey,
  fmtTaka,
  GIFTS,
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
  SB,
  SizeKey,
  TIER,
  VAULT,
  VESSEL_IMAGES,
  WA,
} from './data/catalog';

const RITUAL_STEPS = [
  { num: '01', title: 'Warm Pulse Points', desc: 'A single glide per inner wrist lets body warmth diffuse top notes smoothly.' },
  { num: '02', title: 'Behind Ears & Collar', desc: 'Dab behind the earlobe so your heart notes bloom gracefully as you move.' },
  { num: '03', title: 'Never Rub Wrists', desc: 'Friction crushes citrus & rose molecules. Let pure oil settle naturally.' },
  { num: '04', title: 'Touch Cotton & Panjabi Cuff', desc: 'Alcohol-free pure oil clings softly to natural fabric into the next morning.' },
];

const SHORTS = [
  { kicker: 'Flagship Review', title: '“Sultan Attar — Nothing Mixed”', desc: 'Inside our signature royal blend and transparent 3ML, 6ML & 12ML vessels.', href: 'https://m.youtube.com/@sharifiattar', cta: 'Watch Short →' },
  { kicker: 'Longevity Test', title: '“Best Long-Lasting Oud Oils”', desc: 'Why pure undiluted agarwood & ambergris outlasts alcohol spray EDPs.', href: 'https://m.youtube.com/@sharifiattar', cta: 'Watch Short →' },
  { kicker: 'Daily Fresh', title: '“Top Office & Campus Attars”', desc: 'Clean, airy bergamot & white musk choices tuned for Dhaka heat.', href: 'https://m.youtube.com/@sharifiattar', cta: 'Watch Short →' },
];

export default function App() {
  const [heroId, setHeroId] = useState<string>('3IW87KI9');
  const [occ, setOcc] = useState<OccasionKey>('prayer');
  const [layerBase, setLayerBase] = useState<string>('3IW87KI9');
  const [layerTop, setLayerTop] = useState<string>('OEBD0YDB');
  const [family, setFamily] = useState<'all' | 'favs' | FamilyKey>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'feat' | 'asc' | 'desc'>('feat');
  const [size, setSize] = useState<SizeKey>('3ML');
  const [zone, setZone] = useState<'dhaka' | 'outside'>('dhaka');
  const [lang, setLang] = useState<LangKey>('en');
  const [scrub, setScrub] = useState<number>(38);
  const [ritStep, setRitStep] = useState<number>(0);
  const [giftVars, setGiftVars] = useState<Record<string, number>>({ '9PKOBQ7S': 1 });

  const [bag, setBag] = useState<BagItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('sh_v5_bag') || '[]'); } catch { return []; }
  });
  const [favs, setFavs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('sh_v5_fav') || '[]'); } catch { return []; }
  });

  const [bagOpen, setBagOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [mobOpen, setMobOpen] = useState(false);
  const [modalOil, setModalOil] = useState<Oil | null>(null);
  const [modalSize, setModalSize] = useState<SizeKey>('3ML');
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [toastMsg, setToastMsg] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimer = useRef<number | null>(null);
  const heroIdRef = useRef(heroId);
  heroIdRef.current = heroId;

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
    const p = PAL[heroId] || PAL['3IW87KI9'];
    if (p[2]) document.documentElement.style.setProperty('--aura', p[2]);
    if (p[3]) document.documentElement.style.setProperty('--aura2', p[3]);
  }, [heroId]);

  useEffect(() => {
    document.body.dataset.lang = lang;
  }, [lang]);

  useEffect(() => {
    const overlay = bagOpen || cmdOpen || mobOpen || !!modalOil;
    document.body.classList.toggle('no-scroll', overlay);
  }, [bagOpen, cmdOpen, mobOpen, modalOil]);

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
        setModalOil(null);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('scroll', onScroll);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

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
  const t = I18N[lang];

  const filteredOils = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = OILS.filter(
      (o) =>
        (family === 'all' || (family === 'favs' ? favs.includes(o.id) : o.family === family)) &&
        (!q ||
          o.name.toLowerCase().includes(q) ||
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
        FAM[o.family].toLowerCase().includes(term)
    ).slice(0, 10);
  }, [cmdQuery]);

  const addBag = (item: { id: string; n: string; v: string; p: number }) => {
    const k = `${item.id}__${item.v}`;
    setBag((prev) => {
      const ex = prev.find((x) => x.k === k);
      return ex ? prev.map((x) => (x.k === k ? { ...x, q: x.q + 1 } : x)) : [...prev, { ...item, k, q: 1 }];
    });
    toast(`Added ${item.n} (${item.v})`);
  };

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavs((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      toast('Saved to Favorites ♥');
      return [...prev, id];
    });
  };

  const openModal = (oil: Oil) => {
    setBagOpen(false); setCmdOpen(false); setMobOpen(false);
    setModalOil(oil);
    setModalSize(size);
  };

  const bagCount = bag.reduce((s, i) => s + i.q, 0);
  const bagSub = bag.reduce((s, i) => s + i.p * i.q, 0);
  const ship = zone === 'dhaka' ? 60 : 120;
  const bagTotal = bag.length ? bagSub + ship : 0;
  const waMessage = [
    'Assalamu Alaikum! Order from Sharifi Attar BD:',
    '',
    ...bag.map((i, x) => `${x + 1}. ${i.n} (${i.v}) × ${i.q} — ${fmtTaka(i.p * i.q)}`),
    '',
    `Subtotal: ${fmtTaka(bagSub)}`,
    `Delivery (${zone === 'dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}): ${fmtTaka(ship)}`,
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
  const activeRit = RIT[ritStep];

  const selectSize = (s: SizeKey, announce = false) => {
    setSize(s);
    if (announce) toast(`Live ${s} prices across all 34 oils`);
  };

  return (
    <>
      <header className={`hdr ${scrolled ? 'scrolled' : ''}`} id="hdr">
        <div className="hdr__in">
          <a href="#top" className="brand" aria-label="Sharifi Attar">
            <BrandMark size={34} gradId="shHeader" />
            <span>Sharifi Attar</span>
          </a>
          <nav aria-label="Primary">
            <ul className="nav">
              <li><a href="#occasions">Occasions</a></li>
              <li><a href="#vault">Vault</a></li>
              <li><a href="#layering">Layering</a></li>
              <li><a href="#collection">Collection</a></li>
              <li><a href="#gifts">Gift Sets</a></li>
            </ul>
          </nav>
          <div className="hdr__act">
            <button
              type="button"
              className="pill-act"
              onClick={() => { setCmdOpen(true); setCmdQuery(''); window.setTimeout(() => cmdInputRef.current?.focus(), 60); }}
              aria-label="Search"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <span className="lbl-txt">Search</span>
              <span className="kbd">⌘K</span>
            </button>
            <button
              type="button"
              className="pill-act"
              onClick={() => { setFamily('favs'); document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }); }}
              aria-label="Saved favorites"
            >
              <span style={{ color: 'var(--ruby)' }}>♥</span>
              <span className="cnt cnt--ruby tab">{favs.length}</span>
            </button>
            <div className="lang-sw">
              <button type="button" className={lang === 'en' ? 'active' : ''} onClick={() => setLang('en')}>EN</button>
              <button type="button" className={lang === 'bn' ? 'active' : ''} onClick={() => setLang('bn')}>বাংলা</button>
            </div>
            <button type="button" className="bag-btn" onClick={() => setBagOpen(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 8h12l1 12H5L6 8Z" /><path d="M9 8V6a3 3 0 1 1 6 0v2" /></svg>
              <span className="bag-lbl">Bag</span>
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
        <button type="button" className="x" onClick={() => setMobOpen(false)}>✕</button>
        <a href="#occasions" onClick={() => setMobOpen(false)}>Occasions</a>
        <a href="#vault" onClick={() => setMobOpen(false)}>Royal Vault</a>
        <a href="#layering" onClick={() => setMobOpen(false)}>Layering Studio</a>
        <a href="#sillage" onClick={() => setMobOpen(false)}>Performance Curve</a>
        <a href="#collection" onClick={() => setMobOpen(false)}>All 34 Pure Oils</a>
        <a href="#gifts" onClick={() => setMobOpen(false)}>Gift Coffrets</a>
        <a href="#boutique" onClick={() => setMobOpen(false)}>Showroom</a>
      </div>

      <main id="top">
        {/* 1. ROYAL EMERALD VELVET & MOLTEN GOLD HERO */}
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
                <span>{t.hT1}</span>
                <em className="foil">{t.hT2}</em>
              </h1>
              <p className="hero__lead">{t.hLead}</p>
              <div className="hero__ctas">
                <a href="#vault" className="btn btn--gold">{t.hC1}</a>
                <a href="#layering" className="link-u">{t.hC2}</a>
              </div>
              <div className="hero__stats">
                <div><strong className="tab">100%</strong><span>Pure · 0% Alcohol</span></div>
                <div><strong className="tab">৳299</strong><span>Entry Price (3ML)</span></div>
                <div><strong className="tab">16h+</strong><span>Wear On Fabric</span></div>
              </div>
            </div>

            <div className="stage">
              <div className="orbit" />
              <div className="orbit2" />
              <div className="float-radar">
                <small>Scent Profile</small>
                <RadarChart values={heroOil.r} size={126} />
              </div>
              <div className="float-tag">
                <small>Key Accord</small>
                <strong>{heroOil.acc}</strong>
              </div>
              <div className="flacon-stage" ref={stageRef} onClick={() => openModal(heroOil)} title="Tap for full notes & sizes">
                <div className="flacon-mask">
                  <img src={mediaUrl(heroOil.img)} alt={`Sharifi Attar ${heroOil.name}`} />
                </div>
              </div>
              <div className="stage-meta">
                <div className="stage-meta__name">{heroOil.name}</div>
                <div className="stage-meta__sub tab">{FAM[heroOil.family]} · {heroOil.long} · {fmtTaka(heroOil.tier)} (3ML)</div>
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

        {/* 2. MARQUEE */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee__t">
            {[0, 1].map((dup) => (
              <div key={dup} className="marquee__g">
                <span>100% Pure Oil</span><i>✦</i><span>Nothing Mixed</span><i>✦</i><span>Zero Alcohol</span><i>✦</i><span>3ML · 6ML · 12ML</span><i>✦</i><span>Bashundhara City Level 1</span><i>✦</i><span>Nationwide COD</span><i>✦</i><span>7-Day Replacement</span><i>✦</i>
              </div>
            ))}
          </div>
        </div>

        {/* 3. OCCASION DISCOVERY SHELF */}
        <section className="em-band" id="occasions">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">Curated By Moment</span><h2 className="h2">Choose your <em>occasion.</em></h2></div>
              <p className="s-head__r">Tap any mood to reveal three master-matched pure oils ready for immediate wear.</p>
            </div>
            <div className="occ-grid">
              {OCCASIONS.map((item) => (
                <button key={item.key} type="button" className={`occ-card framed ${occ === item.key ? 'active' : ''}`} onClick={() => setOcc(item.key)}>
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
                    <div className="shelf-m" onClick={() => openModal(o)}><img src={mediaUrl(o.img)} alt={`Sharifi Attar ${o.name}`} /></div>
                    <div>
                      <small>{FAM[o.family]}</small>
                      <h4 onClick={() => openModal(o)}>{o.name}</h4>
                      <div className="shelf-row">
                        <b className="tab">{fmtTaka(TIER[o.tier][size])}</b>
                        <button type="button" className="c-add" style={{ padding: '.36rem .65rem' }} onClick={() => addBag({ id: o.id, n: o.name, v: size, p: TIER[o.tier][size] })}>Add {size}</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 4. ROYAL VAULT */}
        <section className="noir-band" id="vault">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">The Iconic Ten</span><h2 className="h2">The Royal <em>Vault.</em></h2></div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.3rem', flexWrap: 'wrap' }}>
                <p className="s-head__r">Ten iconic creations. Tap any flacon for its live 6-axis olfactory radar &amp; sizes.</p>
                <div className="v-arrows">
                  <button type="button" className="v-arr" onClick={() => railRef.current?.scrollBy({ left: -380, behavior: 'smooth' })} aria-label="Previous">←</button>
                  <button type="button" className="v-arr" onClick={() => railRef.current?.scrollBy({ left: 380, behavior: 'smooth' })} aria-label="Next">→</button>
                </div>
              </div>
            </div>
          </div>
          <div className="v-rail" ref={railRef}>
            {VAULT.map((id, i) => {
              const o = OILS.find((x) => x.id === id);
              if (!o) return null;
              return (
                <article key={id} className="v-slide" onClick={() => openModal(o)}>
                  <div className="v-slide__num">{String(i + 1).padStart(2, '0')} / {FAM[o.family]}</div>
                  <div className="v-slide__m framed">
                    <img src={mediaUrl(o.img)} alt={`Sharifi Attar ${o.name}`} />
                    <div className="v-slide__ov" />
                    <div className="v-slide__info">
                      <div><h3>{o.name}</h3><small>{o.long} · {size}</small></div>
                      <b className="tab">{fmtTaka(TIER[o.tier][size])}</b>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. DUAL-DROP LAYERING STUDIO */}
        <section className="em-band" id="layering">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">Signature Blend Atelier</span><h2 className="h2">The Dual-Drop <em>Studio.</em></h2></div>
              <p className="s-head__r">Fuse one deep foundation oil with one luminous crown oil. Watch their scent profiles merge live.</p>
            </div>
            <div className="layer-shell">
              <div className="layer-grid">
                <div className="layer-col">
                  <h3>01 · Foundation Base Oil</h3>
                  <div className="l-list">
                    {LB.map((id) => {
                      const o = OILS.find((x) => x.id === id);
                      if (!o) return null;
                      return (
                        <button key={id} type="button" className={`l-btn ${layerBase === id ? 'active' : ''}`} onClick={() => setLayerBase(id)}>
                          <span>{o.name}</span><small className="tab">{fmtTaka(TIER[o.tier][size])}</small>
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
                  <small>Blended Accord · 14–18h</small>
                  <h4>{baseOil.name} × {topOil.name}</h4>
                  <div className="l-radar"><RadarChart values={baseOil.r} overlayValues={topOil.r} size={168} /></div>
                  <p>{FAM[baseOil.family]} depth crowned with luminous {FAM[topOil.family].toLowerCase()} projection.</p>
                  <div className="price tab">
                    {fmtTaka(TIER[baseOil.tier][size] + TIER[topOil.tier][size])}{' '}
                    <span style={{ fontSize: '.82rem', color: 'var(--stone)' }}>(2 × {size})</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn--gold"
                    style={{ width: '100%' }}
                    onClick={() => {
                      addBag({ id: baseOil.id, n: baseOil.name, v: size, p: TIER[baseOil.tier][size] });
                      addBag({ id: topOil.id, n: topOil.name, v: size, p: TIER[topOil.tier][size] });
                      setBagOpen(true);
                    }}
                  >
                    Add Both Oils to Bag
                  </button>
                </div>
                <div className="layer-col">
                  <h3>02 · Luminous Top Layer</h3>
                  <div className="l-list">
                    {LT.map((id) => {
                      const o = OILS.find((x) => x.id === id);
                      if (!o) return null;
                      return (
                        <button key={id} type="button" className={`l-btn ${layerTop === id ? 'active' : ''}`} onClick={() => setLayerTop(id)}>
                          <span>{o.name}</span><small className="tab">{fmtTaka(TIER[o.tier][size])}</small>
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
              <div className="s-head__l"><span className="eyebrow eyebrow--dark">Sillage &amp; Longevity Study</span><h2 className="h2">Slide the clock. Watch <em>pure oil</em> endure.</h2></div>
              <div className="legend">
                <span><i style={{ background: '#b9872a' }} />Sharifi Pure Oil</span>
                <span><i style={{ background: '#5c6460' }} />Alcohol Spray EDP</span>
                <span><i style={{ background: '#c4b6a0' }} />Cheap Combo Oil</span>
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
                <small>Slide Clock</small>
                <input type="range" min={0} max={100} value={scrub} onChange={(e) => setScrub(+e.target.value)} aria-label="Time slider" />
                <small className="tab">{`${h12}:${mm} ${ap}`}</small>
              </div>
              <div className="c-read">
                <div><small>Active Layer</small><strong>{pct < 0.18 ? 'Top Notes' : pct < 0.55 ? 'Heart Notes' : 'Base Dry-Down'}</strong></div>
                <div><small>Sharifi Pure Oil</small><strong className="tab">{shP}%</strong></div>
                <div><small>Alcohol Spray EDP</small><strong className="tab">{edpP > 12 ? `${edpP}%` : edpP > 0 ? 'Faint' : '0%'}</strong></div>
                <div><small>Cheap Combos</small><strong className="tab">{chP > 0 ? `${chP}%` : 'Gone'}</strong></div>
              </div>
            </div>

            <div className="rit-grid">
              <div>
                <span className="eyebrow eyebrow--dark">The Ritual of Two Drops</span>
                <h2 className="h2" style={{ margin: '.75rem 0 1.4rem' }}>How to wear pure oil <em>properly.</em></h2>
                <div>
                  {RITUAL_STEPS.map((st, idx) => (
                    <div key={st.num} className={`r-step ${ritStep === idx ? 'active' : ''}`} onClick={() => setRitStep(idx)}>
                      <b>{st.num}</b>
                      <div><h4>{st.title}</h4><p>{st.desc}</p></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rit-art">
                <svg viewBox="0 0 260 220" width="230" style={{ margin: '0 auto' }} fill="none">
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
              <div className="s-head__l"><span className="eyebrow">Complete Apothecary</span><h2 className="h2">All 34 pure <em>oils.</em></h2></div>
              <p className="s-head__r">Filter by family, save favorites with ♥, or switch bottle volume globally across every price.</p>
            </div>
            <div className="g-bar">
              <div className="tabs">
                {([
                  ['all', 'All 34'],
                  ['oud', 'Royal Oud'],
                  ['warm', 'Warm & Spiced'],
                  ['fresh', 'Fresh & Citrus'],
                  ['floral', 'Floral & Sweet'],
                  ['prayer', 'Prayer & Musk'],
                  ['favs', 'Saved ♥'],
                ] as const).map(([key, label]) => (
                  <button key={key} type="button" className={`t-btn ${family === key ? 'active' : ''}`} onClick={() => setFamily(key)}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="g-tools">
                <div className="srch">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
                  <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search note or oil…" />
                </div>
                <select className="sort-s" value={sort} onChange={(e) => setSort(e.target.value as 'feat' | 'asc' | 'desc')} aria-label="Sort">
                  <option value="feat">Featured</option>
                  <option value="asc">Low → High</option>
                  <option value="desc">High → Low</option>
                </select>
                <div className="sz-sw">
                  {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                    <button key={s} type="button" className={size === s ? 'active' : ''} onClick={() => selectSize(s)}>{s}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="cat-meta">
              <span className="tab">Showing {filteredOils.length} of {OILS.length} pure oils · {size} prices</span>
              <span>Tap any bottle for 6-axis scent radar</span>
            </div>
            <div className="b-grid">
              {filteredOils.length ? (
                filteredOils.map((o) => (
                  <article key={o.id} className="b-card">
                    <div className="b-media" onClick={() => openModal(o)}>
                      <img src={mediaUrl(o.img)} alt={`Sharifi Attar ${o.name}`} />
                      <span className="b-tag">{FAM[o.family]}</span>
                      <button type="button" className={`fav-btn ${favs.includes(o.id) ? 'active' : ''}`} onClick={(e) => toggleFav(o.id, e)} aria-label={`Save ${o.name}`}>♥</button>
                    </div>
                    <div className="b-body">
                      <div className="b-top">
                        <h3 className="b-name" onClick={() => openModal(o)}>{o.name}</h3>
                        <span className="b-price tab">{fmtTaka(TIER[o.tier][size])}</span>
                      </div>
                      <p className="b-notes">{o.acc}</p>
                      <div className="b-acts">
                        <button type="button" className="c-add" onClick={() => addBag({ id: o.id, n: o.name, v: size, p: TIER[o.tier][size] })}>Add {size}</button>
                        <button type="button" className="c-info" onClick={() => openModal(o)}>Radar</button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2.8rem', color: 'var(--ivory-2)' }}>
                  {family === 'favs' ? 'No saved favorites yet — tap ♥ on any bottle.' : 'No matching oils found.'}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 8. SIGNATURE CRYSTAL VESSELS */}
        <section className="noir-band" id="sizes">
          <div className="wrap sz-grid">
            <div className="vial-stage framed">
              {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                <button key={s} type="button" className={`vial ${size === s ? 'active' : ''}`} data-psz={s} onClick={() => selectSize(s, true)}>
                  <div className={`vial-crop vial-crop--${s.replace('ML', '')} vial-crop--solo`}>
                    <img src={VESSEL_IMAGES[s]} alt={`${s} Dome Bottle`} />
                  </div>
                  <span>{s}</span>
                  <small>{s === '3ML' ? 'Emerald' : s === '6ML' ? 'Amethyst' : 'Crimson'}</small>
                </button>
              ))}
            </div>
            <div>
              <span className="eyebrow">Signature Crystal Vessels</span>
              <h2 className="h2" style={{ marginTop: '.8rem' }}>Three jewels. <em>Zero dilution.</em></h2>
              <p className="lead" style={{ marginTop: '.95rem', color: 'var(--ivory-2)' }}>Because pure oil needs only two drops a day, even the 12ML collector’s bottle lasts months.</p>
              <div style={{ marginTop: '1.7rem' }}>
                {([
                  { s: '3ML' as SizeKey, c: '#1c8a53', t: 'Emerald Dome · ~20 Days Wear', d: 'Pocket discovery size · ideal for trying & travel.', p: '৳299 – ৳599' },
                  { s: '6ML' as SizeKey, c: '#9a36a8', t: 'Amethyst Dome · ~45 Days Wear', d: 'Balanced daily vessel for office & Jummah.', p: '৳499 – ৳999' },
                  { s: '12ML' as SizeKey, c: '#b3252a', t: 'Crimson Dome · ~100 Days Wear', d: 'Collector’s tola bottle · best value per drop.', p: '৳899 – ৳1,800' },
                ]).map((row) => (
                  <button key={row.s} type="button" className={`sz-btn ${size === row.s ? 'active' : ''}`} onClick={() => selectSize(row.s, true)}>
                    <span className="sz-btn__ml">{row.s}</span>
                    <div><div className="sz-btn__t"><span className="sz-btn__dot" style={{ background: row.c }} />{row.t}</div><div className="sz-btn__d">{row.d}</div></div>
                    <span className="sz-btn__p tab">{row.p}</span>
                  </button>
                ))}
              </div>
              <div className="cpd-card"><small>Cost Per Day · {size} Pure Oil</small><strong className="tab">{CPD[size]}</strong></div>
            </div>
          </div>
        </section>

        {/* 9. GIFT COFFRETS */}
        <section className="em-band" id="gifts">
          <div className="wrap">
            <div className="gf-hero">
              <div className="gf-hero__m framed"><img src={mediaUrl('585f1520-ba1f-457d-8a57-8d84fff0033c.webp')} alt="All-Rounder Discovery Pack" /></div>
              <div>
                <span className="eyebrow">Curated Coffrets &amp; Duos</span>
                <h2 className="h2" style={{ marginTop: '.8rem' }}>All-Rounder <em className="foil">Discovery Pack</em></h2>
                <p className="lead" style={{ marginTop: '1rem', color: 'var(--ivory-2)' }}>Five best-sellers together in emerald crystal domes — Jannatul Ferdous, Dunhill Desire, Versace Eros, Pacific Chill &amp; Baccarat Rouge (5 × 3ML).</p>
                <div className="gf-pr"><b className="tab">৳1,499</b><s className="tab">৳1,895</s><span>Save 21%</span></div>
                <div className="hero__ctas" style={{ marginTop: '1.6rem' }}>
                  <button type="button" className="btn btn--gold" onClick={() => { addBag({ id: 'PP9VZ6TQ', n: 'All-Rounder Discovery Pack', v: '5 × 3ML', p: 1499 }); setBagOpen(true); }}>Add Discovery Pack</button>
                  <a href={`${SB}PP9VZ6TQ`} target="_blank" rel="noopener noreferrer" className="link-u">Pathao Shop →</a>
                </div>
              </div>
            </div>
            <div className="gf-grid">
              {GIFTS.map((g) => {
                const idx = giftVars[g.id] || 0;
                const v = g.vars[idx];
                return (
                  <article key={g.id} className="gf-card">
                    <div className="gf-card__m"><img src={mediaUrl(g.img)} alt={g.name} /><span className="gf-card__b tab">{v.s}</span></div>
                    <div className="gf-card__bd">
                      <span className="gf-card__occ">{g.occ}</span>
                      <h3>{g.name}</h3>
                      <p>{g.inc}</p>
                      <div className="gf-foot">
                        <div className="gf-prow">
                          <div><span className="now tab">{fmtTaka(v.p)}</span><span className="old tab">{fmtTaka(v.o)}</span></div>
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
                        <button type="button" className="c-add" style={{ width: '100%', padding: '.68rem' }} onClick={() => addBag({ id: g.id, n: g.name, v: v.l, p: v.p })}>Add Set to Bag</button>
                      </div>
                    </div>
                  </article>
                );
              })}
              <article className="gf-card gf-conc">
                <span className="eyebrow eyebrow--bare">Bespoke Curation</span>
                <h3 style={{ fontFamily: 'var(--serif)', fontSize: '1.85rem', fontWeight: 400, marginTop: '.6rem' }}>Build Your Own Gift Box</h3>
                <p style={{ fontSize: '.82rem', color: 'var(--ivory-2)', margin: '.75rem auto 1.4rem', maxWidth: '25ch' }}>Tell our Bashundhara City counter who you're gifting for a tailored 2, 3, or 5-bottle box.</p>
                <a className="btn btn--gold" href={`https://wa.me/${WA}?text=${encodeURIComponent('Assalamu Alaikum! Please help me curate a custom Sharifi Attar BD gift box.')}`} target="_blank" rel="noopener noreferrer">Chat on WhatsApp →</a>
              </article>
            </div>
          </div>
        </section>

        {/* 10. YOUTUBE SHORTS */}
        <section className="noir-band">
          <div className="wrap">
            <div className="s-head">
              <div className="s-head__l"><span className="eyebrow">Direct from the Counter</span><h2 className="h2">See &amp; hear from <em>@sharifiattar.</em></h2></div>
              <a href="https://m.youtube.com/@sharifiattar" target="_blank" rel="noopener noreferrer" className="link-u">Visit YouTube (22 Shorts) →</a>
            </div>
            <div className="sh-grid">
              {SHORTS.map((s) => (
                <article key={s.title} className="sh-card">
                  <span className="eyebrow eyebrow--bare">{s.kicker}</span>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">{s.cta}</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 11. BOUTIQUE & POLICY LEDGER */}
        <section className="light" id="boutique">
          <div className="wrap bq-grid">
            <div>
              <span className="eyebrow eyebrow--dark">Visit or Order Nationwide</span>
              <h2 className="h2" style={{ marginTop: '.8rem', color: 'var(--ink)' }}>Smell it on skin before <em>you commit.</em></h2>
              <p className="bq-addr">Bashundhara City Shopping Complex<br />Level 1, Block C, Shop 95<br />Panthapath, Dhaka 1215</p>
              <dl className="i-rows">
                <div className="i-row"><dt>Shop Hours</dt><dd>10:00 AM – 8:00 PM daily<span>Closed Tuesday · Online orders open 24/7</span></dd></div>
                <div className="i-row"><dt>Delivery &amp; COD</dt><dd>Inside Dhaka ৳60 · Outside Dhaka ৳120<span>2 days inside Dhaka · 3 days nationwide</span></dd></div>
                <div className="i-row"><dt>Direct Hotline</dt><dd><a href="tel:01620413401" style={{ fontWeight: 700 }}>+880 1620-413401</a><span>Call or WhatsApp for scent matching</span></dd></div>
              </dl>
              <div style={{ marginTop: '1.75rem', display: 'flex', flexWrap: 'wrap', gap: '.8rem' }}>
                <a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer" className="btn btn--em">WhatsApp Concierge</a>
                <a href="https://sharifiattar.pathao.shop" target="_blank" rel="noopener noreferrer" className="btn btn--ghost-dk">Visit Pathao Shop</a>
              </div>
            </div>
            <aside className="pol-box framed">
              <span className="eyebrow eyebrow--bare">Buy With Confidence</span>
              <h3>Simple, fair guarantees.</h3>
              <ul className="pol-list">
                <li><span className="pol-n">01</span><div><strong>Pay Cash on Delivery</strong>Inspect your parcel on arrival anywhere in Bangladesh — zero advance required.</div></li>
                <li><span className="pol-n">02</span><div><strong>7-Day Free Replacement</strong>Damaged, broken, leaked, or wrong item replaced free with an unboxing video.</div></li>
                <li><span className="pol-n">03</span><div><strong>Fast COD Refunds</strong>Eligible refunds sent via bKash, Nagad, or bank transfer in 3–5 working days.</div></li>
                <li><span className="pol-n">04</span><div><strong>Sealed for Hygiene</strong>Freshly sealed before dispatch. Opened or used oils cannot be returned.</div></li>
              </ul>
            </aside>
          </div>
        </section>
      </main>

      <footer className="ftr">
        <div className="wrap">
          <div className="ftr-giant foil" aria-hidden="true">Sharifi Attar</div>
          <div className="ftr-top">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '.85rem' }}>
                <BrandMark size={46} gradId="shFooter" />
                <div className="ftr-brand">Sharifi Attar</div>
              </div>
              <p style={{ marginTop: '.85rem', fontSize: '.85rem', color: 'var(--stone)', maxWidth: '34ch' }}>100% pure, alcohol-free attar oils. Nothing mixed, zero dilution — crafted to endure from dawn to midnight.</p>
            </div>
            <div className="ftr-col"><h4>Explore</h4><ul><li><a href="#occasions">Occasions</a></li><li><a href="#vault">Royal Vault</a></li><li><a href="#layering">Layering Studio</a></li><li><a href="#collection">All 34 Pure Oils</a></li></ul></div>
            <div className="ftr-col"><h4>Policies</h4><ul><li><a href="https://sharifiattar.pathao.shop/return-policy" target="_blank" rel="noopener noreferrer">Return Policy (EN / BN)</a></li><li><a href="https://sharifiattar.pathao.shop/refund-policy" target="_blank" rel="noopener noreferrer">Refund Policy (EN / BN)</a></li><li><a href="https://sharifiattar.pathao.shop" target="_blank" rel="noopener noreferrer">Pathao Shop Store</a></li></ul></div>
            <div className="ftr-col"><h4>Connect</h4><ul><li><a href={`https://wa.me/${WA}`} target="_blank" rel="noopener noreferrer">WhatsApp · 01620413401</a></li><li><a href="https://facebook.com/sharifiattar" target="_blank" rel="noopener noreferrer">Facebook · @sharifiattar</a></li><li><a href="https://instagram.com/sharifiattar" target="_blank" rel="noopener noreferrer">Instagram · @sharifiattar</a></li><li><a href="https://m.youtube.com/@sharifiattar" target="_blank" rel="noopener noreferrer">YouTube · @sharifiattar</a></li></ul></div>
          </div>
          <div className="ftr-bot"><span>© 2026 Sharifi Attar BD. All rights reserved.</span><span>Bashundhara City L1, Block C, Shop 95 · Panthapath, Dhaka 1215</span></div>
        </div>
      </footer>

      <div className="mob-bar">
        <div><span style={{ fontSize: '.76rem', color: 'var(--ivory-2)' }}>{bagCount} item{bagCount === 1 ? '' : 's'}</span><strong className="tab">{fmtTaka(bagTotal)}</strong></div>
        <button type="button" className="btn btn--gold" onClick={() => setBagOpen(true)} style={{ padding: '.6rem 1.2rem' }}>View Bag</button>
      </div>

      {(bagOpen || cmdOpen || mobOpen || !!modalOil) && (
        <div className="backdrop open" onClick={() => { setBagOpen(false); setCmdOpen(false); setMobOpen(false); setModalOil(null); }} />
      )}

      {/* Command Search Palette */}
      <div className={`cmd-wrap ${cmdOpen ? 'open' : ''}`}>
        <input ref={cmdInputRef} className="cmd-in" type="search" value={cmdQuery} onChange={(e) => setCmdQuery(e.target.value)} placeholder="Search any attar, note, or mood… (Esc to close)" autoComplete="off" />
        <div className="cmd-list">
          {cmdMatches.length ? cmdMatches.map((o) => (
            <button key={o.id} type="button" className="cmd-it" onClick={() => openModal(o)}>
              <div><strong>{o.name}</strong><small>{FAM[o.family]} · {o.acc}</small></div>
              <b className="tab">{fmtTaka(TIER[o.tier][size])}</b>
            </button>
          )) : <div style={{ padding: '1.2rem', textAlign: 'center', color: 'var(--stone)' }}>No matching oils.</div>}
        </div>
      </div>

      {/* Order Bag Drawer */}
      <aside className={`drawer ${bagOpen ? 'open' : ''}`}>
        <div className="drawer__h"><h2>Your Order Bag</h2><button type="button" className="x-btn" onClick={() => setBagOpen(false)}>✕</button></div>
        <div className="drawer__list">
          {!bag.length ? (
            <div style={{ textAlign: 'center', padding: '3rem 1rem', color: 'var(--ink-m)' }}>
              <p style={{ fontFamily: 'var(--serif)', fontSize: '1.4rem', color: 'var(--ink)' }}>Your bag is empty.</p>
              <span>Try the Dual-Drop Studio or the ৳1,499 Discovery Pack.</span>
            </div>
          ) : bag.map((i) => (
            <div key={i.k} className="b-it">
              <div><strong>{i.n}</strong><small>{i.v}</small></div>
              <b className="tab">{fmtTaka(i.p * i.q)}</b>
              <div className="b-it__c">
                <div className="qty">
                  <button type="button" onClick={() => setBag((p) => p.map((x) => (x.k === i.k ? { ...x, q: x.q - 1 } : x)).filter((x) => x.q > 0))}>−</button>
                  <span className="tab">{i.q}</span>
                  <button type="button" onClick={() => setBag((p) => p.map((x) => (x.k === i.k ? { ...x, q: x.q + 1 } : x)))}>+</button>
                </div>
                <button type="button" onClick={() => setBag((p) => p.filter((x) => x.k !== i.k))} style={{ fontSize: '.68rem', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--ruby)' }}>Remove</button>
              </div>
            </div>
          ))}
        </div>
        {bag.length > 0 && (
          <div className="drawer__f">
            <div className="z-pick">
              <button type="button" className={`z-btn ${zone === 'dhaka' ? 'active' : ''}`} onClick={() => setZone('dhaka')}>Inside Dhaka · ৳60</button>
              <button type="button" className={`z-btn ${zone === 'outside' ? 'active' : ''}`} onClick={() => setZone('outside')}>Outside · ৳120</button>
            </div>
            <div className="s-line"><span>Subtotal</span><span className="tab">{fmtTaka(bagSub)}</span></div>
            <div className="s-line"><span>Cash on Delivery</span><span className="tab">{`${fmtTaka(ship)} (${zone === 'dhaka' ? '2 days' : '3 days'})`}</span></div>
            <div className="s-line tot"><span>Total</span><span className="tab">{fmtTaka(bagTotal)}</span></div>
            <a href={`https://wa.me/${WA}?text=${encodeURIComponent(waMessage)}`} target="_blank" rel="noopener noreferrer" className="btn btn--gold" style={{ width: '100%', marginTop: '1rem' }}>Confirm Order on WhatsApp →</a>
          </div>
        )}
      </aside>

      {/* Bottle Detail Modal */}
      {modalOil && (
        <div className="modal open">
          <div className="m-card">
            <button type="button" className="x-btn m-x" onClick={() => setModalOil(null)}>✕</button>
            <div className="m-media"><img src={mediaUrl(modalOil.img)} alt={`Sharifi Attar ${modalOil.name}`} /></div>
            <div className="m-body">
              <span className="eyebrow eyebrow--bare">{FAM[modalOil.family]} · {modalOil.long}</span>
              <h2 className="m-title">{modalOil.name}</h2>
              <p style={{ marginTop: '.35rem', fontFamily: 'var(--serif)', fontStyle: 'italic', fontSize: '1.05rem', color: 'var(--ivory-2)' }}>{modalOil.acc}</p>
              <div className="m-mid">
                <div className="pyr">
                  <div className="ac"><span>Top · Opening</span><strong>{modalOil.top}</strong></div>
                  <div className="ac"><span>Heart · Core</span><strong>{modalOil.heart}</strong></div>
                  <div className="ac"><span>Base · Dry-Down</span><strong>{modalOil.base}</strong></div>
                </div>
                <RadarChart values={modalOil.r} size={156} />
              </div>
              <div className="m-sz">
                <div className="m-sz-b">
                  {(['3ML', '6ML', '12ML'] as SizeKey[]).map((s) => (
                    <button key={s} type="button" className={modalSize === s ? 'active' : ''} onClick={() => setModalSize(s)}>{s}</button>
                  ))}
                </div>
                <div className="m-p tab">{fmtTaka(TIER[modalOil.tier][modalSize])}</div>
              </div>
              <div style={{ marginTop: 'auto', paddingTop: '1.15rem', display: 'flex', gap: '.55rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn--gold" style={{ flex: 1 }} onClick={() => { addBag({ id: modalOil.id, n: modalOil.name, v: modalSize, p: TIER[modalOil.tier][modalSize] }); setModalOil(null); setBagOpen(true); }}>Add to Bag</button>
                <a href={`${SB}${modalOil.id}`} target="_blank" rel="noopener noreferrer" className="btn btn--ghost-dk" style={{ color: 'var(--ivory-2)', borderColor: 'rgba(247,241,229,.22)' }}>Pathao Shop →</a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`toast ${toastMsg ? 'show' : ''}`} role="status" aria-live="polite">{toastMsg}</div>
    </>
  );
}
