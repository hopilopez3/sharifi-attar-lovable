import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { BagItem } from '../data/catalog';
import { WA, repairBag, safeNum } from '../data/catalog';

interface Area { id: number; name: string }
interface Zone { id: number; name: string; areas: Area[] }
interface City { id: number; name: string; zones: Zone[] }
interface Props { bag: BagItem[]; waMessage: string; subtotal: number; onDelivery: (fee: number | null, cityName: string) => void; onSuccess: () => void }
const input: React.CSSProperties = { width: '100%', padding: '.62rem .7rem', border: '1px solid rgba(0,0,0,.18)', borderRadius: 8, fontSize: '.9rem', background: '#fff', color: '#17201b', boxSizing: 'border-box' };
const label: React.CSSProperties = { display: 'block', fontSize: '.72rem', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', margin: '.65rem 0 .25rem', color: '#445048' };
const norm = (s: string) => ' ' + s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
const ALIASES: Record<string, string[]> = {
  'bashundhara city': ['panthapath', 'kalabagan'], panthapath: ['panthapath', 'kalabagan'],
  'bashundhara r a': ['bashundhara'], bashundhara: ['bashundhara', 'panthapath'],
  mirpur: ['mirpur'], uttara: ['uttara'], dhanmondi: ['dhanmondi'], mohammadpur: ['mohammadpur'],
  gazipur: ['gazipur'], tongi: ['tongi', 'gazipur'], savar: ['savar'], keraniganj: ['keraniganj'],
  narayanganj: ['narayanganj'], chattogram: ['chattogram', 'chittagong'], chittagong: ['chattogram', 'chittagong'],
};
function detect(address: string, cities: City[]) {
  const a = norm(address);
  if (a.trim().length < 4) return null;
  const hints = new Set<string>();
  Object.entries(ALIASES).forEach(([k, v]) => { if (a.includes(' ' + k + ' ') || a.includes(k)) v.forEach((x) => hints.add(x)); });
  type Hit = { city: City; zone: Zone; area: Area; score: number };
  const hits: Hit[] = [];
  cities.forEach((city) => city.zones.forEach((zone) => zone.areas.forEach((area) => {
    let score = 0;
    const an = norm(area.name).trim(); const zn = norm(zone.name).trim(); const cn = norm(city.name).trim();
    if (an.length > 2 && a.includes(an)) score += 50 + an.length;
    if (zn.length > 2 && a.includes(zn)) score += 30 + zn.length;
    if (cn.length > 2 && a.includes(cn)) score += 20 + cn.length;
    hints.forEach((h) => { if (an.includes(h) || zn.includes(h) || cn.includes(h)) score += 25; });
    if (score >= 25) hits.push({ city, zone, area, score });
  })));
  hits.sort((x, y) => y.score - x.score);
  if (!hits.length) return null;
  const top = hits[0];
  const rival = hits.find((h) => h.city.id !== top.city.id && h.score >= top.score - 5);
  return rival ? { ambiguous: true as const } : { ambiguous: false as const, ...top };
}

export function CodForm({ bag: rawBag, waMessage, subtotal: rawSubtotal, onDelivery, onSuccess }: Props) { const bag = repairBag(rawBag); const subtotal = safeNum(rawSubtotal);
  const [cities, setCities] = useState<City[]>([]);
  const [locError, setLocError] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [cityId, setCityId] = useState(0);
  const [zoneId, setZoneId] = useState(0);
  const [areaId, setAreaId] = useState(0);
  const [manual, setManual] = useState(false);
  const [detected, setDetected] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(''); const [trackUrl, setTrackUrl] = useState('');
  const keyRef = useRef('');
  if (!keyRef.current) keyRef.current = (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, '');
  useEffect(() => {
    let live = true;
    fetch('/api/pathao/locations').then((r) => r.json()).then((d) => {
      if (!live) return;
      if (d.ok && Array.isArray(d.cities)) setCities(d.cities);
      else setLocError(d.error || 'Delivery areas could not be loaded. Please order on WhatsApp.');
    }).catch(() => { if (live) setLocError('Delivery areas could not be loaded. Please order on WhatsApp.'); });
    return () => { live = false; };
  }, []);
  const city = useMemo(() => cities.find((c) => c.id === cityId), [cities, cityId]);
  const zone = useMemo(() => city?.zones.find((z) => z.id === zoneId), [city, zoneId]);
  const area = useMemo(() => zone?.areas.find((x) => x.id === areaId), [zone, areaId]);
  const fee = subtotal >= 2500 ? 0 : city ? (/^dhaka$/i.test(city.name.trim()) ? 60 : 120) : null;
  useEffect(() => { onDelivery(fee, city?.name || ''); }, [fee, city?.name]);
  const onAddress = (value: string) => {
    setAddress(value);
    if (manual || !cities.length) return;
    const hit = detect(value, cities);
    if (!hit) { setDetected(value.trim().length >= 4 ? 'Could not detect district/zone/area — please select below.' : ''); return; }
    if (hit.ambiguous) { setDetected('Address matches more than one district — please select district/zone/area below.'); return; }
    setCityId(hit.city.id); setZoneId(hit.zone.id); setAreaId(hit.area.id);
    setDetected(`Detected: ${hit.city.name} → ${hit.zone.name} → ${hit.area.name}`);
  };
  const fallback = `https://wa.me/${WA}?text=${encodeURIComponent([waMessage, '', `Name: ${name}`, `Phone: ${phone}`, email ? `Email: ${email}` : '', `Address: ${address}`, city ? `District: ${city.name}` : '', zone ? `Zone: ${zone.name}` : '', area ? `Area: ${area.name}` : '', note ? `Note: ${note}` : ''].filter(Boolean).join('\n'))}`;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || done) return;
    const cleanEmail = email.trim();
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) { setError('Please fix the email address, or remove it to continue without a receipt.'); return; }
    if (!cityId || !zoneId || !areaId) { setError('Please select district, zone and area so delivery can be calculated.'); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/pathao/order', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name, phone, email: cleanEmail, address, note, cityId, zoneId, areaId, idempotencyKey: keyRef.current, items: bag.map((i) => ({ id: i.id, variant: i.v, quantity: i.q })) }) });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d?.ok) throw new Error(d?.error || 'Pathao could not accept the order. Please send it on WhatsApp instead.');
      setDone(`Order placed${d.orderId ? ` (Pathao ${d.orderId})` : ''}. Reference ${d.merchantOrderId}. Pay ৳${Number(d.total).toLocaleString('en-IN')} on delivery.` + (d.emailStatus === 'sent' ? ` Digital receipt sent to ${cleanEmail}.` : cleanEmail ? ' Receipt email could not be sent — please WhatsApp us if you need it.' : ''));
      setTrackUrl(d.trackingUrl || ''); onSuccess();
    } catch (err) { setError(err instanceof Error ? err.message : 'Order failed. Please send it on WhatsApp instead.'); }
    finally { setBusy(false); }
  };
  if (done) return <div role="status" style={{ marginTop: '1rem', padding: '.9rem', borderRadius: 10, background: '#e7f4ec', color: '#14532d', fontSize: '.9rem', lineHeight: 1.5 }}><p style={{ margin: 0 }}>{done}</p>{trackUrl && <a href={trackUrl} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: '.7rem', padding: '.55rem 1rem', borderRadius: 999, background: '#14532d', color: '#fff', fontWeight: 700, textDecoration: 'none' }}>Track your order</a>}</div>;
  return (
    <form onSubmit={submit} style={{ marginTop: '1rem', borderTop: '1px solid rgba(0,0,0,.12)', paddingTop: '.4rem' }}>
      <h3 style={{ margin: '.4rem 0 0', fontSize: '1rem' }}>Cash on delivery order</h3>
      <label style={label}>Full name<input style={input} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
      <label style={label}>Mobile number<input style={input} value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" /></label>
      <label style={label}>Email (optional) — get digital receipt & order tracking<input style={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label>
      <p style={{ fontSize: '.76rem', color: '#667', margin: '.25rem 0 0' }}>Only used for your receipt and order tracking. Leave empty to order without email.</p>
      <label style={label}>Full address<textarea style={input} value={address} onChange={(e) => onAddress(e.target.value)} required rows={3} autoComplete="street-address" placeholder="House, road, area, district — e.g. Shop 95 Bashundhara City, Panthapath, Dhaka" /></label>
      {detected && <p style={{ fontSize: '.82rem', color: '#14532d', margin: '.35rem 0 0' }}>{detected}</p>}
      <label style={label}>District / city<select style={input} value={cityId} required onChange={(e) => { setManual(true); setCityId(Number(e.target.value)); setZoneId(0); setAreaId(0); setDetected(''); }}>
        <option value={0}>{cities.length ? 'Select district' : 'Loading districts…'}</option>
        {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      <label style={label}>Zone<select style={input} value={zoneId} required disabled={!city} onChange={(e) => { setManual(true); setZoneId(Number(e.target.value)); setAreaId(0); }}>
        <option value={0}>Select zone</option>{city?.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
      </select></label>
      <label style={label}>Area<select style={input} value={areaId} required disabled={!zone} onChange={(e) => { setManual(true); setAreaId(Number(e.target.value)); }}>
        <option value={0}>Select area</option>{zone?.areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select></label>
      <label style={label}>Note (optional)<input style={input} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Any delivery instruction" /></label>
      <div style={{ background: '#f6f3ec', borderRadius: 10, padding: '.8rem .9rem', marginTop: '.8rem', fontSize: '.9rem', lineHeight: 1.7 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Subtotal</span><span>৳{subtotal.toLocaleString('en-IN')}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Delivery{city ? ` (${city.name}, ${fee === 60 ? '2 days' : '3 days'})` : ''}</span><span>{fee === null ? 'Calculated from address' : fee === 0 ? 'FREE (৳2,500+)' : `৳${fee.toLocaleString('en-IN')}`}</span></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, borderTop: '1px solid rgba(0,0,0,.12)', marginTop: '.3rem', paddingTop: '.3rem' }}><span>COD total</span><span>{fee === null ? `৳${subtotal.toLocaleString('en-IN')} + delivery` : `৳${(subtotal + fee).toLocaleString('en-IN')}`}</span></div>
      </div>
      {(locError || error) && <p role="alert" style={{ color: '#991b1b', fontSize: '.86rem', margin: '.7rem 0' }}>{error || locError} <a href={fallback} target="_blank" rel="noopener noreferrer">Send this order on WhatsApp</a></p>}
      <button type="submit" className="btn btn--gold" disabled={busy || !cities.length} style={{ width: '100%', marginTop: '.8rem', opacity: busy || !cities.length ? .6 : 1 }}>{busy ? 'Placing order…' : 'Place Cash on Delivery Order'}</button>
      <a href={fallback} target="_blank" rel="noopener noreferrer" className="btn" style={{ width: '100%', marginTop: '.55rem', textAlign: 'center', boxSizing: 'border-box', background: '#25d366', color: '#fff' }}>Order on WhatsApp instead</a>
    </form>
  );
}
