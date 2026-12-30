import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { BagItem } from '../data/catalog';
import { WA } from '../data/catalog';

interface Area { id: number; name: string }
interface Zone { id: number; name: string; areas: Area[] }
interface City { id: number; name: string; zones: Zone[] }
interface Props { bag: BagItem[]; waMessage: string; onZone: (z: 'dhaka' | 'outside') => void; onSuccess: () => void }

const input: React.CSSProperties = { width: '100%', padding: '.62rem .7rem', border: '1px solid rgba(0,0,0,.18)', borderRadius: 8, fontSize: '.86rem', background: '#fff', color: '#17201b' };
const label: React.CSSProperties = { display: 'block', fontSize: '.72rem', fontWeight: 700, letterSpacing: '.04em', textTransform: 'uppercase', margin: '.55rem 0 .25rem', color: '#445048' };

export function CodForm({ bag, waMessage, onZone, onSuccess }: Props) {
  const [cities, setCities] = useState<City[]>([]);
  const [locError, setLocError] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState(''); const [email, setEmail] = useState(''); const [tracking, setTracking] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [cityId, setCityId] = useState(0);
  const [zoneId, setZoneId] = useState(0);
  const [areaId, setAreaId] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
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
  const fallback = `https://wa.me/${WA}?text=${encodeURIComponent([waMessage, '', `Name: ${name}`, `Phone: ${phone}`, `Address: ${address}`, city ? `District: ${city.name}` : '', zone ? `Zone: ${zone.name}` : '', note ? `Note: ${note}` : ''].filter(Boolean).join('\n'))}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || done) return; const cleanEmail = email.trim(); if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) { setError('Please fix the email address, or remove it to continue without a receipt.'); return; }
    setBusy(true); setError('');
    try {
      const res = await fetch('/api/pathao/order', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name, phone, email: cleanEmail, address, note, cityId, zoneId, areaId, idempotencyKey: keyRef.current, items: bag.map((i) => ({ id: i.id, variant: i.v, quantity: i.q })) }),
      });
      const d = await res.json().catch(() => null);
      if (!res.ok || !d?.ok) throw new Error(d?.error || 'Pathao could not accept the order. Please send it on WhatsApp instead.');
      setDone(`Order placed${d.orderId ? ` (Pathao ${d.orderId})` : ''}. Reference ${d.merchantOrderId}. Pay ৳${d.total} on delivery.`);
      setTracking(d.trackingUrl || ''); if (d.emailStatus === 'sent') setDone((p) => p + ' Digital receipt sent to ' + cleanEmail + '.'); else if (cleanEmail) setDone((p) => p + ' Receipt email could not be sent — please WhatsApp us if you need it.'); onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order failed. Please send it on WhatsApp instead.');
    } finally { setBusy(false); }
  };

  if (done) return <div role="status" style={{ marginTop: '1rem', padding: '.8rem', borderRadius: 10, background: '#e7f4ec', color: '#14532d', fontSize: '.88rem' }}>{done}{tracking && <> <a href={tracking} target="_blank" rel="noopener noreferrer">Track your order</a></>}</div>;
  return (
    <form onSubmit={submit} style={{ marginTop: '1rem', borderTop: '1px solid rgba(0,0,0,.12)', paddingTop: '.4rem' }}>
      <h3 style={{ margin: '.4rem 0 0', fontSize: '1rem' }}>Cash on delivery order</h3>
      <label style={label}>Full name<input style={input} value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" /></label>
      <label style={label}>Mobile number<input style={input} value={phone} onChange={(e) => setPhone(e.target.value)} required inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" /></label><label style={label}>Email (optional) — get digital receipt & order tracking<input style={input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" /></label><p style={{ fontSize: '.76rem', color: '#667', margin: '.25rem 0 0' }}>Only used for your receipt and order tracking. Leave empty to order without email.</p>
      <label style={label}>District / city<select style={input} value={cityId} required onChange={(e) => { const id = Number(e.target.value); setCityId(id); setZoneId(0); setAreaId(0); const c = cities.find((x) => x.id === id); if (c) onZone(/dhaka/i.test(c.name) ? 'dhaka' : 'outside'); }}>
        <option value={0}>{cities.length ? 'Select district' : 'Loading districts…'}</option>
        {cities.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      <label style={label}>Zone<select style={input} value={zoneId} required disabled={!city} onChange={(e) => { setZoneId(Number(e.target.value)); setAreaId(0); }}>
        <option value={0}>Select zone</option>{city?.zones.map((z) => <option key={z.id} value={z.id}>{z.name}</option>)}
      </select></label>
      <label style={label}>Area<select style={input} value={areaId} required disabled={!zone} onChange={(e) => setAreaId(Number(e.target.value))}>
        <option value={0}>Select area</option>{zone?.areas.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
      </select></label>
      <label style={label}>Full address<textarea style={input} value={address} onChange={(e) => setAddress(e.target.value)} required rows={2} autoComplete="street-address" placeholder="House, road, area" /></label>
      <label style={label}>Note (optional)<input style={input} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      {(locError || error) && <p role="alert" style={{ color: '#991b1b', fontSize: '.84rem', margin: '.6rem 0' }}>{error || locError} <a href={fallback} target="_blank" rel="noopener noreferrer">Send this order on WhatsApp</a></p>}
      <button type="submit" className="btn btn--gold" disabled={busy || !cities.length} style={{ width: '100%', marginTop: '.7rem', opacity: busy || !cities.length ? .6 : 1 }}>{busy ? 'Placing order…' : 'Place COD order'}</button>
    </form>
  );
}
