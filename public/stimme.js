// Vorlesen: sucht die natuerlichste deutsche Stimme des Geraets und meidet Effektstimmen. Ersetzt nur die Auswahl, alles andere bleibt.
(function () {
  if (!window.speechSynthesis || typeof window.speak !== 'function' || typeof SpeechSynthesisUtterance === 'undefined') return;
  var NIE = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley|oma|opa|albert|bells|boing|bubbles|jester|organ|trinoids|whisper|wobble|zarvox|espeak/i, S = window.speechSynthesis;
  function punkte(v) { var n = v.name + ' ' + v.voiceURI, p = 0; if (NIE.test(n)) return -1; if (!/^de([-_]de)?$/i.test(v.lang)) p -= 3; if (/premium/i.test(n)) p += 40; if (/natural|neural/i.test(n)) p += 38; if (/enhanced|erweitert|verbessert/i.test(n)) p += 30; if (/siri/i.test(n)) p += 28; if (/google/i.test(n)) p += 20; if (/petra|anna|helena|katja|seraphina|amala|hedda/i.test(n)) p += 6; if (/compact/i.test(n)) p -= 2; return p + 10; }
  function stimme() { var l = S.getVoices().filter(function (v) { return /^de/i.test(v.lang) && punkte(v) >= 0; }); l.sort(function (a, b) { return punkte(b) - punkte(a); }); return l[0] || null; }
  window.mfStimme = stimme; S.getVoices(); if (S.addEventListener) S.addEventListener('voiceschanged', function () {});
  var alt = window.speak, LAUF = 0;
  window.speak = function (txt) {
    var v = stimme(); if (!v) return alt.apply(this, arguments);
    S.cancel(); var nr = ++LAUF, t = window.ttsClean ? window.ttsClean(txt) : String(txt), l = t.match(/[^.!?:]+[.!?:]*\s*/g) || [t], s = [];
    l.forEach(function (x) { var e = s[s.length - 1]; if (e && (e.length < 40 || /\d\.\s*$/.test(e)) && e.length + x.length < 200) s[s.length - 1] += x; else s.push(x); });
    s = s.filter(function (x) { return x.trim(); }); if (!s.length) return false; window.SPK = true;
    s.forEach(function (x, i) { var u = new SpeechSynthesisUtterance(x.trim()); u.voice = v; u.lang = v.lang; u.rate = 0.95; u.pitch = 1; if (i === s.length - 1) u.onend = function () { if (nr !== LAUF) return; window.SPK = false; var b = document.getElementById('lspeak'); if (b) b.textContent = 'Vorlesen'; }; S.speak(u); });
    return true;
  };
})();
