import { createHash } from 'node:crypto';

async function db(path, method = 'GET', body) {
  const key = process.env.SUPABASE_SECRET_KEY.trim();
  const headers = { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=representation' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`;
  const r = await fetch(`${process.env.SUPABASE_URL.trim()}/rest/v1/${path}`, {
    method, headers, body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`db ${r.status}`);
  return r.json();
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const fail = (status, error) => res.status(status).json({ error });
  try {
    if (req.method !== 'POST') return fail(405, 'Nur POST');
    const { code, action, data = {} } = req.body || {};
    const hash = createHash('sha256').update(String(code || '').trim().toLowerCase().slice(0, 40)).digest('hex');
    const [family] = await db(`families?or=(parent_hash.eq.${hash},child_hash.eq.${hash})&select=id,parent_hash,state_version`);
    if (!family) return fail(401, 'Code unbekannt');
    const role = family.parent_hash === hash ? 'eltern' : 'kind';

    if (action === 'getState') {
      const version = family.state_version;
      if (data.since === version) return res.status(200).json({ role, version });
      const [row] = await db(`families?id=eq.${family.id}&select=state,state_version`);
      return res.status(200).json({ role, version: row.state_version, state: row.state });
    }
    if (action === 'putState') {
      const { state, version } = data;
      if (!Number.isInteger(version) || !state || !Array.isArray(state.kids) || !state.kids.length) return fail(400, 'Ungültiger Stand');
      if (JSON.stringify(state).length > 3_000_000) return fail(413, 'Der Speicher ist voll');
      // Nur speichern, wenn inzwischen kein anderes Geraet geschrieben hat
      const rows = await db(`families?id=eq.${family.id}&state_version=eq.${version}`, 'PATCH', { state, state_version: version + 1 });
      if (!rows.length) return fail(409, 'Bitte erneut versuchen');
      return res.status(200).json({ version: version + 1 });
    }
    return fail(400, 'Unbekannte Aktion');
  } catch (e) {
    console.error(e.message);
    return fail(500, 'Da ist etwas schiefgegangen');
  }
}
