import { GIFTS, OILS, oilPrice, type SizeKey } from '../../../src/data/catalog'; import { sendReceipt } from './_receipt';

interface Env { PATHAO_COMMERCE_TOKEN?: string; PATHAO_WAREHOUSE_ID?: string; ZOHO_SMTP_USER?: string; ZOHO_SMTP_PASSWORD?: string }
type Node = Record<string, unknown>;
const BASE = 'https://commerce-api.pathao.com';
const SIZES: SizeKey[] = ['3ML', '6ML', '12ML'];

const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const fail = (error: string, status = 400) => json({ ok: false, error }, status);
const str = (v: unknown, max = 300) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : Number(v) || 0);
const arr = (v: unknown): Node[] => (Array.isArray(v) ? (v as Node[]) : []);
const pick = (n: Node, keys: string[]) => keys.map((k) => n[k]).find((v) => v !== undefined && v !== null && v !== '');
const norm = (s: string) => s.toLowerCase().replace(/[×x]/g, 'x').replace(/[^a-z0-9]+/g, '');

interface Item { id: string; variant: string; quantity: number }
interface Line { name: string; price: number; quantity: number; hashId: string; variantLabel: string; weight: number }

function resolveLine(item: Item): Line | null {
  const oil = OILS.find((o) => o.id === item.id);
  if (oil && SIZES.includes(item.variant as SizeKey)) {
    return { name: `${oil.name} Attar Oil ${item.variant}`, price: oilPrice(oil, item.variant as SizeKey), quantity: item.quantity, hashId: oil.id, variantLabel: item.variant, weight: 0.5 };
  }
  if (item.id === 'PP9VZ6TQ') return { name: 'All-Rounder Discovery Pack', price: 1499, quantity: item.quantity, hashId: item.id, variantLabel: item.variant, weight: 0.3 };
  const gift = GIFTS.find((g) => g.id === item.id);
  if (gift) {
    const v = gift.vars.find((x) => norm(x.l) === norm(item.variant)) || (gift.vars.length === 1 ? gift.vars[0] : undefined);
    if (v) return { name: `${gift.name} ${v.l}`, price: v.p, quantity: item.quantity, hashId: gift.id, variantLabel: v.l, weight: 0.3 };
  }
  return null;
}

async function pathao(env: Env, path: string, init: RequestInit = {}) {
  const res = await fetch(`${BASE}${path}`, { ...init, headers: { authorization: `Bearer ${env.PATHAO_COMMERCE_TOKEN}`, accept: 'application/json', 'content-type': 'application/json', ...(init.headers || {}) } });
  const body = (await res.json().catch(() => null)) as Node | null;
  return { res, body };
}

