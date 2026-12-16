(function (root) {
  'use strict';
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${esc(value)}</text>`;
  const wrap = h => (h % 360 + 360) % 360;
  const hdg = h => String(Math.round(wrap(h)) % 360).padStart(3, '0');
  const INFO = {
    speed: ['Geschwindigkeit', 'Die eingerahmte Zahl links ist die kalibrierte Fluggeschwindigkeit in Knoten (KCAS). Sie ist weder die Geschwindigkeit über Grund noch die Machzahl.'],
    altitude: ['Höhe', 'Die eingerahmte Zahl rechts zeigt hier barometrische Höhe in Fuß. Ein R würde Radarhöhe kennzeichnen. Im Trainer ist der Höhenbezug BARO vorbereitet.'],
    heading: ['Kursband', 'Der mittlere Zeiger markiert die Richtung des Flugzeugbugs. T kennzeichnet hier geografisch Nord. Die Zahl ist kein automatischer Kurs zum Wegpunkt.'],
    attitude: ['Nase, Horizont und Flugweg', 'Die Waterline zeigt die Bugrichtung. Die Flugwegmarke (Velocity Vector) zeigt die tatsächliche Flugrichtung. Die Pitch-Leiter ordnet beide zum Horizont ein.'],
    airdata: ['α, M und G', 'α ist der Anstellwinkel in Grad, M die Machzahl und G die normale Lastvielfache. Anstellwinkel ist der Winkel zur anströmenden Luft, nicht der Steigwinkel.'],
    vertical: ['Vertikalgeschwindigkeit', 'Der Wert über der Höhenanzeige beschreibt die Höhenänderung in Fuß pro Minute. Ein negativer Wert bedeutet Sinken. Die Schräglagenskala ist im NAV-Modus sichtbar.'],
    target: ['Zielmarkierung', 'Die Zielraute beziehungsweise TD-Box bezeichnet die Sensor-Blicklinie zum ausgewählten Ziel. Sie ist keine Anzeige einer eigenen Rakete. Die Kennung stammt hier aus dem Szenario.'],
    targetdata: ['RNG und VC', 'RNG ist die Zielentfernung in nautischen Meilen. VC ist die Annäherungsgeschwindigkeit in Knoten: positiv bedeutet, dass die Entfernung kleiner wird.'],
    envelope: ['Reichweiten und SHOOT', 'RMIN, RMAX und RNE sind hier vorgegebene Übungsgrenzen. SHOOT leuchtet bei erfüllten Bedingungen und blinkt innerhalb RNE. Das bedeutet weder Treffergarantie noch PITBULL.'],
    locator: ['Ziel außerhalb des HUD', 'Die Target Locator Line weist zum ausgewählten Ziel außerhalb des HUD-Blickfelds. Die Gradangabe beschreibt seinen Winkelabstand zur Bugrichtung, keine Raketenwarnung.'],
    time: ['ACT und TTG', 'ACT zählt zur aktiven Radarsucherphase, TTG zum erwarteten Abfangen. Das sind hier Szenariozeiten; sie sind keine gemessenen Flugkörperpositionen.'],
    weapon: ['Modus, Waffe und Anzahl', 'A/A bezeichnet den Luft-Luft-Modus. 9M steht für AIM-9M, 7M für AIM-7M und AB für AIM-120B. Die Zahl daneben nennt die verbleibende Anzahl.']
  };
  function step(id, title, focus, question, answers, correct, why, observe, without) {
    return { id: 'hud-' + id, title, focus, question, answers, correct, why, observe, without,
      detail: 'Lies die goldene HUD-Markierung. Antworte in der rechten Lernspalte mit A, B oder C. Alternativ Tastatur A/B/C.',
      hint: `${INFO[focus]?.[1] || why} Frage und Antworttasten stehen rechts neben dem Cockpit.` };
  }
  const BASIC = [
    step('speed-alt', 'Geschwindigkeit und Höhe lesen', 'speed', 'Was bedeutet die Zahl 350 links?', ['350 Knoten kalibrierte Fahrt', '350 Fuß Höhe', '350 Grad Kurs'], 0,
      'Fahrt und Höhe stehen an verschiedenen Stellen und verwenden verschiedene Einheiten. Du lernst, die Zahl links als KCAS zu lesen und sie von der Höhe rechts zu unterscheiden.',
      'Links steht 350, rechts im Höhenrahmen 15000. Die goldene Umrandung zeigt die gerade besprochene Anzeige.', 'Eine Zahl ohne Einheit kann leicht mit Kurs oder Höhe verwechselt werden. Eine falsche Antwort lässt dieselbe Ansicht zum erneuten Lesen stehen.'),
    step('heading', 'Kursband und Nordbezug', 'heading', 'Was bedeutet 095 mit T am Kursband?', ['Richtung zum Wegpunkt', 'Bugrichtung 095 Grad geografisch', 'Wind aus 095 Grad'], 1,
      'Heading beschreibt die Richtung der Flugzeugnase. Ein Wegpunkt kann in einer anderen Richtung liegen. T kennzeichnet hier geografisch Nord; der Trainer verwendet keine magnetische Missweisung.',
      'Der mittlere Zeiger steht bei 095. Das Kursband verschiebt sich mit der Bugrichtung; T steht unter seinem Zeiger.', 'Wer Heading als Wegpunktrichtung liest, kann eine korrekte Navigation für falsch halten. Im Tutorial übernimmt der Pilot die Fluglage.'),
    step('flightpath', 'Bugrichtung und Flugweg unterscheiden', 'attitude', 'Was zeigt die Flugwegmarke?', ['Immer die Richtung der Nase', 'Die Position des Gegners', 'Die tatsächliche Flugrichtung'], 2,
      'Die Nase kann über dem Horizont stehen, während das Flugzeug sinkt. Entscheidend für den Flugweg ist die Flugwegmarke, nicht allein die Waterline. Die vorbereitete Ansicht macht diesen Unterschied sichtbar.',
      'Die Waterline steht über der Horizontlinie. Die runde Flugwegmarke mit Flügeln liegt unter dem Horizont: Der Pilot fliegt einen vorbereiteten Sinkflug.', 'Nur auf die Nase zu schauen reicht nicht, um Steigen oder Sinken zu erkennen. Die Ansicht bleibt stehen, bis du den Zusammenhang zugeordnet hast.'),
    step('airdata', 'Anstellwinkel, Mach und g einordnen', 'airdata', 'Wofür steht Alpha, also α?', ['Anstellwinkel zur anströmenden Luft', 'Flughöhe über Grund', 'Seitlicher Zielwinkel'], 0,
      'Anstellwinkel, Machzahl und Lastvielfache beschreiben verschiedene Zustände. α ist kein Steigwinkel, Mach keine Geschwindigkeit in Knoten und G keine Neigung in Grad.',
      'Am linken Rand stehen α 5.0, M .67 und G 1.0. Der Anstellwinkel passt hier zur Differenz zwischen Bug- und Flugwegwinkel.', 'Gleich aussehende Zahlen können unterschiedliche Größen beschreiben. Die Begriffe sollen vor einer späteren Systemdiagnose eindeutig sein.'),
    step('vertical', 'Sinkrate und Schräglage erkennen', 'vertical', 'Woran erkennst du hier den Sinkflug?', ['Allein an der Nase über Horizont', 'Negative Sinkrate; Flugweg unten', 'Am Waffenbestand'], 1,
      'Die Vertikalgeschwindigkeit ergänzt die Flugwegmarke um eine Zahl in Fuß pro Minute. Die Bankskala beschreibt dagegen die seitliche Schräglage. Du liest beide Informationen getrennt.',
      'Über dem Höhenrahmen steht −1500. Die Flugwegmarke liegt unter dem Horizont und die Bankskala zeigt die vorbereitete Schräglage von 15 Grad.', 'Eine seitliche Neigung sagt allein nichts über Steigen oder Sinken aus. Nach dieser Antwort bereitest du nur noch den bekannten IR-Abschluss vor.')
  ];
  const COMBAT = [
    step('target', 'Zielmarkierung zuordnen', 'target', 'Was bezeichnet die Zielraute?', ['Den eigenen Flugkörper', 'Die Sensor-Blicklinie zum Ziel', 'Einen garantierten Treffer'], 1,
      'Die Zielmarkierung und der Flugkörper sind verschiedene Dinge. Du erkennst, welchen Kontakt dein Sensor ausgewählt hat. Die Form beruht in dieser Übung auf einer vorbereiteten Szenariokennung.',
      'Eine goldene Umrandung hebt die Zielraute im HUD hervor. Sie gehört zur Drohne D01, die im Szenario voraus fliegt.', 'Wer die Raute als eigene Rakete versteht, liest später die Waffenhinweise falsch. Die echte Raketenposition wird im HUD nicht als mitfliegender Punkt gezeigt.'),
    step('range-vc', 'Zielentfernung und Annäherung lesen', 'targetdata', 'Was unterscheidet RNG von VC?', ['Beides bezeichnet Flughöhe', 'VC ist der Raketenbestand', 'RNG: Entfernung; VC: Annäherung'], 2,
      'RNG gibt eine Entfernung in NM an; VC beschreibt die Änderung dieser Entfernung in Knoten. Damit unterscheidest du Position und Bewegung, ohne das Flugzeug selbst zu steuern.',
      'Rechts im HUD stehen RNG und VC. Positive VC bedeutet Annäherung. Die Übungsansicht ist während der Frage als Momentaufnahme vorbereitet.', 'Ein hoher VC-Wert ist keine große Entfernung. Beide Angaben werden im späteren Live-Abschluss aus demselben vorbereiteten Annäherungsablauf gespeist.'),
    step('rne', 'Blinkendes SHOOT richtig deuten', 'envelope', 'Was bedeutet das blinkende SHOOT?', ['Bereit und innerhalb RNE', 'AMRAAM ist bereits PITBULL', 'Treffer sicher bestätigt'], 0,
      'RNE und aktive Sucherphase sind unabhängig. Vor dem Schuss bedeutet Blinken hier Bereitschaft innerhalb der vorgegebenen No-Escape-Grenze. Es ist keine Treffergarantie.',
      'Die Entfernungsmarke liegt innerhalb RNE und SHOOT blinkt. RMIN, RNE und RMAX gehören zum ausgewählten Ziel.', 'Wer RNE mit PITBULL verwechselt, könnte die Unterstützung zu früh lösen. Die tatsächliche Waffenübung wartet bis nach den Lernfragen.'),
    step('locator', 'Ziel außerhalb des Sichtfelds erkennen', 'locator', 'Was bedeutet der Pfeil mit 85 Grad?', ['Eingehende Rakete', 'Ausgewähltes Ziel außerhalb HUD', 'Flugzeug bankt um 85 Grad'], 1,
      'Ein ausgewählter Kontakt kann außerhalb des HUD liegen. Die Locator Line weist dorthin. Ein solcher Pfeil ist weder eine eigene Rakete noch eine allgemeine Raketenwarnung.',
      'Die Zielraute ist aus dem HUD verschwunden. Rechts erscheint ein Richtungspfeil mit 85 Grad. Der virtuelle Pilot bleibt für diese Momentaufnahme vorbereitet.', 'Ein Kontakt außerhalb des Bildes ist nicht automatisch verloren. Der Hinweis beschreibt seine Blickrichtung und wird bei der nächsten Ansicht wieder durch die Raute ersetzt.'),
    step('act', 'Zeit bis zum aktiven Sucher lesen', 'time', 'Was bedeutet 3 ACT?', ['Drei bestätigte Treffer', 'Drei Raketen verbleiben', 'Drei Sekunden bis Sucher aktiv'], 2,
      'ACT ist die Zeit zur aktiven AMRAAM-Sucherphase. In der späteren Live-Übung wird die anfängliche Unterstützung bis zu diesem Übergang benötigt. Hier steht zunächst eine vorbereitete Momentaufnahme.',
      'Unten rechts zeigt das HUD D01 und 3 ACT. Das ist eine Zeitangabe zum bezeichneten Angriff, keine gemessene Raketenposition.', 'ACT darf nicht als Restzeit bis zum Treffer gelesen werden. Die TTG-Anzeige wird im folgenden Lernschritt getrennt erklärt.'),
    step('ttg', 'Erwartete Restflugzeit lesen', 'time', 'Was bedeutet 5 TTG nach ACT?', ['Fünf Sekunden bis erwartetem Abfangen', 'Fünf Sekunden bis Radar an', 'Fünf nautische Meilen Entfernung'], 0,
      'Nach dem aktiven Übergang zeigt TTG die erwartete Zeit bis zum Abfangen. Auch in einer echten berechneten Anzeige ist eine abgelaufene Zeit nicht allein der Nachweis eines Treffers.',
      'Die vorbereitete Anzeige ist von ACT auf 5 TTG gewechselt. Im Live-Abschluss zählt sie aus dem geskripteten Raketenablauf herunter.', 'TTG, Zielentfernung und Trefferbestätigung bleiben verschiedene Informationen. Der Treffer wird im Trainer erst durch das Missionsereignis bestätigt.'),
    step('weapon', 'Waffenart und Anzahl lesen', 'weapon', 'Was bedeutet 4 AB unten rechts?', ['Vier Sparrow-Raketen', 'Vier AIM-120B verbleiben', 'Vier Grad Anstellwinkel'], 1,
      'A/A bezeichnet den Master Mode. AB ist der in diesem Trainer verwendete Code für AIM-120B. Die Zahl daneben ist der verfügbare Bestand; sie sinkt beim tatsächlichen Abschuss.',
      'Unten links steht A/A, unten rechts 4 AB. Nach den Fragen folgt ein echter Übungsschuss mit ACT, TTG und bestätigtem Treffer.', 'Eine ausgewählte Waffenart allein sagt nichts über ihren Bestand oder ihre Bereitschaft aus. Im Abschluss beobachtest du Auswahl, Start und Zeitangaben zusammen.')
  ];
  const closing = (weapon, active = false) => [
    ...(weapon === '9M' ? [
      { id: 'arm', title: 'Bekannten IR-Abschluss vorbereiten', detail: 'MASTER ARM auf ARM stellen.', hint: 'Die AIM-9M ist bereits ausgewählt und gekühlt. Du gibst sie nur noch mit ARM frei.', focus: 'arm', why: 'Nach der HUD-Lektion nutzt du den bereits bekannten Waffenablauf als Abschluss.', observe: 'Die Freigabe steht auf ARM; die vorbereitete AIM-9M ist im HUD als 9M sichtbar.', without: 'Ohne Freigabe bleibt der Übungsschuss gesperrt. Die Flugsteuerung übernimmt weiterhin der virtuelle Pilot.' },
      { id: 'ir', title: 'IR-Sucher freigeben', detail: 'C oder die Cockpittaste CAGE/UNCAGE bis ZIEL ERFASST halten.', hint: 'Halte C etwa eine Sekunde. UNCAGE gibt den vorbereiteten Sucher zum Verfolgen der Wärmequelle frei.', focus: 'uncage', why: 'Eine ausgewählte und gekühlte Waffe braucht hier noch einen bestätigten Sucherkontakt.', observe: 'HUD und Lernansicht zeigen die Erfassung; danach erscheinen die vorgegebenen Reichweitenhinweise.', without: 'Ohne Sucherkontakt bestätigt der Trainer keine Waffenbereitschaft und löst beim Abzug keinen Schuss aus.' }
    ] : []),
    ...(active ? [{ id: 'active', title: 'Live-Abschluss: ACT bis PITBULL beobachten', detail: 'Abzug betätigen und die Radarverfolgung bis zur aktiven Phase halten.', hint: 'Der Angriff ist vorbereitet. Nach dem Abzug siehst du ACT, anschließend TTG; löse die Verfolgung davor nicht.', focus: 'trigger', why: 'Nach den Momentaufnahmen sollst du den tatsächlichen Übergang im laufenden Übungsablauf erkennen.', observe: 'ACT zählt herunter; beim aktiven Übergang erscheint TTG und der Funkspruch PITBULL.', without: 'Zu frühes Lösen der Verfolgung lässt diesen Spielschuss scheitern; ein Ersatzflugkörper ermöglicht die Wiederholung.' }] : []),
    { id: 'hit1', title: 'Bekannte Drohnenübung abschließen', detail: 'Abzug betätigen und den bestätigten Übungstreffer abwarten.', hint: 'SHOOT bestätigt die Bedienbedingungen. Im HUD liest du die Zeitangabe; die Lernansicht zeigt die schematische Flugbahn.', focus: 'trigger', why: 'Der Abschluss verbindet das Lesen der HUD-Anzeigen mit einem bekannten Systemablauf.', observe: 'Der Bestand sinkt um eins. Erst TREFFER BESTÄTIGT beendet den vorbereiteten Angriff.', without: 'Eine Zeitangabe oder Zielmarkierung allein zählt nicht als Treffer; die Mission wartet auf das entsprechende Übungsereignis.' }
  ];
  const sources = [{ label: 'DCS-Handbuch: HUD, S. 79–80; Luft-Luft, S. 280–298', url: 'https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf#page=79' }];
  const MISSIONS = [
    { id: 'm8', number: '08', title: 'HUD I – Fluglage lesen', subtitle: 'Geführtes HUD-Tutorial · Flugdaten', hudTutorial: 'basic', weapon: '9M', kills: 1, duration: '6–9 MIN', difficulty: 'HUD I',
      intro: 'Lerne das Head-up-Display über vorbereitete Momentaufnahmen kennen. Die goldene Markierung zeigt das aktuelle Symbol. Antworte mit A, B oder C in der rechten Lernspalte; du steuerst das Flugzeug nicht. Danach folgt die bekannte Sidewinder-Übung.',
      learn: ['KCAS und barometrische Höhe lesen', 'Bugrichtung und Flugweg unterscheiden', 'α, Mach, G, Sinkrate und Schräglage einordnen'],
      briefing: [{ title: 'Eine Anzeige nach der anderen', body: 'Du liest zuerst Fahrt und Höhe, danach das Kursband und die Flugwegmarke. Eine vorbereitete Ansicht zeigt die Nase über dem Horizont bei gleichzeitigem Sinkflug. Du erkennst, warum Waterline, Flugweg und Anstellwinkel verschiedene Informationen sind.' }, { title: 'Wo bedienst du die Lektion?', body: 'Alle Anzeigen bleiben im Cockpit. Das HUD bleibt mit festen Proportionen in der Außenansicht sichtbar. Die Frage und die drei Antworttasten stehen in der rechten Lernspalte außerhalb des Cockpits. Die Cockpitdisplays zeigen Systemdaten. Falsche Antworten lassen dich die aktuelle Ansicht erneut lesen.' }],
      briefingNote: 'Während der Fragen sind die Werte vorbereitete Momentaufnahmen; der Ablauf hat keinen Zeitdruck. Die Darstellung ist schematisch und bildet keine vollständige Flugdynamik ab. Das HUD verwendet geografischen Kurs und barometrische Höhe. Nach den Fragen fliegt der Pilot wieder horizontal.', briefingSources: sources,
      debrief: 'Du hast Flugdaten und Fluglage im HUD gelesen und Bugrichtung, Flugweg sowie Anstellwinkel getrennt. Die bekannte IR-Übung hat die Anzeigen im laufenden Ablauf verbunden.',
      targets: [{ id: 'D01', label: 'HUD-Übungsdrohne', bearing: 0, range: 3.2, altitude: 15, hostile: true }], goals: [...BASIC.map(s => ({ ...s, focus: 'hud' })), ...closing('9M')] },
    { id: 'm9', number: '09', title: 'HUD II – Ziel und Waffe', subtitle: 'Geführtes HUD-Tutorial · Luft-Luft-Anzeigen', hudTutorial: 'combat', weapon: 'AB', kills: 1, duration: '7–10 MIN', difficulty: 'HUD II',
      intro: 'Ordne Zielraute, Entfernung, Annäherung, RNE und Waffenzeitangaben zu. Der Angriff ist vorbereitet; die Fragen zeigen ruhige Momentaufnahmen. Danach startest du selbst eine AMRAAM und beobachtest den Wechsel von ACT auf TTG bis zum Übungstreffer.',
      learn: ['Zielmarkierung und Locator Line unterscheiden', 'RNG, VC, RNE und SHOOT lesen', 'ACT, TTG und Waffenbestand zuordnen'],
      briefing: [{ title: 'Zielanzeige und Waffenhinweis', body: 'Die Zielraute bezeichnet den ausgewählten Kontakt. RNG ist Entfernung, VC die Annäherung. NIRD und SHOOT beschreiben den vorbereiteten Abschussbereich. Ein Ziel außerhalb des HUD wird durch eine Locator Line angezeigt. Keines dieser Symbole ist eine gemessene Position deiner Rakete.' }, { title: 'ACT ist nicht TTG', body: 'ACT zählt zur aktiven AMRAAM-Sucherphase, TTG zum erwarteten Abfangen. Die Fragen halten jeweils eine vorbereitete Anzeige fest. Erst nach den Antworten folgt der laufende Übungsschuss: Du hältst die Unterstützung bis PITBULL und beobachtest die tatsächlichen Szenariozeiten im HUD.' }],
      briefingNote: 'Radarkontakt, Freigabe und Waffe sind vorbereitet. Die Zielkennung und alle Entfernungen, Zeitangaben und Reichweitengrenzen stammen aus dem Szenario. Während der Lernfragen bleiben die Werte stehen; im Abschluss läuft die Übungsannäherung. RNE ersetzt keine Radarunterstützung.', briefingSources: sources,
      debrief: 'Du hast Ziel- und Waffenanzeigen unterschieden und im Live-Abschluss ACT, PITBULL und TTG beobachtet. Erst die bestätigte Treffermeldung hat den Angriff beendet.',
      targets: [{ id: 'D01', label: 'HUD-Übungsdrohne', bearing: -8, range: 31, altitude: 20, hostile: true }], goals: [...COMBAT.map(s => ({ ...s, focus: 'hud' })), ...closing('AB', true)] }
  ];
  const steps = s => s.missionId === 'm8' ? BASIC : s.missionId === 'm9' ? COMBAT : [];
  const current = s => s.hudLesson && !s.hudLesson.complete ? steps(s)[s.hudLesson.index] : null;
  function applyStage(s) {
    if (s.missionId !== 'm9') return;
    const id = current(s)?.id;
    s.targets[0].range = ['hud-rne', 'hud-weapon'].includes(id) || s.hudLesson.complete ? 26 : 31;
    s.targets[0].bearing = id === 'hud-locator' ? 85 : -8;
  }
  function initialize(s) {
    s.hudLesson = { index: 0, met: {}, complete: false };
    s.leftPage = 'STORES'; s.rightPage = 'RADAR'; s.milestones.stores = true;
    if (s.missionId === 'm9') { s.weapon = 'AB'; s.masterMode = 'A/A'; s.masterArm = 'ARM'; s.radar = 'OPR'; s.range = 40; s.track = 'D01'; s.milestones.track = true; }
    applyStage(s);
  }
  function answer(s, index) {
    const item = current(s);
    if (!item || !Number.isInteger(index) || index < 0 || index > 2) return { accepted: false };
    if (item.correct !== index) return { accepted: true, correct: false, message: 'Noch nicht passend. Lies die goldene HUD-Markierung und die Erklärung rechts; antworte erneut in der rechten Lernspalte.' };
    s.hudLesson.met[item.id] = true; s.hudLesson.index++;
    s.hudLesson.complete = s.hudLesson.index >= steps(s).length;
    if (s.hudLesson.complete && s.missionId === 'm8') { s.weapon = '9M'; s.masterMode = 'A/A'; s.irCool = true; s.coolTime = 2; s.leftPage = 'TRAINING'; }
    applyStage(s);
    return { accepted: true, correct: true, message: s.hudLesson.complete ? 'HUD-Fragen abgeschlossen. Jetzt folgt die bekannte Drohnenübung; du beobachtest die Anzeigen im laufenden Ablauf.' : 'Richtig. Die nächste HUD-Markierung und Frage sind vorbereitet.' };
  }
  function flight(s) {
    const bank = s.nav?.pilot.bank || 0;
    const f = { speed: 350, altitude: 15000, heading: s.nav?.pilot.heading ?? 90, bank, pitch: 3.5, gamma: 0, aoa: 3.5, mach: .67, g: 1 / Math.cos(bank * Math.PI / 180), vsi: 0 };
    if (s.missionId === 'm8' && current(s)) {
      const n = s.hudLesson.index;
      if (n === 1) Object.assign(f, { heading: 95, bank: 15, g: 1.04 });
      if (n === 2 || n === 4) Object.assign(f, { pitch: 3, gamma: -2, aoa: 5, vsi: -1500, bank: n === 4 ? 15 : 0, g: n === 4 ? 1.04 : 1 });
      if (n === 3) Object.assign(f, { pitch: 5, aoa: 5 });
    }
    return f;
  }
  function timeCue(s, H) {
    const stage = current(s)?.id;
    if (stage === 'hud-act') return { phase: 'ACT', seconds: 3, targetId: 'D01', preview: true };
    if (stage === 'hud-ttg') return { phase: 'TTG', seconds: 5, targetId: 'D01', preview: true };
    const flying = s.shots.filter(p => p.status === 'flying');
    const shot = flying.find(p => p.targetId === s.track || p.targetId === s.irLock) || flying.at(-1);
    if (shot) {
      const w = H.WEAPONS[shot.weapon], act = shot.weapon === 'AB' && !shot.active;
      return { phase: act ? 'ACT' : 'TTG', seconds: Math.max(0, Math.ceil((act ? w.activeAt : w.flight) - shot.age)), targetId: shot.targetId, preview: false };
    }
    const e = H.engagement(s); if (!e) return null;
    const w = H.WEAPONS[s.weapon];
    return { phase: s.weapon === 'AB' ? 'ACT' : 'TOF', seconds: s.weapon === 'AB' ? w.activeAt : w.flight, targetId: e.targetId, preview: false };
  }
  function render(s, H, F) {
    const f = flight(s), item = current(s), focus = item?.focus;
    const group = (id, markup, bounds) => {
      const active = focus === id || item?.id === 'hud-speed-alt' && id === 'altitude';
      return `<g data-hud-part="${id}" data-hud-info="${id}" role="img" aria-label="${esc(INFO[id]?.[0] || id)}" class="hud-part${active ? ' hud-part-active' : ''}"><title>${esc(INFO[id]?.[1] || '')}</title>${active ? `<rect class="hud-focus" x="${bounds[0]}" y="${bounds[1]}" width="${bounds[2]}" height="${bounds[3]}" rx="3"/>` : ''}${markup}</g>`;
    };
    let tape = '<path class="line" d="m196 24 4 5 4-5"/>' + text(200, 39, 'T', 'text-anchor="middle" font-size="7"');
    const lower = Math.floor(f.heading / 5) * 5 - 15;
    for (let h = lower; h <= lower + 35; h += 5) {
      const x = 200 + (h - f.heading) * 4;
      if (x < 129 || x > 272) continue;
      tape += `<path class="line" d="M${x} 19v5"/>` + text(x, 15, String(Math.round(wrap(h) / 10)), 'text-anchor="middle" font-size="8"');
    }
    tape += text(200, 48, hdg(f.heading), 'text-anchor="middle" font-size="10"');
    let svg = group('heading', tape, [124, 3, 153, 47]);
    svg += group('speed', `<path class="line" d="M37 39h62v23H37Z"/>` + text(68, 55, f.speed.toFixed(0), 'text-anchor="middle" font-size="15"'), [31, 33, 75, 35]);
    svg += group('altitude', `<path class="line" d="M300 39h69v23h-69Z"/>` + text(334, 55, f.altitude.toFixed(0), 'text-anchor="middle" font-size="15"'), [295, 33, 79, 35]);
    let ladder = `<g transform="rotate(${-f.bank} 200 106)">`;
    for (const angle of [-10, -5, 0, 5, 10]) {
      const y = 106 + (f.pitch - angle) * 2;
      ladder += `<path class="line" d="M111 ${y}h34m110 0h34" ${angle < 0 ? 'stroke-dasharray="4 3"' : ''}/>` + (angle ? text(105, y + 3, Math.abs(angle), 'text-anchor="end" font-size="7"') + text(295, y + 3, Math.abs(angle), 'font-size="7"') : '');
    }
    ladder += '</g><path class="line" d="m184 103 8 5 8-5 8 5 8-5"/>';
    const fy = 106 + (f.pitch - f.gamma) * 2;
    ladder += `<g data-flight-path="${f.gamma}"><circle class="line" cx="200" cy="${fy}" r="4"/><path class="line" d="M188 ${fy}h8m8 0h8M200 ${fy - 4}v-5"/></g>`;
    svg += group('attitude', ladder, [98, 68, 204, 76]);
    svg += group('airdata', text(39, 84, `α ${f.aoa.toFixed(1)}`, 'font-size="11"') + text(39, 103, `M ${f.mach.toFixed(2)}`, 'font-size="11"') + text(39, 122, `G ${f.g.toFixed(1)}`, 'font-size="11"'), [31, 70, 65, 60]);
    let vertical = text(335, 30, (f.vsi > 0 ? '+' : '') + f.vsi.toFixed(0), 'text-anchor="middle" font-size="10"');
    if (s.masterMode === 'NAV') {
      for (const d of [-45, -30, -15, -5, 0, 5, 15, 30, 45]) {
        const a = d * Math.PI / 180, x = 200 + Math.sin(a) * 40, y = 166 + Math.cos(a) * 27;
        vertical += `<path class="line" d="M${x} ${y}l${Math.sin(a) * 4} ${Math.cos(a) * 4}"/>`;
      }
      vertical += `<g transform="rotate(${-f.bank} 200 166)"><path class="line" d="m196 187 4 6 4-6Z"/></g>`;
    }
    svg += group('vertical', vertical, [295, 16, 79, 18]);
    if (focus === 'vertical') svg += '<rect class="hud-focus" x="162" y="180" width="77" height="21" rx="3"/>';
    const target = s.targets.find(t => t.alive && t.id === (s.irLock || s.track));
    if (target) {
      svg += `<g data-target="${esc(target.id)}" data-sensor="${s.irLock===target.id?'IR SEEKER':'RADAR'}">`;
      const e = H.targetGeometry(s, target), off = Math.abs(e.bearing) > 25;
      if (off) {
        const x = e.bearing < 0 ? 23 : 377, sign = e.bearing < 0 ? -1 : 1;
        svg += group('locator', `<path class="line" d="M${x - sign * 27} 108H${x}M${x - sign * 8} 103L${x} 108L${x - sign * 8} 113"/>` + text(x - sign * 11, 126, `${Math.round(Math.abs(e.bearing))}°`, 'text-anchor="middle" font-size="10"'), [e.bearing < 0 ? 12 : 336, 94, 52, 39]);
      } else {
        const x = 200 + e.bearing * 2.4, elevation = Math.atan2(target.altitude * 1000 - f.altitude, Math.max(.1, e.range) * 6076.12) * 180 / Math.PI;
        const y = Math.max(72, Math.min(140, 106 + (f.pitch - elevation) * 2));
        const shape = target.hostile ? `<path class="line" d="m${x} ${y - 10} 10 10-10 10-10-10Z"/>` : `<path class="line" d="M${x - 10} ${y - 10}h20v20h-20Z"/>`;
        svg += group('target', `<g data-target="${esc(target.id)}" data-sensor="${s.irLock===target.id?'IR SEEKER':'RADAR'}">${shape}${text(x+14,y-10,target.id+' / '+(s.irLock===target.id?'IR':'RADAR'),'font-size="8"')}</g>`, [x - 16, y - 16, 32, 32]);
      }
      svg += group('targetdata', text(314, 91, `${e.range.toFixed(1)} RNG`, 'font-size="9"') + text(314, 109, `${Math.round(H.RANGE_PRESETS[s.weapon]?.closure * 3600 || 0)} Vc`, 'font-size="9"') + text(314, 127, `${(target.altitude).toFixed(0)}K TGT`, 'font-size="9"'), [308, 77, 80, 57]);
    }
    if(target)svg+='</g>';
    svg += group('envelope', F.renderNird(s, false) + F.renderShootCue(s, 200, 65, 13), [101, 51, 198, 113]);
    const cue = timeCue(s, H);
    if (cue) svg += group('time', text(329, 163, `${cue.seconds} ${cue.phase}`, 'text-anchor="middle" font-size="12"') + text(329, 177, cue.targetId, 'text-anchor="middle" font-size="8"'), [294, 148, 77, 36]);
    if (s.nav && !cue) {
      const destination = F.navigationDestination(s);
      if (destination) svg += text(328, 164, `${(N.distance(s.nav.own, destination) / 1852).toFixed(1)} WPT`, 'text-anchor="middle" font-size="10"') + text(328, 179, `${hdg(N.bearing(s.nav.own, destination))} BRG`, 'text-anchor="middle" font-size="9"');
    }
    svg += group('weapon', text(43, 207, s.masterMode, 'font-size="11"') + text(300, 207, s.weapon ? `${s.inventory[s.weapon]} ${s.weapon}` : 'SAFE', 'font-size="11"'), [289, 193, 81, 23]);
    if (s.phase === 'complete') svg += text(200, 155, 'MISSION COMPLETE', 'text-anchor="middle" font-size="11"');
    return svg;
  }
  const api = { MISSIONS, INFO, steps, current, initialize, answer, flight, timeCue, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetHUD = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
