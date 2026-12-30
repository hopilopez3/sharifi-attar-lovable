interface Env { PATHAO_COMMERCE_TOKEN?: string }

const BASE = 'https://commerce-api.pathao.com';

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': status === 200 ? 'public, max-age=3600' : 'no-store' },
  });
}

type Node = Record<string, unknown>;
const asArray = (v: unknown): Node[] => (Array.isArray(v) ? (v as Node[]) : []);
const pick = (n: Node, keys: string[]): unknown => keys.map((k) => n[k]).find((v) => v !== undefined && v !== null && v !== '');

function area(a: Node) {
  return { id: Number(pick(a, ['id', 'area_id'])), name: String(pick(a, ['name', 'area_name']) ?? '') };
}
function zone(z: Node) {
  return {
    id: Number(pick(z, ['id', 'zone_id'])),
    name: String(pick(z, ['name', 'zone_name']) ?? ''),
    areas: asArray(pick(z, ['areas', 'area_list'])).map(area).filter((a) => a.id && a.name),
  };
}
function city(c: Node) {
  return {
    id: Number(pick(c, ['id', 'city_id'])),
    name: String(pick(c, ['name', 'city_name']) ?? ''),
    zones: asArray(pick(c, ['zones', 'zone_list'])).map(zone).filter((z) => z.id && z.name),
  };
}

export const onRequestGet = async ({ env }: { env: Env }): Promise<Response> => {
  if (!env.PATHAO_COMMERCE_TOKEN) return json({ ok: false, error: 'Pathao ordering is not configured yet. Please order on WhatsApp.' }, 503);
  try {
    const res = await fetch(`${BASE}/api/v2/coverage-cities`, {
      headers: { authorization: `Bearer ${env.PATHAO_COMMERCE_TOKEN}`, accept: 'application/json' },
    });
    const body = (await res.json().catch(() => null)) as Node | null;
    if (!res.ok || !body) return json({ ok: false, error: 'Delivery areas could not be loaded. Please order on WhatsApp.' });
    const nested = (pick(body, ['data']) as Node | undefined) || {}; const raw = asArray(pick(body, ['cities', 'items'])).length ? asArray(pick(body, ['cities', 'items'])) : asArray(pick(nested, ['cities', 'items', 'data'])).length ? asArray(pick(nested, ['cities', 'items', 'data'])) : asArray(pick(body, ['data']));
    const cities = raw.map(city).filter((c) => c.id && c.name && c.zones.length);
    if (!cities.length) return json({ ok: false, error: 'Delivery areas could not be loaded. Please order on WhatsApp.' });
    return json({ ok: true, cities });
  } catch {
    return json({ ok: false, error: 'Delivery areas could not be loaded. Please order on WhatsApp.' });
  }
};
