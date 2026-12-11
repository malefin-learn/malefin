import { createHash } from 'node:crypto';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function db(path, method = 'GET', body) {
  const key = process.env.SUPABASE_SECRET_KEY;
  const headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}

const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

function validCard(c) {
  const str = (v) => typeof v === 'string' && v.trim() !== '';
  return c && str(c.fach) && str(c.titel) &&
    Array.isArray(c.karten) && c.karten.length > 0 && c.karten.every(str) &&
    Array.isArray(c.fragen) && c.fragen.every((f) => f && str(f.frage) &&
      Array.isArray(f.antworten) && f.antworten.length > 1 && f.antworten.every(str) &&
      Number.isInteger(f.richtig) && f.richtig >= 0 && f.richtig < f.antworten.length);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  try {
    if (req.method !== 'POST') return fail(405, 'Nur POST');
    const { code, action, data = {} } = req.body || {};
    const hash = createHash('sha256').update(text(code, 40).toLowerCase()).digest('hex');
    const [family] = await db(`families?or=(parent_hash.eq.${hash},child_hash.eq.${hash})&select=id,parent_hash`);
    if (!family) return fail(401, 'Code unbekannt');
    const parent = family.parent_hash === hash;
    const own = `family_id=eq.${family.id}`;

    if (action === 'load') {
      const children = await db(`children?${own}&select=id,nickname,grade&order=nickname`);
      const cards = await db(`cards?${own}&select=id,child_id,subject,title,content,done_at&order=created_at.desc`);
      return res.status(200).json({ role: parent ? 'eltern' : 'kind', children, cards });
    }
    if (action === 'done') {
      if (!UUID.test(data.cardId)) return fail(400, 'Karte fehlt');
      await db(`cards?id=eq.${data.cardId}&${own}`, 'PATCH', { done_at: new Date().toISOString() });
      return res.status(200).json({ ok: true });
    }
    if (!parent) return fail(403, 'Nur für Eltern');

    if (action === 'addChild') {
      const nickname = text(data.nickname, 30);
      const grade = Number(data.grade);
      if (!nickname || !Number.isInteger(grade) || grade < 1 || grade > 6) return fail(400, 'Spitzname und Klasse 1 bis 6 angeben');
      await db('children', 'POST', { family_id: family.id, nickname, grade });
      return res.status(200).json({ ok: true });
    }
    if (action === 'addCard') {
      const c = data.card;
      if (!UUID.test(data.childId) || !validCard(c)) return fail(400, 'Die Lernkarte hat nicht das richtige Format');
      const [child] = await db(`children?id=eq.${data.childId}&${own}&select=id`);
      if (!child) return fail(404, 'Kind nicht gefunden');
      await db('cards', 'POST', {
        family_id: family.id, child_id: child.id, subject: text(c.fach, 40), title: text(c.titel, 120),
        content: { karten: c.karten, fragen: c.fragen },
      });
      return res.status(200).json({ ok: true });
    }
    return fail(400, 'Unbekannte Aktion');
  } catch (e) {
    console.error(e.message);
    return fail(500, 'Da ist etwas schiefgegangen');
  }
}
