// 소요호 마켓 API — Cloudflare Pages Functions + D1
// 바인딩: D1 → DB, 환경변수(비밀) → ADMIN_PASSWORD
const COLS = new Set(['items', 'sales', 'reservations', 'config']);
const SEED = [{"id": "cho-501", "code": "501", "name": "마그넷(꽃병_식물포함)", "line": "cho", "price": 7000, "stock": 8, "rate": 100}, {"id": "cho-502", "code": "502", "name": "맥세이프", "line": "cho", "price": 7000, "stock": 3, "rate": 100}, {"id": "cho-503", "code": "503", "name": "그립톡", "line": "cho", "price": 5000, "stock": 3, "rate": 100}, {"id": "cho-504", "code": "504", "name": "오너먼트", "line": "cho", "price": 4000, "stock": 3, "rate": 100}, {"id": "cho-505", "code": "505", "name": "표고 마그넷", "line": "cho", "price": 5000, "stock": 2, "rate": 100}, {"id": "cho-506", "code": "506", "name": "표고 미니문진(냅킨포함)", "line": "cho", "price": 5000, "stock": 5, "rate": 100}, {"id": "cho-507", "code": "507", "name": "지비츠(야구공)", "line": "cho", "price": 5000, "stock": 5, "rate": 100}, {"id": "cho-508", "code": "508", "name": "지비츠(조폭만두)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-509", "code": "509", "name": "지비츠(삼각김밥)", "line": "cho", "price": 4000, "stock": 3, "rate": 100}, {"id": "cho-510", "code": "510", "name": "지비츠(문어)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-511", "code": "511", "name": "지비츠(구름)", "line": "cho", "price": 4000, "stock": 2, "rate": 100}, {"id": "cho-512", "code": "512", "name": "지비츠(고양이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-513", "code": "513", "name": "워리스톤(야구공)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-514", "code": "514", "name": "워리스톤(아저씨)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-515", "code": "515", "name": "워리스톤(눈사람)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-516", "code": "516", "name": "워리스톤(넙죽이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-517", "code": "517", "name": "워리스톤(얼굴)", "line": "cho", "price": 4000, "stock": 2, "rate": 100}, {"id": "cho-518", "code": "518", "name": "워리스톤(곰)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-519", "code": "519", "name": "워리스톤(동글이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-520", "code": "520", "name": "고집불통 귀컵", "line": "cho", "price": 12000, "stock": 4, "rate": 100}, {"id": "cho-521", "code": "521", "name": "마그넷(트리)", "line": "cho", "price": 3000, "stock": 4, "rate": 100}, {"id": "cho-522", "code": "522", "name": "수저받침(백청자)", "line": "cho", "price": 3000, "stock": 15, "rate": 100}, {"id": "cho-523", "code": "523", "name": "워리스톤(유령)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

let ready = false;
async function init(db) {
  if (ready) return;
  await db.prepare('CREATE TABLE IF NOT EXISTS docs (col TEXT NOT NULL, id TEXT NOT NULL, data TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (col, id))').run();
  const seeded = await db.prepare("SELECT 1 FROM docs WHERE col='config' AND id='seeded'").first();
  if (!seeded) {
    const st = db.prepare('INSERT OR IGNORE INTO docs (col,id,data,updated) VALUES (?,?,?,?)');
    const now = Date.now();
    await db.batch([
      ...SEED.map(({ id, ...d }) => st.bind('items', id, JSON.stringify(d), now)),
      st.bind('config', 'seeded', JSON.stringify({ at: now }), now),
    ]);
  }
  ready = true;
}

async function all(db, col) {
  const { results } = await db.prepare('SELECT id, data FROM docs WHERE col = ?').bind(col).all();
  return results.map(r => ({ id: r.id, ...JSON.parse(r.data) }));
}

function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !b) return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

export async function onRequest({ request, env, params }) {
  const db = env.DB;
  if (!db) return json({ error: 'D1 바인딩(DB)이 없어요' }, 500);
  await init(db);
  const parts = [].concat(params.path || []);
  const method = request.method;
  const [col, id] = parts;

  // 공개: 기부 현황에 필요한 숫자만 (이름·메모·예약자 제외)
  if (col === 'public' && method === 'GET') {
    const [items, sales, resv, cfg] = await Promise.all(['items', 'sales', 'reservations', 'config'].map(c => all(db, c)));
    return json({
      items: items.map(i => ({ id: i.id, line: i.line, price: i.price, stock: i.stock, rate: i.rate })),
      sales: sales.map(s => ({ id: s.id, itemId: s.itemId, line: s.line, qty: s.qty, amount: s.amount, donation: s.donation, at: s.at })),
      resv: resv.map(r => ({ itemId: r.itemId, qty: r.qty, pickedUp: !!r.pickedUp })),
      cfg: { goal: (cfg.find(c => c.id === 'main') || {}).goal || 0 },
    });
  }

  if (!env.ADMIN_PASSWORD) return json({ error: '관리자 비밀번호(ADMIN_PASSWORD)가 설정되지 않았어요' }, 500);

  if (col === 'login' && method === 'POST') {
    const { password } = await request.json().catch(() => ({}));
    if (!same(String(password || ''), env.ADMIN_PASSWORD)) {
      await new Promise(r => setTimeout(r, 800));
      return json({ ok: false }, 401);
    }
    return json({ ok: true });
  }

  if (!same(request.headers.get('x-admin-key') || '', env.ADMIN_PASSWORD)) return json({ error: 'unauthorized' }, 401);

  if (col === 'state' && method === 'GET') {
    const [items, sales, reservations, config] = await Promise.all(['items', 'sales', 'reservations', 'config'].map(c => all(db, c)));
    return json({ items, sales, reservations, config: config.find(c => c.id === 'main') || {} });
  }

  if (!COLS.has(col)) return json({ error: 'not found' }, 404);
  const now = Date.now();

  if (method === 'POST' && !id) {
    const body = await request.json();
    const nid = newId();
    await db.prepare('INSERT INTO docs (col,id,data,updated) VALUES (?,?,?,?)').bind(col, nid, JSON.stringify(body), now).run();
    return json({ id: nid });
  }
  if (!id) return json({ error: 'id 필요' }, 400);
  if (method === 'PUT') {
    const body = await request.json();
    await db.prepare('INSERT INTO docs (col,id,data,updated) VALUES (?,?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data, updated=excluded.updated')
      .bind(col, id, JSON.stringify(body), now).run();
    return json({ id });
  }
  if (method === 'PATCH') {
    const row = await db.prepare('SELECT data FROM docs WHERE col=? AND id=?').bind(col, id).first();
    if (!row) return json({ error: 'not found' }, 404);
    const merged = { ...JSON.parse(row.data), ...(await request.json()) };
    await db.prepare('UPDATE docs SET data=?, updated=? WHERE col=? AND id=?').bind(JSON.stringify(merged), now, col, id).run();
    return json({ id });
  }
  if (method === 'DELETE') {
    await db.prepare('DELETE FROM docs WHERE col=? AND id=?').bind(col, id).run();
    return json({ id });
  }
  return json({ error: 'method' }, 405);
}
