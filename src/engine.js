(function (root) {
  'use strict';
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const P = typeof module !== 'undefined' && module.exports ? require('./flight.js') : root.HornetFlight;
  const HUD = typeof module !== 'undefined' && module.exports ? require('./hud.js') : root.HornetHUD;
  const navigationMissions = typeof module !== 'undefined' && module.exports ? require('./nav-missions.js') : root.HornetNavMissions;
  const ADV = typeof module !== 'undefined' && module.exports ? require('./advanced-missions.js') : root.HornetAdvanced;
  const EW = typeof module !== 'undefined' && module.exports ? require('./ew.js') : root.HornetEW;
  const WEAPONS = {
    '9M': { name: 'AIM-9M', call: 'FOX TWO', guidance: 'IR', flight: 5, activeAt: 0 },
    '7M': { name: 'AIM-7M', call: 'FOX ONE', guidance: 'SARH', flight: 9, activeAt: 9 },
    'AB': { name: 'AIM-120B', call: 'FOX THREE', guidance: 'ARH', flight: 10, activeAt: 4 }
  };
  // Authored exercise values in NM. These are not real missile performance data.
  const RANGE_PRESETS = {
    '9M': { rmin: .6, rne: 2.8, rmax: 6, closure: .12 },
    '7M': { rmin: 1, rne: 21, rmax: 32, closure: .28 },
    'AB': { rmin: 1.2, rne: 28, rmax: 42, closure: .28 }
  };
  // Distances, flight times, acquisition and hit conditions are scenario parameters,
  // not a model of real weapon performance. Only the documented UI subset is represented.
  const MISSIONS = [
    {
      id: 'm1', number: '01', title: 'Der erste Abschuss', subtitle: 'AIM-9M · Infrarotsucher', weapon: '9M', duration: '4–6 MIN', difficulty: 'GEFÜHRT', kills: 1,
      intro: 'Eine unbemannte Übungsdrohne fliegt voraus. Dein virtueller Pilot hält sie im Blickfeld. Lerne die Waffenanzeige und den Infrarotsucher kennen. Rechts zeigt eine schematische Lernansicht Ziel, Sucherkontakt und Flugkörper – auch bei ausgeschaltetem Radar.',
      learn: ['STORES-Anzeige lesen', 'Sidewinder auswählen', 'IR-Kühlung und Sucher verstehen'],
      briefing: [
        { title: 'Was ist die Sidewinder?', body: 'Du verwendest die AIM-9M Sidewinder, eine Luft-Luft-Lenkwaffe für kurze Entfernungen. Ihr passiver Infrarotsuchkopf empfängt Wärmestrahlung des Ziels. Zur Lenkung sendet er keine Radarwellen aus und benötigt nach dem Start keine dauernde Radarbeleuchtung durch dein Flugzeug. Ein Flugzeugradar kann trotzdem Zielinformationen liefern. Die hier verwendete M ist eine andere Variante als die neuere AIM-9X.' },
        { title: 'Warum IR COOL?', body: 'Gekühlt wird der Infrarotdetektor im Suchkopf. Dadurch sinkt sein Eigenrauschen und er kann schwache Zielsignale besser vom Hintergrund unterscheiden. Du lernst den Unterschied zwischen einer ausgewählten Waffe und einem vorbereiteten Sucher. IR COOL auf NORM startet hier die Vorbereitung; die zwei Sekunden Wartezeit sind eine Spielvereinfachung.' },
        { title: 'Was bewirkst du mit den Tasten?', body: 'STORES zeigt die Beladung; Weapon Select wählt die AIM-9M. MASTER ARM gibt die Waffe frei. CAGE bindet den Sucher an eine Blickrichtung; UNCAGE gibt ihn zum Verfolgen einer Wärmequelle frei. Im Trainer hältst du C oder die Cockpittaste bis ZIEL ERFASST. Sucherton und HUD-Markierung bestätigen den Kontakt. Erst der Abzug startet den Flugkörper; der Funkspruch dazu lautet FOX TWO.' },
        { title: 'Wie weit reicht sie?', body: 'NAVAIR veröffentlicht für die AIM-9M eine grobe Angabe von 10–18 miles. Die Quelle schreibt „miles“; das darfst du nicht einfach mit einer Cockpitangabe in NM gleichsetzen. Es ist keine feste Abschussdistanz. Die nutzbare Entfernung hängt unter anderem von Höhe, Geschwindigkeit und Zielbewegung ab. Du lernst deshalb, eine allgemeine Reichweitenangabe von den für einen konkreten Zieltrack berechneten Grenzen zu unterscheiden.' },
        { title: 'Gibt es eine No-Escape-Anzeige?', body: 'Ja. Das DCS-Hornet-Handbuch beschreibt bei Radaraufschaltung auf ein AIM-9-Ziel den NIRD/ASE-Kreis im HUD mit Reichweitenmarkierungen. Im berechneten RNE-Bereich blinkt SHOOT. RNE ist eine Modellvorhersage zur Erreichbarkeit bei einem abdrehenden Ziel, keine Treffergarantie. Ein IR-Sucherton allein liefert keine Zielentfernung.' }
      ],
      briefingTerms: [
        { term: 'RMIN', meaning: 'Berechnete Mindestabschussentfernung.' },
        { term: 'RMAX', meaning: 'Berechnete maximale Abschussentfernung für den aktuellen Zieltrack.' },
        { term: 'RNE / No Escape Range', meaning: 'Bereich, in dem das Ziel nach den Rechenannahmen auch beim Abdrehen um 180° noch erreichbar bleibt.' }
      ],
      briefingNote: 'In dieser Mission: Radar ist nicht erforderlich. Nach IR-Sucherkontakt zeigt das HUD einen schematischen NIRD mit vorgegebenen RMIN-, RNE- und RMAX-Werten. Die Entfernung kommt hier aus dem Übungsszenario, nicht aus dem IR-Sucher. Innerhalb des Abschussbereichs erscheint bei Bereitschaft SHOOT; innerhalb RNE blinkt es. Warte kurz, um den Übergang zu beobachten. Reichweitengrenzen, Annäherung, Flugzeit und Treffer sind geskriptet.',
      briefingSources: [
        { label: 'NAVAIR: AIM-9M', url: 'https://www.navair.navy.mil/product/AIM-9M-Sidewinder' },
        { label: 'Chuck: Kühlung und Sucher', url: 'https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/580.page.html' },
        { label: 'DCS-Handbuch: AIM-9 HUD, S. 280–281', url: 'https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf#page=280' }
      ],
      debrief: 'Du hast eine Infrarotwaffe bedient: FOX TWO. Die AIM-9 hat keinen Pitbull-Zustand; der Begriff gehört zur aktiven Radarlenkung, etwa der AIM-120. Ihr Ziel kann dennoch vom Flugzeugradar angezeigt werden. Die Lernansicht ist kein Radarbild.',
      targets: [{ id: 'D01', label: 'Drohne 01', bearing: 0, range: 3.2, altitude: 15, hostile: true }],
      goals: [
        { id: 'stores', title: 'Waffenübersicht öffnen', detail: 'Rufe STORES am linken Display auf.', hint: 'Drücke die Randtaste neben STORES im TAC-Menü des linken DDI.', focus: 'stores' },
        { id: 'weapon', title: 'Sidewinder auswählen', detail: 'Wähle die AIM-9M über Weapon Select.', hint: 'Weapon Select DOWN wählt die Sidewinder. A/A wird automatisch gesetzt.', focus: 'weapon9' },
        { id: 'cool', title: 'Infrarotsucher kühlen', detail: 'Stelle IR COOL auf NORM.', hint: 'IR COOL befindet sich unterhalb der Displays. Die simulierte Kühlung benötigt zwei Sekunden.', focus: 'cool' },
        { id: 'arm', title: 'Waffe freigeben', detail: 'Stelle MASTER ARM auf ARM.', hint: 'Der Schalter links unter dem Display steht noch auf SAFE. Wähle ARM.', focus: 'arm' },
        { id: 'ir', title: 'Sucherkontakt herstellen', detail: 'Halte CAGE/UNCAGE bis zum Sucherton.', hint: 'Halte CAGE/UNCAGE oder die Taste C ungefähr eine Sekunde. Nach Loslassen bleibt der Übungssucher auf dem Ziel.', focus: 'uncage' },
        { id: 'hit1', title: 'Übungsdrohne abschießen', detail: 'Betätige den Abzug und beobachte den Treffer.', hint: 'Wenn der HUD-Hinweis SHOOT erscheint, drücke den roten Abzug oder die Leertaste.', focus: 'trigger' }
      ]
    },
    {
      id: 'm2', number: '02', title: 'Kontakt halten', subtitle: 'AIM-7M · Halbaktive Radarlenkung', weapon: '7M', duration: '6–8 MIN', difficulty: 'AUFBAU', kills: 1,
      intro: 'Eine Übungsdrohne befindet sich außerhalb der anfänglichen Radarskala. Baue einen Radarkontakt auf und halte ihn bis zum Treffer. Neu: Die Sparrow benötigt in dieser Übung durchgehend deine Radarunterstützung.',
      learn: ['Radar einschalten und skalieren', 'Sensorfokus und TDC verwenden', 'Verfolgung bis zum Treffer halten'],
      briefing: [
        { title: 'Wofür braucht die Sparrow dein Radar?', body: 'Die AIM-7M Sparrow ist halbaktiv radargelenkt. Ihr Suchkopf nutzt Radarenergie deines Flugzeugs, die vom Ziel reflektiert wird. Anders als bei der Sidewinder reicht der Sucherkontakt vor dem Start hier nicht: Im Trainer müssen Radar und STT-Verfolgung bis zum Treffer erhalten bleiben. Du lernst, warum die Sensorarbeit nach dem Abzug weitergeht.' },
        { title: 'Einschalten, anzeigen, bedienen: drei Schritte', body: 'RADAR auf OPR betreibt den Sensor; RDR ATTK öffnet sein Bild. Die Radarskala legt den dargestellten Entfernungsbereich fest. SCS RIGHT weist dem rechten DDI den Bedienfokus zu; die Raute bestätigt ihn. Du lernst, diese Zustände getrennt zu prüfen.' },
        { title: 'Markieren ist noch keine Verfolgung', body: 'Mit den Pfeiltasten oder dem virtuellen TDC-Steuerkreuz bewegst du den Cursor zum Radarstrich. TDC DEPRESS, hier Kontakt verfolgen oder Enter, bestätigt ihn und startet die vereinfachte STT-Verfolgung. Erst danach folgen Freigabe und Schuss. FOX ONE bezeichnet den Sparrow-Abschuss. Der Lernnachweis ist ein Treffer mit durchgehend gehaltener Radarunterstützung.' }
      ],
      briefingNote: 'Der Trainer prüft Radarunterstützung als Spielregel. Nach der Aufschaltung zeigen HUD und Radar vorgegebene RMIN-, RNE- und RMAX-Grenzen. Die Übungsannäherung bewegt die Zielentfernung langsam nach innen. SHOOT leuchtet im Abschussbereich und blinkt innerhalb RNE, wenn alle Bedienbedingungen erfüllt sind. Warten auf RNE ist optional. Die Werte stammen aus dem Szenario; sie bilden keine reale Waffenleistung ab.',
      debrief: 'Du hast den Kontakt mit einer halbaktiv radargelenkten Waffe verfolgt. Eine gelöste Radarverfolgung hätte den Übungsschuss scheitern lassen.',
      targets: [{ id: 'D01', label: 'Drohne 01', bearing: -12, range: 23, altitude: 18, hostile: true }],
      goals: [
        { id: 'stores', title: 'Beladung prüfen', detail: 'Öffne links die STORES-Seite.', hint: 'Im TAC-Menü des linken DDI liegt STORES an der oberen Randtaste.', focus: 'stores' },
        { id: 'weapon', title: 'Sparrow auswählen', detail: 'Wähle AIM-7M mit Weapon Select FWD.', hint: 'Die obere Weapon-Select-Taste wählt die Sparrow. MASTER ARM wird separat gesetzt.', focus: 'weapon7' },
        { id: 'radar', title: 'Radarbild aufbauen', detail: 'RADAR auf OPR; rechts RDR ATTK öffnen.', hint: 'Stelle RADAR auf OPR und öffne rechts im TAC-Menü RDR ATTK.', focus: 'radar' },
        { id: 'scale', title: 'Radarskala vergrößern', detail: 'Erhöhe die Skala auf mindestens 40 NM.', hint: 'Drücke am rechten Display die obere rechte Randtaste neben dem Pfeil nach oben, bis die Skala 40 anzeigt. Dieser Schritt verändert nur den dargestellten Entfernungsbereich.', focus: 'range' },
        { id: 'focus', title: 'Rechtes Display zum Bedienen wählen', detail: 'Drücke R oder die Taste „SCS RIGHT – Rechtes Display bedienen“ unter den Displays. Oben rechts erscheint eine Raute.', hint: 'SCS = Sensor Control Switch. In dieser Übung weist SCS RIGHT den Sensorcursor (TDC) dem rechten Display zu. Die große Taste steht unter den Displays im Feld SENSOR CONTROL. Drücke sie oder R. Die Raute rechts oben bestätigt den Fokus; ein Ziel wird dadurch noch nicht erfasst.', focus: 'sensorFocus' },
        { id: 'track', title: 'Übungsziel auswählen und verfolgen', detail: 'Bewege den TDC-Cursor mit Pfeiltasten oder dem Steuerkreuz im Feld SENSOR CONTROL auf D01. Drücke danach „Kontakt verfolgen“ oder Enter.', hint: 'Zuerst den TDC-Cursor mit Pfeiltasten oder dem Steuerkreuz auf D01 bewegen. Danach bestätigen: die große Taste „Kontakt verfolgen“ oder Enter drücken. TDC DEPRESS heißt „Sensorcursor drücken“ und bestätigt in dieser Übung den Kontakt unter dem Cursor. Erst danach wird er mit STT verfolgt.', focus: 'targetSelection' },
        { id: 'arm', title: 'Waffe freigeben', detail: 'MASTER ARM auf ARM stellen.', hint: 'Wähle ARM am Schalter links unten. Eine fehlende Freigabe wird beim Abzug erklärt.', focus: 'arm' },
        { id: 'hit1', title: 'Abschuss mit Radarunterstützung', detail: 'Feuern; STT-Verfolgung bis zum Treffer halten.', hint: 'Betätige den Abzug. Lasse Radar und Verfolgung bis zum Treffer aktiv. Ein verfehlter Schuss kann wiederholt werden.', focus: 'trigger' }
      ]
    },
    {
      id: 'm3', number: '03', title: 'Zwei Ziele, ein Ablauf', subtitle: 'AIM-120B · Aktive Radarlenkung', weapon: 'AB', duration: '8–10 MIN', difficulty: 'KOMBINATION', kills: 2,
      intro: 'Zwei markierte Übungsdrohnen und ein verbündetes Begleitflugzeug befinden sich voraus. Verbinde die bisherigen Schritte. Warte nach dem ersten Schuss auf den aktiven Radarsucher (PITBULL), bevor du zum zweiten Ziel wechselst. Die Lernansicht zeigt den Flugkörper weiter, auch wenn du die Verfolgung löst.',
      learn: ['AMRAAM-Anzeige kennenlernen', 'Aktive Sucherphase unterscheiden', 'Zielwechsel und zwei Abschüsse verbinden'],
      briefing: [
        { title: 'Was macht die AMRAAM anders?', body: 'Die AIM-120B AMRAAM besitzt einen eigenen aktiven Radarsucher für die Endphase. Vor dieser Phase unterstützt das Flugzeug den Angriff mit Zielinformationen. Du lernst den Unterschied zur AIM-7M: Radarunterstützung endet nicht schon automatisch mit dem Schuss, muss im vereinfachten Ablauf aber auch nicht bis zum Treffer dauern.' },
        { title: 'FOX THREE und PITBULL unterscheiden', body: 'FOX THREE meldet den Start einer aktiv radargelenkten Waffe. PITBULL meldet hier den Übergang zum aktiven Sucher. Der Start allein ist deshalb noch keine Freigabe zum Zielwechsel. Beobachte die Lernansicht, bis PITBULL / SUCHER AKTIV erscheint.' },
        { title: 'Woran erkennst du, dass du es verstanden hast?', body: 'Du bestätigst einen Kontakt, hältst seine Verfolgung bis zur aktiven Phase, löst sie anschließend mit UNDESIGNATE und bestätigst die zweite Drohne. Zwei Übungstreffer schließen den Ablauf ab. Das Begleitflugzeug bleibt unbeschädigt; seine Freundkennung stammt aus dem Szenario.' }
      ],
      briefingNote: 'Der Übergang zum aktiven Sucher erfolgt nach einem festen Szenariowert. RMIN, RNE und RMAX sind ebenfalls vorbereitete Szenariowerte; die Entfernungsmarke bewegt sich nach der Aufschaltung. Die Reichweitenanzeigen beziehen sich nach dem Zielwechsel auf den neuen Kontakt. Ein blinkendes SHOOT bestätigt RNE und Bereitschaft, ersetzt aber nicht die Unterstützung bis PITBULL. Datenlink und Flugkörperphysik bleiben vereinfacht.',
      debrief: 'Du hast zwei Übungsziele bekämpft und die aktive Sucherphase genutzt. Die Freundmarkierung kam aus dem Szenario; ein ausbleibendes IFF-Signal würde allein keine Feindidentifikation erlauben.',
      targets: [
        { id: 'D01', label: 'Drohne 01', bearing: -17, range: 26, altitude: 20, hostile: true },
        { id: 'D02', label: 'Drohne 02', bearing: 21, range: 31, altitude: 21, hostile: true },
        { id: 'F01', label: 'Begleitflugzeug', bearing: 3, range: 18, altitude: 20, hostile: false }
      ],
      goals: [
        { id: 'stores', title: 'Waffenübersicht prüfen', detail: 'Öffne STORES und prüfe die AMRAAM-Beladung.', hint: 'STORES findest du im linken TAC-Menü. AB ist die Anzeige für die AIM-120B.', focus: 'stores' },
        { id: 'weapon', title: 'AMRAAM auswählen', detail: 'Wähle Weapon Select RIGHT.', hint: 'Die rechte Weapon-Select-Taste wählt AIM-120B (AB).', focus: 'weapon120' },
        { id: 'radar', title: 'Radarbild aufbauen', detail: 'RADAR auf OPR; rechts RDR ATTK öffnen.', hint: 'Stelle RADAR auf OPR und öffne rechts im TAC-Menü RDR ATTK.', focus: 'radar' },
        { id: 'scale', title: 'Radarskala vergrößern', detail: 'Erhöhe die Skala auf mindestens 40 NM.', hint: 'Die obere rechte Randtaste neben dem Pfeil nach oben erhöht die Skala. Wähle mindestens 40 NM.', focus: 'range' },
        { id: 'focus', title: 'Rechtes Display zum Bedienen wählen', detail: 'Drücke R oder „SCS RIGHT – Rechtes Display bedienen“. Prüfe die Raute rechts oben.', hint: 'Die große SCS-RIGHT-Taste steht unter den Displays im Feld SENSOR CONTROL. Sie weist dem rechten Display den TDC-Cursor zu. Drücke sie oder R; die Raute rechts oben bestätigt den Fokus.', focus: 'sensorFocus' },
        { id: 'track', title: 'Erste Übungsdrohne auswählen', detail: 'Bewege den TDC-Cursor mit Pfeiltasten oder dem Steuerkreuz auf D01 oder D02. Bestätige mit „Kontakt verfolgen“ oder Enter. Dann erscheint „Wird verfolgt · STT“.', hint: 'Bewege den TDC-Cursor auf den Radarstrich. Mit dem Steuerkreuz geht das auch per Maus, ohne die Bildfläche zu berühren. Die Cursorposition allein startet noch keine Verfolgung. „Kontakt verfolgen“ (TDC DEPRESS / Enter) bestätigt die Auswahl und startet hier die Radarverfolgung. D01 und D02 sind Übungsziele, F01 ist verbündet.', focus: 'targetSelection' },
        { id: 'arm', title: 'Waffe freigeben', detail: 'MASTER ARM auf ARM stellen.', hint: 'Die Freigabe bleibt ein eigener Schritt, auch wenn bereits ein Kontakt verfolgt wird.', focus: 'arm' },
        { id: 'active', title: 'Ersten Schuss begleiten', detail: 'Feuern und auf PITBULL · SUCHER AKTIV warten.', hint: 'Halte den Kontakt, bis die Lernansicht PITBULL · SUCHER AKTIV zeigt und der Funkspruch „Pitbull“ erscheint. Der Flugkörper nutzt dann im Spiel seinen eigenen Radarsucher. Die Zeit dafür ist ein vereinfachter Szenariowert. RNE und PITBULL sind verschiedene Zustände: Ein blinkendes SHOOT vor dem Start ersetzt die Unterstützung bis PITBULL nicht.', focus: 'trigger' },
        { id: 'second', title: 'Zweites Ziel übernehmen', detail: 'Nach PITBULL „Verfolgung lösen“ drücken. TDC zur anderen Drohne bewegen und mit „Kontakt verfolgen“ bestätigen.', hint: '„Verfolgung lösen“ (UNDESIGNATE / U) kehrt zur Kontaktsuche zurück. Dann den TDC im rechten Radarbild auf die andere Drohne bewegen und „Kontakt verfolgen“ oder Enter drücken. Das Markieren und das Bestätigen bleiben zwei getrennte Schritte.', focus: 'targetSelection' },
        { id: 'hit2', title: 'Beide Drohnen abschießen', detail: 'Zweiten Schuss begleiten; zwei Treffer erreichen.', hint: 'Schieße auf die zweite Drohne. Die Mission endet nach zwei bestätigten Übungstreffern.', focus: 'trigger' }
      ]
    }
  ];
  MISSIONS.push(...navigationMissions);
  MISSIONS.push(...HUD.MISSIONS);
  MISSIONS.push(...ADV.createMissions(MISSIONS));
  MISSIONS.push(...EW.MISSIONS);
  const LESSONS = {
    stores: {
      why: 'Die Waffenübersicht zeigt dir, welche Beladung verfügbar ist und welcher Zustand angezeigt wird. So kannst du eine Auswahl bewusst prüfen.',
      observe: 'STORES zeigt die schematische Beladung. Nach einer Auswahl erscheint der zugehörige Waffencode als ausgewählt.',
      without: 'Im Trainer bleibt der Schuss bis zum ersten Öffnen dieser Seite gesperrt. Diese zusätzliche Lernregel soll dich zum Prüfen der Anzeige anleiten.'
    },
    weapon: {
      why: 'Die Waffenwahl bestimmt, welches System du bedienst und welche Anzeigen dazugehören. Ein Infrarotsucher und eine Radarwaffe brauchen unterschiedliche Informationen.',
      observe: 'Der gewählte Code wird hervorgehoben. Der Master Mode wechselt in dieser Übung automatisch auf A/A.',
      without: 'Der Trainer kann keinen Schuss ohne passende Waffenwahl ausführen. Eine falsche Auswahl wird mit dem Namen des hier geübten Systems erklärt.'
    },
    cool: {
      why: 'Die Kühlung verbessert die Empfindlichkeit des Infrarotsuchers und vermindert störendes Hintergrundrauschen. Deshalb ist die Sucherbereitschaft ein eigener Zustand.',
      observe: 'IR COOL wechselt von OFF über KÜHLT zu NORM. Die Lernansicht zeigt anschließend einen bereiten Sucher.',
      without: 'Im aktuellen Trainer erfasst ein ungekählter Sucher kein Übungsziel. Die zwei Sekunden Wartezeit sind ein vereinfachter Spielwert, keine reale Zeitangabe.'
    },
    arm: {
      why: 'Waffenwahl und Freigabe erfüllen unterschiedliche Aufgaben. Du kannst ein System auswählen und seine Anzeigen prüfen, während die Auslösung weiterhin gesperrt bleibt.',
      observe: 'MASTER ARM zeigt ARM. Ob der Abzug insgesamt bereit ist, hängt außerdem vom gewählten System und dem erfassten Übungsziel ab.',
      without: 'SAFE oder SIM erzeugen in diesem Spiel keinen Abschuss. Der Trainer nennt beim Abzug die noch fehlende Bedingung.'
    },
    ir: {
        why: 'CAGE bindet den IR-Sucher an eine vorgegebene Blickrichtung, hier nach vorn. UNCAGE gibt ihn frei, damit er einer Wärmequelle folgen kann. Halte hier C oder die Cockpittaste IR-Sucher freigeben etwa eine Sekunde. Die Waffenauswahl allein bestätigt noch keinen Sucherkontakt.',
      observe: 'Die Lernansicht meldet ZIEL ERFASST, der Sucherton ändert sich und im HUD erscheint eine Zielmarkierung.',
      without: 'Ohne Sucherkontakt bleibt der Übungsschuss gesperrt. Halteverhalten und Erfassungszeit sind hier vereinfacht; die Lernansicht ist kein Radarbild.'
    },
    radar: {
      why: 'Ein eingeschalteter Sensor und eine geöffnete Anzeigeseite sind zwei verschiedene Dinge. Du brauchst hier sowohl den laufenden Radarbetrieb als auch die passende Darstellung.',
      observe: 'RADAR steht auf OPR. Das rechte Display zeigt RDR ATTK mit Raster und Skala anstelle des TAC-Menüs.',
      without: 'Bei OFF oder STBY liefert der Trainer keine Radarkontakte. Eine andere Displayseite zeigt das Radarbild auch dann nicht, wenn der Sensor läuft.'
    },
    scale: {
      why: 'Die Skala bestimmt den dargestellten Entfernungsbereich. Eine größere Skala zeigt einen größeren Ausschnitt; sie erhöht nicht einfach die physikalische Reichweite oder Sendeleistung des Radars.',
      observe: 'Die Skalenobergrenze rechts am Display steigt. Das vorbereitete Übungsziel passt nun in den dargestellten Bereich.',
      without: 'Ein Ziel außerhalb des Bildausschnitts lässt sich hier nicht mit dem TDC erfassen. Die Erfassungsphysik ist im Trainer vereinfacht; außerhalb der Skala bedeutet nicht automatisch außerhalb der realen Radarreichweite.'
    },
    focus: {
      why: 'Der gleiche Sensorcursor kann verschiedenen Anzeigen zugeordnet sein. SCS RIGHT legt in diesen Übungen fest, dass deine Cursorbefehle das rechte DDI bedienen.',
      observe: 'Oben rechts im Radarbild erscheint eine Raute. Die Bedienhilfe bestätigt „Fokus rechts“. Noch kein Ziel wird dadurch verfolgt.',
      without: 'Du kannst das Radarbild sehen, ohne seinen Cursor bedienen zu können. Dieser Fokus ist vom eigentlichen Markieren und Bestätigen eines Kontakts getrennt.'
    },
    track: {
      why: 'Markieren zeigt nur, welcher Kontakt unter dem Cursor liegt. TDC DEPRESS bestätigt die Auswahl und startet in den hier geübten Radarabläufen eine STT-Verfolgung.',
      observe: 'Aus „markiert“ wird „wird verfolgt · STT“. Der bestätigte Kontakt bekommt eine Verfolgungsmarkierung.',
      without: 'Ein markierter Kontakt ist noch keine bestätigte Verfolgung. TDC DEPRESS löst selbst keine Waffe aus; seine Wirkung ist in anderen Sensormodi kontextabhängig.'
    },
    active: {
      why: 'Die AIM-120 besitzt einen eigenen Radarsucher. Diese Übung unterscheidet die anfängliche Radarunterstützung vom späteren aktiven Sucherzustand, damit der Unterschied zur Sparrow sichtbar wird.',
      observe: 'Die Lernansicht meldet PITBULL · SUCHER AKTIV. Ein passender Funkspruch und Untertitel bestätigen den Zustandswechsel.',
      without: 'Wenn du vor diesem Zustandswechsel die Unterstützung löst, verfehlt der Spielschuss. Der feste Umschaltzeitpunkt und die Trefferberechnung sind vereinfachte Szenariowerte.'
    },
    second: {
      why: 'In dieser Übung verfolgt STT jeweils einen Kontakt. Durch bewusstes Lösen und erneutes Bestätigen erkennst du, welchem Ziel die Verfolgung gerade zugeordnet ist.',
      observe: 'Nach dem Lösen kehrt die Kontaktliste zurück. Nach deiner neuen Auswahl steht die andere Drohne auf „wird verfolgt · STT“.',
      without: 'Du bleibst beim bisherigen Kontakt oder markierst die andere Drohne nur, ohne sie zu bestätigen. Dieser STT-Lernablauf beschreibt nicht alle Möglichkeiten der AMRAAM oder anderer Radarmodi.'
    },
    hit2: {
      why: 'Die zweite Drohne prüft, ob du den Zusammenhang aus Auswahl, Verfolgung und Sucherzustand selbst wiederholen kannst. Der Lernerfolg ist die richtige Zuordnung der Zustände.',
      observe: 'Beide Übungsdrohnen sind als getroffen markiert. Die Auswertung nennt zwei bestätigte Abschüsse; das Begleitflugzeug bleibt unbeschädigt.',
      without: 'Ein einzelner Treffer beendet diese Mission noch nicht. Du kannst die fehlende Übung wiederholen, ohne alle bereits erreichten Lernziele neu abzuarbeiten.'
    }
  };
  function lessonFor(mission, goal) {
    if (goal.why) return {};
    if (goal.id === 'hit1') return mission.weapon === '9M' ? {
      why: 'Der Abschluss verbindet Waffenwahl, Kühlung, Sucherkontakt und Freigabe. Du beobachtest, dass diese Infrarotübung ohne einen Radarkontakt funktionieren kann.',
      observe: 'Beim Start erscheint FOX TWO. Die Lernansicht zeigt den Flugkörper und anschließend den bestätigten Übungstreffer.',
      without: 'Ein Abzug mit unvollständigen Zuständen wird erklärt. Der Treffer selbst folgt vereinfachten Spielbedingungen und ist kein Nachweis realistischer Flugkörperleistung.'
    } : mission.weapon === 'AB' ? {
      why: 'Die AMRAAM wird nach einer unterstützten Anfangsphase im Modell selbstständig aktiv. Halte den Radartrack mindestens bis PITBULL.',
      observe: 'FOX THREE bestätigt den Start. ACT zählt bis PITBULL; TTG zeigt danach die erwartete Restflugzeit bis zum bestätigten Treffer.',
      without: 'Vorzeitiger Unterstützungsverlust führt zum Fehlschuss. Ein Ersatzflugkörper ermöglicht die Wiederholung im Übungsszenario.'
    } : {
      why: 'Die Sparrow wird hier als halbaktiv radargelenktes System geübt. Der Sinn des Abschlusses ist zu erkennen, dass die Radarverfolgung auch nach dem Start noch eine Aufgabe hat.',
      observe: 'FOX ONE bestätigt den Start. Bis zum Übungstreffer bleibt die Anzeige „Radarunterstützung halten“ sichtbar.',
      without: 'Löst du die Verfolgung während dieses Spielschusses, verfehlt er. Ein Ersatzflugkörper ermöglicht die Wiederholung; die Flugzeit ist ein Szenariowert.'
    };
    return LESSONS[goal.id];
  }
  function createState(id = 'm1') {
    const mission = MISSIONS.find(m => m.id === id);
    if (!mission) throw new Error('Unbekannte Mission');
    const state = {
      missionId: id, phase: 'briefing', paused: false, elapsed: 0,
      masterArm: 'SAFE', weapon: null, masterMode: 'NAV', irCool: false, coolTime: 0,
      uncaging: false, uncageTime: 0, irLock: null, radar: 'OFF', range: 10,
      leftPage: mission.navigation ? 'STORES' : 'MENU', rightPage: mission.navigation ? 'NAVDATA' : id === 'm1' ? 'TRAINING' : 'MENU', ampcdPage: 'HSI', focus: null, track: null, cursorTarget: null,
      cursor: { x: 0.5, y: 0.85 }, targets: mission.targets.map(t => ({ ...t, rangeReference: t.range, alive: true })),
      inventory: { '9M': 2, '7M': 2, 'AB': 4 }, shots: [], kills: 0, attempts: 0,
      mistakes: 0, hints: 0, milestones: {}, log: [], notice: '', eventSerial: 0,
      nav: mission.navigation ? {
        kind: mission.navigation.kind, format: 'DCML', draft: { lat: '', lon: '', grid: '' },
        preview: null, verified: false, selectedMarker: null, met: {}, parsedFormat: null,
        own: { ...mission.navigation.home }, waypoints: [{ id: 'WYPT 1', lat: 36.14, lon: -29.82 }], activeId: 'WYPT 1', orientation: 'NORTH',
        pilot: P.create(mission.navigation.initialHeading || 90), status: 'Übertrage die Treffpunktnachricht und prüfe die Kartenlage.'
      } : null
    };
    if (mission.hudTutorial) HUD.initialize(state);
    ADV.initialize(state, mission);
    EW.initialize(state, mission);
    return state;
  }
  const missionOf = s => MISSIONS.find(m => m.id === s.missionId);
  const targetOf = (s, id) => s.targets.find(t => t.id === id);
  function message(s, text, kind = 'info', radio = null) {
    s.notice = text;
    s.log.unshift({ id: ++s.eventSerial, time: s.elapsed, text, kind, radio });
    s.log = s.log.slice(0, 40);
  }
  function reject(s, text) { s.mistakes++; message(s, text, 'warning'); return false; }
  function goalDone(s, id) {
    if (id.startsWith('ew-')) return !!s.ew?.met[id];
    if (id.startsWith('adv-')) return !!s.advanced?.met[id];
    if (/^hit[0-9]+$/.test(id)) return s.kills >= Number(id.slice(3));
    if (id.startsWith('hud-')) return !!s.hudLesson?.met[id];
    if (id.startsWith('nav')) return !!s.nav?.met[id];
    switch (id) {
      case 'stores': return !!s.milestones.stores;
      case 'weapon': return s.weapon === missionOf(s).weapon || !!s.milestones.launched;
      case 'cool': return s.coolTime >= 2 || s.kills > 0;
      case 'arm': return s.masterArm === 'ARM' || !!s.milestones.launched;
      case 'ir': return !!s.irLock || !!s.milestones.launched;
      case 'radar': return s.radar === 'OPR' && s.rightPage === 'RADAR' || s.kills > 0;
      case 'scale': return (s.radar === 'OPR' && s.rightPage === 'RADAR' && s.range >= 40) || !!s.milestones.track;
      case 'focus': return (s.focus === 'right' && s.rightPage === 'RADAR') || !!s.milestones.track;
      case 'scan': return (s.radar === 'OPR' && s.rightPage === 'RADAR' && s.range >= 40 && s.focus === 'right') || !!s.milestones.track;
      case 'track': return !!s.milestones.track;
      case 'active': return !!s.milestones.active;
      case 'second': return !!s.milestones.second;
      case 'hit1': return s.kills >= 1;
      case 'hit2': return s.kills >= 2;
      default: return false;
    }
  }
  function goals(s) {
    const mission = missionOf(s);
    return mission.goals.map(g => ({ ...g, ...lessonFor(mission, g), done: goalDone(s, g.id) }));
  }
  function visibleTargets(s) {
    if (s.nav && s.nav.pilot.phase !== 'arrived') return [];
    if (s.radar !== 'OPR' || s.rightPage !== 'RADAR') return [];
    return s.targets.filter(t => radarContact(s, t) && (!s.track || s.track === t.id));
  }
  function targetGeometry(s, target) {
    if (!target.geo || !s.nav) return { bearing: target.bearing, range: target.range };
    return { bearing: P.angleDifference(N.bearing(s.nav.own, target.geo), s.nav.pilot.heading), range: N.distance(s.nav.own, target.geo) / 1852 };
  }
  function radarContact(s,t) {
    if(!t?.alive||s.radar!=='OPR')return false;
    const g=targetGeometry(s,t);return Number.isFinite(g.range)&&g.range>0&&g.range<=s.range&&Math.abs(g.bearing)<=70;
  }
  function irContact(s,t) {
    if(!t?.alive)return false;
    const g=targetGeometry(s,t);return Number.isFinite(g.range)&&g.range>0&&g.range<=RANGE_PRESETS['9M'].rmax&&Math.abs(g.bearing)<=25;
  }
  function position(s, t) { const g = targetGeometry(s, t); return { x: 0.5 + g.bearing / 140, y: 0.9 - g.range / s.range * 0.78 }; }
  function engagement(s) {
    const preset = RANGE_PRESETS[s.weapon];
    if (!preset || s.nav && s.nav.pilot.phase !== 'arrived') return null;
    if (s.weapon !== '9M' && s.radar !== 'OPR') return null;
    const target = targetOf(s, s.weapon === '9M' ? s.irLock : s.track);
    if (!target?.alive || !target.hostile) return null;
    const geometry = targetGeometry(s, target), range = geometry.range;
    const inRange = range >= preset.rmin && range <= preset.rmax;
    return { ...preset, targetId: target.id, range, bearing: geometry.bearing, inRange,
      insideRne: inRange && range <= preset.rne,
      tooClose: range < preset.rmin, tooFar: range > preset.rmax,
      pending: s.shots.some(shot => shot.targetId === target.id && shot.status === 'flying') };
  }
  function contactUnderCursor(s) {
    if (s.focus !== 'right') return null;
    const visible = visibleTargets(s);
    return visible.find(t => t.id === s.cursorTarget) || visible.find(t => {
      const p = position(s, t); return Math.hypot(p.x - s.cursor.x, p.y - s.cursor.y) < 0.08;
    }) || null;
  }
  function readiness(s) {
    if (s.phase !== 'running') return { ready: false, reason: 'Starte zuerst die Mission.' };
    if (s.paused) return { ready: false, reason: 'Die Übung ist pausiert.' };
    if (s.nav && s.nav.pilot.phase !== 'arrived') return { ready: false, reason: 'Schließe zuerst die Navigation ab und erreiche den Treffpunkt mit dem virtuellen Piloten.' };
    const ewGate = EW.gate(s, api);
    if (ewGate) return { ready: false, reason: ewGate };
    if (!s.weapon) return { ready: false, reason: 'Wähle eine Waffe über Weapon Select.' };
    if (!(missionOf(s).allowedWeapons || [missionOf(s).weapon]).includes(s.weapon)) return { ready: false, reason: `In dieser Mission wird ${WEAPONS[missionOf(s).weapon].name} geübt.` };
    if (!s.milestones.stores) return { ready: false, reason: 'Prüfe zuerst die Beladung auf der STORES-Seite.' };
    if (s.masterArm !== 'ARM') return { ready: false, reason: 'MASTER ARM steht nicht auf ARM.' };
    if (!s.inventory[s.weapon]) return { ready: false, reason: 'Keine Flugkörper dieses Typs verfügbar.' };
    let target;
    if (s.weapon === '9M') {
      if (s.coolTime < 2) return { ready: false, reason: 'IR COOL auf NORM stellen und die Kühlung abwarten.' };
      target = targetOf(s, s.irLock);
      if (!target) return { ready: false, reason: 'Halte CAGE/UNCAGE, bis der Sucher das Übungsziel erfasst.' };
    } else {
      if (s.radar !== 'OPR') return { ready: false, reason: 'RADAR auf OPR stellen.' };
      target = targetOf(s, s.track);
      if (!target) return { ready: false, reason: 'Markiere einen Radarkontakt und betätige TDC DEPRESS.' };
      if (!radarContact(s,target)) return {ready:false,reason:'Radartrack außerhalb des aktuellen Suchraums. Skala und Zielrichtung prüfen und neu erfassen.'};
    }
    if (!target.alive) return { ready: false, reason: 'Dieses Ziel wurde bereits getroffen.' };
    if (target.affiliation === 'unknown') return { ready: false, reason: target.id + ' ist ungeklärt. Keine Szenariofreigabe; Übungsschuss gesperrt.' };
    if (target.requiredWeapon && target.requiredWeapon !== s.weapon) return { ready: false, reason: target.id + ': In dieser Abschlussaufgabe ist ' + WEAPONS[target.requiredWeapon].name + ' vorgesehen.' };
    const advancedGate = ADV.gate(s, api);
    if (advancedGate) return { ready: false, reason: advancedGate };
    if (!target.hostile) return { ready: false, reason: 'F01 ist ein verbündetes Begleitflugzeug. Übungsschuss gesperrt.' };
    if (s.shots.some(p => p.targetId === target.id && p.status === 'flying')) return { ready: false, reason: 'Auf dieses Übungsziel ist bereits ein Flugkörper unterwegs.' };
      const envelope = engagement(s);
      if (envelope?.tooFar) return { ready: false, reason: 'Ziel außerhalb RMAX. Die Übungsannäherung läuft; warte, bis die Zielmarke im Abschussbereich liegt.' };
      if (envelope?.tooClose) return { ready: false, reason: 'Ziel innerhalb RMIN. Der Übungsschuss ist bei dieser Mindestentfernung gesperrt.' };
    if(s.weapon==='9M'&&!irContact(s,target))return {ready:false,reason:'IR-Ziel außerhalb des Sucherblickfelds. Zielhinweis prüfen und neu erfassen.'};
    return { ready: true, reason: 'SHOOT', target };
  }
  function dispatch(s, action, value) {
    if (action === 'start' && s.phase === 'briefing') { s.phase = 'running'; message(s, 'Viper 1-1, Übungsraum frei. Dein Pilot hält Kurs und Höhe. Du übernimmst die Systeme.', 'info', { speaker: 'RANGE CONTROL', text: 'Viper one one, range is clear. Begin training.', translation: 'Viper 1-1, Übungsraum frei. Training beginnen.' }); return true; }
    if (action === 'pause' && s.phase === 'running') { s.paused = !s.paused; s.uncaging = false; return true; }
    if (s.phase !== 'running' || s.paused) return false;
    if (action === 'advanced-answer') {
      const answer = ADV.answer(s, value, api);
      if (!answer.accepted) { if (answer.message) message(s, answer.message); return false; }
      if (!answer.correct) return reject(s, answer.message);
      message(s, answer.message); ADV.update(s, api, action); EW.update(s, api, (...args) => message(s, ...args)); return true;
    }
    if (action === 'hud-answer') {
      const answer = HUD.answer(s, value);
      if (!answer.accepted) return false;
      if (!answer.correct) return reject(s, answer.message);
      message(s, answer.message); return true;
    }
    if (HUD.current(s) && !['page', 'hint', 'uncageEnd'].includes(action)) return reject(s, 'Beantworte zuerst die markierte HUD-Frage in der rechten Lernspalte. Der Angriff folgt nach dem Tutorial.');
    if (action.startsWith('ew-')) {
      const result = EW.dispatch(s, action, value);
      if (!result.accepted) return reject(s, result.message);
      message(s, result.message); EW.update(s, api, (...args) => message(s, ...args)); return true;
    }
    if (action.startsWith('nav-')) { const accepted = navigationAction(s, action, value); if (accepted) ADV.update(s, api, action); return accepted; }
    switch (action) {
      case 'page': {
        if (!value || !['left', 'right', 'ampcd'].includes(value.side) || !['MENU', 'STORES', 'RADAR', 'TRAINING', 'HSI', 'NAVDATA', 'EW'].includes(value.page)) return false;
        if (value.page === 'EW' && !s.ew) return false;
        if (value.page === 'RADAR' && value.side !== 'right') return reject(s, 'In diesen drei Übungen liegt RDR ATTK auf dem rechten DDI.');
        if (value.page === 'NAVDATA' && !s.nav) return false;
        s[value.side + 'Page'] = value.page;
        if (value.page === 'STORES') s.milestones.stores = true;
        message(s, `${value.side === 'ampcd' ? 'AMPCD' : value.side === 'left' ? 'Linkes DDI' : 'Rechtes DDI'}: ${value.page === 'RADAR' ? 'RDR ATTK' : value.page === 'MENU' ? 'TAC MENU' : value.page === 'TRAINING' ? 'LERNANSICHT (Spielhilfe, kein Radarbild)' : value.page === 'HSI' ? 'HSI' : value.page === 'NAVDATA' ? 'HSI DATA (Lernmodell)' : value.page === 'EW' ? 'EW (Lernmodell)' : 'STORES'}.`);
        break;
      }
      case 'weapon':
        if (!WEAPONS[value]) return false;
        s.weapon = value; s.masterMode = 'A/A'; s.irLock = null; s.uncageTime = 0;
        message(s, `${WEAPONS[value].name} ausgewählt. Master Mode A/A.`); break;
      case 'arm':
        if (!['SAFE', 'ARM', 'SIM'].includes(value)) return false;
        s.masterArm = value; message(s, `MASTER ARM: ${value}${value === 'SIM' ? '. SIM erzeugt hier keine Abschüsse.' : '.'}`); break;
      case 'cool': s.irCool = !s.irCool; if (!s.irCool) { s.coolTime = 0; s.irLock = null; s.uncageTime = 0; } message(s, `IR COOL: ${s.irCool ? 'NORM' : 'OFF'}.`); break;
      case 'radar':
        if (!['OFF', 'STBY', 'OPR'].includes(value)) return false;
        s.radar = value;
        if (value !== 'OPR') { s.track = null; s.cursorTarget = null; }
        message(s, `RADAR: ${value}.`); break;
      case 'range': {
        const scales = [5, 10, 20, 40, 80, 160];
        s.range = scales[Math.max(0, Math.min(scales.length - 1, scales.indexOf(s.range) + (value > 0 ? 1 : -1)))];
        s.cursorTarget = null; break;
      }
      case 'focus':
        if (s.rightPage !== 'RADAR') return reject(s, 'Öffne zuerst rechts RDR ATTK.');
        s.focus = 'right'; message(s, 'SCS RIGHT: Der Sensorcursor (TDC) bedient jetzt das rechte Display. Die Raute oben rechts bestätigt den Fokus. Ein Ziel ist damit noch nicht erfasst.'); break;
      case 'cursor': {
        if (s.focus !== 'right') return reject(s, 'Wähle zuerst SCS RIGHT, um den TDC dem Radar zuzuweisen.');
        const t = visibleTargets(s).find(t => t.id === value);
        if (!t) return reject(s, 'Dieser Kontakt ist im aktuellen Radarbild nicht verfügbar.');
        s.cursorTarget = t.id; s.cursor = position(s, t);
        message(s, `${t.id} markiert. „Kontakt verfolgen“ oder Enter bestätigt die Auswahl (TDC DEPRESS).`); break;
      }
      case 'slew': {
        if (s.focus !== 'right' || s.rightPage !== 'RADAR' || s.radar !== 'OPR' || !value) return false;
        s.cursor.x = Math.min(0.94, Math.max(0.06, s.cursor.x + (value.x || 0)));
        s.cursor.y = Math.min(0.9, Math.max(0.12, s.cursor.y + (value.y || 0)));
        s.cursorTarget = null; break;
      }
      case 'designate': {
        if (s.focus !== 'right' || s.rightPage !== 'RADAR') return reject(s, 'RDR ATTK öffnen und SCS RIGHT wählen.');
        const t = contactUnderCursor(s);
        if (!t) return reject(s, 'Kein Kontakt unter dem TDC. Prüfe Radarbetrieb, Skala und Cursorposition.');
        s.track = t.id;
        if (t.hostile) {
          s.milestones.track = true;
          if (s.milestones.active && s.shots.some(p => p.targetId !== t.id && p.weapon === 'AB')) s.milestones.second = true;
        }
        message(s, `${t.id} wird verfolgt · STT. TDC DEPRESS hat deine Auswahl bestätigt.${t.hostile ? '' : t.affiliation === 'unknown' ? ' Szenarioidentifikation: UNGEKLÄRT. Keine Freigabe.' : ' Szenarioidentifikation: verbündet.'}`); break;
      }
      case 'undesignate': s.track = null; s.cursorTarget = null; message(s, 'Verfolgung gelöst. Radar wieder in RWS.'); break;
      case 'uncageStart':
        if (s.nav && s.nav.pilot.phase !== 'arrived') return reject(s, 'Die bekannte IR-Übung wird nach der Ankunft vorbereitet. Schließe zuerst die Navigation ab.');
        if (s.weapon !== '9M') return reject(s, 'CAGE/UNCAGE wird in Mission 01 mit AIM-9M geübt.');
        if (s.coolTime < 2) return reject(s, 'Der IR-Sucher ist noch nicht gekühlt. IR COOL auf NORM stellen.');
        s.uncaging = true; break;
      case 'uncageEnd': s.uncaging = false; if (!s.irLock) s.uncageTime = 0; break;
      case 'hint': s.hints++; break;
      case 'fire': {
        const ready = readiness(s);
        if (!ready.ready) return reject(s, ready.reason);
        s.inventory[s.weapon]--; s.attempts++; s.milestones.launched = true;
        s.shots.push({ id: s.attempts, weapon: s.weapon, targetId: ready.target.id, age: 0, active: s.weapon === '9M', status: 'flying' });
        if (s.advanced) s.ampcdPage = 'TRAINING';
        else if (s.leftPage !== 'TRAINING' && s.rightPage !== 'TRAINING') s.leftPage = 'TRAINING';
        message(s, `${WEAPONS[s.weapon].call} — Flugkörper auf Übungsziel ${ready.target.id} unterwegs.`, 'launch', { speaker: 'VIPER 1-1', text: `Viper one one, ${WEAPONS[s.weapon].call.toLowerCase()}.`, translation: `${WEAPONS[s.weapon].call}: ${WEAPONS[s.weapon].name} gestartet.` }); break;
      }
      default: return false;
    }
    ADV.update(s, api, action);
    EW.update(s, api, (...args) => message(s, ...args));
    return true;
  }
  function tick(s, delta) {
    if (s.phase !== 'running' || s.paused || !Number.isFinite(delta) || delta <= 0) return;
    // Caller passes elapsed real time; no timers can accidentally complete a paused mission.
    s.elapsed += delta;
    EW.tick(s, delta, api, (...args) => message(s, ...args));
    if (s.nav && ['flying', 'arrived'].includes(s.nav.pilot.phase)) {
      const nav = s.nav, pilot = nav.pilot;
      const arrived = P.advance(nav, delta);
      if (arrived) {
        nav.met.navArrive = true;
        s.weapon = '9M'; s.masterMode = 'A/A'; s.irCool = true; s.coolTime = 2;
        s.milestones.stores = true; s.rightPage = 'TRAINING';
        for (const target of s.targets) { target.worldBearing = P.wrap(pilot.heading + target.bearing); target.worldRange = target.range; }
        nav.status = 'Treffpunkt erreicht. AIM-9M ist vorbereitet und gekühlt. Freigabe und Sucherkontakt übernimmst du.';
        message(s, nav.status, 'arrival', { speaker: 'VIRTUAL PILOT', text: 'At the rendezvous. Sidewinder prepared. You have the systems.', translation: nav.status });
      }
      if (pilot.phase === 'arrived') for (const target of s.targets) {
        target.geo = P.forward(nav.own, target.worldBearing ?? pilot.heading, (target.worldRange ?? target.range) * 1852);
      }
    }
    if (s.irCool) s.coolTime = Math.min(2, s.coolTime + delta);
    if(s.track&&!radarContact(s,targetOf(s,s.track))){s.track=null;s.cursorTarget=null;}
    if(s.irLock&&!irContact(s,targetOf(s,s.irLock)))s.irLock=null;
    if (s.uncaging && s.coolTime >= 2 && s.weapon === '9M' && !s.irLock) {
      s.uncageTime += delta;
      if (s.uncageTime >= 1) {
        const t = s.targets.filter(t => irContact(s,t) && (!t.requiredWeapon || t.requiredWeapon === '9M')).sort((a,b)=>Math.abs(targetGeometry(s,a).bearing)-Math.abs(targetGeometry(s,b).bearing)||targetGeometry(s,a).range-targetGeometry(s,b).range)[0];
        if (t) { s.irLock = t.id; message(s, 'IR-Sucher erfasst Übungsdrohne. Sucherton bestätigt.', 'lock'); }
      }
    }
      const envelope = engagement(s);
      if (envelope && !HUD.current(s)) {
        const target = targetOf(s, envelope.targetId);
        // The prepared encounter closes only after acquisition and settles safely
        // inside RNE, so a learner can take time without flying past the target.
        target.range = Math.min(envelope.range, Math.max((envelope.rmin + envelope.rne) / 2, envelope.range - envelope.closure * delta));
        if (s.nav) {
          target.worldRange = target.range;
          target.geo = P.forward(s.nav.own, target.worldBearing ?? s.nav.pilot.heading, target.range * 1852);
        }
        if (!envelope.insideRne && envelope.range > envelope.rne && target.range <= envelope.rne) message(s, 'RNE erreicht. Bei Waffenbereitschaft blinkt SHOOT im HUD und auf dem Display.', 'envelope');
      }
    for (const shot of s.shots) {
      if (shot.status !== 'flying') continue;
      const weapon = WEAPONS[shot.weapon];
      // SARH support is continuous; ARH support lasts until the scripted active phase.
      if (!shot.active && (s.radar !== 'OPR' || s.track !== shot.targetId)) {
        shot.status = 'miss';
        if (s.missionId === 'm15' && !s.advanced.plannedLossUsed) s.advanced.plannedLossUsed = true; else s.mistakes++;
        s.inventory[shot.weapon]++;
        message(s, `Radarunterstützung für ${shot.targetId} verloren. Übungsschuss verfehlt; Ersatzflugkörper bereit.`, 'warning', { speaker: 'VIPER 1-1', text: 'Viper one one, lost track.', translation: 'Radarverfolgung verloren. Übungsschuss verfehlt.' });
        continue;
      }
      shot.age += delta;
      if (shot.weapon === 'AB' && !shot.active && shot.age >= weapon.activeAt) {
        shot.active = true; s.milestones.active = true;
        message(s, `${shot.targetId}: PITBULL · SUCHER AKTIV. Ein Zielwechsel ist jetzt in dieser Übung möglich.`, 'active', { speaker: 'VIPER 1-1', text: 'Viper one one, pitbull.', translation: 'AIM-120: eigener Radarsucher aktiv.' });
      }
      if (s.missionId === 'm16' && shot.active && !s.advanced.met['adv-autonomy']) shot.age = Math.min(shot.age, weapon.activeAt);
      if (s.missionId === 'm15' && !s.advanced.met['adv-support-loss']) shot.age = Math.min(shot.age, weapon.flight - .5);
      if (shot.age >= weapon.flight) {
        const t = targetOf(s, shot.targetId);
        if (t && t.alive) {
          const impact = targetGeometry(s, t);
          shot.impact = { targetId: t.id, bearing: impact.bearing, range: impact.range, altitude: t.altitude * 1000,
            worldBearing: P.wrap((s.nav?.pilot.heading ?? 90) + impact.bearing), geo: t.geo ? { ...t.geo } : null };
          t.alive = false; s.kills++; shot.status = 'hit';
          if (s.track === t.id) { s.track = null; s.cursorTarget = null; }
          if (s.irLock === t.id) s.irLock = null;
          message(s, `TREFFER BESTÄTIGT — Übungsdrohne ${t.id} abgeschossen.`, 'hit', { speaker: 'RANGE CONTROL', text: 'Range control, target down. Hit confirmed.', translation: `Übungsdrohne ${t.id} abgeschossen. Treffer bestätigt.` });
        }
      }
    }
    ADV.update(s, api);
    if (s.kills >= missionOf(s).kills && goals(s).every(g => g.done)) {
      s.phase = 'complete'; s.uncaging = false;
      message(s, 'Mission abgeschlossen. Alle Lernziele erreicht.', 'complete');
    }
  }
  function result(s) {
    const score = Math.max(0, 100 - s.mistakes * 5 - s.hints * 2);
    return { missionId: s.missionId, score, kills: s.kills, attempts: s.attempts, mistakes: s.mistakes, hints: s.hints, elapsed: Math.round(s.elapsed), complete: s.phase === 'complete' };
  }
  function navigationAction(s, action, value) {
    if (!s.nav) return false;
    const nav = s.nav, mission = missionOf(s), config = mission.navigation;
    if (action === 'nav-orientation') {
      if (!['NORTH', 'HEADING'].includes(value)) return false;
      nav.orientation = value;
      return true;
    }
    if (nav.pilot.phase !== 'holding') return reject(s, 'Die geprüfte Route ist bereits gestartet. Die Navigationseingabe bleibt für diesen Durchlauf fest.');
    const report = text => { nav.status = text; message(s, text); return true; };
    const fail = text => { nav.status = text; return reject(s, text); };
    function setDraft() {
      if (!nav.preview) return;
      nav.draft.lat = N.formatAngle(nav.preview.lat, 'lat', nav.format === 'GRID' ? 'DCML' : nav.format);
      nav.draft.lon = N.formatAngle(nav.preview.lon, 'lon', nav.format === 'GRID' ? 'DCML' : nav.format);
      try { nav.draft.grid = N.toMGRS(nav.preview, 4); } catch { nav.draft.grid = ''; }
    }
    switch (action) {
      case 'nav-read':
        if (value !== 'LAT') return fail('Nord/Süd gehört zu LAT (Latitude, Breite). LON (Longitude, Länge) verwendet Ost/West.');
        nav.met.navRead = true; return report('Richtig: LAT ist die Breite (Nord/Süd), LON die Länge (Ost/West).');
      case 'nav-format':
        if (!['DCML', 'SEC', 'GRID'].includes(value)) return false;
        nav.format = value;
        if (value === 'SEC') nav.met.navFormat = true;
        if (nav.verified && nav.parsedFormat === 'SEC' && value === 'DCML') nav.met.navCompare = true;
        setDraft(); return report(`${value === 'GRID' ? 'GRID: vollständige MGRS-Referenz.' : value === 'SEC' ? 'SEC: Grad, Minuten und Sekunden.' : 'DCML: Grad und Dezimalminuten.'}${nav.preview ? ' Der vorhandene Kartenpunkt bleibt unverändert.' : ''}`);
      case 'nav-input':
        if (!value || !['lat', 'lon', 'grid'].includes(value.field)) return false;
        nav.draft[value.field] = String(value.text).slice(0, 100);
        nav.verified = false; nav.preview = null; delete nav.met.navPosition; delete nav.met.navCompare;
        nav.status = 'Eingabe geändert. Stelle sie erneut dar und prüfe die Kartenposition.'; return true;
      case 'nav-marker': {
        if (nav.kind !== 'read') return false;
        const marker = config.markers.find(m => m.id === value);
        if (!marker) return false;
        nav.preview = { lat: marker.lat, lon: marker.lon }; nav.selectedMarker = marker.id;
        nav.verified = false; delete nav.met.navPosition; setDraft();
        return report(`${marker.id} gewählt. Vergleiche die dargestellte Position mit der Nachricht und prüfe sie.`);
      }
      case 'nav-parse':
        try {
          const point = nav.format === 'GRID' ? N.parseMGRS(nav.draft.grid) : N.parsePosition(nav.draft.lat, nav.draft.lon, nav.format);
          if (nav.kind === 'grid' && (nav.format !== 'GRID' || point.cellSize > 10)) return fail('Diese Übung erwartet GRID mit mindestens vier Stellen je Achse, wie in der Nachricht.');
          nav.preview = point; nav.parsedFormat = nav.format; nav.verified = false; delete nav.met.navPosition;
          if (nav.format === 'GRID') nav.met.navGrid = true;
          return report(`Eingabe dargestellt.${point.cellSize ? ` MGRS-Zelle: ${point.cellSize} m; markiert ist der Mittelpunkt.` : ''} Prüfe jetzt die Kartenlage.`);
        } catch (error) { nav.preview = null; nav.verified = false; delete nav.met.navPosition; delete nav.met.navCompare; return fail(error.message); }
      case 'nav-verify': {
        if (!nav.preview) return fail(nav.kind === 'read' ? 'Wähle zuerst ALPHA, BRAVO oder CHARLIE mit den rechten Randtasten des AMPCD unten in der Mitte.' : 'Gib zuerst die Koordinaten im UFC ein und bestätige sie dort mit ENT (Enter).');
        const gap = N.distance(nav.preview, config.point);
        if (gap > 25) return fail(`Die Position liegt ${(gap / 1852).toFixed(2)} NM vom erwarteten Treffpunkt entfernt. Prüfe Zahlen, Format und Hemisphäre.`);
        nav.verified = true; nav.met.navPosition = true;
        return report(`Kartenposition bestätigt: ${gap.toFixed(1)} m Abweichung zum Treffpunkt. ${nav.kind === 'waypoint' ? 'Speichere den Punkt jetzt als WYPT 2.' : 'Die Position passt zur Nachricht.'}`);
      }
      case 'nav-save':
        if (nav.kind !== 'waypoint' || !nav.verified) return fail('Prüfe zuerst die eingegebene Kartenposition.');
        nav.waypoints = [nav.waypoints[0], { id: 'WYPT 2', lat: nav.preview.lat, lon: nav.preview.lon }]; nav.met.navSaved = true;
        return report('WYPT 2 gespeichert. WYPT 1 bleibt aktiv, bis du bewusst WYPT 2 auswählst.');
      case 'nav-select': {
        const wp = nav.waypoints.find(p => p.id === value);
        if (!wp) return false;
        nav.activeId = wp.id;
        if (wp.id === 'WYPT 2' && N.distance(wp, config.point) <= 25) nav.met.navSelected = true;
        else { delete nav.met.navSelected; delete nav.met.navReview; }
        return report(`${wp.id} ist jetzt aktiv. Richtung und Entfernung beziehen sich auf diesen Punkt.`);
      }
      case 'nav-review': {
        const active = nav.waypoints.find(p => p.id === nav.activeId);
        if (!nav.verified || nav.activeId !== 'WYPT 2' || !active || N.distance(active, config.point) > 25) return fail('Wähle zuerst den gespeicherten und geprüften WYPT 2.');
        nav.met.navReview = true; return report('Navigation geprüft: WYPT 2 ist aktiv und passt zum Treffpunkt. Der virtuelle Pilot kann starten.');
      }
      case 'nav-fly': {
        const missing = goals(s).find(g => g.id.startsWith('nav') && g.id !== 'navArrive' && !g.done);
        if (missing) return fail(`Zuerst abschließen: ${missing.title}.`);
        const destination = nav.kind === 'waypoint' ? nav.waypoints.find(w => w.id === nav.activeId) : nav.preview;
        if (!nav.verified || !destination || N.distance(destination, config.point) > 25) return fail('Die ausgewählte Route ist noch nicht geprüft.');
        P.start(nav, destination);
        return report('Virtueller Pilot unterwegs · Kurvenflug im Zeitraffer. Der Jet dreht vorwärts auf den Zielkurs ein; die Karte steht zunächst auf KURS OBEN.');
      }
      default: return false;
    }
  }
  const api = { WEAPONS, RANGE_PRESETS, MISSIONS, createState, dispatch, tick, goals, readiness, visibleTargets, radarContact, irContact, position, targetGeometry, engagement, contactUnderCursor, result };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetTrainer = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
