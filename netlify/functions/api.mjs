// 소요호 마켓 API — Netlify Functions + Netlify Blobs
// 환경변수: ADMIN_PASSWORD (관리자 비밀번호)
import { getStore } from '@netlify/blobs';

export const config = { path: '/api/*' };

const COLS = ['items', 'sales', 'reservations', 'config'];
// claude.ai 현황판에서 옮겨온 판매·예약 (1회만 들어감)
const MIGRATE_1 = {"sales": {"ncogvw6jekufmgwmhd20": {"amount": 4000, "at": 1795840766452, "code": "523", "day": "11-28", "donation": 4000, "flags": {"resv": false, "sale": false, "service": false}, "itemId": "cho-523", "line": "cho", "listPrice": 4000, "name": "워리스톤(유령)", "note": "", "price": 4000, "qty": 1, "rate": 100, "resvId": null}, "sw17h0ccskmqjry1tcx4": {"amount": 0, "at": 1795840687765, "code": "506", "day": "11-28", "donation": 0, "flags": {"resv": false, "sale": false, "service": true}, "itemId": "cho-506", "line": "cho", "listPrice": 5000, "name": "표고 미니문진(냅킨포함)", "note": "", "price": 0, "qty": 1, "rate": 100, "resvId": null}}, "reservations": {"qy7sd3k7i9uwm5vh9bcv": {"at": 1795840834086, "itemId": "cho-517", "note": "", "paid": false, "pickedUp": false, "qty": 1, "who": "다은"}, "ux2iwryhsc0hm0btzeqe": {"at": 1795840812137, "itemId": "cho-516", "note": "", "paid": false, "pickedUp": false, "qty": 1, "who": "다은"}, "xuet0ryhuauohq2s3orx": {"at": 1795840796624, "itemId": "cho-517", "note": "", "paid": false, "pickedUp": false, "qty": 1, "who": "가영"}}};
// 작가 지정 + 초소요호 17종 추가 (1회만)
const MIGRATE_2_NEW = [{"name": "꽃잎 볼(소-백색)", "line": "cho", "price": 20000, "stock": 2, "rate": 100, "artist": "전혜정"}, {"name": "꽃잎 볼(소-청색)", "line": "cho", "price": 20000, "stock": 3, "rate": 100, "artist": "전혜정"}, {"name": "꽃잎 볼(중-백색)", "line": "cho", "price": 30000, "stock": 6, "rate": 100, "artist": "전혜정"}, {"name": "꽃잎 볼(중-청색)", "line": "cho", "price": 30000, "stock": 4, "rate": 100, "artist": "전혜정"}, {"name": "꽃잎 머그컵(청색)", "line": "cho", "price": 30000, "stock": 2, "rate": 100, "artist": "전혜정"}, {"name": "꽃잎 물잔", "line": "cho", "price": 20000, "stock": 1, "rate": 100, "artist": "전혜정"}, {"name": "청색 차호", "line": "cho", "price": 30000, "stock": 3, "rate": 100, "artist": "이원주"}, {"name": "꽃잎 머그컵(백색)", "line": "cho", "price": 30000, "stock": 1, "rate": 100, "artist": "전혜정"}, {"name": "사각 접시(소-청색)", "line": "cho", "price": 15000, "stock": 6, "rate": 100, "artist": "김도은"}, {"name": "팔각 접시(소-백색)", "line": "cho", "price": 15000, "stock": 3, "rate": 100, "artist": "김도은"}, {"name": "고블렛", "line": "cho", "price": 20000, "stock": 8, "rate": 100, "artist": "정미경"}, {"name": "고블렛(투톤)", "line": "cho", "price": 20000, "stock": 2, "rate": 100, "artist": "정미경"}, {"name": "부캉이 괄사(백색)", "line": "cho", "price": 20000, "stock": 8, "rate": 100, "artist": "고민선"}, {"name": "부캉이 괄사(청색)", "line": "cho", "price": 20000, "stock": 2, "rate": 100, "artist": "고민선"}, {"name": "청색 면치기 컵", "line": "cho", "price": 25000, "stock": 5, "rate": 100, "artist": "오다은"}, {"name": "호양옥 오브제", "line": "cho", "price": 30000, "stock": 8, "rate": 100, "artist": "이가영"}, {"name": "달항아리 풍경", "line": "cho", "price": 20000, "stock": 6, "rate": 100, "artist": "양기은"}];
const SEED = [{"id": "cho-501", "code": "501", "name": "마그넷(꽃병_식물포함)", "line": "cho", "price": 7000, "stock": 8, "rate": 100}, {"id": "cho-502", "code": "502", "name": "맥세이프", "line": "cho", "price": 7000, "stock": 3, "rate": 100}, {"id": "cho-503", "code": "503", "name": "그립톡", "line": "cho", "price": 5000, "stock": 3, "rate": 100}, {"id": "cho-504", "code": "504", "name": "오너먼트", "line": "cho", "price": 4000, "stock": 3, "rate": 100}, {"id": "cho-505", "code": "505", "name": "표고 마그넷", "line": "cho", "price": 5000, "stock": 2, "rate": 100}, {"id": "cho-506", "code": "506", "name": "표고 미니문진(냅킨포함)", "line": "cho", "price": 5000, "stock": 5, "rate": 100}, {"id": "cho-507", "code": "507", "name": "지비츠(야구공)", "line": "cho", "price": 5000, "stock": 5, "rate": 100}, {"id": "cho-508", "code": "508", "name": "지비츠(조폭만두)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-509", "code": "509", "name": "지비츠(삼각김밥)", "line": "cho", "price": 4000, "stock": 3, "rate": 100}, {"id": "cho-510", "code": "510", "name": "지비츠(문어)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-511", "code": "511", "name": "지비츠(구름)", "line": "cho", "price": 4000, "stock": 2, "rate": 100}, {"id": "cho-512", "code": "512", "name": "지비츠(고양이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-513", "code": "513", "name": "워리스톤(야구공)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-514", "code": "514", "name": "워리스톤(아저씨)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-515", "code": "515", "name": "워리스톤(눈사람)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-516", "code": "516", "name": "워리스톤(넙죽이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-517", "code": "517", "name": "워리스톤(얼굴)", "line": "cho", "price": 4000, "stock": 2, "rate": 100}, {"id": "cho-518", "code": "518", "name": "워리스톤(곰)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-519", "code": "519", "name": "워리스톤(동글이)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}, {"id": "cho-520", "code": "520", "name": "고집불통 귀컵", "line": "cho", "price": 12000, "stock": 4, "rate": 100}, {"id": "cho-521", "code": "521", "name": "마그넷(트리)", "line": "cho", "price": 3000, "stock": 4, "rate": 100}, {"id": "cho-522", "code": "522", "name": "수저받침(백청자)", "line": "cho", "price": 3000, "stock": 15, "rate": 100}, {"id": "cho-523", "code": "523", "name": "워리스톤(유령)", "line": "cho", "price": 4000, "stock": 1, "rate": 100}];

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const store = col => getStore({ name: 'market-' + col, consistency: 'strong' });

async function all(col) {
  const s = store(col);
  const { blobs } = await s.list();
  const docs = await Promise.all(blobs.map(async b => {
    const d = await s.get(b.key, { type: 'json' });
    return d ? { id: b.key, ...d } : null;
  }));
  return docs.filter(Boolean);
}

let ready = false;
async function init() {
  if (ready) return;
  const cfg = store('config');
  if (!(await cfg.get('seeded'))) {
    const items = store('items');
    for (const { id, ...d } of SEED) {
      if (!(await items.get(id))) await items.setJSON(id, d);
    }
    await cfg.setJSON('seeded', { at: Date.now() });
  }
  if (!(await cfg.get('migrated-1'))) {
    for (const [col, docs] of Object.entries(MIGRATE_1)) {
      const st = store(col);
      for (const [id, d] of Object.entries(docs)) if (!(await st.get(id))) await st.setJSON(id, d);
    }
    await cfg.setJSON('migrated-1', { at: Date.now() });
  }
  if (!(await cfg.get('migrated-2'))) {
    const items = store('items');
    const list = await all('items');
    for (const it of list) {
      const n = +it.code;
      let artist = it.artist;
      if (!artist && it.line === 'so') artist = '최준수';
      if (!artist && it.line === 'cho' && n >= 501 && n <= 523) artist = '김경아';
      if (artist && artist !== it.artist) { const { id, ...d } = it; await items.setJSON(id, { ...d, artist }); it.artist = artist; }
    }
    const taken = new Set(list.map(i => String(i.code)));
    for (const d of MIGRATE_2_NEW) {
      const ex = list.find(i => i.line === d.line && String(i.name).trim() === d.name);
      if (ex) { const { id, ...cur } = ex; await items.setJSON(id, { ...cur, price: d.price, stock: d.stock, rate: d.rate, artist: d.artist }); continue; }
      let c = 501; while (taken.has(String(c))) c++;
      taken.add(String(c));
      await items.setJSON('cho-' + c, { code: String(c), ...d });
    }
    const sales = store('sales');
    const byId = Object.fromEntries((await all('items')).map(i => [i.id, i]));
    for (const sl of await all('sales')) {
      const a = byId[sl.itemId]?.artist;
      if (a && !sl.artist) { const { id, ...d } = sl; await sales.setJSON(id, { ...d, artist: a }); }
    }
    await cfg.setJSON('migrated-2', { at: Date.now() });
  }
  ready = true;
}

function same(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !b) return false;
  let diff = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
const okId = id => /^[A-Za-z0-9_.-]{1,80}$/.test(id);

export default async (req) => {
  const PW = process.env.ADMIN_PASSWORD;
  await init();
  const url = new URL(req.url);
  const [col, rawId] = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean);
  const id = rawId && decodeURIComponent(rawId);
  const method = req.method;

  // 공개: 기부 현황에 필요한 숫자만 (이름·메모·예약자 제외)
  if (col === 'public' && method === 'GET') {
    const [items, sales, resv, cfg] = await Promise.all(COLS.map(all));
    return json({
      items: items.map(i => ({ id: i.id, line: i.line, price: i.price, stock: i.stock, rate: i.rate })),
      sales: sales.map(s => ({ id: s.id, itemId: s.itemId, line: s.line, qty: s.qty, amount: s.amount, donation: s.donation, at: s.at })),
      resv: resv.map(r => ({ itemId: r.itemId, qty: r.qty, pickedUp: !!r.pickedUp })),
      cfg: { goal: (cfg.find(c => c.id === 'main') || {}).goal || 0 },
    });
  }

  if (!PW) return json({ error: '관리자 비밀번호(ADMIN_PASSWORD)가 설정되지 않았어요' }, 500);

  if (col === 'login' && method === 'POST') {
    const { password } = await req.json().catch(() => ({}));
    if (!same(String(password || ''), PW)) {
      await new Promise(r => setTimeout(r, 800));
      return json({ ok: false }, 401);
    }
    return json({ ok: true });
  }

  if (!same(req.headers.get('x-admin-key') || '', PW)) return json({ error: 'unauthorized' }, 401);

  if (col === 'state' && method === 'GET') {
    const [items, sales, reservations, config] = await Promise.all(COLS.map(all));
    return json({ items, sales, reservations, config: config.find(c => c.id === 'main') || {} });
  }

  if (!COLS.includes(col)) return json({ error: 'not found' }, 404);
  const s = store(col);

  if (method === 'POST' && !id) {
    const nid = newId();
    await s.setJSON(nid, await req.json());
    return json({ id: nid });
  }
  if (!id || !okId(id)) return json({ error: 'id 필요' }, 400);
  if (method === 'PUT') {
    await s.setJSON(id, await req.json());
    return json({ id });
  }
  if (method === 'PATCH') {
    const cur = await s.get(id, { type: 'json' });
    if (!cur) return json({ error: 'not found' }, 404);
    await s.setJSON(id, { ...cur, ...(await req.json()) });
    return json({ id });
  }
  if (method === 'DELETE') {
    await s.delete(id);
    return json({ id });
  }
  return json({ error: 'method' }, 405);
};
