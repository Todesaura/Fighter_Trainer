(function (root) {
  'use strict';
  const manual = 'https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf#page=415';
  // Authored test loads and timings, not operational countermeasure recommendations.
  const PROGRAMS = [
    { id: 1, chaff: 1, flare: 1, repeats: 1, interval: .6 },
    { id: 2, chaff: 2, flare: 1, repeats: 2, interval: .6 },
    { id: 3, chaff: 0, flare: 1, repeats: 2, interval: .6 },
    { id: 4, chaff: 1, flare: 0, repeats: 2, interval: .6 },
    { id: 5, chaff: 2, flare: 0, repeats: 1, interval: .6 },
    { id: 6, chaff: 0, flare: 2, repeats: 1, interval: .6 }
  ];
  const goal = (id, title, detail, focus, why, observe, without) => ({ id: 'ew-' + id, title, detail, hint: detail, focus, why, observe, without });
  const questionGoal = q => ({ id: q.id, title: q.prompt, detail: 'Lies die EW-Anzeige im rechten DDI und antworte mit den Tasten in der rechten Lernspalte.', hint: q.wait + ' ' + q.why, focus: 'advancedAnswer', why: q.why, observe: 'Die richtige Antwort bestätigt den gelesenen Zustand und öffnet den nächsten Lernschritt.', without: 'Die Antwort wird erst nach dem zugehörigen Systemereignis angenommen. Du kannst einen Fehler ohne Neustart korrigieren.' });
  const arm = { id: 'arm', title: 'Bekannte Waffenübung freigeben', detail: 'Nach der EW-Prüfung MASTER ARM auf ARM stellen.', hint: 'Die Freigabe am linken unteren Panel betrifft den abschließenden Waffenablauf.', focus: 'arm' };
  const hit = { id: 'hit1', title: 'Bekannte Drohnenübung abschließen', detail: 'Die vorbereitete Waffe verwenden und den bestätigten Drohnentreffer abwarten.', hint: 'Mission 19: CAGE/UNCAGE bis IR-Kontakt halten, dann Abzug. Mission 20: Vorbereiteten AMRAAM-Track bis PITBULL unterstützen.', focus: 'trigger', why: 'Der Abschluss verbindet den neuen Selbstschutzblock mit einem bereits bekannten Waffenablauf.', observe: 'FOX TWO oder FOX THREE meldet den Start; erst TREFFER BESTÄTIGT beendet die Mission.', without: 'Ein gelesener Warnhinweis oder eine Testauslösung ist noch kein bestätigter Waffenabschluss.' };
  const open = goal('page', 'EW-Seite am rechten DDI öffnen', 'Rechts im MENU die obere Randtaste neben EW drücken (OSB 7). EW bleibt über MENU erreichbar.', 'ewPage', 'Der eingeschaltete Empfänger und seine gewählte Anzeigeseite sind getrennte Zustände.', 'Rechts erscheinen EW, ALR-67 sowie der runde Richtungsanzeigebereich.', 'Ohne geöffnete EW-Seite hast du die neue Systemanzeige noch nicht geprüft.');
  const newQ = { id: 'adv-ew-new', prompt: 'Ein neuer Sender bei RADAR OFF: Woher kommt die Meldung?', choices: ['Vom eigenen sendenden Radar', 'Vom passiven Warnempfänger', 'Von einer IR-Entfernungsmessung'], correct: 1, requires: ['ew-new'], wait: 'EW rechts öffnen, ALR-67 POWER einschalten und bei RADAR OFF auf den neuen Kontakt warten.', why: 'Der ALR-67 empfängt Radaremissionen anderer Sender. Dein eigenes Suchradar muss dafür nicht senden. Der Doppeltonton kennzeichnet hier einen neuen luftgestützten Sender.' };
  const lockQ = { id: 'adv-ew-track', prompt: 'Was meldet der jetzt wiederholte Warnton?', choices: ['Der vorbereitete Sender verfolgt dich', 'Deine eigene Rakete hat getroffen', 'Eine exakte Entfernung zum Sender'], correct: 0, requires: ['ew-track'], wait: 'Nach der ersten Antwort die vorbereitete Verfolgungswarnung im EW-Display beobachten.', why: 'Der wiederholte Ton steht hier für eine Verfolgung durch den simulierten Sender. Winkel und Prioritätsband sind keine Entfernungsskala und die Warnung allein ist keine sichere Abschussmeldung.' };
  const modeQ = { id: 'adv-ew-man', prompt: 'Was macht MAN mit einem ausgewählten Programm?', choices: ['Es wirft automatisch bei jeder Warnung aus', 'Es verändert nur die Anzeige', 'Du wählst das Programm und löst selbst aus'], correct: 2, requires: ['ew-program'], wait: 'Dispenser ON, Test abwarten, ALE-47 rechts oben auswählen, MODE auf MAN und mit STEP MAN 2 wählen.', why: 'MAN ist die manuelle Programmbedienung. Die Wahl eines Programms ist noch keine Auslösung. Das vorgegebene Programm 2 enthält im Trainer zwei Bursts mit jeweils zwei Chaff und einer Flare.' };
  const stockQ = { id: 'adv-ew-stock', prompt: 'Welcher C/F-Bestand steht jetzt auf der EW-Seite?', choices: ['Aktueller Bestand', '14 Chaff / 18 Flares', '18 Chaff / 14 Flares'], correct: 0, requires: ['ew-test'], page: 'EW', wait: 'MAN 2 mit DISPENSE AFT auslösen und seine zwei Bursts abwarten. EW rechts anzeigen und C/F ablesen.', why: 'C und F zeigen verbleibende Chaff- und Flare-Bestände. Ein vollständig ausgeführter Test mit MAN 2 verbraucht vier Chaff und zwei Flares. Ohne Auslösung darf sich der Bestand nicht verändern.' };
  const common = {
    advanced: true, ewTraining: true, kills: 1, duration: '5–8 MIN', difficulty: 'SELBSTSCHUTZ',
    briefingSources: [{ label: 'DCS-Handbuch: ALE-47 und EW-Seite', url: manual }, { label: 'Chuck: RWR-Töne', url: 'https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/606.page.html' }, { label: 'Chuck: manuelle Programmauslösung', url: 'https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/612.page.html' }],
    briefingNote: 'EW ist eine reduzierte Cockpitdarstellung mit dokumentierten Bezeichnungen; Fragen stehen als Spielhilfe in der rechten Lernspalte. Die Senderkennung 29, ihre Warnzustände und das Programm sind vorbereitete Übungsdaten. RWR-Bänder sind Prioritätsbereiche, keine Entfernungsringe. Warnstille bedeutet nicht Gefahrfreiheit. Töne werden synthetisch mit vergleichbarem Rhythmus erzeugt. Eine erfolgreiche Testauslösung garantiert keine Schutzwirkung. S/A, AUTO, Störer und die vollständige Senderbibliothek sind nicht simuliert.'
  };
  const MISSIONS = [
    { ...common, id: 'm19', number: '19', title: 'Wer beobachtet mich?', subtitle: 'ALR-67 · Passive Radarwarnung', weapon: '9M',
      intro: 'Dein Suchradar bleibt ausgeschaltet. Öffne rechts EW und schalte ALR-67 POWER ein. Ein vorbereiteter luftgestützter Sender erscheint rechts voraus mit einem Doppeltonton. Nach deiner ersten Antwort folgt eine Verfolgungswarnung mit wiederholtem Ton. Ordne beide Zustände zu. Danach endet die Warnsequenz und du schließt eine bekannte Sidewinder-Übung ab.',
      learn: ['Passiven Empfang vom eigenen Radar trennen', 'Richtung und Warnzustand lesen', 'Neuen Kontakt und Verfolgung akustisch unterscheiden'],
      briefing: [{ title: 'Was lernst du am Warnempfänger?', body: 'Der ALR-67 empfängt Radaremissionen. Er kann deshalb bei ausgeschaltetem eigenem Suchradar arbeiten. Die Richtung des Symbols bezieht sich auf den Bug; seine Lage in einem Prioritätsband liefert keine genaue Entfernung. Ausbleibende Warnungen beweisen nicht, dass die Umgebung ungefährlich ist.' }, { title: 'Welche Schritte führst du aus?', body: 'Rechts MENU und EW mit OSB 7 öffnen. Links unter dem DDI ALR-67 POWER einschalten; RADAR bleibt OFF. Du hörst einen Doppeltonton für den vorbereiteten neuen Luftsender. Antworte in der rechten Lernspalte mit A/B/C. Anschließend meldet derselbe Sender eine Verfolgung mit wiederholtem Ton. Bestätige auch diesen Unterschied. Die AIM-9M ist vorbereitet und gekühlt; zum Abschluss folgen ARM, IR-Sucherkontakt und Abzug.' }],
      debrief: 'Du hast passiven Empfang bei Radar OFF sowie neuen Kontakt und Verfolgung unterschieden. Die RWR-Warnung war eine vorbereitete Senderlage, keine eigene Radarmessung oder exakte Entfernungsangabe. Danach hast du die bekannte IR-Übung abgeschlossen.',
      questions: [newQ, lockQ], targets: [{ id: 'D01', label: 'EW-Abschlussdrohne', bearing: 0, range: 3.2, altitude: 15, hostile: true }],
      goals: [open, goal('power', 'Warnempfänger einschalten, eigenes Radar aus lassen', 'ALR-67 POWER unter dem linken DDI auf ON stellen. Der separate RADAR-Schalter bleibt OFF.', 'ewPower', 'Passiver Empfang benötigt kein eigenes ausgesendetes Radar.', 'EW zeigt ALR-67 RCV, während das Suchradar OFF bleibt.', 'Ein ausgeschalteter Warnempfänger kann die vorbereitete Sendersequenz nicht anzeigen.'), questionGoal(newQ), questionGoal(lockQ), arm, hit]
    },
    { ...common, id: 'm20', number: '20', title: 'Vorbereitet statt überrascht', subtitle: 'ALE-47 · Bereitschaft, Programm und Bestand', weapon: 'AB',
      intro: 'Prüfe den Dispenser auf der EW-Seite, wähle MAN 2 und löse ein vorbereitetes Testprogramm aus. Vergleiche den Bestand vor und nach den beiden Bursts. Erst dann folgt eine bekannte AMRAAM-Übung. Eine Testauslösung ist kein Nachweis, dass eine echte Bedrohung abgewehrt wurde.',
      learn: ['OFF, Selbsttest, STBY und MAN unterscheiden', 'Programmwahl von Auslösung trennen', 'Verbleibenden Chaff-/Flare-Bestand prüfen'],
      briefing: [{ title: 'Was bereitest du vor?', body: 'DISPENSER ON startet den modellierten Selbsttest: SF TEST für fünf Sekunden, danach PBIT GO für zehn Sekunden und anschließend STBY. Nach der Bereitschaft wählst du ALE-47 rechts oben am DDI, MODE und MAN. STEP wechselt durch sechs vorbereitete manuelle Programme. Für diese Übung benötigst du MAN 2.' }, { title: 'Was löst den Test aus?', body: 'DISPENSE AFT am virtuellen HOTAS beziehungsweise D löst das ausgewählte manuelle Programm aus. FWD beziehungsweise F verwendet im Modell das vorbereitete Programm 5. Für MAN 2 werden zwei Bursts mit je zwei Chaff und einer Flare ausgegeben. Von C 14 / F 18 verbleibt nach genau einem Test C 10 / F 16. Lies danach die tatsächlichen Werte auf EW und antworte in der rechten Lernspalte. Nach erfolgreicher Prüfung wird ein bekannter AMRAAM-Track vorbereitet; ARM und Abzug bleiben deine Aufgabe.' }],
      debrief: 'Du hast Bereitschaft, manuelle Programmwahl, tatsächliche Auslösung und Bestandsänderung getrennt geprüft. Das Testprogramm wurde vollständig ausgeführt; die Menge ist ein frei gewählter Übungswert. Die anschließende bekannte Waffenübung endet mit einem bestätigten Drohnentreffer.',
      questions: [modeQ, stockQ], targets: [{ id: 'D01', label: 'Selbstschutz-Abschlussdrohne', bearing: -8, range: 26, altitude: 20, hostile: true }],
      goals: [open,
        goal('ready', 'Dispenser einschalten und Selbsttest abwarten', 'DISPENSER auf ON stellen. Warte auf SF TEST, PBIT GO und STBY; der Test läuft nur bei ON.', 'ewDispenser', 'Eingeschaltet bedeutet noch nicht einsatzbereit.', 'Die Statusfolge endet in STBY; ohne Betätigung bleiben die Bestände gleich.', 'In OFF und während des Selbsttests kann kein manuelles Programm ausgelöst werden.'),
        goal('selected', 'ALE-47 auf der EW-Seite auswählen', 'Nach dem Test die obere Randtaste neben ALE-47 drücken (OSB 10). Die Bezeichnung wird eingerahmt.', 'ewSelect', 'Die Auswahl öffnet die zugehörigen Programmfunktionen.', 'ALE-47 ist eingerahmt; MODE wird bedienbar.', 'Ohne Auswahl ist die manuelle Programmbedienung auf dieser reduzierten Seite nicht geöffnet.'),
        goal('manual', 'Manuellen Modus wählen', 'Mit MODE am rechten unteren Rand (OSB 15) von STBY auf MAN wechseln.', 'ewMode', 'Der Modus legt fest, wer die Programmauslösung veranlasst.', 'ALE-47 zeigt MAN und die gewählte Programmnummer.', 'STBY ist bereitgehaltene Versorgung, aber noch keine manuelle Programmausführung.'),
        goal('program', 'Vorbereitetes Programm MAN 2 wählen', 'STEP links unten am EW-Display (OSB 1) drücken, bis ALE-47 MAN 2 angezeigt wird.', 'ewProgram', 'Programmnummer und Bestand müssen vor der Testauslösung bewusst geprüft werden.', 'MAN 2 ist ausgewählt. Die rechte Lernspalte beschreibt die vorbereitete Testmenge.', 'Ein anderes Programm kann gültig auslösen, erfüllt aber nicht den vorgesehenen Vergleich.'),
        questionGoal(modeQ),
        goal('test', 'MAN 2 mit DISPENSE AFT vollständig ausführen', 'DISPENSE AFT am rechten HOTAS-Feld oder D drücken. Warte die zwei Bursts ab. C und F werden beim Auswurf kurz eingerahmt.', 'ewDispense', 'Eine Programmauswahl allein verbraucht noch keinen Täuschkörper.', 'Nach einem vollständigen Test sinkt C um vier und F um zwei. Das System meldet TESTPROGRAMM BEENDET.', 'Ohne Auslösung beziehungsweise bei zu geringem Bestand findet der vorgesehene Test nicht statt.'),
        questionGoal(stockQ), arm, hit]
    }
  ];
  function initialize(s, m) {
    if (!m.ewTraining) return;
    s.ew = { rwrPower: s.missionId === 'm20', dispenser: 'OFF', boot: 0, ready: false, mode: 'STBY', selected: false, program: 1,
      stock: { chaff: 14, flare: 18 }, execution: null, flashUntil: 0, met: {},
      stage: 0, stageAge: 0, toneBorn: -100, emitter: null, closureReleased: false, completedPrograms: [] };
    s.radar = 'OFF'; s.track = null; s.focus = null; s.rightPage = 'MENU'; s.range = 40;
  }
  const hasPage = s => ['left', 'right', 'ampcd'].some(side => s[side + 'Page'] === 'EW');
  const bootStatus = e => e.dispenser === 'OFF' ? 'OFF' : e.dispenser === 'BYPASS' ? 'BYPASS' : e.boot < 5 ? 'SF TEST' : e.boot < 15 ? 'PBIT GO' : e.mode === 'MAN' ? 'MAN ' + e.program : 'STBY';
  function update(s, H, announce) {
    const e = s.ew;
    if (!e || s.phase !== 'running' || s.paused) return;
    const mark = (id, yes) => { if (yes) e.met['ew-' + id] = true; };
    mark('page', hasPage(s)); mark('power', hasPage(s) && e.rwrPower && s.radar === 'OFF');
    mark('new', hasPage(s) && e.rwrPower && s.radar === 'OFF' && e.stage === 1);
    mark('track', hasPage(s) && e.rwrPower && s.radar === 'OFF' && e.stage === 2);
    mark('ready', e.dispenser === 'ON' && e.ready);
    mark('selected', e.ready && e.selected); mark('manual', e.ready && e.mode === 'MAN');
    mark('program', e.ready && e.mode === 'MAN' && e.program === 2 && e.selected);
    if (s.missionId === 'm20' && !e.closureReleased && H.goals(s).filter(g => /^(?:ew-|adv-)/.test(g.id)).every(g => g.done)) {
      e.closureReleased = true; s.radar = 'OPR'; s.rightPage = 'RADAR'; s.focus = 'right'; s.track = 'D01'; s.milestones.track = true;
      announce('Selbstschutzprüfung abgeschlossen. Bekannter AMRAAM-Track D01 vorbereitet. Jetzt ARM setzen, feuern und bis PITBULL unterstützen.', 'info', { speaker: 'RANGE CONTROL', text: 'Countermeasure test complete. Proceed with the prepared drone exercise.', translation: 'Gegenmaßnahmentest abgeschlossen. Bekannte Drohnenübung übernehmen.' });
    }
  }
  function tick(s, delta, H, announce) {
    const e = s.ew; if (!e) return;
    if (e.dispenser === 'ON') {
      const before = e.boot; e.boot = Math.min(15, e.boot + delta); e.ready = e.boot >= 15;
      if (before < 15 && e.ready) announce('ALE-47: Selbsttest abgeschlossen. STBY. Jetzt ALE-47 auswählen und MODE auf MAN stellen.');
    }
    if (e.rwrPower) {
      e.stageAge += delta;
      if (e.stage === 0 && e.stageAge >= 1.5) {
        e.stage = 1; e.stageAge = 0; e.toneBorn = s.elapsed;
        e.emitter = { code: '29', bearing: 35, state: 'SEARCH' };
        announce('ALR-67: Neuer vorbereiteter Luftsender rechts voraus. Doppeltonton. Eigenes Radar ist dafür nicht erforderlich.', 'ew-new');
      }
      if (s.missionId === 'm19' && e.stage === 1 && s.advanced.met['adv-ew-new'] && e.stageAge >= .6) {
        e.stage = 2; e.stageAge = 0; e.toneBorn = s.elapsed; e.emitter.state = 'TRACK';
        announce('ALR-67: Vorbereiteter Sender verfolgt dich. Wiederholter Warnton; dies ist keine Entfernungsangabe.', 'ew-track');
      }
      if (s.missionId === 'm19' && e.stage === 2 && s.advanced.met['adv-ew-track']) {
        e.stage = 3; e.emitter = null;
        announce('EW-Warnsequenz beendet. Radar bleibt OFF. AIM-9M ist vorbereitet: ARM, IR-Sucherkontakt und Abzug.', 'info', { speaker: 'RANGE CONTROL', text: 'Warning exercise complete. Proceed with the Sidewinder exercise.', translation: 'Warnübung abgeschlossen. Bekannte Sidewinder-Übung übernehmen.' });
      }
    }
    if (e.execution) {
      const run = e.execution; run.age += delta;
      while (e.execution && run.bursts < run.profile.repeats && run.age + 1e-8 >= run.next) {
        e.stock.chaff -= run.profile.chaff; e.stock.flare -= run.profile.flare; e.flashUntil = s.elapsed + .4;
        run.bursts++; run.next = run.bursts * run.profile.interval;
        if (run.bursts === run.profile.repeats) {
          e.completedPrograms.push(run.id);
          if (run.id === 2 && run.mode === 'MAN') e.met['ew-test'] = true;
          e.execution = null;
          announce(`TESTPROGRAMM BEENDET. C ${e.stock.chaff} / F ${e.stock.flare}. Bestand auf EW prüfen.`, 'ew-dispense');
        }
      }
    }
    update(s, H, announce);
  }
  function dispatch(s, action, value, announce) {
    const e = s.ew;
    const fail = reason => ({ accepted: false, message: reason });
    if (!e) return fail('Dieses EW-Lernmodell wird in Mission 19 und 20 bedient.');
    if (action === 'ew-power') {
      e.rwrPower = !e.rwrPower; if (e.rwrPower) e.toneBorn = s.elapsed;
      return { accepted: true, message: 'ALR-67 POWER: ' + (e.rwrPower ? 'ON / RCV. Passiver Empfang.' : 'OFF. Empfänger und Warnton ausgeschaltet.') };
    }
    if (action === 'ew-dispenser') {
      if (!['OFF', 'ON', 'BYPASS'].includes(value)) return fail('Ungültige Dispenserstellung.');
      if (e.dispenser === value) return { accepted: true, message: 'DISPENSER bleibt ' + value + '.' };
      e.dispenser = value; e.boot = 0; e.ready = false; e.mode = 'STBY'; e.selected = false; e.execution = null;
      return { accepted: true, message: 'DISPENSER: ' + value + (value === 'ON' ? '. SF TEST und PBIT GO abwarten.' : value === 'BYPASS' ? '. Direkte Auslösung: FWD zwei Chaff, AFT zwei Flares.' : '. Keine weitere Ausgabe; Bestände bleiben erhalten.') };
    }
    if (action === 'ew-select') {
      if (!e.ready) return fail('Dispenser ON und vollständigen Selbsttest abwarten.');
      e.selected = !e.selected; return { accepted: true, message: 'ALE-47 ' + (e.selected ? 'ausgewählt.' : 'Auswahl aufgehoben.') };
    }
    if (action === 'ew-mode') {
      if (!e.ready || !e.selected || e.execution) return fail('ALE-47 nach Selbsttest auswählen; laufendes Programm zuerst abwarten.');
      e.mode = e.mode === 'STBY' ? 'MAN' : 'STBY'; return { accepted: true, message: 'ALE-47: ' + e.mode + '. Im Lernumfang sind MAN und STBY bedienbar.' };
    }
    if (action === 'ew-step') {
      if (!e.ready || !e.selected || e.mode !== 'MAN' || e.execution) return fail('STEP setzt ausgewähltes ALE-47 im bereiten MAN-Modus voraus.');
      e.program = e.program % 6 + 1; return { accepted: true, message: 'ALE-47 MAN ' + e.program + ': vorbereitetes Testprogramm ausgewählt, noch nicht ausgelöst.' };
    }
    if (action === 'ew-dispense') {
      if (!['AFT', 'FWD'].includes(value)) return fail('DISPENSE AFT oder FWD wählen.');
      if (e.execution) return fail('Das Testprogramm läuft bereits.');
      let profile, id, mode;
      if (e.dispenser === 'BYPASS') { profile = { chaff: value === 'FWD' ? 2 : 0, flare: value === 'AFT' ? 2 : 0, repeats: 1, interval: .6 }; id = 'BYPASS'; mode = 'BYPASS'; }
      else {
        if (e.dispenser !== 'ON' || !e.ready || e.mode !== 'MAN') return fail('Keine Ausgabe: Dispenser muss ON, Test abgeschlossen und MAN gewählt sein.');
        id = value === 'FWD' ? 5 : e.program; mode = 'MAN'; profile = { ...PROGRAMS[id - 1] };
      }
      if (e.stock.chaff < profile.chaff * profile.repeats || e.stock.flare < profile.flare * profile.repeats) return fail('Nicht genügend Bestand für das vollständige Testprogramm. Keine Ausgabe.');
      e.execution = { id, mode, profile, age: 0, next: 0, bursts: 0 };
      return { accepted: true, message: `DISPENSE ${value}: ${mode} ${id === 'BYPASS' ? '' : id} gestartet. Die Bestände sinken beim tatsächlichen Auswurf.` };
    }
    return fail('Unbekannte EW-Bedienung.');
  }
  function gate(s, H) {
    if (!s.ew) return null;
    const missing = H.goals(s).find(g => g.id.startsWith('ew-') && !g.done);
    if (missing) return missing.detail;
    if (s.missionId === 'm19' && s.radar !== 'OFF') return 'Für den passiven Vergleich in Mission 19 RADAR auf OFF lassen.';
    return null;
  }
  function audio(s) {
    const e = s.ew;
    if (!e || !e.rwrPower || !e.emitter || s.phase !== 'running' || s.paused) return { on: false, frequency: 880 };
    const age = Math.max(0, s.elapsed - e.toneBorn);
    if (e.emitter.state === 'TRACK') return { on: age % 1 < .16, frequency: 1050 };
    return { on: age < .12 || age >= .22 && age < .34, frequency: 880 };
  }
  function command(s, side, n) {
    if (!s.ew) return null;
    const page = s[side + 'Page'], e = s.ew;
    const c = (label, action, guide, enabled = true) => ({ label, action, guide, enabled });
    if (page === 'MENU' && n === 7) return { label: 'EW öffnen', action: 'page', value: { side, page: 'EW' }, guide: 'ewPage' };
    if (page !== 'EW') return null;
    if (n === 18) return { label: 'MENU', action: 'page', value: { side, page: 'MENU' } };
    if (n === 10) return c('ALE-47 auswählen', 'ew-select', 'ewSelect', e.ready);
    if (n === 15) return c('MODE: MAN / STBY', 'ew-mode', 'ewMode', e.ready && e.selected && !e.execution);
    if (n === 1) return c('STEP: nächstes manuelles Programm', 'ew-step', 'ewProgram', e.ready && e.selected && e.mode === 'MAN' && !e.execution);
    return null;
  }
  const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (x, y, value, size = 9, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" ${extra}>${esc(value)}</text>`;
  function render(s) {
    const e = s.ew, flash = e.flashUntil > s.elapsed, emitter = e.rwrPower ? e.emitter : null;
    let svg = text(58, 18, 'EW', 10, 'text-anchor="middle"') + text(58, 34, e.rwrPower ? 'ALR-67 RCV' : 'OFF', 7, 'text-anchor="middle"') + text(109, 18, 'ASPJ', 8, 'text-anchor="middle"') + text(109, 34, 'OFF', 8, 'text-anchor="middle"') + text(160, 18, 'C ' + e.stock.chaff, 10, 'text-anchor="middle"') + text(211, 18, 'F ' + e.stock.flare, 10, 'text-anchor="middle"') + text(262, 18, 'ALE-47', 9, 'text-anchor="middle"') + text(262, 35, bootStatus(e), 8, 'text-anchor="middle"');
    if (e.selected) svg += '<rect class="line" x="235" y="6" width="54" height="17"/>';
    if (flash) svg += '<rect class="line" x="137" y="5" width="47" height="18"/><rect class="line" x="188" y="5" width="47" height="18"/>';
    if (!e.rwrPower) svg += text(160, 164, 'ALR-67 OFF', 16, 'text-anchor="middle"') + text(160, 186, 'POWER AM COCKPITSCHALTER', 8, 'text-anchor="middle"');
    else {
      svg += '<circle class="line faint" cx="160" cy="170" r="91"/><circle class="line faint" cx="160" cy="170" r="59"/><circle class="line" cx="160" cy="170" r="18"/><path class="line" d="m160 160 6 15-6-3-6 3Z"/>';
      svg += text(160, 174, 'N', 8, 'text-anchor="middle"');
      if (emitter) {
        const a = emitter.bearing * Math.PI / 180, radius = emitter.state === 'TRACK' ? 55 : 82, x = 160 + Math.sin(a) * radius, y = 170 - Math.cos(a) * radius;
        svg += `<g data-ew-emitter="${esc(emitter.code)}" data-ew-state="${emitter.state}" role="img" aria-label="Vorbereiteter Sender ${esc(emitter.code)}, ${emitter.bearing} Grad rechts, ${emitter.state}">` + text(x, y, emitter.code, 13, 'text-anchor="middle"') + '</g>';
        if (emitter.state === 'TRACK') svg += `<path class="line" d="M${x - 13} ${y - 14}h26v20h-26Z"/>`;
      }
      svg += text(160, 274, emitter?.state === 'TRACK' ? 'VERFOLGUNG · WIEDERHOLTER TON' : emitter ? 'NEUER LUFTSENDER · DOPPELTON' : 'KEINE VORBEREITETE EMISSION', 7, 'text-anchor="middle"');
    }
    if (e.ready && e.selected && e.mode === 'MAN') svg += text(7, 266, 'STEP', 8);
    if (e.ready && e.selected) svg += text(313, 266, 'MODE', 8, 'text-anchor="end"');
    if (e.execution) svg += text(160, 63, `DISP ${e.execution.bursts}/${e.execution.profile.repeats}`, 10, 'text-anchor="middle"');
    return svg + text(160, 290, 'EW-LERNMODELL · BÄNDER SIND KEINE NM', 7, 'text-anchor="middle"') + text(160, 307, 'MENU', 10, 'text-anchor="middle"');
  }
  const api = { MISSIONS, PROGRAMS, initialize, update, tick, dispatch, gate, audio, command, render, hasPage, bootStatus };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HornetEW = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
