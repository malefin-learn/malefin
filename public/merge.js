// Drei-Wege-Abgleich: base = gemeinsamer Ausgangsstand, mine = dieses Geraet, theirs = Server
(function (root) {
  function stable(v) {
    if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter(function (k) { return v[k] !== undefined; })
      .map(function (k) { return JSON.stringify(k) + ':' + stable(v[k]); }).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  function id(x) { return x && typeof x === 'object' ? (x.id || ((x.uid || '') + (x.ts || ''))) : ''; }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function merge(base, mine, theirs) {
    if (stable(mine) === stable(base)) return theirs;
    if (stable(theirs) === stable(base) || theirs === undefined) return mine;
    if (isObj(mine) && isObj(theirs)) {
      var out = {};
      Object.keys(Object.assign({}, theirs, mine)).forEach(function (k) {
        var v = merge(isObj(base) ? base[k] : undefined, mine[k], theirs[k]);
        if (v !== undefined) out[k] = v;
      });
      return out;
    }
    if (Array.isArray(mine) && Array.isArray(theirs) && mine.concat(theirs).every(id)) {
      var map = function (a) { var m = new Map(); (a || []).forEach(function (x) { m.set(id(x), x); }); return m; };
      var b = map(base), m = map(mine), t = map(theirs), res = [];
      mine.forEach(function (x) { if (!t.has(id(x)) && !b.has(id(x))) res.push(x); });
      theirs.forEach(function (x) {
        var k = id(x);
        if (m.has(k)) res.push(merge(b.get(k), m.get(k), x)); else if (!b.has(k)) res.push(x);
      });
      return res;
    }
    return mine;
  }
  root.mfMerge = merge; root.mfStable = stable;
})(typeof window === 'undefined' ? globalThis : window);