async function mappedProduct(env: Env, line: Line): Promise<{ hash_id?: string; variant_id?: number; product_id?: number }> {   try {     const baseName = line.name.replace(/ Attar Oil.*$/, '').replace(/ \d+ ?[×x] ?\d+ML.*$/i, '').trim();     for (const path of ['/api/v2/products?page=1&per_page=100', '/api/v2/products?page=1&page_size=100', '/api/v2/products']) {       const { res, body } = await pathao(env, path);       if (!res.ok || !body) continue;       const nested = (pick(body, ['data']) as Node | undefined) || {};       const products = arr(pick(body, ['products', 'items'])).length ? arr(pick(body, ['products', 'items'])) : arr(pick(nested, ['products', 'items', 'data'])).length ? arr(pick(nested, ['products', 'items', 'data'])) : arr(pick(body, ['data']));       const product = products.find((p) => String(pick(p, ['hash_id', 'hashId', 'slug']) ?? '') === line.hashId)         || products.find((p) => norm(String(pick(p, ['name', 'title']) ?? '')).startsWith(norm(baseName)))         || products.find((p) => norm(JSON.stringify(p)).includes(norm(baseName)));       if (!product) continue;       const variants = arr(pick(product, ['variants', 'product_variants', 'variations']));       const wanted = norm(line.variantLabel);       const match = variants.find((v) => norm(String(pick(v, ['sku', 'name', 'title', 'attribute', 'size']) ?? '')).includes(wanted))         || variants.find((v) => norm(JSON.stringify(v)).includes(wanted))         || (variants.length === 1 ? variants[0] : undefined);       const hash = String(pick(product, ['hash_id', 'hashId']) ?? '');       const variantId = Number(pick(match || {}, ['id', 'variant_id']));       const productId = Number(pick(product, ['id', 'product_id']));       return { ...(hash ? { hash_id: hash } : {}), ...(variantId ? { variant_id: variantId } : {}), ...(productId ? { product_id: productId } : {}) };     }     return {};   } catch { return {}; } } } export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {
  export const onRequestPost = async ({ request, env }: { request: Request; env: Env }): Promise<Response> => {  if (!env.PATHAO_COMMERCE_TOKEN) return fail('Pathao ordering is not configured yet. Please order on WhatsApp.', 503);
  let body: Node;
  try { body = (await request.json()) as Node; } catch { return fail('Invalid order. Please try WhatsApp.'); }
  const name = str(body.name, 80);
  const address = str(body.address, 250);
  const note = str(body.note, 250); const email = str(body.email, 254).toLowerCase();
  const cityId = num(body.cityId); const zoneId = num(body.zoneId); const areaId = num(body.areaId);
  const idempotencyKey = str(body.idempotencyKey, 60).replace(/[^A-Za-z0-9_-]/g, '');
  let phone = str(body.phone, 20).replace(/[^0-9+]/g, '');
  if (phone.startsWith('+880')) phone = `0${phone.slice(4)}`;
  if (phone.startsWith('880')) phone = `0${phone.slice(3)}`;
  if (name.length < 3) return fail('Please enter your full name.');
  if (!/^01[3-9][0-9]{8}$/.test(phone)) return fail('Please enter a valid Bangladeshi mobile number.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Please fix the email address, or remove it to continue without a receipt.'); if (address.length < 10) return fail('Please enter your full delivery address.');
  if (address.length < 10) return fail('Please enter your full delivery address.'); if (!cityId || !zoneId || !areaId) return fail('Please select district, zone and area.');
  if (idempotencyKey.length < 12) return fail('Please refresh and try again.');
  const items = arr(body.items).slice(0, 20).map((i) => ({ id: str(i.id, 30), variant: str(i.variant, 40), quantity: Math.floor(num(i.quantity)) }));
  if (!items.length || items.some((i) => !i.id || i.quantity < 1 || i.quantity > 10)) return fail('Your bag is invalid. Please refresh and try again.');
  const lines = items.map(resolveLine);
  if (lines.some((l) => !l)) return fail('One item could not be matched. Please order on WhatsApp.');
  const valid = lines as Line[];
  try {
    const cov = await pathao(env, '/api/v2/coverage-cities');
    const covNested = cov.body ? ((pick(cov.body, ['data']) as Node | undefined) || {}) : {}; const cities = cov.body ? (arr(pick(cov.body, ['cities', 'items'])).length ? arr(pick(cov.body, ['cities', 'items'])) : arr(pick(covNested, ['cities', 'items', 'data'])).length ? arr(pick(covNested, ['cities', 'items', 'data'])) : arr(pick(cov.body, ['data']))) : [];
    const city = cities.find((c) => Number(pick(c, ['id', 'city_id'])) === cityId);
    const zones = city ? arr(pick(city, ['zones', 'zone_list'])) : [];
    const zone = zones.find((z) => Number(pick(z, ['id', 'zone_id'])) === zoneId);
    const areas = zone ? arr(pick(zone, ['areas', 'area_list'])) : [];
    const area = areas.find((a) => Number(pick(a, ['id', 'area_id'])) === areaId);
    if (!city || !zone || !area) return fail('Please select a valid district, zone and area.');
    const cityName = String(pick(city, ['name', 'city_name']) ?? '');
    const deliveryFee = /^dhaka$/i.test(cityName.trim()) ? 60 : 120;
    const subtotal = valid.reduce((s, l) => s + l.price * l.quantity, 0);
    const products = await Promise.all(valid.map(async (l) => {
      const mapped = await mappedProduct(env, l);
      return { name: l.name, quantity: l.quantity, price: l.price, weight: l.weight, ...mapped };
    }));
    const payload = {
      delivery_type_id: 4,
      warehouse_id: Number(env.PATHAO_WAREHOUSE_ID) || 91311,
      merchant_order_id: `SA-${idempotencyKey}`.slice(0, 64),
      recipient_name: name,
      recipient_phone: phone,
      recipient_address: address,
      recipient_city: cityId,
      recipient_zone: zoneId,
      recipient_area: areaId,
      item_type: 2,
      amount_to_collect: subtotal + deliveryFee, delivery_fee: deliveryFee, custom_delivery_fee: deliveryFee,
      
      payment_method: 'cash_on_delivery',
      note: note || 'Order from sharifiattar.com',
      products,
    };
    const { res, body: result } = await pathao(env, '/api/v2/orders', { method: 'POST', body: JSON.stringify(payload) });
    const message = String(pick(result || {}, ['message', 'error']) ?? '');
    if (res.status === 409 || /duplicate|already exists/i.test(message)) {
      return json({ ok: true, duplicate: true, merchantOrderId: payload.merchant_order_id, total: payload.amount_to_collect });
    }
    if (!res.ok || !result) return fail('Pathao could not accept the order (' + res.status + (message ? ': ' + message.slice(0, 160) : '') + '). Please send it on WhatsApp instead.');
    const data = (pick(result, ['data', 'order']) as Node | undefined) || result;
    const orderId = pick(data, ['order_id', 'id']); let consignmentId = pick(data, ['consignment_id', 'tracking_id', 'consignmentId']); if (!consignmentId && orderId) { for (let attempt = 0; attempt < 3 && !consignmentId; attempt++) { try { if (attempt) await new Promise((r) => setTimeout(r, 2000)); const detail = await pathao(env, '/api/v2/orders/' + orderId); const raw = detail.body ? JSON.stringify(detail.body) : ''; const m = raw.match(/"(?:consignment_id|tracking_id|consignmentId)"\s*:\s*"([^"]+)"/); if (m) consignmentId = m[1]; } catch { /* tracking optional */ } } } const trackingUrl = consignmentId ? 'https://merchant.pathao.com/public-tracking?consignment_id=' + encodeURIComponent(String(consignmentId)) : undefined; let emailStatus = email ? 'failed' : 'none'; if (email && env.ZOHO_SMTP_PASSWORD) { try { await sendReceipt(env.ZOHO_SMTP_USER || 'orders@sharifiattar.com', env.ZOHO_SMTP_PASSWORD, { to: email, orderId: orderId ? String(orderId) : undefined, consignmentId: consignmentId ? String(consignmentId) : undefined, merchantOrderId: payload.merchant_order_id, trackingUrl, name, phone, address, cityName, zoneName: String(pick(zone, ['name', 'zone_name']) ?? ''), areaName: String(pick(area, ['name', 'area_name']) ?? ''), lines: valid, subtotal, deliveryFee, total: payload.amount_to_collect, insideDhaka: deliveryFee === 60 }); emailStatus = 'sent'; } catch { emailStatus = 'failed'; } }
    return json({ ok: true, orderId: orderId ? String(orderId) : undefined, merchantOrderId: payload.merchant_order_id, total: payload.amount_to_collect, deliveryFee, consignmentId: consignmentId ? String(consignmentId) : undefined, trackingUrl, emailStatus });
  } catch {
    return fail('Pathao could not accept the order. Please send it on WhatsApp instead.');
  }
};
