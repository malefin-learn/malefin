// Gezeichnete Bilder fuer Lernkarten. Kommt nur dazu: Findet sich kein passendes Bild, bleibt das bisherige Symbol.
(function () {
  if (typeof window.scene !== 'function') return;
  var N = '#0b1730', G = '#f0b04a', R = '#d83a2e', B = '#4d8fe0', GR = '#2f9e5b', H = '#9fb0d6', C = '#fbf0d4';
  var S = ' stroke="' + N + '" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"';
  function t(x, y, s, txt, col, anc) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" text-anchor="' + (anc || 'middle') + '" fill="' + (col || N) + '" font-family="SpHead,system-ui,sans-serif" font-weight="700">' + txt + '</text>'; }
  function c(x, y, r, f, ex) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' + (ex === undefined ? S : ex) + '/>'; }
  function r(x, y, w, h, f, rx, ex) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (ex === undefined ? S : ex) + '/>'; }
  function p(d, f, ex) { return '<path d="' + d + '" fill="' + (f || 'none') + '"' + (ex === undefined ? S : ex) + '/>'; }
  function wrap(x) { return '<svg viewBox="0 0 360 150" xmlns="http://www.w3.org/2000/svg">' + x + '</svg>'; }
  function vivi(x, y, s, froh) {
    if (window.viviInnen) return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + window.viviInnen(30, froh ? 'cheer' : 'smile', '') + '</g>';
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')"><rect x="3" y="4" width="38" height="36" rx="14" fill="' + C + '" stroke="#b0801c" stroke-width="2.6"/><path d="M22 4V0" stroke="#b0801c" stroke-width="2.6"/><circle cx="22" cy="1.5" r="2.3" fill="#e2b560"/>'
      + (froh ? '<path d="M11 22Q15 16 19 22M25 22Q29 16 33 22" fill="none" stroke="' + N + '" stroke-width="2.6" stroke-linecap="round"/><path d="M13 27Q22 39 31 27Z" fill="' + N + '"/>'
        : '<circle cx="15" cy="21" r="3.3" fill="' + N + '"/><circle cx="29" cy="21" r="3.3" fill="' + N + '"/><circle cx="16.3" cy="19.7" r="1.1" fill="#fff"/><circle cx="30.3" cy="19.7" r="1.1" fill="#fff"/><path d="M16 29.5Q22 34.5 28 29.5" fill="none" stroke="' + N + '" stroke-width="2.6" stroke-linecap="round"/>')
      + '<circle cx="9.5" cy="29" r="3" fill="#f6b8b0"/><circle cx="34.5" cy="29" r="3" fill="#f6b8b0"/></g>';
  }
  function num(m, i) { return m ? parseInt(m[i], 10) : NaN; }
  function pizza(a, b, lab) {
    var o = '', X = lab ? 140 : 180, Y = 75, i;
    for (i = 0; i < b; i++) {
      var w = 2 * Math.PI / b, s = -Math.PI / 2 + i * w, e = s + w, m = s + w / 2, g = b > 1 ? 4 : 0, x = X + g * Math.cos(m), y = Y + g * Math.sin(m), q = 56, an = i < a;
      var P = function (z, u) { return (x + u * Math.cos(z)).toFixed(1) + ' ' + (y + u * Math.sin(z)).toFixed(1); };
      o += p('M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'L' + P(s, q) + 'A' + q + ' ' + q + ' 0 ' + (w > Math.PI ? 1 : 0) + ' 1 ' + P(e, q) + 'Z', an ? G : '#fff', an ? S : ' stroke="' + H + '" stroke-width="3" stroke-dasharray="7 6" stroke-linejoin="round"');
      if (an) { var k = P(m, 36).split(' '); o += c(k[0], k[1], b > 6 ? 5 : 7, R, ''); if (b < 5) { k = P(s + w * 0.22, 40).split(' '); o += c(k[0], k[1], 6, R, ''); k = P(s + w * 0.8, 24).split(' '); o += c(k[0], k[1], 5, R, ''); } }
    }
    if (lab) o += t(258, 66, 40, a) + '<path d="M234 77H282" stroke="' + N + '" stroke-width="5" stroke-linecap="round"/>' + t(258, 120, 40, b);
    return o;
  }
  function felder(a, b) { // a Reihen mit je b Punkten
    var d = Math.min(26, 118 / a, 210 / b), x0 = 130 - d * (b - 1) / 2, y0 = 75 - d * (a - 1) / 2, o = '', i, j;
    for (i = 0; i < a; i++) for (j = 0; j < b; j++) o += c((x0 + j * d).toFixed(1), (y0 + i * d).toFixed(1), (d * 0.36).toFixed(1), i % 2 ? G : B, ' stroke="' + N + '" stroke-width="2"');
    return o + t(296, 87, 32, a + ' × ' + b);
  }
  function strahl(a, op, b) {
    var z = op === '+' ? a + b : a - b, lo = Math.floor(Math.min(a, z) / 10) * 10, hi = Math.ceil(Math.max(a, z) / 10) * 10, i, o; if (hi === lo) hi += 10; if (hi - lo < 20) { if (hi + 10 <= 100 || lo < 10) hi += 10; else lo -= 10; }
    var X = function (v) { return 30 + 300 * (v - lo) / (hi - lo); }, st = hi - lo > 60 ? 5 : 1;
    o = '<path d="M20 104H344M336 97L345 104L336 111" fill="none"' + S + '/>';
    for (i = lo; i <= hi; i += st) o += '<path d="M' + X(i).toFixed(1) + ' ' + (i % 10 ? (i % 5 ? 99 : 96) : 91) + 'V' + (i % 10 ? 109 : 117) + '" stroke="' + N + '" stroke-width="' + (i % 10 ? 1.6 : 3) + '"/>' + (i % 10 ? '' : t(X(i).toFixed(1), 137, 16, i, '#4d5c7a'));
    var A = X(a), Z = X(z), M = (A + Z) / 2;
    o += p('M' + A.toFixed(1) + ' 86Q' + M.toFixed(1) + ' 22 ' + Z.toFixed(1) + ' 86', 'none', ' stroke="' + (op === '+' ? GR : R) + '" stroke-width="5" stroke-linecap="round"');
    o += t(M.toFixed(1), 36, 24, (op === '+' ? '+ ' : '– ') + b, op === '+' ? GR : R) + c(A.toFixed(1), 104, 8, G) + c(Z.toFixed(1), 104, 8, '#fff') + (Math.abs(Z - A) > 30 ? t((A + (A < Z ? -16 : 16)).toFixed(1), 84, 18, a) + t((Z + (A < Z ? 15 : -15)).toFixed(1), 84, 20, '?', '#b0801c') : '');
    return o;
  }
  function stellen(n) {
    var h = Math.floor(n / 100), z = Math.floor(n / 10) % 10, e = n % 10, o = '', x = 22, i, j;
    for (i = 0; i < Math.min(h, 9); i++) { var hx = x + (i % 5) * 15, hy = 22 + Math.floor(i / 5) * 50 + (i % 5) * 5; o += r(hx, hy, 40, 40, '#bcd4f7', 5); }
    x = h ? 146 : 60; for (i = 0; i < z; i++) o += r(x + i * 11, 26, 8, 70, G, 2, ' stroke="' + N + '" stroke-width="2"');
    x = x + z * 11 + 14; for (i = 0; i < e; i++) o += r(x + (i % 3) * 13, 84 - Math.floor(i / 3) * 13, 10, 10, R, 2, ' stroke="' + N + '" stroke-width="2"');
    return o + t(312, 82, 34, n) + t(180, 136, 15, (h ? h + ' Hunderter, ' : '') + z + ' Zehner, ' + e + ' Einer', '#4d5c7a');
  }
  function uhr(h, m, lab) {
    var o = c(lab ? 130 : 180, 75, 58, '#fff'), X = lab ? 130 : 180, i;
    for (i = 0; i < 12; i++) { var w = i * Math.PI / 6; o += '<path d="M' + (X + 50 * Math.sin(w)).toFixed(1) + ' ' + (75 - 50 * Math.cos(w)).toFixed(1) + 'L' + (X + (i % 3 ? 45 : 41) * Math.sin(w)).toFixed(1) + ' ' + (75 - (i % 3 ? 45 : 41) * Math.cos(w)).toFixed(1) + '" stroke="' + N + '" stroke-width="' + (i % 3 ? 2.5 : 4) + '" stroke-linecap="round"/>'; }
    var hw = (h % 12 + m / 60) * Math.PI / 6, mw = m * Math.PI / 30;
    o += '<path d="M' + X + ' 75L' + (X + 27 * Math.sin(hw)).toFixed(1) + ' ' + (75 - 27 * Math.cos(hw)).toFixed(1) + '" stroke="' + N + '" stroke-width="7" stroke-linecap="round"/><path d="M' + X + ' 75L' + (X + 41 * Math.sin(mw)).toFixed(1) + ' ' + (75 - 41 * Math.cos(mw)).toFixed(1) + '" stroke="' + R + '" stroke-width="5" stroke-linecap="round"/>' + c(X, 75, 5, N, '');
    return o + (lab ? t(262, 87, 32, h + ':' + (m < 10 ? '0' : '') + m) : '');
  }
  function folge(z) {
    var o = '', n = Math.min(z.length, 5), d = 300 / n, i; for (i = 0; i <= n; i++) { var x = 30 + i * (300 / n); o += (i < n ? p('M' + (x + 8) + ' 56Q' + (x + d / 2) + ' 14 ' + (x + d - 8) + ' 56', 'none', ' stroke="' + GR + '" stroke-width="4" stroke-linecap="round"') : '') + c(x, 86, 24, i === n ? '#fff' : (i % 2 ? '#bcd4f7' : G)) + t(x, 93, 20, i === n ? '?' : z[i]); }
    return o;
  }
  function muenze(x, y, q, txt, f) { return c(x, y, q, f || G) + c(x, y, q - 7, 'none', ' stroke="' + N + '" stroke-width="1.5" opacity=".45"') + t(x, y + q * 0.28, q * 0.72, txt); }
  function zettel(x, y, w, h, z, rot) { var o = '<g transform="rotate(' + (rot || 0) + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')">' + r(x, y, w, h, '#fff', 8), i; for (i = 0; i < z; i++) o += '<path d="M' + (x + 14) + ' ' + (y + 24 + i * 19) + 'H' + (x + w - (i === z - 1 ? w * 0.4 : 14)) + '" stroke="#bcd4f7" stroke-width="5" stroke-linecap="round"/>'; return o + '</g>'; }
  function stift(x, y, rot, s) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ') scale(' + (s || 1) + ')">' + r(-9, -62, 18, 68, G, 2) + p('M-9 6L0 26L9 6Z', C) + p('M-3 19L0 26L3 19Z', N, '') + r(-9, -74, 18, 13, '#f08a8a', 4) + '</g>'; }
  function blase(x, y, w, h, txt, f, li) { return p('M' + (x + 14) + ' ' + y + 'h' + (w - 28) + 'q14 0 14 14v' + (h - 28) + 'q0 14 -14 14h' + (li ? -(w - 62) : -20) + 'l-14 18l-2 -18h' + (li ? -20 : -(w - 64)) + 'q-14 0 -14 -14v-' + (h - 28) + 'q0 -14 14 -14z', f || '#fff') + t(x + w / 2, y + h / 2 + 9, 24, txt); }
  function karte(x, y, w, h, txt, f, s) { return r(x, y, w, h, f || '#fff', 12) + t(x + w / 2, y + h / 2 + (s || 26) * 0.36, s || 26, txt); }
  function baum(x, y, s, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + r(-7, 10, 14, 40, '#8a5a2c', 3) + (f === 0 ? p('M0 12V-26M0 0L-18 -20M0 -6L18 -26M0 -14L-9 -34', 'none') : c(0, -10, 28, f || GR)) + '</g>'; }
  function sonne(x, y, q) { var o = '', i; for (i = 0; i < 8; i++) { var w = i * Math.PI / 4; o += '<path d="M' + (x + (q + 6) * Math.cos(w)).toFixed(1) + ' ' + (y + (q + 6) * Math.sin(w)).toFixed(1) + 'L' + (x + (q + 14) * Math.cos(w)).toFixed(1) + ' ' + (y + (q + 14) * Math.sin(w)).toFixed(1) + '" stroke="' + N + '" stroke-width="3.5" stroke-linecap="round"/>'; } return o + c(x, y, q, '#ffd24a'); }
  function wolke(x, y, s, f) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + p('M-34 14a15 15 0 0 1 2 -30a21 21 0 0 1 40 -5a17 17 0 0 1 24 17a10 10 0 0 1 -4 18z', f || '#fff') + '</g>'; }
  var buch = p('M180 38Q140 14 84 26V116Q140 104 180 128Z', '#fff') + p('M180 38Q220 14 276 26V116Q220 104 180 128Z', '#fff') + '<path d="M102 48Q134 42 162 54M102 68Q134 62 162 74M102 88Q134 82 162 94M198 54Q226 42 258 48M198 74Q226 62 258 68M198 94Q226 82 258 88" fill="none" stroke="#bcd4f7" stroke-width="5" stroke-linecap="round"/>';

  // Jede Zeile: Fachgruppe, Suchmuster im Titel, Bild. Das erste passende gewinnt.
  var L = [
    ['M', /bruch|brüche|hälfte|viertel|halbe|drittel|dezimal/, function (x) { var m = /(\d+)\s*\/\s*(\d+)/.exec(x), a = num(m, 1), b = num(m, 2); if (a >= 1 && a <= b && b >= 2 && b <= 12) return pizza(a, b, 1); if (/halb|hälfte/i.test(x)) return pizza(1, 2); if (/drittel/i.test(x)) return pizza(1, 3); if (/viertel/i.test(x)) return pizza(1, 4); return pizza(3, 4); }],
    ['M', /uhr|zeitspann|uhrzeit|tagesablauf/, function (x) { var m = /(\d{1,2})[:.](\d\d)\s*Uhr/.exec(x) || /(\d{1,2})\s*Uhr/.exec(x), h = num(m, 1), i = m && m[2] ? num(m, 2) : 0; return h <= 24 && i < 60 ? uhr(h, i, 1) : uhr(3, 0); }],
    ['M', /geld|euro|cent|einkauf/, function () { return r(34, 36, 128, 70, '#cfe8d4', 8) + c(98, 71, 20, '#fff') + t(98, 79, 22, '5 €') + muenze(206, 78, 34, '2 €') + muenze(268, 58, 28, '1 €') + muenze(314, 96, 24, '50', '#e8a56a'); }],
    ['M', /einmaleins|malnehm|multipl|\bmal\b|\d\s*[×x*]\s*\d/, function (x) { var m = /(\d+)\s*[×x*·]\s*(\d+)/.exec(x), a = num(m, 1), b = num(m, 2); return a >= 1 && b >= 1 && a <= 10 && b <= 10 ? felder(a, b) : felder(3, 4); }],
    ['M', /geteilt|divi|teiler|vielfache|primzahl/, function (x) { var m = /(\d+)\s*(?::|÷|geteilt durch)\s*(\d+)/.exec(x), a = num(m, 1), b = num(m, 2); if (!(a > 0 && b > 0 && b <= 5 && a % b === 0 && a / b <= 6)) { a = 12; b = 3; } var o = '', i, j, n = a / b; for (i = 0; i < b; i++) { var X = 180 + (i - (b - 1) / 2) * 66; o += c(X, 62, 29, '#fff'); for (j = 0; j < n; j++) { var w = j * 2 * Math.PI / n - Math.PI / 2; o += c((X + (n > 1 ? 15 : 0) * Math.cos(w)).toFixed(1), (62 + (n > 1 ? 15 : 0) * Math.sin(w)).toFixed(1), 5.5, R, ''); } } return o + t(180, 130, 26, a + ' : ' + b); }],
    ['M', /schriftlich|halbschriftlich|ziffernrechnen/, function () { return r(98, 12, 164, 126, '#fff', 12) + t(150, 40, 17, 'H', '#4d5c7a') + t(188, 40, 17, 'Z', '#4d5c7a') + t(226, 40, 17, 'E', '#4d5c7a') + t(150, 68, 26, 2) + t(188, 68, 26, 4) + t(226, 68, 26, 3) + t(118, 97, 26, '+', GR) + t(150, 97, 26, 1) + t(188, 97, 26, 2) + t(226, 97, 26, 5) + '<path d="M110 105H248" stroke="' + N + '" stroke-width="4" stroke-linecap="round"/>' + [150, 188, 226].map(function (x) { return r(x - 13, 110, 26, 22, C, 5, ' stroke="#b0801c" stroke-width="2.5"'); }).join(''); }],
    ['M', /zahlenfolge|muster|reihen? fortsetzen/, function (x) { var m = /(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*(\d+))?/.exec(x); return folge(m ? m.slice(1).filter(Boolean) : [2, 4, 6, 8]); }],
    ['M', /symmetr|spiegel|achse|verschieb/, function () { return '<path d="M180 8V142" stroke="' + R + '" stroke-width="4" stroke-dasharray="9 8" stroke-linecap="round"/>' + p('M170 74Q120 8 92 34Q78 66 170 78ZM170 80Q112 82 112 112Q130 138 170 88Z', B) + p('M190 74Q240 8 268 34Q282 66 190 78ZM190 80Q248 82 248 112Q230 138 190 88Z', '#bcd4f7') + c(126, 48, 8, '#ffd24a') + c(234, 48, 8, '#ffd24a'); }],
    ['M', /würfel|quader|kugel|körper|volumen|rauminhalt|netz/, function () { return p('M44 56L74 36H124L94 56Z', '#dbe8fc') + r(44, 56, 50, 56, '#bcd4f7') + p('M94 56L124 36V92L94 112Z', B) + p('M150 70L172 52H250L228 70Z', C) + r(150, 70, 78, 42, G) + p('M228 70L250 52V94L228 112Z', '#d9952e') + c(306, 80, 32, '#f08a8a') + '<path d="M276 84Q306 100 336 84" fill="none" stroke="' + N + '" stroke-width="2.5" stroke-dasharray="6 5"/>'; }],
    ['M', /winkel/, function () { return p('M80 118H280M80 118L220 28', 'none', ' stroke="' + N + '" stroke-width="6" stroke-linecap="round"') + p('M80 118L138 118A58 58 0 0 0 129 87Z', G); }],
    ['M', /fläche|umfang|rechteck/, function () { var o = '', i, j; for (i = 0; i < 4; i++) for (j = 0; j < 6; j++) o += r(96 + j * 28, 18 + i * 28, 28, 28, i < 3 && j < 5 ? '#bcd4f7' : '#fff', 0, ' stroke="' + H + '" stroke-width="2"'); return o + r(96, 18, 140, 84, 'none', 2); }],
    ['M', /form|figur|dreieck|viereck|kreis|raute|trapez|geometr|raum/, function () { return p('M74 28L118 112H30Z', G) + r(146, 34, 76, 76, '#bcd4f7', 3) + c(292, 72, 41, '#f08a8a'); }],
    ['M', /daten|diagramm|häufigkeit|mittelwert/, function () { return r(98, 74, 32, 46, B, 5) + r(146, 44, 32, 76, G, 5) + r(194, 88, 32, 32, GR, 5) + r(242, 28, 32, 92, R, 5) + '<path d="M78 16V122H294" fill="none"' + S + '/>'; }],
    ['M', /zufall|wahrschein|kombinat|würfelspiel/, function () { return '<g transform="rotate(-10 126 76)">' + r(84, 34, 84, 84, '#fff', 16) + c(106, 56, 7, N, '') + c(146, 56, 7, N, '') + c(126, 76, 7, N, '') + c(106, 96, 7, N, '') + c(146, 96, 7, N, '') + '</g><g transform="rotate(12 244 76)">' + r(206, 38, 76, 76, G, 15) + c(226, 58, 7, N, '') + c(262, 94, 7, N, '') + '</g>'; }],
    ['M', /länge|meter|messen|größe|einheit|gewicht|umrechn|umwandel/, function () { var o = r(30, 60, 300, 48, '#ffd24a', 6), i; for (i = 0; i <= 20; i++) o += '<path d="M' + (45 + i * 13.5) + ' 60V' + (i % 2 ? 72 : 82) + '" stroke="' + N + '" stroke-width="2.5"/>'; for (i = 0; i <= 10; i += 2) o += t(45 + i * 27, 101, 14, i); return o + '<path d="M45 38H315M54 30L44 38L54 46M306 30L316 38L306 46" fill="none"' + S + '/>'; }],
    ['M', /gleichung|terme|platzhalter|gleichheits/, function () { return '<path d="M180 30V118M96 44H264M146 122H214M96 44L74 84M96 44L118 84M264 44L242 84M264 44L286 84" fill="none"' + S + '/>' + p('M66 84H126Q120 106 96 106Q72 106 66 84Z', G) + p('M234 84H294Q288 106 264 106Q240 106 234 84Z', G) + c(180, 30, 7, R) + t(96, 76, 22, '?') + t(264, 76, 22, 8); }],
    ['M', /sachaufgab|sachsituation|textaufgab|rechengeschicht/, function () { return zettel(64, 14, 128, 122, 5, -4) + blase(212, 26, 112, 62, '? + ?', C, 1); }],
    ['M', /zahlen bis|zahlenraum|zahlverständ|zahlvorst|stellenwert|hunderter|tausend|million|zehner|zahl und|zahlen und|zahlen strukt|zahlen darst/, function (x) { var m, q = /(?:^|[^\d.,])(\d{2,3})(?![\d.,]*\d)/g; while ((m = q.exec(x))) { var n = num(m, 1); if (n > 10 && n < 1000 && n % 100) return stellen(n); } return stellen(243); }],
    ['M', /plus|minus|addi|subtr|rechnen|kopfrech|einspluseins|\d\s*[+−–-]\s*\d/, function (x) { var m = /(\d+)\s*([+−–])\s*(\d+)/.exec(x), a = num(m, 1), b = num(m, 3); if (m && a <= 100 && b <= 100 && b > 0) { var o = m[2] === '+' ? '+' : '-'; if (o === '+' ? a + b <= 100 : a - b >= 0) return strahl(a, o, b); } return strahl(7, '+', 5); }],

    ['D', /wörtliche|anführung|gespräch|sprechen|zuhören|diskussion|interview|erzählen/, function () { return blase(40, 22, 150, 58, '„Hallo!“', '#fff') + blase(176, 56, 142, 56, '„Na du?“', C, 1); }],
    ['D', /nomen|verb|adjektiv|wortart|artikel/, function () { return karte(18, 46, 100, 52, 'Hund', '#bcd4f7', 23) + karte(130, 46, 100, 52, 'bellt', '#f6b8b0', 23) + karte(242, 46, 100, 52, 'laut', '#bfe5cb', 23) + t(68, 124, 14, 'Nomen', '#4d5c7a') + t(180, 124, 14, 'Verb', '#4d5c7a') + t(292, 124, 14, 'Adjektiv', '#4d5c7a'); }],
    ['D', /silbe/, function () { return t(180, 80, 46, 'Ba·na·ne') + [98, 172, 252].map(function (x, i) { return p('M' + (x - 32) + ' 96Q' + x + ' 128 ' + (x + 32) + ' 96', 'none', ' stroke="' + [B, R, GR][i] + '" stroke-width="6" stroke-linecap="round"'); }).join(''); }],
    ['D', /zeitform|präsens|präteritum|perfekt|futur|vergangenheit/, function () { return '<path d="M24 100H332M322 91L334 100L322 109" fill="none"' + S + '/>' + c(76, 100, 9, B) + c(180, 100, 9, G) + c(284, 100, 9, GR) + t(76, 66, 21, 'ich ging') + t(180, 66, 21, 'ich gehe') + t(284, 54, 19, 'ich werde') + t(284, 78, 19, 'gehen') + t(76, 136, 14, 'früher', '#4d5c7a') + t(180, 136, 14, 'jetzt', '#4d5c7a') + t(284, 136, 14, 'später', '#4d5c7a'); }],
    ['D', /satzglied|satzbau|subjekt|prädikat|objekt/, function () { return [['Wer?', '#bcd4f7'], ['Tut was?', '#f6b8b0'], ['Wen?', '#bfe5cb']].map(function (q, i) { var x = 18 + i * 114; return r(x, 38, 98, 58, q[1], 12) + t(x + 49, 74, 19, q[0]) + c(x + 24, 106, 11, '#fff') + c(x + 74, 106, 11, '#fff') + (i < 2 ? '<path d="M' + (x + 98) + ' 84H' + (x + 114) + '"' + S + '/>' : ''); }).join(''); }],
    ['D', /satzzeichen|satzart|punkt|komma/, function () { return karte(56, 34, 72, 84, '.', '#bcd4f7', 60) + karte(144, 34, 72, 84, '?', C, 54) + karte(232, 34, 72, 84, '!', '#f6b8b0', 54); }],
    ['D', /groß|kleinschreib/, function () { return karte(80, 26, 92, 98, 'A', '#bcd4f7', 62) + karte(188, 26, 92, 98, 'a', C, 62); }],
    ['D', /märchen|sage|fabel/, function () { return r(120, 62, 120, 70, '#dbe8fc') + r(98, 44, 34, 88, '#bcd4f7') + r(228, 44, 34, 88, '#bcd4f7') + p('M92 44L115 12L138 44Z', R) + p('M222 44L245 12L268 44Z', R) + p('M160 132V104Q180 84 200 104V132Z', '#8a5a2c') + p('M180 62V24', 'none') + p('M180 24L206 32L180 41Z', G) + c(115, 74, 7, '#ffd24a') + c(245, 74, 7, '#ffd24a'); }],
    ['D', /brief|e-mail|nachricht|postkarte/, function () { return r(92, 26, 176, 100, '#fff', 8) + p('M94 30L180 86L266 30', 'none') + p('M180 104c-20 -14 -22 -32 -9 -33c6 0 9 5 9 8c0 -3 3 -8 9 -8c13 1 11 19 -9 33z', R); }],
    ['D', /rechtschreib|richtig schreib|grundwort|doppel|buchstab|laut|\bck\b|\btz\b|\bie\b|wortfamil|wortbild|wörter|abc|diktat/, function (x) { var m = x.match(/\b(ck|tz|ie|ss|ß|ll|mm|nn|tt|pp|sch|sp|st|äu|eu|ei|ai|chs|qu|pf|ng|nk)\b/gi), w = m ? m.filter(function (y, i) { return m.indexOf(y) === i; }).slice(0, 3) : ['A', 'b', 'C'], f = ['#bcd4f7', C, '#f6b8b0'], b = 82, x0 = 180 - (w.length * (b + 14) - 14) / 2; return w.map(function (y, i) { return '<g transform="rotate(' + [-5, 3, -3][i] + ' ' + (x0 + i * (b + 14) + b / 2) + ' 75)">' + karte(x0 + i * (b + 14), 34, b, b, y, f[i], y.length > 2 ? 32 : 42) + '</g>'; }).join(''); }],
    ['D', /gedicht|reim|ballade|haiku|elfchen|akrostichon/, function () { return zettel(92, 14, 130, 122, 5, -3) + '<g transform="rotate(28 262 70)">' + p('M262 128Q232 60 270 8Q296 60 262 128Z', '#bcd4f7') + '<path d="M262 140V44"' + S + ' fill="none"/></g>'; }],
    ['D', /lesen|lese|text|buch|literatur|lexikon|zeitung|bibliothek/, function () { return buch; }],
    ['D', /schreib|aufsatz|erzähl|bericht|steckbrief|beschreib|tagebuch|bildergesch|anleitung|handschrift/, function () { return zettel(90, 14, 150, 122, 5, -3) + stift(256, 92, 36, 1); }],

    ['S', /wasser|kreislauf|regen|fluss|meer/, function () { return sonne(52, 34, 18) + wolke(248, 38, 1.05, '#dbe8fc') + p('M0 124Q60 108 130 122T360 116V150H0Z', B, ' stroke="' + N + '" stroke-width="3.5"') + '<path d="M222 66L214 88M246 66L238 92M270 66L262 88" stroke="' + B + '" stroke-width="5" stroke-linecap="round"/><path d="M112 104Q96 86 112 68Q126 52 114 36M105 46L114 35L124 45" fill="none" stroke="' + R + '" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M146 24Q172 12 196 22M186 13L197 22L185 30" fill="none"' + S + '/>'; }],
    ['S', /jahreszeit|frühling|herbst|winter|sommer/, function () { return baum(52, 72, 0.95, '#f7b8cf') + baum(138, 72, 0.95, GR) + baum(224, 72, 0.95, '#f59a2c') + baum(310, 72, 0.95, 0) + [['Frühling', 52], ['Sommer', 138], ['Herbst', 224], ['Winter', 310]].map(function (q) { return t(q[1], 142, 14, q[0], '#4d5c7a'); }).join(''); }],
    ['S', /pflanz|blume|blüte|samen|wachs|garten|keim/, function () { var o = '<path d="M180 62V112M180 112Q160 120 152 138M180 112Q180 126 180 142M180 112Q200 120 208 138" fill="none" stroke="' + GR + '" stroke-width="6" stroke-linecap="round"/>', i; o += p('M180 92Q146 92 138 70Q170 66 180 92Z', '#8ed6a5') + p('M180 100Q214 98 222 76Q190 74 180 100Z', '#8ed6a5'); for (i = 0; i < 6; i++) { var w = i * Math.PI / 3; o += c((180 + 17 * Math.cos(w)).toFixed(1), (36 + 17 * Math.sin(w)).toFixed(1), 11, '#f08a8a'); } return o + c(180, 36, 11, '#ffd24a') + t(262, 42, 16, 'Blüte', N, 'start') + t(262, 86, 16, 'Blatt', N, 'start') + t(262, 132, 16, 'Wurzel', N, 'start') + '<path d="M216 37H254M226 81H254M216 127H254" stroke="' + H + '" stroke-width="3" stroke-linecap="round"/>'; }],
    ['S', /wald|baum|bäume/, function () { return baum(90, 76, 1.2) + baum(180, 66, 1.45, '#46b573') + baum(270, 78, 1.15); }],
    ['S', /strom|elektr|energie|batterie|licht/, function () { return '<path d="M92 104V40H164M196 40H268V104H214M146 104H92" fill="none"' + S + '/>' + r(146, 90, 68, 28, G, 5) + r(214, 97, 7, 14, N, 2, '') + t(160, 111, 20, '–') + t(200, 111, 20, '+') + c(180, 36, 22, '#ffe98a') + '<path d="M171 42L176 30L184 42L189 30" fill="none" stroke="' + N + '" stroke-width="2.5" stroke-linejoin="round"/>'; }],
    ['S', /magnet/, function () { return p('M126 26V78A54 54 0 0 0 234 78V26H200V78A20 20 0 0 1 160 78V26Z', R) + p('M126 26H160V50H126ZM200 26H234V50H200Z', '#fff'); }],
    ['S', /weltall|planet|sonnensystem|mond|stern|\ball\b|erde/, function () { return sonne(58, 75, 26) + c(172, 75, 30, B) + p('M152 62Q164 50 176 60Q172 76 158 76Q150 70 152 62ZM180 82Q194 76 197 86Q190 98 180 96Z', '#8ed6a5', ' stroke="' + N + '" stroke-width="2"') + '<ellipse cx="290" cy="75" rx="48" ry="13" fill="none"' + S + '/>' + c(290, 75, 24, G) + '<path d="M243 78Q290 100 337 78" fill="none"' + S + '/>'; }],
    ['S', /verkehr|fahrrad|\brad\b|mobilität/, function () { return c(110, 96, 34, '#fff') + c(236, 96, 34, '#fff') + '<path d="M110 96L142 50H212L236 96M142 50L170 96H110M170 96L212 50M134 40H152M212 50L206 32H224" fill="none" stroke="' + R + '" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>' + c(170, 96, 8, G) + r(300, 22, 32, 76, N, 10, '') + c(316, 38, 9, R, '') + c(316, 60, 9, '#ffd24a', '') + c(316, 82, 9, '#46b573', '') + '<path d="M316 98V132"' + S + '/>'; }],
    ['S', /ernähr|gesund|essen|obst|gemüse|satt/, function () { return p('M104 52Q78 30 58 52Q40 84 72 120Q88 130 104 120Q120 130 136 120Q168 84 150 52Q130 30 104 52Z', R) + '<path d="M104 50Q104 34 114 24"' + S + ' fill="none"/>' + p('M114 32Q132 14 146 24Q136 42 114 32Z', '#8ed6a5') + '<g transform="rotate(38 252 78)">' + p('M230 48Q252 34 274 48Q272 104 252 134Q232 104 230 48Z', '#f59a2c') + '<path d="M252 42V14M246 42L234 18M258 42L270 18" fill="none" stroke="' + GR + '" stroke-width="6" stroke-linecap="round"/></g>'; }],
    ['S', /wetter|temperatur/, function () { return sonne(92, 60, 26) + wolke(180, 76, 1.5) + r(286, 18, 22, 84, '#fff', 11) + c(297, 112, 17, R) + r(292, 54, 10, 52, R, 4, ''); }],
    ['S', /tier|insekt|käfer|biene|vogel|dino/, function () { return '<path d="M122 60L98 46M116 82H88M122 104L98 118M238 60L262 46M244 82H272M238 104L262 118"' + S + ' fill="none"/>' + c(180, 38, 22, N) + c(172, 34, 4, '#fff', '') + c(188, 34, 4, '#fff', '') + c(180, 86, 50, R) + '<path d="M180 38V136"' + S + '/>' + c(156, 72, 8, N, '') + c(204, 72, 8, N, '') + c(152, 102, 8, N, '') + c(208, 102, 8, N, ''); }],
    ['S', /wohn|haus|stadt/, function () { return r(56, 58, 78, 74, C) + p('M46 60L95 22L144 60Z', R) + r(86, 92, 20, 40, '#8a5a2c') + r(166, 28, 60, 104, '#bcd4f7') + r(242, 62, 66, 70, G) + [[178, 42], [202, 42], [178, 68], [202, 68], [178, 94], [202, 94], [254, 76], [280, 76], [254, 102], [280, 102]].map(function (q) { return r(q[0], q[1], 13, 15, '#fff', 2, ' stroke="' + N + '" stroke-width="2"'); }).join('') + '<path d="M30 132H332"' + S + '/>'; }],
    ['S', /europa|deutschland|bundesl|karte|berlin|kompass|himmelsricht/, function () { return p('M56 34L124 18L212 34L300 18V116L212 132L124 116L56 132Z', '#dff0e4') + '<path d="M124 18V116M212 34V132" stroke="' + N + '" stroke-width="2.5"/><path d="M72 98Q110 70 150 92T236 72" fill="none" stroke="' + B + '" stroke-width="6" stroke-linecap="round"/>' + p('M254 84Q230 56 254 40Q278 56 254 84Z', R) + c(254, 57, 6, '#fff', ''); }],
    ['S', /körper|sinne|herz|blut|zahn|zähne/, function () { return '<path d="M30 82H84L98 54L116 108L130 82H232L244 58L260 104L272 82H330" fill="none"' + S + '/>' + p('M180 128C116 86 110 34 148 32C166 32 176 46 180 56C184 46 194 32 212 32C250 34 244 86 180 128Z', R); }],

    ['E', /farbe|colou?r/, function () { return [['red', R], ['blue', B], ['green', GR], ['yellow', '#ffd24a']].map(function (q, i) { return c(60 + i * 80, 62, 30, q[1]) + t(60 + i * 80, 124, 18, q[0]); }).join(''); }],
    ['E', /zahl|number/, function () { return karte(36, 34, 88, 82, 'one', '#bcd4f7', 28) + karte(136, 34, 88, 82, 'two', C, 28) + karte(236, 34, 88, 82, 'three', '#f6b8b0', 26); }],
    ['E', /tier|animal|pet/, function () { return blase(196, 24, 118, 54, 'cat', '#fff') + p('M74 60L70 26L98 44Q116 38 134 44L162 26L158 60Q166 118 116 122Q66 118 74 60Z', G) + c(98, 74, 6, N, '') + c(134, 74, 6, N, '') + p('M110 88H122L116 95Z', R) + '<path d="M96 94L62 88M96 100L64 104M136 94L170 88M136 100L168 104" stroke="' + N + '" stroke-width="2.5" stroke-linecap="round"/>'; }],
    ['E', /./, function () { return blase(48, 22, 142, 62, 'Hello!', '#fff') + blase(186, 54, 126, 58, 'Hi!', C, 1); }]
  ];
  var FG = { Mathe: 'M', Deutsch: 'D', Sachkunde: 'S', NaWi: 'S', GeWi: 'S', Biologie: 'S', Erdkunde: 'S', Physik: 'S', Geschichte: 'S', Englisch: 'E' };
  // Reine Fachbilder, wenn das Thema nicht erkannt wird
  var F = {
    Mathe: function () { return karte(42, 40, 70, 70, '1', '#bcd4f7', 40) + karte(126, 40, 70, 70, '2', C, 40) + karte(210, 40, 70, 70, '3', '#f6b8b0', 40) + stift(318, 92, 20, 0.9); },
    Deutsch: function () { return buch; },
    Musik: function () { return '<path d="M30 44H330M30 62H330M30 80H330M30 98H330M30 116H330" stroke="#bcd4f7" stroke-width="3"/><path d="M118 98V34L186 24V86M118 50L186 40" fill="none"' + S + '/>' + '<ellipse cx="106" cy="100" rx="14" ry="10" fill="' + N + '"/><ellipse cx="174" cy="88" rx="14" ry="10" fill="' + N + '"/><path d="M262 104V40Q284 50 280 70" fill="none"' + S + '/><ellipse cx="250" cy="106" rx="14" ry="10" fill="' + R + '"' + S + '/>'; },
    Kunst: function () { return p('M180 18Q286 16 290 78Q290 112 250 106Q218 100 216 122Q212 140 176 138Q76 134 74 76Q76 22 180 18Z', C) + c(128, 62, 13, R) + c(170, 44, 13, B) + c(218, 52, 13, '#ffd24a') + c(250, 78, 11, GR) + c(126, 100, 13, '#7a4fb5'); },
    Sport: function () { return c(180, 75, 54, '#fff') + p('M180 48L206 67L196 98H164L154 67Z', N, '') + '<path d="M180 48V21M206 67L232 58M196 98L212 119M164 98L148 119M154 67L128 58" fill="none"' + S + '/>'; },
    Englisch: L[L.length - 1][2]
  };
  // Wahl des Bildes. titel entscheidet ueber das Thema, text liefert nur die Zahlen, die auf der Karte stehen.
  function bild(f, titel, text) {
    var g = FG[f], T = String(titel || '').toLowerCase(), i;
    if (g) for (i = 0; i < L.length; i++) if (L[i][0] === g && L[i][1].test(T)) return L[i][2](String(text || ''));
    return F[f] ? F[f]() : null;
  }
  window.mfBild = function (f, titel, text) { try { var x = bild(f, titel, text); return x ? wrap(x) : null; } catch (e) { return null; } };
  var X = {
    merk: function () { return vivi(62, 32, 2.2) + c(238, 62, 36, '#ffe98a') + p('M222 96H254V114Q238 126 222 114Z', H) + '<path d="M228 66L238 78L248 66M238 78V96M238 8V18M184 30L193 38M292 30L283 38M174 66H187M302 66H289" fill="none"' + S + '/>'; },
    fin: function () { return vivi(136, 30, 2.3, 1) + [[66, 44, R], [100, 28, B], [262, 28, G], [298, 46, GR]].map(function (q) { return '<path d="M' + q[0] + ' ' + (q[1] + 26) + 'Q' + (q[0] + 8) + ' ' + (q[1] + 56) + ' ' + q[0] + ' 138" fill="none" stroke="' + N + '" stroke-width="2"/><ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="20" ry="25" fill="' + q[2] + '"' + S + '/>'; }).join(''); },
    acht: function () { return vivi(62, 32, 2.2) + p('M238 18L298 122H178Z', '#ffd24a') + '<path d="M238 54V88" stroke="' + N + '" stroke-width="9" stroke-linecap="round"/>' + c(238, 105, 5.5, N, ''); }
  };
  var alt = window.scene, titel = '';
  window.scene = function (f, emo, h) {
    var d = alt(f, emo, h);
    // Nach dem Aufbau der Karte (vor dem Zeichnen) steht der Text fest
    Promise.resolve().then(function () {
      try {
        var k = d.parentNode, sv = null; if (!k) return;
        d.classList.add('sneu');
        if (k.closest('#play')) return; // Bei Aufgaben bleibt das Symbol, damit kein Bild etwas verraet
        if (emo === '💡') sv = X.merk(); else if (emo === '🎈') sv = X.fin(); else if (emo === '👀') sv = X.acht();
        else { var h3 = k.querySelector('h3'), tx = (h3 ? h3.textContent + ' ' : '') + [].map.call(k.querySelectorAll('p,li'), function (e) { return e.textContent; }).join(' '); sv = bild(f, titel, tx); }
        if (sv) { d.innerHTML = wrap(sv); d.classList.add('sbild'); d.style.height = ''; }
      } catch (e) {}
    });
    return d;
  };
  ['openLearn', 'openSum'].forEach(function (n) { var o = window[n]; if (typeof o === 'function') window[n] = function (f, x) { titel = x; return o.apply(this, arguments); }; });
})();
