(function (root) {
  'use strict';
  const manual = 'https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf';
  const goal = (id, title, detail, focus, why, observe, without) => ({ id: 'adv-' + id, title, detail, hint: detail, focus, why, observe, without });
  const question = (id, prompt, choices, correct, why) => ({ id: 'adv-' + id, prompt, choices, correct, why });
  const qgoal = q => ({ id: q.id, title: q.prompt, detail: 'Beantworte die Frage mit den Antworttasten in der rechten Lernspalte. Alternativ Tastatur A/B/C.', hint: q.why + ' Antworte in der rechten Lernspalte.', focus: 'advancedAnswer', why: q.why, observe: 'Nach der richtigen Antwort erscheint die nächste Frage oder die noch offene Systemaufgabe.', without: 'Die Waffenübung wartet auf die beantworteten Fragen. Falsche Antworten werden erklärt und können korrigiert werden.' });
  const arm = { id: 'arm', title: 'Freigabe bewusst setzen', detail: 'Stelle MASTER ARM auf ARM, wenn die Systemaufgaben abgeschlossen sind.', hint: 'MASTER ARM steht zu Beginn auf SAFE. Waffenwahl und Freigabe bleiben getrennt.', focus: 'arm' };
  const hit = n => ({ id: 'hit' + n, title: n === 1 ? 'Bestätigten Drohnentreffer erreichen' : n + ' Übungsziele abschießen', detail: 'Feuere mit der passenden Waffe und halte die erforderliche Unterstützung. Beobachte die bestätigte Treffermeldung.', hint: 'Die aktuellen Voraussetzungen stehen am Abzug. Radarwaffen benötigen einen bestätigten Track; für die AIM-9M CAGE/UNCAGE halten.', focus: 'trigger', why: 'Ein gelesener Hinweis oder gestarteter Flugkörper ist noch kein bestätigter Abschluss.', observe: 'FOX ONE, TWO oder THREE meldet den Start. Erst TREFFER BESTÄTIGT zählt den Abschuss.', without: 'Bei fehlenden Voraussetzungen bleibt der Schuss gesperrt. Fehlgeschlagene Übungsschüsse können wiederholt werden.' });
  const target = (id = 'D01', bearing = -10, range = 24, extra = {}) => ({ id, label: id.startsWith('D') ? 'Übungsdrohne ' + id : 'Szenariokontakt ' + id, bearing, range, altitude: 20, hostile: id.startsWith('D'), ...extra });
  function createMissions(base) {
    const make = (number, title, subtitle, weapon, intro, questions, tasks, targets, extra = {}) => ({
      id: 'm' + number, number: String(number), title, subtitle, weapon, kills: 1, duration: '5–9 MIN', difficulty: 'VERTIEFUNG', advanced: true,
      intro, learn: [subtitle, 'Anzeigen mit Systemzuständen verbinden', 'Bekannten Waffenablauf sicher abschließen'],
      briefing: [{ title: 'Was du hier verstehst', body: intro }, { title: 'Wie du die Aufgabe bedienst', body: 'Bekannte Systeme sind vorbereitet; MASTER ARM bleibt SAFE. Fragen und Antworttasten stehen in der rechten Lernspalte. Links zeigt das DDI die Waffenübersicht. Rechts bedienst du das Radar mit seinen Randtasten, SCS RIGHT und TDC. Die Lernansicht der Flugkörper liegt beim Schuss auf dem AMPCD.' }],
      briefingNote: 'Fragen und Erklärungen sind als Spielhilfe in der rechten Lernspalte untergebracht. Sensorraum, Zielkennungen, Annäherung, RNE, Flugzeiten und Treffer sind vorbereitete Übungswerte. Es werden weder vollständiges IFF/TWS noch neue Selbstschutzsysteme simuliert. Du steuerst weiterhin nur die Systeme.',
      briefingSources: [{ label: 'DCS-Handbuch: Radar und Luft-Luft-Waffen', url: manual + '#page=168' }, { label: 'Chuck: RWS, TDC und STT', url: 'https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/224.page.html' }],
      debrief: 'Du hast den neuen Zusammenhang geprüft und ihn im laufenden Systemablauf bis zum bestätigten Übungstreffer angewendet.',
      questions, goals: [...questions.map(qgoal), ...tasks, arm, hit(1)], targets, ...extra
    });
    const scan = question('geometry', 'Was vergrößert eine höhere NM-Skala?', ['Den Entfernungsbereich', 'Den seitlichen Suchwinkel', 'Die Waffenreichweite'], 0, 'Die NM-Skala ändert die dargestellte Entfernung. Das 140°-Modell bleibt seitlich auf ±70° vor dem Bug begrenzt; Antennenhöhensteuerung wird hier nicht nachgebildet.');
    const stt = question('stt', 'Warum fehlt F01 während STT im Radarbild?', ['F01 ist verschwunden', 'STT konzentriert sich auf ein Ziel', 'STT schaltet das Radar aus'], 1, 'STT verfolgt einen Kontakt. Ein weiterer Kontakt kann weiterhin vorhanden sein, obwohl er in dieser Darstellung nicht gezeigt wird. UNDESIGNATE kehrt zur Suche zurück.');
    const rne = question('rne-meaning', 'Was bedeutet blinkendes SHOOT innerhalb RNE?', ['Ein Treffer ist garantiert', 'Die Rakete ist schon aktiv', 'Bereitschaft im modellierten RNE-Bereich'], 2, 'RNE ist eine berechnete Grenze unter Annahmen über das Ziel, keine Treffergarantie und kein PITBULL. Die Zahlen des Trainers sind Szenariowerte.');
    const iff = question('identification', 'Keine IFF-Antwort: Was ist damit bewiesen?', ['Es ist sicher ein Feind', 'Allein noch keine Feindzugehörigkeit', 'Es ist sicher ein Freund'], 1, 'Eine fehlende Antwort allein beweist keine Feindzugehörigkeit. Die Freigabe in dieser Mission kommt ausdrücklich aus dem Szenario: nur D01 ist Übungsziel. F01 ist verbündet; U01 bleibt ungeklärt.');
    const ir = question('ir-passive', 'Was empfängt der AIM-9M-Sucher?', ['Wärmestrahlung des Ziels', 'Nur Reflexionen deines Radars', 'Eine MGRS-Kennung'], 0, 'Der gekühlte passive IR-Sucher empfängt Wärmestrahlung. Radar kann Zielinformationen liefern, ist aber keine dauernd erforderliche Lenkquelle dieser IR-Übung.');
    const sarh = question('sarh', 'Wann darf hier die Sparrow-Unterstützung enden?', ['Direkt nach FOX ONE', 'Bei PITBULL', 'Nach dem Abfangen / Treffer'], 2, 'Die AIM-7M ist halbaktiv radargelenkt. In diesem Modell müssen Radar und STT bis zum Treffer erhalten bleiben; ein aktiver AMRAAM-Sucher ersetzt diese Bedingung nicht.');
    const arh = question('arh', 'FOX THREE oder PITBULL: Was meldet den eigenen aktiven Sucher?', ['FOX THREE', 'PITBULL', 'Beides bedeutet dasselbe'], 1, 'FOX THREE meldet den Start; PITBULL hier den Übergang zur aktiven Sucherphase. Vorher ist Unterstützung erforderlich. ACT zählt bis zur Aktivierung, TTG bis zum erwarteten Abfangen.');
    const mix = question('guidance', 'Welche Waffe braucht hier bis zum Treffer dein Radar?', ['AIM-9M', 'AIM-120B nach PITBULL', 'AIM-7M'], 2, 'Die drei Prinzipien sind verschieden: passives IR, halbaktive Radarlenkung und aktive Radarlenkung nach unterstützter Anfangsphase. Eine Waffenwahl allein stellt die jeweils nötige Unterstützung nicht her.');
    const missions = [
      make(10, 'Welchen Raum sehe ich?', 'Radar · Skala und Bugbezug', 'AB', 'Vergleiche 80 und 40 NM auf derselben vorbereiteten Szene. Größere Skala bedeutet mehr dargestellte Entfernung, aber keinen breiteren seitlichen Sensorraum. Übernimm danach D01 mit dem TDC und schließe die AMRAAM-Übung ab.', [scan], [
        goal('wide', 'Zuerst auf 80 NM erweitern', 'Erhöhe rechts mit OSB 11 die Radarskala bis 80 NM.', 'range', 'Du verschaffst dir einen Überblick über den dargestellten Entfernungsbereich.', 'Die Kontakte rücken bei gleichem Ort näher an den unteren Rand.', 'Die spätere Vergleichsaufgabe setzt den Überblick bei 80 NM voraus.'),
        goal('detail', 'Auf 40 NM für die Auswahl zurückschalten', 'Nach 80 NM mit OSB 12 wieder 40 NM wählen; D01 bleibt sichtbar. Danach TDC auf D01 und Enter.', 'range', 'Ein kleinerer Bereich gibt einem nahen Kontakt mehr Platz auf der Anzeige.', 'D01 steht bei derselben Entfernung weiter oben; der seitliche Winkel ändert sich nicht.', 'Verwechsle die Anzeigeskala nicht mit einer Bewegung des Ziels oder zusätzlicher Waffenleistung.')
      ], [target('D01', 58, 35), target('F01', -50, 16)]),
      make(11, 'Suchen, lösen, wiederfinden', 'Radar · RWS, STT und TDC', '7M', 'D01 ist anfangs in STT verfolgt. Löse den Track, erkenne die übrigen Kontakte in RWS und bestätige D01 erneut. Damit übst du den Unterschied zwischen einer Suchdarstellung und einem bestätigten Track.', [stt], [
        goal('released', 'Die vorbereitete STT-Verfolgung lösen', 'Drücke UNDESIGNATE oder U. Rechts muss RWS erscheinen.', 'undesignate', 'Eine konzentrierte Verfolgung ist nicht dieselbe Darstellung wie die Suche im Sektor.', 'Nach dem Lösen wird neben D01 auch der verbündete F01 sichtbar.', 'Die Neuaufschaltung soll tatsächlich aus der Suche entstehen.'),
        goal('reacquired', 'D01 wieder mit TDC DEPRESS bestätigen', 'Bewege nach dem Lösen den TDC auf D01; bestätige mit Enter. Danach Sparrow starten und STT bis zum Treffer halten.', 'targetSelection', 'Die Cursorposition allein ist noch kein bestätigter Track.', 'RWS wechselt nach der Bestätigung zu STT; der andere Kontakt wird ausgeblendet.', 'Ohne bestätigten Track hat die Sparrow im Modell keine nutzbare Radarunterstützung.')
      ], [target(), target('F01', 25, 18)]),
      make(12, 'Bereit ist nicht garantiert', 'HUD und Radar · RMIN, RNE, RMAX', 'AB', 'D01 ist zunächst innerhalb RMAX, aber außerhalb RNE. Beobachte die langsam sinkende Entfernung. In dieser Lernmission wartet der Schuss ausdrücklich bis zum RNE-Bereich; in anderen Missionen bleibt ein Schuss davor möglich.', [rne], [
        goal('rne', 'Den Übergang in RNE beobachten', 'Lies RNG im HUD und warte, bis die Zielmarke die RNE-Grenze passiert. Bei ARM blinkt SHOOT. Danach feuern.', 'hud', 'Du trennst Abschussbereitschaft von der zusätzlichen berechneten RNE-Grenze.', 'RNG fällt von 31 auf höchstens 28 NM; die Anzeige beginnt innerhalb RNE zu blinken.', 'Nur diese Lernmission sperrt den Schuss bis RNE. Blinkendes SHOOT ist weiterhin keine Treffergarantie.')
      ], [target('D01', -8, 31)]),
      make(13, 'Freund, ungeklärt, Übungsziel', 'Identifikation · Szenariofreigabe prüfen', 'AB', 'Die Freigabe ist eindeutig: F01 ist verbündet, U01 bleibt ungeklärt, nur D01 ist freigegebenes Übungsziel. Verfolge erst F01 und U01, lies ihre Kennung, löse jeweils und übernimm danach D01. Es wird kein vollständiges IFF-System vorgetäuscht.', [iff], [
        goal('friend', 'F01 ohne Schuss prüfen', 'TDC auf F01, Enter. Lies die Szenariokennung und löse mit U.', 'targetSelection', 'Verfolgen und Feuerfreigabe sind unterschiedliche Entscheidungen.', 'F01 wird als verbündet bezeichnet; der Abzug bleibt gesperrt.', 'Ein Radartrack allein erteilt keine Waffenfreigabe.'),
        goal('unknown', 'U01 als ungeklärt stehen lassen', 'Nach dem Lösen U01 mit dem TDC bestätigen. Nicht feuern; wieder lösen. Danach D01 verfolgen.', 'targetSelection', 'Ungeklärt ist nicht gleich feindlich.', 'Die Datenzeile nennt U01 UNGEKLÄRT. Auf dieses Ziel ist im Trainer kein Schuss möglich.', 'Eine ausbleibende oder unbekannte Kennung rechtfertigt keine eigenständige Feindzuordnung.')
      ], [target('D01', -20, 25), target('F01', 5, 16), target('U01', 28, 22, { affiliation: 'unknown' })]),
      make(14, 'Zwei Sensoren, ein Ziel', 'AIM-9M · Radarhilfe und passiver Sucher', '9M', 'Das Radar verfolgt D01, die AIM-9M ist vorbereitet und gekühlt. Erfasse die Drohne zusätzlich mit dem IR-Sucher. Schalte danach das Radar aus und beobachte, dass der IR-Sucherkontakt bestehen bleibt. Erst dann schließe den IR-Abschuss ab.', [ir], [
        goal('ir-independent', 'IR-Kontakt ohne Radar erhalten', 'CAGE/UNCAGE halten, bis ZIEL ERFASST. Danach RADAR auf OFF; der IR-Kontakt muss erhalten bleiben. Dann freigeben und feuern.', 'uncage', 'Der passive IR-Sucher und der Radartrack sind zwei unabhängige Quellen.', 'Bei Radar OFF verschwindet STT, der IR-Sucherton und die HUD-Zielmarkierung bleiben.', 'Radarabschaltung ersetzt weder die vorherige Kühlung noch den IR-Sucherkontakt.')
      ], [target('D01', 0, 3.2)]),
      make(15, 'Warum dieser Schuss verfehlt', 'AIM-7M · Unterstützungsverlust verstehen', '7M', 'Führe einen kontrollierten Vergleich aus: Starte eine Sparrow, löse ihre STT-Unterstützung und beobachte den geskripteten Fehlschuss. Der erste Flug wird vor dem Treffer für diesen Lernschritt angehalten. Ein Ersatzflugkörper wird bereitgestellt. Verfolge D01 erneut und halte diesmal STT bis zum Treffer. Der erste geplante Unterstützungsverlust kostet keine Lernpunkte.', [sarh], [
        goal('first-shot', 'Ersten Vergleichsschuss starten', 'D01 ist verfolgt. ARM setzen und den ersten Sparrow-Schuss auslösen.', 'trigger', 'Der Vergleich braucht einen tatsächlichen unterstützten Start.', 'FOX ONE und die Flugkörper-Lernansicht erscheinen.', 'Der geplante Fehler wird erst nach dem ersten Start untersucht.'),
        goal('support-loss', 'Unterstützung bewusst lösen und Wirkung lesen', 'Während der ersten Flugzeit UNDESIGNATE / U drücken. Warte auf VERFEHLT und den Ersatzflugkörper.', 'undesignate', 'Der halbaktive Sucher braucht im Modell fortgesetzte Radarunterstützung.', 'Der Übungsschuss verfehlt; der Bestand wird für den Wiederholungsversuch ersetzt.', 'Ohne diesen Vergleich ist noch nicht geprüft, warum der zweite Ablauf anders endet.'),
        goal('recovered', 'Track erneut herstellen und bis zum Treffer halten', 'TDC auf D01, Enter, erneut feuern. Jetzt Radar und STT für die gesamte Flugzeit erhalten.', 'targetSelection', 'Die Korrektur muss die fehlende Unterstützung tatsächlich wiederherstellen.', 'Der zweite Schuss erreicht bei gehaltener Unterstützung den bestätigten Treffer.', 'Nur erneut zu feuern behebt eine fehlende Verfolgung nicht.')
      ], [target()]),
      make(16, 'Nach PITBULL selbstständig', 'AIM-120B · ACT, TTG und Autonomie', 'AB', 'Starte eine AMRAAM auf den vorbereiteten Track. Halte Radarunterstützung bis PITBULL. Schalte erst dann das Radar aus und verfolge den Flugkörper weiter auf dem AMPCD. Ein in der rechten Lernspalte angezeigter Lernhalt bei PITBULL gibt dir Zeit für die Abschaltung; das ist keine echte Flugkörperfunktion.', [arh], [
        goal('autonomy', 'Erst nach PITBULL Radar abschalten', 'ARM setzen und feuern. Nach ACT → PITBULL / TTG RADAR auf OFF stellen. Die Lernansicht bleibt sichtbar und der Flug läuft bis zum Treffer weiter.', 'radar', 'Der aktive Endphasensucher unterscheidet die AMRAAM von der Sparrow.', 'Am Lernhalt steht PITBULL. Nach Radar OFF läuft TTG weiter; der Flugkörper erreicht D01 ohne weiteren Radartrack.', 'Zu frühes Abschalten führt zum erklärten Fehlschuss. Der Lernhalt verhindert, dass du den Beobachtungsschritt versehentlich verpasst.')
      ], [target('D01', -8, 26)])
    ];
    missions.push(make(17, 'Seitlicher Kontakt im Radar', 'Luftkampf · Azimut und Entfernungsbereich', 'AB', 'D01 liegt seitlich voraus. Suche den Kontakt im vorgegebenen Radarsektor und bestätige ihn mit dem TDC. Du lernst, dass seitlicher Winkel und Entfernung zwei verschiedene Achsen der Radaranzeige sind. Unterstütze anschließend den AMRAAM-Abschuss.', [question('azimuth', 'Was beschreibt die horizontale Position im Radar?', ['Den relativen Winkel zum Bug', 'Die Flughöhe', 'Die Waffenreichweite'], 0, 'Links und rechts zeigen im Lernmodell den relativen Winkel zum Bug. Die vertikale Position stellt die Entfernung innerhalb der gewählten NM-Skala dar.')], [
      goal('side-track', 'Seitlichen Kontakt D01 bestätigen', 'TDC nach rechts auf D01 bewegen und Enter drücken. Danach ARM setzen und feuern.', 'targetSelection', 'Auch ein seitlicher Kontakt braucht eine bewusste Cursorbestätigung; die NM-Skala verändert nicht seinen relativen Azimut.', 'D01 wechselt von einem Suchkontakt zu einem bestätigten STT-Track.', 'Ohne lokale Erfassung und bestätigten Track kann die AMRAAM im Modell nicht gezielt gestartet werden.')
    ], [target('D01', 48, 25), target('F01', -25, 16)]));
    missions.push(make(18, 'Drei Lenkprinzipien im Einsatz', 'Abschluss · AIM-9M, AIM-7M und AIM-120B', 'AB', 'Verbinde die bekannten Systeme in einem Szenario. D01 ist für AIM-9M vorgesehen, D02 für AIM-7M und D03 für AIM-120B. F01 bleibt verbündet. Wähle die jeweilige Waffe und stelle ihre Voraussetzungen her: IR-Sucherkontakt, STT bis zum Treffer oder Unterstützung bis PITBULL.', [mix], [
      goal('ir-hit', 'D01 mit der Sidewinder abschließen', 'AIM-9M wählen, gekühlten IR-Sucher freigeben, ARM setzen und D01 abschießen.', 'weapon9', 'Die kurze IR-Übung verwendet den passiven Sucher.', 'FOX TWO und ein bestätigter Treffer auf D01.', 'Die Szenariozuordnung verlangt für dieses Ziel ausdrücklich die AIM-9M.'),
      goal('sarh-hit', 'D02 mit durchgehendem Radartrack abschließen', 'AIM-7M wählen. Gegebenenfalls U zum Lösen; D02 mit TDC und Enter verfolgen. Feuern und STT bis zum Treffer halten.', 'weapon7', 'Die Sparrow braucht die fortgesetzte Radarunterstützung.', 'FOX ONE und ein bestätigter Treffer auf D02.', 'Mit einer anderen Waffe oder ohne Unterstützung wird dieser Lernnachweis nicht erfüllt.'),
      goal('arh-hit', 'D03 mit der AMRAAM abschließen', 'AIM-120B wählen, D03 verfolgen, feuern und mindestens bis PITBULL unterstützen. F01 verschonen.', 'weapon120', 'Der aktive Sucher übernimmt erst nach der unterstützten Anfangsphase.', 'FOX THREE, danach PITBULL und der dritte bestätigte Treffer.', 'Alle drei Lenkprinzipien müssen im tatsächlich ausgeführten Ablauf vorkommen.')
    ], [target('D01', 0, 3.2, { requiredWeapon: '9M' }), target('D02', -18, 19, { requiredWeapon: '7M' }), target('D03', 22, 27, { requiredWeapon: 'AB' }), target('F01', 5, 14)], { kills: 3, allowedWeapons: ['9M', '7M', 'AB'], duration: '10–14 MIN', difficulty: 'ABSCHLUSS' }));
    return missions;
  }
  const missionOf = (s, H) => H.MISSIONS.find(m => m.id === s.missionId);
  function initialize(s, m) {
    if (!m.advanced) return;
    s.advanced = { met: {}, questionIndex: 0, plannedLossUsed: false };
    s.leftPage = 'STORES'; s.milestones.stores = true;
    if (s.nav) return;
    s.weapon = m.allowedWeapons ? '9M' : m.weapon; s.masterMode = 'A/A';
    s.irCool = s.weapon === '9M'; s.coolTime = s.irCool ? 2 : 0;
    s.radar = 'OPR'; s.range = s.missionId === 'm10' ? 10 : 40; s.rightPage = 'RADAR'; s.focus = 'right';
    if (s.missionId === 'm4') s.focus = null;
    if (['m5', 'm6', 'm11', 'm12', 'm14', 'm15', 'm16'].includes(s.missionId)) { s.track = 'D01'; s.milestones.track = true; }
  }
  function current(s, H) { return s.advanced ? missionOf(s, H).questions[s.advanced.questionIndex] : null; }
  function canAnswer(s, q) { return !!q && (q.requires || []).every(id => !!s.ew?.met[id]) && (!q.page || ['left', 'right', 'ampcd'].some(side => s[side + 'Page'] === q.page)); }
  function answer(s, index, H) {
    const q = current(s, H);
    if (q && !canAnswer(s, q)) return { accepted: false, message: q.wait };
    if (!q || !Number.isInteger(index) || index < 0 || index > 2) return { accepted: false };
    if (index !== q.correct) return { accepted: true, correct: false, message: q.why + ' Versuche es erneut.' };
    s.advanced.met[q.id] = true; s.advanced.questionIndex++;
    return { accepted: true, correct: true, message: 'Richtig. ' + q.why };
  }
  function update(s, H, action) {
    if (!s.advanced || s.phase !== 'running' || s.paused) return;
    const met = s.advanced.met, mark = (id, yes) => { if (yes) met['adv-' + id] = true; };
    mark('sensor-focus', action === 'focus' && s.focus === 'right');
    mark('cursor-confirm', action === 'designate' && s.track === 'D01');
    mark('cool-off', action === 'cool' && !s.irCool);
    mark('cool-restored', met['adv-cool-off'] && s.irCool && s.coolTime >= 2);
    mark('select-sparrow', action === 'weapon' && s.weapon === '7M' && s.leftPage === 'STORES');
    mark('select-amraam', action === 'weapon' && met['adv-select-sparrow'] && s.weapon === 'AB');
    mark('side-track', action === 'designate' && s.track === 'D01');
    mark('wide', s.range >= 80); mark('detail', met['adv-wide'] && s.range === 40);
    mark('released', action === 'undesignate'); mark('reacquired', action === 'designate' && met['adv-released'] && s.track === 'D01');
    mark('rne', H.engagement(s)?.insideRne);
    mark('friend', action === 'designate' && s.track === 'F01'); mark('unknown', action === 'designate' && s.track === 'U01');
    mark('ir-independent', !!s.irLock && s.radar === 'OFF');
    mark('first-shot', s.shots.length > 0); mark('support-loss', s.shots.some(p => p.status === 'miss'));
    mark('recovered', action === 'designate' && met['adv-support-loss'] && s.track === 'D01');
    mark('autonomy', s.radar === 'OFF' && s.shots.some(p => p.weapon === 'AB' && p.active && p.status === 'flying'));
    mark('heading-up', s.nav?.orientation === 'HEADING'); mark('north-up', met['adv-heading-up'] && s.nav?.orientation === 'NORTH'); mark('turn', Math.abs(s.nav?.pilot.bank || 0) > 5);
    for (const [id, weapon] of [['ir-hit', '9M'], ['sarh-hit', '7M'], ['arh-hit', 'AB']]) mark(id, s.shots.some(p => p.weapon === weapon && p.status === 'hit'));
  }
  function gate(s, H) {
    if (!s.advanced) return null;
    if (current(s, H)) return 'Beantworte zuerst die Systemfrage in der rechten Lernspalte.';
    if (s.missionId === 'm15' && !s.shots.length || s.missionId === 'm16' || s.missionId === 'm18') return null;
    const missing = H.goals(s).find(g => g.id.startsWith('adv-') && !g.done);
    return missing ? missing.detail : null;
  }
  const api = { createMissions, initialize, current, canAnswer, answer, update, gate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HornetAdvanced = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
