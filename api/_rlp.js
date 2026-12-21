// Lehrplan-Themen (Tabelle rlp_themen). Nur lesen. Ergaenzt, ersetzt nichts.
const FACH = {
  mathe: 'Mathematik', mathematik: 'Mathematik', deutsch: 'Deutsch', sachkunde: 'Sachunterricht',
  sachunterricht: 'Sachunterricht', englisch: 'Englisch', kunst: 'Kunst', musik: 'Musik', sport: 'Sport',
  religion: 'Evangelische Religion', ethik: 'Ethik',
};
export const fachKern = (f) => FACH[String(f || '').trim().toLowerCase()] || '';

const norm = (s) => String(s || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
  .replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2).map((w) => w.slice(0, 6));
const STOP = new Set(['und', 'der', 'die', 'das', 'mit', 'von', 'ein', 'eine', 'fuer', 'den', 'dem', 'zum', 'zur', 'nach', 'auf', 'ueber']);

// Alle Themen fuer Land, Klasse und Fach, ohne Doppelte, hoechstens 40
export function pickThemen(rows, klasse) {
  const k = parseInt(klasse, 10) || 0, out = [], seen = new Set();
  for (const r of rows || []) {
    if (k && r.klasse_von && r.klasse_bis && (k < r.klasse_von || k > r.klasse_bis)) continue;
    for (const t of r.themen || []) {
      const key = String(t).toLowerCase();
      if (!seen.has(key)) { seen.add(key); out.push(String(t)); }
    }
  }
  return out.slice(0, 40);
}

// Passt der Text (Stichwoerter, Stundenplan-Eintrag) zu einem Thema? Ohne KI. Kein Treffer = null, nie ein Fehler.
export function matchThema(themen, text) {
  const tw = norm(text).filter((w) => !STOP.has(w));
  if (!tw.length) return null;
  let best = null, bs = 0;
  for (const t of themen || []) {
    const w = norm(t).filter((x) => !STOP.has(x));
    const n = w.filter((x) => tw.includes(x)).length;
    if (n > bs) { bs = n; best = t; }
  }
  return bs >= 1 ? best : null;
}
