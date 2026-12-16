(function (root) {
  'use strict';
  // The former navigation block now contains only airborne combat tutorials.
  const task = (id, title, detail, focus, why, observe) => ({ id: 'adv-' + id, title, detail, hint: detail, focus, why, observe,
    without: 'Die Waffenabgabe wartet auf diese Systemaufgabe. Führe sie im Cockpit aus; eine beantwortete Frage allein genügt nicht.' });
  const make = (n, title, weapon, intro, prompt, choices, correct, why, tasks, range) => {
    const q = { id: 'adv-air-' + n, prompt, choices, correct, why };
    return {
      id: 'm' + n, number: '0' + n, title, subtitle: 'Luftkampf · Systembedienung', weapon, kills: 1,
      duration: '5–8 MIN', difficulty: 'LUFTKAMPF', advanced: true, intro,
      learn: [title, 'Systemzustände im Cockpit prüfen', 'Bestätigten Luftzielabschuss erreichen'],
      briefing: [{ title: 'Deine Systemaufgabe', body: intro },
        { title: 'Bedienung und Abschluss', body: 'Du beginnst bereits in der Luft. Der virtuelle Pilot hält die Fluglage. Fragen beantwortest du rechts neben dem Cockpit. Displayseiten wählst du mit Randtasten, Radarziele mit SCS RIGHT, TDC-Pfeilen und TDC DEPRESS / Enter. Erst der bestätigte Abschuss von D01 beendet die Mission.' }],
      briefingNote: 'Fragen rechts sind eine Spielhilfe. Sensorraum, Flugzeiten und Waffenwerte sind vereinfachte Szenariowerte. Du bedienst ausschließlich Luftkampf-Systeme; es gibt keine Start-, Lande- oder Navigationsaufgabe.',
      debrief: 'Du hast die Systemaufgabe ausgeführt und den Luftkampfablauf mit einem bestätigten Drohnenabschuss abgeschlossen.', questions: [q],
      goals: [{ id: q.id, title: prompt, detail: 'Beantworte die Systemfrage in der rechten Lernspalte.', hint: why, focus: 'advancedAnswer', why,
          observe: 'Die richtige Antwort bestätigt den Zusammenhang. Die praktische Bedienaufgabe bleibt zusätzlich erforderlich.',
          without: 'Ohne richtige Antwort bleibt die Waffenabgabe gesperrt. Du kannst eine falsche Antwort korrigieren.' }, ...tasks,
        { id: 'track', title: 'D01 mit dem TDC bestätigen', detail: 'D01 mit SCS RIGHT, TDC und Enter verfolgen. Bei der IR-Lektion ist der Radartrack vorbereitet.', hint: 'Die Cursorposition allein ist noch kein bestätigter Radartrack.', focus: 'targetSelection' },
        ...(weapon === '9M' ? [{ id: 'ir', title: 'IR-Sucherkontakt herstellen', detail: 'IR COOL einschalten und zwei Sekunden warten. CAGE/UNCAGE halten, bis ZIEL ERFASST erscheint.', hint: 'Kühlung und Sucherfreigabe sind getrennte Schritte.', focus: 'uncage' }] : []),
        { id: 'arm', title: 'Waffe bewusst freigeben', detail: 'MASTER ARM auf ARM stellen.', hint: 'Waffenwahl und Freigabe bleiben getrennt.', focus: 'arm' },
        { id: 'hit1', title: 'D01 abschießen', detail: 'Abzug betätigen und die erforderliche Radarunterstützung bis zur aktiven Phase beziehungsweise bis zum Treffer halten.', hint: 'AIM-9M braucht IR-Kontakt, AIM-7M durchgehend STT und AIM-120B Unterstützung bis PITBULL.', focus: 'trigger' }],
      targets: [{ id: 'D01', label: 'Übungsdrohne D01', bearing: weapon === '9M' ? 0 : -10, range, altitude: 20, hostile: true }]
    };
  };
  const missions = [
    make(4, 'Sensorfokus und Zielbestätigung', 'AB',
      'Übernimm das rechte Radar mit SCS RIGHT und bestätige D01 mit dem TDC. Du lernst, warum Displayfokus, Cursorposition und STT verschiedene Zustände sind. Danach folgt der AMRAAM-Abschuss.',
      'Was bewirkt SCS RIGHT in dieser Übung?', ['Es weist dem rechten Display den TDC zu', 'Es startet die Rakete', 'Es bestätigt automatisch D01'], 0,
      'SCS RIGHT setzt den Bedienfokus. Erst Cursorbewegung und TDC DEPRESS bestätigen den Kontakt; die Waffenfreigabe erfolgt separat.', [
        task('sensor-focus', 'SCS RIGHT bewusst setzen', 'Drücke R oder SCS RIGHT. Die Raute rechts zeigt den TDC-Fokus.', 'sensorFocus', 'Der TDC muss dem richtigen Display zugewiesen sein, bevor er dort einen Kontakt bestätigen kann.', 'Die Fokusraute erscheint rechts; es besteht noch kein STT-Track.'),
        task('cursor-confirm', 'D01 mit Cursor und Enter verfolgen', 'Bewege den TDC auf D01 und drücke Enter.', 'targetSelection', 'Ein Kontakt unter dem Cursor ist zunächst nur markiert. Erst das Drücken übernimmt ihn zur Verfolgung.', 'RWS wechselt zu STT und D01 wird als verfolgt angezeigt.')], 24),
    make(5, 'Radartrack lösen und wiederherstellen', '7M',
      'D01 ist anfangs in STT verfolgt. Löse den Track und übernimm dieselbe Drohne erneut aus RWS. So prüfst du den Unterschied zwischen Suche und Verfolgung vor dem Sparrow-Abschuss.',
      'Was bewirkt UNDESIGNATE hier?', ['Es schaltet die Waffen scharf', 'Es löst STT und kehrt zur Suche zurück', 'Es bestätigt einen Abschuss'], 1,
      'UNDESIGNATE löst die Verfolgung. Die Sparrow benötigt anschließend einen neu bestätigten Radartrack und fortgesetzte Unterstützung bis zum Treffer.', [
        task('released', 'STT lösen', 'Drücke U / UNDESIGNATE und prüfe RWS.', 'undesignate', 'Ein gelöster Track ist keine fortgesetzte Radarunterstützung. Die Suchanzeige macht andere Kontakte wieder sichtbar.', 'Die Anzeige wechselt von STT zurück auf RWS.'),
        task('reacquired', 'D01 erneut bestätigen', 'TDC auf D01 bewegen und Enter drücken. Nach dem Schuss STT halten.', 'targetSelection', 'Die Unterstützung muss vor dem Sparrow-Start tatsächlich wiederhergestellt werden.', 'D01 wird erneut in STT verfolgt; die Sparrow kann unterstützt werden.')], 22),
    make(6, 'IR-Kühlung und Sucherfreigabe', '9M',
      'Die Sidewinder ist ausgewählt und der Radartrack vorbereitet. Schalte die Kühlung zuerst aus und dann wieder ein. Stelle danach IR-Sucherkontakt her und schließe die Übung mit einem IR-Abschuss ab.',
      'Ersetzt ein Radartrack die IR-Sucherkühlung?', ['Ja, immer', 'Nur bei MASTER ARM', 'Nein, Radartrack und IR-Bereitschaft sind getrennt'], 2,
      'Der Radartrack liefert eine Zielinformation. Der passive IR-Sucher hat einen eigenen Bereitschafts- und Erfassungszustand; Kühlung allein startet ebenfalls keine Waffe.', [
        task('cool-off', 'IR COOL ausschalten', 'Drücke IR COOL, bis OFF angezeigt wird.', 'cool', 'Du vergleichst bewusst den unvorbereiteten Sucher mit dem anschließend gekühlten Zustand.', 'IR COOL OFF bedeutet fehlende IR-Bereitschaft; ein Radartrack allein reicht nicht.'),
        task('cool-restored', 'IR COOL einschalten und Bereitschaft abwarten', 'IR COOL erneut drücken und zwei Sekunden warten; danach CAGE/UNCAGE halten.', 'cool', 'Die Kühlzeit ist ein vereinfachter Übungswert, bleibt aber eine echte Bedingung im Trainer.', 'IR COOL meldet Bereitschaft. Erst CAGE/UNCAGE führt zusätzlich zur IR-Erfassung.')], 3.2),
    make(7, 'Waffenwahl und Freigabe trennen', 'AB',
      'Vergleiche Sparrow und AMRAAM auf STORES. Wähle zunächst die AIM-7M und danach die AIM-120B für D01. MASTER ARM bleibt eine separate Freigabe. Unterstütze die AMRAAM bis PITBULL und bestätige den Abschuss.',
      'Was bewirkt allein die Waffenwahl?', ['Sie ersetzt den Radartrack', 'Sie wählt Waffe und A/A-Modus; ARM bleibt separat', 'Sie startet bereits die Waffe'], 1,
      'Waffenwahl, Zielverfolgung und MASTER ARM sind getrennte Systemzustände. Für den AMRAAM-Abschuss müssen alle Voraussetzungen gemeinsam erfüllt sein.', [
        task('select-sparrow', 'AIM-7M auf STORES auswählen', 'Weapon Select FWD / Shift+W drücken und 7M auf STORES prüfen.', 'weapon7', 'Der Vergleich beginnt mit einer halbaktiv radargelenkten Waffe und ihrer eigenen Bestandsanzeige.', 'STORES zeigt die AIM-7M als ausgewählt; MASTER ARM bleibt zunächst SAFE.'),
        task('select-amraam', 'Zur AIM-120B wechseln', 'Weapon Select RIGHT / Shift+D drücken. Danach D01 verfolgen und separat ARM setzen.', 'weapon120', 'Der Wechsel zur aktiven Radarwaffe ändert das Lenkprinzip, ersetzt aber weder Track noch Freigabe.', 'STORES zeigt AB; nach dem Start sind ACT und PITBULL die passenden Lernanzeigen.')], 25)
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = missions;
  else root.HornetNavMissions = missions;
})(typeof globalThis !== 'undefined' ? globalThis : this);
