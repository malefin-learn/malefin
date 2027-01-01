// Nur interne Vorschau: erfundene Lernkarten auf dem Niveau von Klasse 6 (Berlin, Jahrgangsstufe 5/6)
window.K6KARTEN = function (karte) {
  function wahl(lv, q, a, f) { return { typ: 'wahl', q: q, a: a, f: f, lv: lv }; } function wf(lv, q, w, e) { return { typ: 'wf', q: q, w: w, e: e, lv: lv }; } function zu(lv, p) { return { typ: 'zuordnen', p: p, lv: lv }; } function rei(lv, q, s) { return { typ: 'reihe', q: q, s: s, lv: lv }; } function frei(lv, q, a, alt) { return { typ: 'frei', q: q, a: a, alt: alt || [], lv: lv }; } function lue(lv, q, a, f) { return { typ: 'luecke', q: q, a: a, f: f, lv: lv }; }
  return [
    karte('d1', 'Mathe', 'Ungleichnamige Brüche addieren', 0, false, {
      wo: ['Ungleichnamige Brüche haben verschiedene Nenner. Du kannst sie nicht direkt addieren, weil ihre Teile unterschiedlich groß sind.', 'Deshalb bringst du beide Brüche zuerst auf einen gemeinsamen Nenner. Am günstigsten ist der Hauptnenner, also das kleinste gemeinsame Vielfache der beiden Nenner.', 'Beim Erweitern multiplizierst du Zähler und Nenner mit derselben Zahl. Der Wert des Bruchs bleibt dabei gleich. Das Subtrahieren funktioniert genauso.'],
      merk: 'Hauptnenner bestimmen, beide Brüche erweitern, Zähler addieren, Ergebnis kürzen.',
      bsp: [{ t: '1/2 + 1/3', s: ['Der Hauptnenner von 2 und 3 ist 6.', 'Erweitere 1/2 mit 3. Das ergibt 3/6.', 'Erweitere 1/3 mit 2. Das ergibt 2/6.', 'Addiere die Zähler: 3/6 + 2/6 = 5/6.', '5/6 lässt sich nicht weiter kürzen.'] }],
      st: ['Nenner werden nie addiert.', 'Ist der Zähler größer als der Nenner, kannst du das Ergebnis als gemischte Zahl schreiben.'], kurz: ['Der Hauptnenner ist das kleinste gemeinsame Vielfache der Nenner.', 'Erweitern ändert den Wert nicht.', 'Zum Schluss kürzen.']
    }, [
      wahl(1, 'Welcher ist der kleinste gemeinsame Nenner von 1/4 und 5/6?', '12', ['10', '24']), zu(1, [['2/3', '8/12'], ['3/4', '9/12'], ['5/6', '10/12']]), frei(1, 'Berechne: 1/4 + 2/3', '11/12'),
      wf(1, '2/5 + 1/2 = 3/7', false, 'Der Hauptnenner ist 10: 4/10 + 5/10 = 9/10.'),
      wahl(2, 'Berechne: 3/4 − 1/6', '7/12', ['2/2', '5/12']), rei(2, 'Ordne die Schritte für 5/6 − 3/8.', ['Hauptnenner 24 bestimmen', 'Erweitern: 20/24 und 9/24', 'Zähler subtrahieren: 20 − 9 = 11', 'Ergebnis notieren: 11/24']), lue(2, '5/8 + 1/4 = 5/8 + ___ = 7/8', '2/8', ['1/8', '4/8']),
      frei(2, 'Berechne und kürze vollständig: 7/10 − 1/5', '1/2'),
      wahl(3, 'Ein Tank ist zu 5/6 gefüllt. Nach der Fahrt ist er noch zu 1/4 voll. Welcher Anteil des Tanks wurde verbraucht?', '7/12', ['4/2', '13/12']), wahl(3, 'Berechne: 1 1/2 + 2/3', '2 1/6', ['1 3/5', '1 5/6']),
      wf(3, 'Die Summe zweier Brüche, die beide kleiner als 1 sind, ist immer kleiner als 1.', false, 'Gegenbeispiel: 3/4 + 1/2 = 5/4. Das ist größer als 1.'), frei(3, 'Welche Zahl fehlt? 1/3 + ? = 3/4', '5/12')]),
    karte('d5', 'GeWi', 'Tourismus und seine Folgen', 3, true, {
      wo: ['Für viele Regionen ist der Tourismus eine wichtige Einnahmequelle. Urlauber geben Geld für Unterkunft, Essen und Ausflüge aus. Dadurch entstehen Arbeitsplätze, viele davon aber nur in der Saison.', 'Gleichzeitig verbrauchen Reisende Wasser, Energie und Fläche. Durch An- und Abreise gelangen Treibhausgase in die Luft, besonders viele pro Person bei Flugreisen.', 'Kommen mehr Gäste, als ein Ort verkraftet, spricht man von Übertourismus. Mögliche Folgen sind steigende Mieten, überfüllte Straßen und Konflikte mit den Menschen, die dort leben.'],
      merk: 'Nachhaltiger Tourismus berücksichtigt Umwelt, Wirtschaft und die Menschen vor Ort.',
      bsp: [{ t: 'Ein Küstenort plant eine Hotelanlage', s: ['Wirtschaft: Das Hotel schafft Arbeitsplätze und bringt Steuereinnahmen.', 'Umwelt: Für den Bau geht Dünenlandschaft verloren, und der Wasserverbrauch steigt.', 'Gesellschaft: Einige Anwohner hoffen auf Arbeit, andere fürchten höhere Mieten.', 'Abwägen: Ein kleineres Hotel auf bereits bebauter Fläche könnte ein Kompromiss sein.'] }],
      st: ['Eine gute Stellungnahme nennt Argumente beider Seiten und begründet die eigene Meinung.'], kurz: ['Vorteile: Einnahmen und Arbeitsplätze.', 'Nachteile: Ressourcenverbrauch, Verkehr und steigende Preise.']
    }, [
      wahl(1, 'Was bedeutet Übertourismus?', 'Zu viele Gäste für einen Ort', ['Besonders weite Reisen', 'Reisen außerhalb der Saison']), zu(1, [['Steigender Wasserverbrauch', 'Umwelt'], ['Mehr Steuereinnahmen', 'Wirtschaft'], ['Streit mit Anwohnern', 'Gesellschaft']]), wf(1, 'Alle Arbeitsplätze im Tourismus bestehen das ganze Jahr über.', false, 'Viele Stellen gibt es nur während der Saison.'),
      wahl(2, 'Welche Maßnahme verringert den Ausstoß von Treibhausgasen bei der Anreise am ehesten?', 'Bessere Bahnverbindungen', ['Mehr Parkplätze', 'Günstigere Flüge']), wf(2, 'Steigen durch Ferienwohnungen die Mieten, kann das Einheimische aus dem Zentrum verdrängen.', true, 'Wohnungen für Gäste fehlen dann oft als normaler Wohnraum.'), lue(2, 'Arbeit, die es nur in der Hauptreisezeit gibt, nennt man ___.', 'Saisonarbeit', ['Kurzarbeit', 'Heimarbeit']),
      wahl(3, 'Eine Stadt begrenzt die Zahl der Kreuzfahrtschiffe. Wer könnte dagegen sein?', 'Händler am Hafen', ['Anwohner am Hafen', 'Umweltverbände']), rei(3, 'Ordne die Folgen in einer sinnvollen Kette.', ['Ein Ort wird durch Fotos bekannt', 'Deutlich mehr Gäste reisen an', 'Wohnungen werden zu Ferienwohnungen', 'Die Mieten für Einheimische steigen'])]),
    karte('d2', 'Mathe', 'Winkelsummen berechnen', 5, true, {
      wo: ['In jedem Dreieck ergeben die drei Innenwinkel zusammen 180 Grad. Kennst du zwei Winkel, kannst du den dritten berechnen, ohne zu messen.', 'Jedes Viereck lässt sich durch eine Diagonale in zwei Dreiecke zerlegen. Deshalb beträgt die Winkelsumme dort 2 mal 180 Grad, also 360 Grad.', 'Im gleichschenkligen Dreieck sind die beiden Basiswinkel gleich groß.'],
      merk: 'Winkelsumme im Dreieck: 180 Grad. Winkelsumme im Viereck: 360 Grad.',
      bsp: [{ t: 'Gleichschenkliges Dreieck, Spitze 40 Grad', s: ['Für beide Basiswinkel bleiben 180 − 40 = 140 Grad.', 'Beide sind gleich groß: 140 : 2 = 70.', 'Jeder Basiswinkel ist 70 Grad groß.', 'Probe: 40 + 70 + 70 = 180.'] }], st: ['Nebenwinkel ergeben zusammen ebenfalls 180 Grad.'], kurz: ['Dreieck 180 Grad, Viereck 360 Grad.']
    }, [
      frei(1, 'Ein Dreieck hat Winkel von 50 und 60 Grad. Wie viel Grad hat der dritte?', '70', ['70 Grad', '70°']), wf(1, 'Ein Dreieck kann zwei stumpfe Winkel haben.', false, 'Zwei stumpfe Winkel wären zusammen schon größer als 180 Grad.'), zu(1, [['35 Grad', 'spitzer Winkel'], ['128 Grad', 'stumpfer Winkel'], ['250 Grad', 'überstumpfer Winkel']]),
      wahl(2, 'Ein Viereck hat Winkel von 90, 90 und 110 Grad. Wie groß ist der vierte?', '70 Grad', ['80 Grad', '110 Grad']), frei(2, 'Ein Winkel misst 65 Grad. Wie viel Grad hat sein Nebenwinkel?', '115', ['115 Grad', '115°']),
      wahl(3, 'Ein gleichschenkliges Dreieck hat Basiswinkel von je 72 Grad. Wie groß ist der Winkel an der Spitze?', '36 Grad', ['54 Grad', '72 Grad']), wf(3, 'In einem Dreieck mit drei gleich großen Winkeln misst jeder 60 Grad.', true, '180 : 3 = 60')]),
    karte('d3', 'Mathe', 'Dezimalzahlen multiplizieren', 12, true, {
      wo: ['Multipliziere zuerst so, als gäbe es kein Komma. Danach setzt du das Komma.', 'Das Ergebnis hat so viele Nachkommastellen wie beide Faktoren zusammen. Nullen am Ende darfst du anschließend weglassen.', 'Mit einem Überschlag prüfst du, ob das Komma an der richtigen Stelle steht.'],
      merk: 'Nachkommastellen beider Faktoren zusammenzählen, dann das Komma setzen.',
      bsp: [{ t: '1,2 · 0,35', s: ['Ohne Komma: 12 · 35 = 420.', 'Nachkommastellen: 1 + 2 = 3.', 'Komma setzen: 0,420, also 0,42.', 'Überschlag: 1 · 0,4 = 0,4. Das passt.'] }], st: ['Malnehmen macht eine Zahl nicht immer größer.'], kurz: []
    }, [
      wahl(1, 'Berechne: 0,4 · 0,3', '0,12', ['1,2', '0,012']), zu(1, [['1,2 · 3', '3,6'], ['0,6 · 0,7', '0,42'], ['2,5 · 0,4', '1']]), wf(2, 'Multiplizierst du 8 mit 0,5, ist das Ergebnis kleiner als 8.', true, '8 · 0,5 = 4. Das ist die Hälfte.'), frei(2, 'Ein Meter Stoff kostet 6,50 €. Wie viel Euro kosten 1,2 Meter?', '7,80', ['7,8', '7,80 €', '7,8 €'])]),
    karte('d6', 'NaWi', 'Herz und Blutkreislauf', 6, true, {
      wo: ['Das Herz ist ein Hohlmuskel mit zwei Hälften. Jede Hälfte besteht aus einem Vorhof und einer Herzkammer. Die Herzscheidewand trennt beide Hälften voneinander.', 'Die rechte Hälfte pumpt sauerstoffarmes Blut in die Lunge. Dort nimmt es Sauerstoff auf und gibt Kohlenstoffdioxid ab. Das ist der Lungenkreislauf.', 'Die linke Hälfte pumpt das sauerstoffreiche Blut in den ganzen Körper. Das ist der Körperkreislauf. In den feinen Kapillaren gehen Sauerstoff und Nährstoffe an die Zellen über.'],
      merk: 'Arterien führen vom Herzen weg, Venen führen zum Herzen hin.',
      bsp: [{ t: 'Warum schlägt das Herz beim Sport schneller?', s: ['Die Muskeln arbeiten stärker und brauchen mehr Energie.', 'Dafür benötigen sie mehr Sauerstoff und Nährstoffe.', 'Das Herz pumpt deshalb mehr Blut pro Minute.', 'Auch die Atmung wird schneller, damit genug Sauerstoff ins Blut gelangt.'] }],
      st: ['Nicht jede Arterie führt sauerstoffreiches Blut: Die Lungenarterie führt sauerstoffarmes.'], kurz: ['Rechte Herzhälfte: zur Lunge.', 'Linke Herzhälfte: in den Körper.']
    }, [
      wahl(1, 'Wohin pumpt die linke Herzhälfte das Blut?', 'In den Körper', ['In die Lunge', 'In den rechten Vorhof']), zu(1, [['Arterien', 'führen vom Herzen weg'], ['Venen', 'führen zum Herzen hin'], ['Kapillaren', 'versorgen die Zellen']]), wf(1, 'In der Lunge nimmt das Blut Kohlenstoffdioxid auf.', false, 'Dort gibt es Kohlenstoffdioxid ab und nimmt Sauerstoff auf.'),
      rei(2, 'Verfolge das Blut. Beginne in der rechten Herzkammer.', ['Rechte Herzkammer', 'Lunge', 'Linker Vorhof', 'Linke Herzkammer', 'Körper']), lue(2, 'Die ___ trennt die rechte von der linken Herzhälfte.', 'Herzscheidewand', ['Herzklappe', 'Lungenarterie']), frei(2, 'Du zählst in 15 Sekunden 20 Pulsschläge. Wie viele sind das in einer Minute?', '80', ['80 Schläge']),
      wahl(3, 'Warum ist die Muskelwand der linken Herzkammer dicker als die der rechten?', 'Sie pumpt durch den ganzen Körper', ['Sie enthält mehr Blut', 'Sie liegt näher an der Lunge']), wf(3, 'Alle Arterien führen sauerstoffreiches Blut.', false, 'Die Lungenarterie führt sauerstoffarmes Blut zur Lunge.')]),
    karte('d7', 'Deutsch', 'Adverbiale Bestimmungen', 2, true, {
      wo: ['Adverbiale Bestimmungen sind Satzglieder. Sie geben genauer an, unter welchen Umständen etwas geschieht.', 'Du bestimmst sie mit Fragen: Wann? (Zeit), Wo oder wohin? (Ort), Wie? (Art und Weise), Warum? (Grund).', 'Mit der Umstellprobe findest du heraus, welche Wörter zusammen ein Satzglied bilden. Sie bleiben beim Umstellen immer zusammen.'],
      merk: 'Zeit: Wann? Ort: Wo? Wohin? Art und Weise: Wie? Grund: Warum?',
      bsp: [{ t: 'Wegen des Sturms fiel gestern der Unterricht aus.', s: ['Warum fiel der Unterricht aus? Wegen des Sturms: Grund.', 'Wann fiel er aus? Gestern: Zeit.', 'Wer oder was fiel aus? Der Unterricht: Subjekt, keine adverbiale Bestimmung.'] }], st: ['Nicht jede Präposition leitet eine Ortsangabe ein: „vor Freude“ nennt einen Grund.'], kurz: []
    }, [
      zu(1, [['seit drei Tagen', 'Zeit'], ['hinter der Turnhalle', 'Ort'], ['mit großer Sorgfalt', 'Art und Weise']]), wahl(1, '„Aus Neugier öffnete sie den Brief.“ Was gibt „Aus Neugier“ an?', 'Grund', ['Ort', 'Art und Weise']), wahl(2, 'Welches Wort ist im Satz „Nachts heult der Hund laut.“ eine adverbiale Bestimmung der Zeit?', 'Nachts', ['laut', 'der Hund']), wf(2, 'In „Er zitterte vor Kälte.“ ist „vor Kälte“ eine Ortsangabe.', false, 'Du fragst: Warum zitterte er? Es ist ein Grund.'), frei(3, 'Welche zwei Wörter nennen den Ort? „Trotz des Regens trainierten wir stundenlang im Freien.“', 'im Freien')]),
    karte('d8', 'Englisch', 'Simple past', 4, true, {
      wo: ['Das simple past benutzt du für abgeschlossene Handlungen in der Vergangenheit. Typische Signalwörter sind yesterday, last week und two days ago.', 'Regelmäßige Verben bekommen die Endung -ed. Unregelmäßige Verben haben eine eigene Form, zum Beispiel go und went.', 'Fragen und Verneinungen bildest du meist mit did und didn’t. Das Verb steht dann wieder in der Grundform.'],
      merk: 'Nach did und didn’t steht immer die Grundform des Verbs.',
      bsp: [{ t: 'She went to London. Verneinung und Frage', s: ['Aussage: She went to London last summer.', 'Verneinung: She didn’t go to London last summer.', 'Frage: Did she go to London last summer?'] }], st: ['Bei was und were brauchst du kein did: Were you at home?'], kurz: []
    }, [
      zu(1, [['go', 'went'], ['buy', 'bought'], ['see', 'saw']]), lue(1, 'We ___ a great film yesterday.', 'watched', ['watch', 'are watching']), wahl(2, 'Welche Verneinung ist richtig?', 'He didn’t come home.', ['He didn’t came home.', 'He not came home.']), wf(2, '„Did you saw the match?“ ist richtig.', false, 'Nach did steht die Grundform: Did you see the match?'), rei(2, 'Bilde eine Frage.', ['Where', 'did', 'you', 'spend', 'your holidays?']), frei(3, 'Setze ins simple past: They (take) the bus two hours ago. Schreibe nur das Verb.', 'took')])
  ];
};
// Beispiel-Klassenarbeiten fuer die Vorschau (dort ist die KI aus)
window.K6ARBEIT = {
  d6: [
    { t: 'text', q: 'Beschreibe den Weg des Blutes durch den Lungenkreislauf. Nutze die Wörter Herzkammer, Lunge, Sauerstoff und Vorhof.', a: 'Die rechte Herzkammer pumpt sauerstoffarmes Blut in die Lunge. Dort nimmt es Sauerstoff auf und gibt Kohlenstoffdioxid ab. Danach fließt es in den linken Vorhof.', p: 4, z: 5 },
    { t: 'luecke', q: 'Blutgefäße, die vom Herzen wegführen, heißen ___. Blutgefäße, die zum Herzen hinführen, heißen ___.', l: ['Arterien', 'Venen'], p: 2 },
    { t: 'kurz', q: 'Nenne die Aufgabe der Herzscheidewand.', a: 'Sie trennt die rechte von der linken Herzhälfte.', alt: [], p: 2, z: 2 },
    { t: 'rechnen', q: 'Jana zählt in 15 Sekunden 22 Pulsschläge. Berechne ihren Puls pro Minute.', a: '88', alt: ['88 Schläge'], p: 3, z: 3 },
    { t: 'text', q: 'Erkläre, warum das Herz beim Rennen schneller schlägt.', a: 'Die Muskeln brauchen mehr Sauerstoff und Nährstoffe. Das Herz pumpt deshalb mehr Blut pro Minute.', p: 3, z: 4 },
    { t: 'text', q: 'Tim behauptet: „Alle Arterien führen sauerstoffreiches Blut.“ Nimm Stellung und begründe.', a: 'Das stimmt nicht. Die Lungenarterie führt sauerstoffarmes Blut vom Herzen zur Lunge.', p: 4, z: 5 }],
  d5: [
    { t: 'kurz', q: 'Erkläre den Begriff Übertourismus in einem Satz.', a: 'In einen Ort kommen mehr Gäste, als er verkraftet.', alt: [], p: 2, z: 2 },
    { t: 'text', q: 'Nenne zwei Vorteile und zwei Nachteile des Tourismus für einen Küstenort.', a: 'Vorteile: Einnahmen und Arbeitsplätze. Nachteile: hoher Wasserverbrauch und steigende Mieten.', p: 4, z: 5 },
    { t: 'luecke', q: 'Nachhaltiger Tourismus berücksichtigt Umwelt, ___ und die Menschen vor Ort.', l: ['Wirtschaft'], p: 1 },
    { t: 'text', q: 'Deine Familie plant eine Reise an die Ostsee. Mache zwei Vorschläge, wie sie umweltfreundlich reisen kann, und begründe sie.', a: 'Zum Beispiel mit der Bahn fahren, weil dabei weniger Treibhausgase entstehen, und vor Ort das Fahrrad nehmen.', p: 4, z: 5 },
    { t: 'text', q: 'Ein Dorf möchte ein großes Hotel in den Dünen bauen. Schreibe eine kurze Stellungnahme mit einem Argument dafür, einem dagegen und deiner Meinung.', a: 'Dafür: neue Arbeitsplätze. Dagegen: Die Dünen und ihre Tiere verlieren Lebensraum. Die eigene Meinung ist begründet.', p: 6, z: 7 }]
};
