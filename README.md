# Fighter Systems Trainer

## Assist Mode

Neben Pause liegt in beiden Cockpits **Assist Mode**: Ein Klick lässt das gesuchte Bedienelement des aktuellen Schritts kurz gelb blinken. Die Hilfe bedient keine Systeme und kostet keine Lernpunkte. Bei Menüfolgen zeigt sie zunächst auf MENU und nach dem Öffnen auf die passende Randtaste. Sie funktioniert auch während der Pause; bei reduzierter Bewegung wird das Ziel kurz ohne Blinken gelb umrandet.

## Version 0.19.1 – kurze Aufgabenanweisungen

Jeder Typhoon-Schritt zeigt eine zusammenhängende Anweisung mit Bedienort und dem nötigen Systemzusammenhang. Die getrennten Blöcke für Bedienung, Anzeige und Begründung entfallen auch in der Aufgabenübersicht, den zugehörigen Guideschritten und im exportierten Lehrgang.

## Version 0.19 – einzelne Typhoon-Lernschritte

Alle 12 Typhoon-Missionen führen die Bedienung in kleinen Schritten. Waffenwahl, Kühlung, Wartezeit, Helmhinweis, Zielerfassung, Sensorfokus und Freigaben sind getrennt. Jede Karte nennt Handlung, erwartete Anzeige und Zweck. Reine Beobachtungsaufgaben bleiben sichtbar, bis du mit **Geprüft – weiter** bestätigst. Während Pause und bei fehlender Voraussetzung ist die Bestätigung gesperrt.

Der Systemguide zeigt die passenden Einzelschritte der aktuellen Mission. Frühere Schritte lassen sich in der Aufgabenübersicht mit ihren Erklärungen nachlesen. Der exportierte Typhoon-Guide enthält ebenfalls die vollständigen Schrittfolgen. Jede Mission endet weiterhin erst mit einem bestätigten Luftzielabschuss.

## Version 0.18 – sichtbare Ziele und gültige Sensortracks

Typhoon-Ziele verwenden auf ATTK, taktischer Karte und HUD dieselbe Geometrie. Die Anzeige nennt ihre Quelle: RADAR, DATALINK, HMD VISUAL oder IR SEEKER. Mission 1 zeigt den passiven IR-Kontakt auch bei Radar OFF. Datenlinkkontakte sind weiterhin keine eigenen Radarlocks. Außerhalb des Kartenmaßstabs wird der Kontakt als außerhalb der Darstellung gemeldet.

Die Waffenabgabe prüft gültige Erfassung und eine aktive Zielanzeige. Typhoon-Radarwaffen benötigen Unterstützung bis zur geskripteten aktiven Sucherphase; früherer Verlust führt zum wiederholbaren Fehlschuss. Die Trefferanzeige folgt dem tatsächlich beschossenen Ziel. Hornet-IR-Erfassung prüft Blickfeld und Reichweite; Radartracks werden beim Schuss und während der Unterstützung erneut geprüft.

Automatisierte Prüfung: alle 32 Missionen mit Zielanzeige vor dem Schuss und Zuordnung der bestätigten Treffer; zusätzlich Blindschüsse, verlorene Erfassung, Radarausfall und Kartenrotation. Der DOM-unabhängige Renderer in `src/typhoon-displays.js` wird zusammen mit der Missionslogik geprüft.

## Version 0.17 – ausschließlich Luftkampf

20 Hornet- und 12 Typhoon-Tutorials zu technischen Luftkampf-Systemen. Jede Mission beginnt bereits in der Luft und endet verpflichtend mit einem bestätigten Luftzielabschuss. Start, Landung, eigenständige Navigation und Luft-Boden-Abgaben sind keine Missionsaufgaben.

Ersetzt wurden Hornet 04–07 und 17 sowie Typhoon 01, 07–09 und 11. Die Kanonenlektion konzentriert sich auf HUD, Waffenbestand und Luftzielbekämpfung. Der Typhoon zeigt keine Start- oder A/S-Bedienelemente mehr. Der umfangreiche Videoguide behält zusätzliche Themen ausdrücklich als Referenz außerhalb des Lehrgangs.

Unveränderte Aufgaben übernehmen vorhandene Abschlüsse. Ersetzte Aufgaben beginnen ohne Abschlussmarkierung; die bisherigen Speichereinträge bleiben erhalten.

Start: `node server.cjs`, dann http://localhost:4173. Offline: `Hornet-Trainer.html` öffnen. Neu bauen: `node build.cjs`. Tests: `node --test tests/*.test.cjs`. Die historischen Navigationsabläufe unter `tests/fixtures` dienen nur der Regression vorhandener Hilfsfunktionen und gehören nicht zum spielbaren Lehrgang.

Aktueller Katalog: [LEHRGANG.md](LEHRGANG.md), Typhoon-Details: [TYPHOON-GUIDE.md](TYPHOON-GUIDE.md).

## Änderungshistorie bis Version 0.16

Die folgenden Abschnitte beschreiben frühere Projektstände.


## Version 0.16 — Hornet und Typhoon

Beim Start erscheinen zwei wählbare Cockpits. Die F/A-18C behält ihre 20 Missionen und ihren bisherigen Fortschritt. Der Eurofighter Typhoon besitzt ein eigenes, an den Cockpitbildern des verlinkten Videos orientiertes Frontpanel mit drei quadratischen MHDDs, Dateneingabe, Warnfeld und integrierten System-/HOTAS-Bedienelementen. Bildschirmflächen sind keine Touchscreens. Auftrag und Erklärung bleiben rechts; der Instrumentenzoom verändert die rechte Spalte nicht.

Der Typhoon ergänzt 12 direkt wählbare Missionen mit Start/INS, Radar, IFF, Datenlink, Meteor, IR-Waffen, ACM, DASS, Navigation, Funk, HUD/Kanone und einer Buddy-Lase-Übung. Jede endet mit einem geskripteten Treffer. Fortschritt wird separat unter `typhoon-trainer-progress-v1` gespeichert. Ein Flugzeugwechsel stoppt die Zeit des inaktiven Cockpits. Es gibt keine automatische Pause beim Verlassen des Fensters mit der Maus.

Der Guide behandelt sämtliche identifizierbaren Systemgruppen des [Grim-Reapers-Videos](https://www.youtube.com/watch?v=YU7G5C-X3zg) mit Zeitmarken. Das Video beschreibt einen Community-Mod, kein verifiziertes reales Betriebsverfahren. Interaktive Modelle, eigene Übungswerte, passive Konzeptdemos und im Film ungeklärte/nicht funktionierende Elemente sind ausdrücklich unterschieden. Grundlage der allgemeinen Cockpit-/Sensorbeschreibung ist zusätzlich die [offizielle Eurofighter-Übersicht](https://www.eurofighter.com/the-aircraft/features). Details und Abdeckung: [TYPHOON-GUIDE.md](TYPHOON-GUIDE.md).

Ausführen: `node server.cjs`, dann `http://localhost:4173`. Alternativ `node build.cjs` erzeugt die weiterhin unter dem bisherigen Namen gespeicherte Offline-Datei `Hornet-Trainer.html`; sie enthält beide Flugzeuge ohne Netzwerkabhängigkeiten. `node --test tests/*.test.cjs` prüft beide Kurse.

Verifikation von 0.16: 155 automatisierte Prüfungen bestanden, darunter alle 20 Hornet- und 12 Typhoon-Abschlussabläufe, Startabhängigkeiten, Waffenfreigaben, Datenlink/Radar-Trennung, Pause, Datenübernahme und Gegenmaßnahmenbestände. Im Browser wurden Flugzeugwahl, Hornet-Briefing, Typhoon-Meteor-Abschluss, Guidewechsel, STP-Eingabe mit ENT, rechte Lernspalte und Instrumentenzoom geprüft. Auch die erzeugte Offline-HTML wurde im Browser gestartet. Die Prüfungen bestätigen die Trainerlogik, keine Übereinstimmung mit einem realen Typhoon-Softwarestand.

Spielbarer Browser-Prototyp eines F/A-18C-Cockpittrainers. Feste Ansicht mit Displayzoom, deutsche Lernhilfen, englische Cockpitbeschriftungen. Die Flugbahn ist vorgegeben; die Pfeiltasten bewegen nur den Sensorcursor.

## Version 0.15 - Fragen ausschließlich in der rechten Lernspalte

Alle Fragen und Antworttasten stehen außerhalb des Cockpits in der dauerhaft sichtbaren rechten Spalte. Das betrifft die LAT/LON-Frage in Mission 4, beide HUD-Tutorials sowie alle Vertiefungs- und EW-Fragen. Die Fragen bleiben bei einem Wechsel der DDI-Seite erreichbar. Antworten erfolgen mit den sichtbaren Tasten oder A/B/C auf der Tastatur. Bei fehlenden EW-Voraussetzungen und bei Pause bleiben die Antworten gesperrt. Falsche Antworten werden direkt unter der Frage erklärt.

Die bisherigen LEKTION- und HUDLESSON-Displayseiten und ihre Antwortbelegungen auf den DDI-Randtasten wurden entfernt. Links liegt in den Vertiefungsmissionen nun STORES; rechts bleibt RDR ATTK beziehungsweise EW. Mission 4 zeigt im DATA-DDI nur Navigationsdaten. Kartenpunktwahl, Formate, CHECK, SAVE, REVIEW und FLY werden weiterhin über die physischen Cockpittasten bedient. Hinweise und Briefings beschreiben die neue Trennung zwischen Cockpitbedienung und Lernfragen.

Auch die vorbereiteten Lernhalte aus Mission 15 und 16 werden rechts erläutert. Die rechte Spalte verwendet auf allen Fensterbreiten eine einzelne Spalte; die Fragenkarte bleibt beim Scrollen sichtbar. Die automatische Höhenanpassung der rechten Bedienkonsole bleibt erhalten.

## Version 0.14 - 20 Missionen mit EW, ALR-67 und ALE-47

Mission 19 „Wer beobachtet mich?“ ergänzt einen passiven ALR-67-Zustand, eine reduzierte EW-Seite, einen vorbereiteten neuen Luftsender und eine spätere Verfolgungswarnung. Doppelton und wiederholter Ton werden synthetisch erzeugt. Empfang und Ton sind vom eigenen Suchradar und von der angezeigten Seite unabhängig. Die Lernantworten erfordern die tatsächlich beobachteten Zustände. Abschluss: AIM-9M bei Radar OFF.

Mission 20 „Vorbereitet statt überrascht“ ergänzt Dispenser OFF/ON/BYPASS, den fünfsekündigen SF TEST und zehnsekündigen PBIT GO sowie STBY/MAN und sechs vorbereitete Programme. Auf EW: ALE-47 = OSB 10, MODE = OSB 15, STEP = OSB 1. EW ist im reduzierten TAC-Menü über OSB 7 erreichbar. Auswahl und Auslösung sind getrennt. DISPENSE AFT / D verwendet in MAN das ausgewählte Programm, FWD / F das vorbereitete Programm 5; Shift+D bleibt die AMRAAM-Waffenwahl.

MAN 2 gibt zwei Bursts aus je zwei Chaff und einer Flare aus. Von C 14 / F 18 bleiben bei genau einem vollständigen Test C 10 / F 16. Diese Programme sind frei gewählte Testdaten, keine operativen Empfehlungen. Die Bestände sinken erst bei der jeweiligen Ausgabe. Ausschalten bricht noch ausstehende Bursts ab, bereits ausgegebene Täuschkörper werden nicht zurückgebucht. Bei unzureichendem Bestand wird kein unvollständiges Testprogramm gestartet. BYPASS verwendet direkt FWD = zwei Chaff beziehungsweise AFT = zwei Flares. Danach folgt ein vorbereiteter AMRAAM-Track für die bekannte Waffenübung.

Auftrag und Erklärung bleiben rechts. Die neuen Schalter sitzen im bisherigen Cockpitpanel; alle Displayflächen bleiben nicht berührungsempfindlich. LEKTION links verwendet weiter die Randtasten A = OSB 3, B = OSB 2, C = OSB 1. Die Bestandsfrage liest die tatsächlichen C/F-Werte, auch nach einem abgebrochenen oder wiederholten Test.

Modellumfang: Richtungs- und Prioritätsdarstellung mit einem vorbereiteten Sender, keine vollständige Senderbibliothek. Die EW-OSB-Anordnung ist eine reduzierte Lernanordnung. Prioritätsbänder sind keine Entfernungsringe. Warnstille oder eine Testauslösung beweisen keine Gefahrfreiheit oder erfolgreiche Abwehr. S/A, AUTO und ASPJ werden nicht als bedienbare Funktionen angeboten.

123 automatisierte Prüfungen bestanden, darunter beide vollständigen Abschlüsse, Tonrhythmen, Radarunabhängigkeit, Pause, Ausfall der Versorgung, Bestandsgrenzen, Abbruch und Wiederholung. Eine visuelle Browserprüfung war hier nicht möglich.

## Version 0.13 – 18 spielbare Missionen

Der Lehrgang wurde von neun auf 18 Missionen erweitert. Neu sind Radarskala/Bugbezug, RWS und STT mit Neuaufschaltung, RNE-Beobachtung, Freund-/Ungeklärt-Kennung aus dem Szenario, AIM-9M bei Radar OFF, ein kontrollierter Sparrow-Fehlschuss mit Korrektur, AMRAAM-Autonomie nach PITBULL, N-UP/H-UP mit Wegpunktflug und ein Abschluss mit drei verschiedenen Waffen. Jede Mission endet mit einem oder mehreren bestätigten Drohnenabschüssen.

Die neue LEKTION-Seite liegt am linken DDI und ist als Spielhilfe beschriftet. Antworten: linke Randtasten A = OSB 3, B = OSB 2, C = OSB 1; alternativ A/B/C auf der Tastatur, solange eine Frage offen und die Seite sichtbar ist. MENU und danach OSB 9 stellt LEKTION wieder her. Rechts bleibt das Radar, beim Start einer Waffe zeigt das AMPCD die schematische Flugkörperdarstellung. Bekannte Systeme sind vorbereitet; Freigabe und die neue Schwerpunktaufgabe übernimmt der Spieler.

Mission 15 hält den ersten Vergleichsschuss vor dem Treffer an, bis die Unterstützung bewusst gelöst wird; der erste geplante Fehlschuss kostet keine Punkte und liefert einen Ersatzflugkörper. Mission 16 hält bei PITBULL, bis Radar OFF gewählt wurde. Beide Lernhalte werden auf dem DDI angezeigt und sind ausdrücklich keine echten Flugkörperfunktionen. Sie verhindern, dass ein verpasster Lernschritt die Mission unabschließbar macht.

Keine neuen TWS-, IFF-, Datenlink-, RWR- oder Podmodelle werden behauptet. Mission 13 verwendet vorgegebene Szenariokennungen; U01 darf nicht als feindlich angenommen werden. Alle vorhandenen Layoutanpassungen und die rechte Lernspalte bleiben erhalten.

## Änderungen in Version 0.12 – kompaktes Frontpanel

Das Cockpit enthält zwei DDI, ein AMPCD unten in der Mitte und ein zentrales FPP mit UFC. In Mission 04–07 liegt die Karte standardmäßig auf dem AMPCD; die Fragen und Daten bleiben am rechten DDI. Alle drei Anzeigen haben physische Randtasten, ein eigenes Menü und Zoom. Auch ohne Navigationsmission zeigt das AMPCD eine kursbezogene HSI-Grundanzeige ohne erfundene Wegpunkte. Die schematische Lernansicht ist über „Auftrag & Erklärung“ auf dem AMPCD zuschaltbar.

Kompakte Kopfzeile, volle Fensterbreite, an die Fensterhöhe angepasste Panelhöhe und ein Vollbildknopf schaffen Platz. Auftrag und ausführliche Erklärungen sind aufklappbar, der aktuelle Schritt mit „Warum?“ und „Tipp“ bleibt sichtbar. RWR-Dekoration, fiktive Koordinatenbeschriftung und zusätzliche Statusleisten wurden entfernt. Systemschalter und virtuelle HOTAS-Hilfen bleiben innerhalb des Cockpits unter den DDI; die HOTAS-Fläche ist ausdrücklich als Bedienhilfe beschriftet. Bei sehr schmalen oder niedrigen Fenstern kann der Panelbereich gescrollt werden. Das HUD bleibt in der Außenansicht sichtbar.

„FPP“ ist hier die Bezeichnung des Frontpanel-Moduls im MOZA-FMP18-Aufbau, keine zusätzliche originale Hornet-Displayart: https://mozaracing.com/products/fmp18 . UFC-Eingabe und Lernseiten bleiben die bereits dokumentierten vereinfachten Lernmodelle.

## Änderungen in Version 0.11 – physische DDI-Bedienung und Treffer-Effekt

DDI-Glas und HUD reagieren nicht mehr auf Fingertipp/Mausklick. Die DDI werden ausschließlich über ihre physischen Randtasten bedient. Radarziele werden mit SCS RIGHT, TDC-Bewegung und TDC DEPRESS ausgewählt; Klick auf einen Radarstrich setzt keinen Cursor mehr. Ein virtuelles Vierwege-Steuerkreuz im SENSOR-CONTROL-Feld ersetzt zusätzlich zu den Pfeiltasten den HOTAS-TDC. Es lässt sich mit der Maus gedrückt halten. Fokusverlust beendet gehaltene Eingaben, pausiert aber nicht. Die HUD-Fragen verwenden die zugehörigen DDI-Randtasten oder Tastatur A/B/C. HUD-Erklärungen sind über Bedienung → HUD-Symbole erklären sowie die Aufgabenhilfe verfügbar. Zoom bleibt eine Lernhilfe außerhalb der Bildfläche.

In Mission 04 werden keine Koordinaten eingegeben: LAT/LON und ALPHA/BRAVO/CHARLIE sind über die Randtasten vorbereitete Lernoptionen. Der missverständliche Hinweis auf eine UFC-Eingabe ist dort entfernt. In Missionen 05–07 erklärt der Text UFC als mittleres Up-Front-Controller-Tastenfeld und ENT als Enter zum Bestätigen der Koordinaten. Die zusätzliche erfundene ENTER-Taste auf der DATA-Seite entfällt; das Übernehmen geschieht am UFC. Die Navigation bleibt ein gekennzeichnetes Lernmodell mit eigenen CHECK-/FLY-Funktionen; sie ist trotz physischem Bedienprinzip keine vollständige Nachbildung aller echten HSI/UFC-Menüfolgen.

Ein bestätigter Drohnentreffer speichert nun seine Blickrichtung, Entfernung und Höhe. Im Blickfeld erscheint ein kleiner heller Blitz mit orangefarbener Explosion und einer anschließend langsam aufsteigenden, ausblendenden Rauchfahne. Er liegt hinter der grünen HUD-Projektion und folgt dem Trefferort, nicht der Maus. Ziele außerhalb des HUD-Blickfelds bekommen keinen künstlichen Effekt in der Bildmitte. Der Effekt läuft etwa sechs Sekunden und pausiert mit der Übung. Die Auswertung erscheint nach rund 4,6 Sekunden, damit Explosion und Rauch sichtbar bleiben. Die visuelle Uhr läuft auch nach Missionsabschluss weiter, ohne den abgeschlossenen Spielzustand oder die Punktzahl zu verändern.

## Änderungen in Version 0.10 – erweitertes HUD und zwei Tutorials

Das HUD ergänzt nun ein mitlaufendes Kursband mit geografischem Nordbezug, eingerahmte KCAS und barometrische Höhe, Vertikalgeschwindigkeit, Waterline, Flugwegmarke, Pitch-Leiter, Anstellwinkel, Machzahl und Lastvielfache. Im NAV-Modus erscheint eine schematische Schräglagenskala. Zielraute beziehungsweise TD-Box folgen der Zielrichtung; bei seitlich außerhalb des HUD liegenden Zielen erscheint eine Target Locator Line mit Winkel. RNG, Vc, Zielhöhe, Waffenart und Bestand werden ergänzt. Die bisherigen HUD-Punkte für eine vermeintliche fliegende Rakete entfallen; stattdessen zeigen ACT, TOF beziehungsweise TTG die vorbereiteten oder laufenden Waffenzeiten. Jede Zeitangabe nennt ihr zugehöriges Ziel, auch nach einem Zielwechsel.

Alle neun Übungen sind im Missionsmenü direkt zugänglich. Die neuen Tutorials verwenden die vorhandenen Plätze 08 und 09; der Lehrgang bleibt auf maximal 20 Missionen begrenzt:

- **08 / HUD I – Fluglage lesen:** Fahrt und Höhe, Kursband, Bugrichtung gegenüber Flugweg, α/Mach/G sowie Sinkrate und Schräglage. Eine Momentaufnahme zeigt bei positiver Nicklage einen negativen Flugwegwinkel. Danach folgt die bekannte AIM-9M-Übung mit vorbereiteter Waffe und Kühlung.
- **09 / HUD II – Ziel und Waffe:** Zielmarkierung, RNG/Vc, RNE/SHOOT, Locator Line, ACT, TTG sowie Waffenbestand. Danach startet der Spieler selbst eine vorbereitete AIM-120B und beobachtet den laufenden Übergang von ACT auf TTG bis zum bestätigten Treffer.

Die jeweilige Anzeige wird im HUD gold markiert. Fragen und A/B/C-Antworten liegen ausschließlich im rechten DDI: A = OSB 3, B = OSB 2, C = OSB 1 am linken Displayrand. Auch die Antwortflächen und Tastatur A/B/C funktionieren. Falsche Antworten behalten denselben Schritt. Während der Lernfragen sind Flugdaten und Zielgeometrie vorbereitete Momentaufnahmen; der Waffenablauf lässt sich erst nach den Fragen starten. Die späteren Live-Timer verwenden die vorhandenen Schusszustände. MENU und HUD am rechten DDI (OSB 9) führen zurück zur Lektion.

Der HUD-Zoom wurde in Version 0.12.5 entfernt; DDI-, AMPCD- und UFC-Zoom bleiben verfügbar. Seit Version 0.11 liegen HUD-Erklärungen ohne Punktabzug im Bedienungsdialog und in der Aufgabenhilfe; HUD-Glas ist nicht anklickbar. Verlassen des Fensters löst weiterhin keine automatische Pause aus.

**Modellumfang:** Layout, Zielprojektion und Skalen bleiben schematisch. Normalflugwerte sind vorbereitete Referenzwerte; bei Navigationsflügen stammen Kurs und Schräglage aus dem virtuellen Piloten. Die Momentaufnahmen sind keine vom Spieler geflogenen Manöver. Radarhöhenwahl, Ghost-Velocity-Vector-/Windmodell, Clutter-Reject, Landeanzeigen und vollständige HUD-Moduslogik sind nicht implementiert. Die bereitgestellten Tutorials erklären die tatsächlich sichtbaren Symbole und ihre Herkunft. Grundlage: öffentliches DCS-F/A-18C-Handbuch, HUD S. 79–80 sowie Luft-Luft-Anzeigen S. 280–298. 88 automatisierte Prüfungen einschließlich beider vollständigen Tutorial-Abschlüsse bestanden. Eine visuelle Browserprüfung war hier nicht möglich.

## Änderungen in Version 0.9 – simulierte Abschussbereiche

Nach einem gültigen IR-Sucherkontakt oder Radartrack erscheinen ein schematischer NIRD im HUD und Reichweitenmarkierungen im Radar beziehungsweise Zahlen in der Lernansicht. Die bewegte Zielentfernungsmarke und RMIN/RNE/RMAX stammen überall aus demselben Zustandsmodell. Bei erfüllten Bedienbedingungen leuchtet SHOOT zwischen RMIN und RMAX, innerhalb RNE blinkt es mit einem Zyklus pro Sekunde. Nach einem Schuss, bei Verfolgungsverlust und bei fehlender Freigabe erlischt der Hinweis. Pause friert die Blinkphase und Annäherung ein. RNE und aktive Sucherphase sind voneinander unabhängig.

Die Werte sind ausschließlich frei gewählte Übungsdaten, keine Leistungsdaten einer echten Waffe. AIM-9M: RMIN 0,6 / RNE 2,8 / RMAX 6 NM; AIM-7M: 1 / 21 / 32 NM; AIM-120B: 1,2 / 28 / 42 NM. Nach Erfassung sinkt die Entfernung mit vorgegebenem Ablauf bis zu einer stabilen Position innerhalb RNE. Außerhalb RMAX oder innerhalb RMIN ist der Übungsschuss gesperrt. Warten auf RNE ist optional. Für Mission 01 und die vorbereiteten Navigationsabschlüsse kommt RNG ausdrücklich aus dem Szenario, auch bei Radar OFF; das ist keine vom IR-Sucher gemessene Entfernung.

Der NIRD normalisiert die Entfernung schematisch im Uhrzeigersinn ab 12 Uhr auf einen 300°-Bereich; die Markengeometrie und ASE-Steuerpunktdarstellung sind vereinfacht. Die Radar-Reichweitenmarkierungen folgen der gewählten NM-Skala; eine außerhalb der Skala liegende RMAX-Marke wird am oberen Rand mit ihrem tatsächlichen Szenariowert gezeigt. Diese Version bildet Anzeigezustände nach und simuliert keine aerodynamischen Abschussgrenzen. Referenz für NIRD und blinkendes SHOOT: DCS F/A-18C Early Access Guide, AIM-9 HUD mit Radaraufschaltung, S. 280–281.

## Änderungen in Version 0.8 – verständliche Missionseinleitungen

Alle sieben Missionen erklären vor dem Start das jeweilige System, den Zweck der Bedienung und den erwarteten Lernnachweis. Mission 01 erklärt die AIM-9M als passive IR-Kurzstreckenwaffe, Detektorkühlung und CAGE/UNCAGE sowie den Unterschied zwischen einer öffentlichen Reichweitenangabe und berechneten RMIN/RMAX/RNE. NAVAIR nennt 10–18 miles in seiner öffentlichen Produktübersicht; diese Originaleinheit wird nicht als NM ausgegeben. Das DCS-Handbuch beschreibt die AIM-9-Reichweitenanzeigen bei Radaraufschaltung und ein blinkendes SHOOT innerhalb RNE. Das ist keine Treffergarantie.

Seit Version 0.9 stellt der Trainer diese Anzeigen mit vorgegebenen Szenariowerten und einem schematischen NIRD dar. Das Briefing benennt die Modellgrenzen und die bei Radar OFF aus dem Szenario gelieferte Entfernung. Mission 02 erklärt halbaktive Radarlenkung und getrennte Sensor-/Display-/Fokuszustände, Mission 03 die aktive Sucherphase und den Zielwechsel. Missionen 04–07 erklären Koordinaten, Formate, MGRS-Auflösung und gespeicherte gegenüber aktiven Wegpunkten.

Referenzen: [NAVAIR AIM-9M](https://www.navair.navy.mil/product/AIM-9M-Sidewinder), [Chuck: IR COOL und Sucher](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/580.page.html), [DCS-Handbuch: AIM-9 HUD S. 280–281](https://www.digitalcombatsimulator.com/upload/iblock/8d7/2s3e89jqknz7xmti8hrhe1bjt2uw1s3e/DCS%20FA-18C%20Early%20Access%20Guide%20EN.pdf#page=280).

## Änderungen in Version 0.7.2 – Pause und Klickfläche

Der Pause-/Fortsetzen-Button behält seine Text- und Kindelemente zwischen unveränderten Renderzyklen. Dadurch bleibt auch ein Klick auf den Schriftzug bis zum Loslassen auf demselben Element. Fokusverlust und Tabwechsel pausieren die Mission nicht mehr automatisch; sie beenden nur eine gehaltene CAGE/UNCAGE-Eingabe. Manuelle Pause über den Button oder P sowie die Lesepause in geöffneten Hilfedialogen bleiben erhalten.

## Änderungen in Version 0.7.1 – Aufgaben direkt verstehen

Mission 04 nennt die Antwortstelle bereits in der Aufgabe: LAT oder LON am linken Rand des rechten DDI. Das DATA-Display zeigt ausdrücklich die Antwortaufforderung; irreführende UFC-Eingabehinweise entfallen in dieser Leseaufgabe. CAGE/UNCAGE wird beim Waffen-Schritt automatisch erklärt: CAGE bindet den Sucher an eine vorgegebene Blickrichtung, UNCAGE gibt ihn zum Verfolgen einer Wärmequelle frei. Im Trainer wird die Freigabe mit etwa einer Sekunde Halten und einer vorbereiteten Drohne vereinfacht; die Taste löst keinen Schuss aus. Diese Erklärung steht auch beim Sucher-Lernziel in Mission 01, in der Bedienhilfe und am Cockpitknopf.

## Änderungen in Version 0.7 – Navigation im Cockpit

Die separate Navigationsoberfläche und die Begleitkamera sind entfernt. Links liegt die HSI-Lernkarte im DDI, rechts die DATA-Seite mit Treffpunktnachricht, ausgewählter Position und Wegpunktzustand. Die Eingabefelder und eine bedienbare Tastatur sitzen im UFC in der Mitte. DDI und UFC lassen sich mit der jeweiligen Vergrößerungstaste heranzoomen. Esc oder „Übersicht“ kehrt zur Gesamtansicht zurück. Schalter und HOTAS-Ersatzknöpfe gehören ebenfalls zum Cockpitrahmen; die externe Kontaktliste entfällt. Kontakte werden direkt im Radar markiert.

| Cockpitanzeige | Randtaste | Funktion |
| --- | --- | --- |
| Linkes HSI | OSB 6 / DATA | DATA rechts öffnen |
| Linkes HSI | OSB 7 / N-UP, OSB 8 / H-UP | Nord oben / Kurs oben |
| Linkes HSI, Mission 04 | OSB 11–13 | ALPHA / BRAVO / CHARLIE |
| Rechtes DATA, Mission 04 | OSB 1 / LAT, OSB 2 / LON | Breite / Länge zuordnen |
| Rechtes DATA | OSB 6–8 | DCML / SEC / GRID |
| UFC | ENT / Enter | Eingegebene Koordinaten bestätigen und auf der Karte anzeigen |
| Rechtes DATA | OSB 12 / CHECK | Kartenposition prüfen |
| Rechtes DATA, Mission 07 | OSB 13 / SAVE | Als WYPT 2 speichern |
| Rechtes DATA, Mission 07 | OSB 3 / WPT1, OSB 4 / WPT2 | Aktiven Wegpunkt wählen |
| Rechtes DATA, Mission 07 | OSB 14 / REVIEW | Aktiven Wegpunkt und Navigationsdaten bestätigen |
| HSI oder DATA | OSB 15 / FLY | Geprüfte Route starten |
| DDI | OSB 18 / MENU | Über MENU und DATA (OSB 9) beziehungsweise HSI links (OSB 10) zurückkehren |

Seit Version 0.11 sind ausschließlich die physischen Randtasten bedienbar; die Displaybeschriftungen sind keine Schaltflächen. UFC-Zahlen, Hemisphäre, Punkt und Leerzeichen lassen sich anklicken; vollständige MGRS-Buchstaben können per Tastatur eingegeben werden. Eingaben bleiben während des Flugs gesperrt; N-UP/H-UP bleibt bedienbar. Nach dem Treffpunkt erscheint die bekannte Waffenlernansicht rechts. Die Wende bleibt im Außenhorizont, HUD und auf der Karte sichtbar.

DATA-Seite, Randtastenzuordnung, CHECK/REVIEW/FLY und UFC-Formfelder sind weiterhin ein gekennzeichnetes Lernmodell. Die Version integriert sie räumlich in das Cockpit; sie bildet die realen UFC- und HSI-Tastensequenzen noch nicht vollständig ab. 71 automatisierte Prüfungen bestanden; eine praktische Sichtprüfung der Browserdarstellung war in dieser Umgebung nicht möglich.

## Änderungen in Version 0.6 – virtueller Kurvenflug

Mission 04 startet mit HDG 120° und einem Treffpunkt links voraus. Der virtuelle Pilot rollt in eine Linkskurve, dreht zum Treffpunkt und rollt wieder aus. Vorwärtsbewegung, Kurs und Schräglage entstehen aus demselben Zustandsmodell. Die Bewegung folgt dem Bug und verwendet keine lineare Verschiebung zwischen Start und Ziel. Dieselbe Verbesserung gilt für die Navigationsmissionen 05–07.

Die Begleitkamera aus Version 0.6 entfällt ab Version 0.7. Im Cockpit kippen Außenhorizont und HUD-Lagelinien passend zur Wende; die Instrumente bleiben fest eingebaut. Kursbezug, Zielrichtung und Distanz werden laufend aktualisiert. Die Lernkarte schaltet beim Flugstart auf „Kurs oben“: Das eigene Symbol zeigt nach oben, während Karte und Nordpfeil mit dem Kurs mitdrehen. „Nord oben“ lässt stattdessen den Jet auf einer festen Karte drehen. Die blaue Linie zeigt den geflogenen Weg, die gestrichelte grüne Linie die direkte Richtung zum Treffpunkt, keine vorgeschriebene gerade Flugspur. Die metrische Kartenprojektion verwendet denselben Maßstab in beide Richtungen.

Das Radar bleibt eine bugbezogene Darstellung: Ein geografischer Kontakt ändert während einer Wende seine relative Seitenlage, nicht die Ausrichtung des gesamten Radarbildschirms. Mission 04 startet weiter mit Radar OFF; die Navigationskarte ist das HSI/Kartenmodell. Die Drohne wird erst nach dem Treffpunkt als vorbereiteter Lernkontakt eingeblendet. Ihr Weiterflug ist geskriptet.

**Modellgrenzen:** vereinfachter horizontaler Flug ohne Wind, Schiebeflug, Pitch, Höhenänderungen oder Hornet-Flugregelung. Der Pilot verwendet 350 kt und höchstens 24° Schräglage; die Drehrate folgt `g · tan(bank) / speed`, das Einrollen ist auf 6° pro Simulationssekunde begrenzt. Das sind gewählte Lernparameter, keine validierte F/A-18C-Flugdynamik. Navigation läuft mit 12× Simulationszeit. Innerhalb von 150 m gilt der Treffpunkt als passiert; die Position springt dabei nicht auf die Koordinate. Danach fliegt der Jet mit 2× Simulationszeit weiter und rollt aus. Pause friert auch Flugposition und Schräglage ein.

## Änderungen in Version 0.5 – sieben spielbare Missionen

Die Navigationsmissionen 04–07 sind jetzt umgesetzt. Sie verwenden ein gemeinsames Koordinaten-, Karten- und Wegpunktmodell. In Mission 04 ordnest du LAT und LON zu und wählst den passenden Kartenpunkt. Mission 05 übt SEC-Eingabe und den Vergleich mit DCML. Mission 06 verwendet vollständige MGRS-Gitterreferenzen. Mission 07 trennt geprüfte Eingabe, Speichern als WYPT 2, aktive Wegpunktwahl und die Kontrolle von Richtung und Entfernung.

Die Nachricht gibt die Daten des fiktiven Treffpunkts vor. Bei SEC und DCML werden Hemisphäre, Grad, Minuten und gegebenenfalls Sekunden mit Leerzeichen beziehungsweise den dargestellten Winkelzeichen eingegeben. Beispiel DCML: `N36 15.500` / `W029 45.000`; Beispiel SEC: `N36 15 30.0` / `W029 45 00.0`. DCML bedeutet Grad und Dezimalminuten, nicht reine Dezimalgrade. Die Felder unterstützen Kopieren und Einfügen. Änderungen verwerfen die bisherige Eingabeprüfung; die Route wird erst nach erneuter Prüfung frei.

GRID verlangt hier eine vollständige WGS84-MGRS-Referenz mit Zone/Band, Gitterbuchstaben und gleich vielen Ost-/Nordwertstellen. In Mission 06 sind mindestens vier Stellen je Achse erforderlich (10-m-Zelle); dargestellt wird der Zellmittelpunkt. Das Koordinatenmodul verwendet WGS84/UTM mit Transverse-Mercator-Umrechnung und berücksichtigt die Sonderzonen von Norwegen und Svalbard. Unterstützt wird der UTM-Bereich von 80°S bis 84°N. Polare UPS-Referenzen und andere geodätische Datumsysteme sind nicht implementiert.

**Die Navigation bleibt ein Lernmodell:** Die Lernfelder sitzen seit Version 0.7 im UFC und ersetzen die vollständige originale UFC-Eingabesequenz. GRID ist hier eine vollständige Kartenreferenz, keine Nachbildung der verkürzten, kontextabhängigen Cockpiteingabe. HSI ist ein schematisches Lernformat. Die Karte ist eine geografisch zugeordnete, fiktive Sektorkarte ohne echte Geländegrundlage. Ihre UTM-Linien haben 10 km Abstand; die feinere Eingabezelle wird separat in Metern angegeben. Richtung wird bezogen auf geografisch Nord dargestellt, nicht magnetisch. Entfernung und Richtung werden mit einer kugelförmigen Großkreisnäherung berechnet; die UTM/MGRS-Umrechnung verwendet das WGS84-Ellipsoid.

Nach den erfüllten Navigationslernzielen startet „Treffpunkt anfliegen“ den virtuellen Piloten. Die geprüfte Route bleibt währenddessen fest; die Kartenorientierung kann weiter umgeschaltet werden. Die Flugdauer ergibt sich seit Version 0.6 aus Strecke und Wende im Zeitraffer. Nach Passage des Treffpunkts wird die aus Mission 01 bekannte AIM-9M-Übung vorbereitet: Waffe ausgewählt, Kühlung aktiv, Beladung bereits geprüft. Freigabe, IR-Sucherkontakt und Abzug bleiben bei dir. Jede der vier Missionen endet mit einem bestätigten Drohnenabschuss.

Missionen 01–09 sind spielbar, 10–20 bleiben Vorschläge. Diese Missionen starten seit Version 0.7 direkt mit HSI links und DATA rechts im Cockpit; nach dem Treffpunkt erscheint die Waffenlernansicht rechts. Alle neuen Aufgaben besitzen Zweck, erwartete Anzeigeänderung und Erklärung der Folgen eines fehlenden Schritts. Der Projektstand besteht 71 automatisierte Prüfungen einschließlich aller sieben vollständigen Missionsabläufe, Koordinaten-Referenzwerte, Formatfehler, MGRS-Rückumrechnungen, Positionsprüfung, Wegpunktwahl und pausiertem Pilotenflug. Eine praktische Sichtprüfung der Browserdarstellung war in dieser Umgebung weiterhin nicht möglich.

## Änderungen in Version 0.4

Alle Lernziele der drei bestehenden Missionen erklären jetzt ihren Zweck, die erwartete Änderung an der Anzeige und die Folge eines fehlenden Schritts. Die Erklärung zum nächsten offenen Ziel ist im Aufgabenbereich sichtbar. „Warum dieser Schritt?“ öffnet die vollständige Erklärung auch für frühere Ziele. Dabei pausiert die Übung; das Lesen kostet keine Lernpunkte.

Öffentlich dokumentierte Systemzusammenhänge und vereinfachte Spielregeln werden getrennt benannt. Dazu gehören die dargestellte Radarskala gegenüber physikalischer Reichweite sowie die zusätzliche Lernregel, zuerst STORES zu öffnen. Die Erklärungen ändern keine Freigaben oder Missionsbedingungen.

`LEHRGANG.md` enthält den Lehrgang für insgesamt 20 Missionen. Zum Stand 0.4 waren 01–03 spielbar und 04–20 Konzeptvorschläge; ab 0.5 sind auch 04–07 spielbar. Die Flugsteuerung bleibt ausgeschlossen.

Der Navigationsblock 04–07 umfasst LAT/LON, Koordinatenformate, MGRS/GRID und Wegpunkte. Er ersetzte vier frühere Vertiefungsvorschläge; es bleibt bei insgesamt 20 Missionen.

## Änderungen in Version 0.3

„TDC DEPRESS“ wird jetzt direkt als „Kontakt verfolgen“ erklärt. TDC ist der Controller für den Sensorcursor; DEPRESS bedeutet, ihn zu drücken. In den implementierten STT-Übungen bestätigt dieser Befehl den Kontakt unter dem Cursor und startet die Radarverfolgung. Er löst keinen Schuss aus. Diese Zuordnung ist kontextbezogen und beschreibt nicht alle Funktionen in anderen Radar- oder Sensormodi.

Eine zusätzliche, ausdrücklich als Lernhilfe bezeichnete Kontaktliste bietet große Klickflächen für dieselben Kontakte wie das Radarbild. Der Ablauf bleibt zweistufig: Kontakt anklicken = markieren; „Kontakt verfolgen“ oder Enter = bestätigen. „Markiert“ und „Wird verfolgt · STT“ werden unterschiedlich dargestellt. Die Kontaktwahl setzt den Tastaturfokus auf das Radar, damit Enter anschließend die Auswahl bestätigt. Der Zoom lässt sich direkt neben der Kontaktliste öffnen.

Beim Zielwechsel gibt es eine klar beschriftete Taste „Verfolgung lösen“; der originale Begriff UNDESIGNATE bleibt sichtbar. Ein Hinweis zeigt an, solange ein Flugkörper noch Radarunterstützung benötigt. Auch die übrigen Sensorbefehle tragen jetzt deutsche Hauptbeschriftungen mit dem Originalbegriff darunter.

Die Radar-Abtastlinie wird als CSS-Animation bewegt. Dadurch werden die interaktiven Radarflächen nicht mehr zehnmal pro Sekunde neu aufgebaut. Identische Displayinhalte behalten ihre DOM-Knoten und den Tastaturfokus. Größere Klickflächen erleichtern die Auswahl direkt im Radarbild. Die Kontaktliste ist eine zusätzliche Spielhilfe und keine zusätzliche reale Cockpitfunktion.

## Änderungen in Version 0.2

- Mission 02 trennt die Radarskala und den Sensorfokus in zwei eigenständige Lernschritte. Mission 03 verwendet dieselben getrennten Schritte.
- SCS RIGHT hat eine große, deutsch erklärte Taste unmittelbar unter den Displays. Hinweise markieren die tatsächliche Taste und scrollen sie ins Bild. Die Taste R erfüllt dieselbe Funktion.
- Die zusätzliche Lernansicht zeigt Ziele, Sucherkontakt, Flugkörper und Treffer unabhängig vom Radar. In Mission 01 ist sie rechts bereits geöffnet. Nach einem Schuss in Mission 02 oder 03 öffnet sie sich links, während das Radar rechts sichtbar bleibt.
- Funksprüche erscheinen als englische Untertitel mit deutscher Erläuterung. Falls der Browser eine lokale englische Stimme bereitstellt, werden sie gesprochen. Es werden keine entfernten Sprachdienste verwendet. „FUNK STUMM“ schaltet nur die Sprache aus; „Ton aus“ schaltet auch die übrigen Geräusche aus.
- Fox Two gehört zur AIM-9M, Fox One zur AIM-7M und Fox Three zur AIM-120B. Pitbull erscheint ausschließlich bei der aktiven Radarsucherphase der AMRAAM.

Die Lernansicht ist deutlich als Spielhilfe gekennzeichnet und bildet keine reale Radarspur oder zusätzliche echte Cockpitseite nach. Ihre Positionen und Flugbahnen sind schematisch. Sie ist über „Lernansicht“ in der Cockpit-Werkzeugleiste oder den TRAIN-Eintrag an OSB 8 erreichbar. Nach einem Treffer bleibt die Bestätigung kurz sichtbar, bevor die Auswertung erscheint.

SCS bedeutet Sensor Control Switch. In diesen Übungen legt SCS RIGHT den TDC-Bedienfokus auf das rechte DDI; die Raute rechts oben bestätigt ihn. Die Funktion wählt noch kein Ziel aus. Die AIM-9 verwendet Infrarotlenkung, kann aber mit einem vom Flugzeugradar verfolgten Ziel zusammenarbeiten. Sie besitzt keinen Pitbull-Zustand. Mission 01 benötigt kein Radar, verbietet ein eingeschaltetes Radar aber auch nicht mehr.

## Start

**Ohne Installation:** `Hornet-Trainer.html` im Browser öffnen. Diese gebündelte Datei enthält das gesamte Spiel und funktioniert offline. Die Datei ist das Ergebnis von `node build.cjs`.

**Zum Weiterentwickeln:** Im Projektordner `node server.cjs` starten, danach `http://localhost:4173` öffnen. Benötigt wird eine aktuelle Node.js-Version; keine zusätzlichen Pakete oder Downloads. Alternativ funktioniert auch `index.html` direkt, solange `styles.css` und `src` danebenliegen.

Tests: `node --test tests/*.test.cjs`.

## Die ersten drei Missionen

| Mission | Schwerpunkt | Abschluss |
| --- | --- | --- |
| 01 · Der erste Abschuss | STORES, AIM-9M, IR COOL, CAGE/UNCAGE | Eine Übungsdrohne abgeschossen |
| 02 · Kontakt halten | AIM-7M, Radar, Radarskala, Sensorfokus, TDC, STT | Eine Übungsdrohne bei gehaltener Radarverfolgung abgeschossen |
| 03 · Zwei Ziele, ein Ablauf | AIM-120B, aktive Sucherphase, Zielwechsel | Zwei Übungsdrohnen abgeschossen; Begleitflugzeug bleibt unbeschädigt |

Alle Missionen sind direkt zugänglich. Die Reihenfolge baut Wissen auf, wird aber nicht technisch erzwungen. Mission 03 verwendet bewusst einen Kontakt nach dem anderen; mehrfache TWS-Zielzuweisung gehört nicht zum aktuellen Modellumfang.

## Bedienung

Die funktionsfähigen kleinen DDI-Randtasten sind heller. Das Symbol oben rechts am Display öffnet den Zoom. `STORES` liegt im implementierten TAC-Menü an OSB 6; `RDR ATTK` am rechten DDI an OSB 10. Das Layout ist eine schematische Umsetzung des belegten Menükonzepts und noch kein vollständig verifiziertes Abbild der realen OSB-Zuordnung.

| Eingabe | Funktion |
| --- | --- |
| Shift + S | Weapon Select DOWN · AIM-9M |
| Shift + W | Weapon Select FWD · AIM-7M |
| Shift + D | Weapon Select RIGHT · AIM-120B |
| R | SCS RIGHT · Sensorfokus auf rechtes DDI |
| Radarstrich anklicken | TDC auf Kontakt bewegen; Maus-Unterstützung |
| Pfeiltasten | TDC bewegen |
| Enter | TDC DEPRESS |
| C halten / Bildschirmtaste halten | CAGE/UNCAGE |
| U | UNDESIGNATE |
| Leertaste / Abzug anklicken | Abzug |
| P | Pause / Fortsetzen |
| Escape | Zoom oder Informationsdialog schließen |

Wenn eine Schaltfläche Tastaturfokus hat, aktivieren Enter und Leertaste diese Schaltfläche entsprechend der Browserkonvention. Für den globalen Abzug den Fokus auf den Cockpithintergrund setzen oder die Abzugstaste anklicken.

Kein Zeitdruck. Hinweise erklären und markieren den nächsten offenen Lernschritt. Das Spiel prüft Systemzustände, keine starre Klickreihenfolge. Fehlgeschlagene Übungsschüsse erhalten einen Ersatzflugkörper. Beim Wechsel in einen anderen Tab oder bei Fokusverlust pausiert das Spiel. Nach Rückkehr mit „Fortsetzen“ weiterüben.

Abgeschlossene Missionen und Bestwerte werden im Browser gespeichert. Bei gesperrtem Browserspeicher stehen sie nur für die Sitzung bereit. Laufende Übungen werden beim Neuladen neu begonnen. Unter `file://` kann sich die Speicherung je nach Browser unterscheiden; ein lokaler Server bietet dafür eine feste Adresse.

## Genauigkeit und Modellgrenzen

**Dies ist ein Lernprototyp, keine vollständige originalgetreue F/A-18C-Simulation.** Die Grundlage ist die in Chuck’s Guide beschriebene DCS-F/A-18C, nicht die F/A-18E/F Super Hornet. Der aktuelle Stand bildet nur einen kleinen Ausschnitt der dokumentierten Bedienung ab.

Implementiert sind eine schematische STORES-Anzeige, Waffenwahl mit automatischem A/A, Master-Arm-Freigabe, IR-Kühlung, Radar-Betriebsart, Radarskala, Sensorfokus, TDC und vereinfachte STT-Verfolgung. Nicht behandelte Anzeigen (UFC, RWR und Flugwerte) sind vorbereitet beziehungsweise dekorativ und werden nicht als bedienbare Funktionen angeboten. Die Waffenstationen sind schematisch und nicht stationsgenau modelliert.

Erfassung, Geometrie, Kühlzeit, Sucherhalteverhalten, aktive Sucherphase und Trefferzeiten sind vorgegebene Spielparameter. Es gibt keine realistische Flugkörperphysik, keine vollständige Radar- oder IFF-Simulation und keine realistischen Einsatzgrenzen. Die Unterstützung der halbaktiven und aktiven Radarwaffen ist eine vereinfachte Spielregel. Bei gültigen Spielbedingungen trifft der Flugkörper nach Ablauf seiner Szenariozeit. Die Freund-/Übungszielkennung stammt aus dem Szenario; eine fehlende IFF-Antwort allein wäre keine Feindidentifikation. Eine Schusssperre gegen das Begleitflugzeug dient dem Lernablauf und behauptet keine reale Waffensperre.

Eine spätere Stufe hoher Bediengenauigkeit erfordert einen systematischen Abgleich jedes Menüs und Zustandsübergangs mit einer festgelegten DCS-/Dokumentversion. Die Quellen sind deshalb auch im Spiel zugänglich. Es werden keine übernommenen Cockpitbilder oder Handbuchseiten mitgeliefert.

## Öffentliche Referenzen

Recherche am 11. Dezember 2026. Implementierungsreferenz: [Chuck’s F/A-18C Guide](https://chucksguides.com/aircraft/dcs/fa-18c/).

Navigation ergänzt am 12. Dezember 2026:

- [HSI DATA A/C – DCML und SEC](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/674.page.html)
- [HSI DATA WYPT – POSN, GRID und PRECISE](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/675.page.html)
- [GRID / MGRS im Guide](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/685.page.html)
- [NGA – Coordinate Systems / MGRS, einschließlich Referenzbeispiel 15SWC8081751205](https://earth-info.nga.mil/?action=coordsys&dir=coordsys)
- [EPSG Guidance Notes / Methode 9807](https://epsg.org/guidance-notes.html)
- [MGRS-Dokumentation des Autors der Geodesy-Bibliothek mit Referenzwerten für 31U DQ 48251 11932](https://www.movable-type.co.uk/scripts/geodesy/docs/module-mgrs-Mgrs.html)

Die Projektimplementierung ist eigenständig und lädt keine dieser Bibliotheken oder Kartendienste. MGRS-Werte werden als Zellreferenzen behandelt; die Ausgabe verwendet eine gekürzte Stellenauflösung und keine Rundung in die Nachbarzelle. Die Beispieldaten dienen ausschließlich der Verifikation der Koordinatenumrechnung.

- [STORES / SMS, Seite 371](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/371.page.html)
- [AIM-9M / Weapon Select, Seite 580](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/580.page.html)
- [AIM-9M mit Radarunterstützung, Seite 582](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/582.page.html)
- [AIM-7M / Sensorfokus, Seite 589](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/589.page.html)
- [TDC / Radarverfolgung, Seite 590](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/590.page.html)
- [AIM-120B, Seite 593](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/593.page.html)
- [Pitbull / aktive Radarlenkung, Seite 598](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/598.page.html)
- [Fox One / Two / Three, Seite 261](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/261.page.html)
- [Radarskala, Seite 185](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/185.page.html)
- [RWS / Sensorfokus, Seite 187](https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/187.page.html)
- [Offizielles DCS-Handbuch als ergänzende Referenz](https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-hornet_early_access_guide_en/)

## Aufbau

- `src/engine.js`: DOM-unabhängige Systemzustände, Missionsdaten, Lernziele, Schüsse und Auswertung.
- `src/navigation.js`: LAT/LON-Parser und Darstellung, WGS84/UTM/MGRS-Umrechnung, Richtung und Entfernung.
- `src/flight.js`: vereinfachter koordinierter Kurvenflug, Vorwärtsbewegung, Wegpunktpassage und Flugspur.
- `src/cockpit-navigation.js`: Navigationsanzeigen in den DDI, gemeinsame Tastenzuordnung für Randtasten und Displaybeschriftungen.
- `src/hud.js`: HUD-Daten und -Symbole, zielbezogene ACT/TOF/TTG-Anzeigen sowie Missionen 08–09 mit Fragen, Momentaufnahmen und DDI-Bedienung.
- `src/effects.js`: unabhängige visuelle Uhr, Trefferblitz und entfernungsabhängige Rauchdarstellung am gespeicherten Trefferort.
- `src/nav-missions.js`: Missionen 04–07 mit vollständigen Lernzielen und Erklärungen.
- `src/app.js`: SVG-Anzeigen, Interaktion, Audio, Dialoge und lokale Speicherung.
- `src/feedback.js`: Radarunabhängige Lernansicht und Flugkörper-Statusbeschriftungen.
- `index.html` und `styles.css`: Cockpit und Benutzeroberfläche.
- `tests/engine.test.cjs`: 17 Prüfungen einschließlich aller drei vollständigen Missionsabläufe, Wiederholungen und Fehlerpfaden.
- `tests/artifact.test.cjs`: Drei weitere Prüfungen auf vollständige Bedienelemente, aktuelle Offline-Bündelung und syntaktisch gültiges JavaScript.
- `tests/feedback.test.cjs`: Neun Prüfungen zu getrennten Lernzielen, SCS-Hinweis, IR-Darstellung, Pitbull, Funkereignissen und Erhalt des Radarbilds.
- `tests/interaction.test.cjs`: Sechs zusätzliche Prüfungen zu Markieren/Bestätigen, verständlichen Zuständen, Zielwechsel, Tastatur-/Mausgleichheit, Pause und stabilen Displayknoten.
- `tests/lessons.test.cjs`: Drei zusätzliche Prüfungen auf vollständige Erklärungen, unveränderte Spielzustände beim Lesen und systemspezifische Abschlussbegründungen. Insgesamt 38 erfolgreiche Prüfungen.
- `tests/navigation.test.cjs`: 17 zusätzliche Prüfungen einschließlich der vier vollständigen Navigationsmissionen. Insgesamt 55 erfolgreiche Prüfungen.
- `tests/flight.test.cjs`: sieben Prüfungen zu Bewegung entlang des Bugs, Schräglage und Drehrate, Weiterflug, Kartenmaßstab und Rotation, gemeinsamen Anzeigen, relativen Radarkontakten sowie gleicher Flugbahn bei unterschiedlichen Aktualisierungsintervallen. Insgesamt 62 erfolgreiche Prüfungen.
- `tests/cockpit-navigation.test.cjs`: neun Prüfungen einschließlich aller vier Missionsabschlüsse über die Cockpit-Tastenzuordnung, Sperren, Menürückkehr, Anzeigen und HTML-Struktur. Insgesamt 71 erfolgreiche Prüfungen.
- `tests/engagement.test.cjs`: acht Prüfungen zu Erfassung, Reichweitengrenzen, gemeinsamer Anzeige, RNE-Übergang, Blinkphase, Pause, Zielwechsel, Radarverlust und weiter erforderlicher Radarunterstützung. Insgesamt 79 erfolgreiche Prüfungen.
- `tests/hud.test.cjs`: neun Prüfungen zu vollständigen Tutorial-Abschlüssen, Fragen und Sperren, Pause, Anzeigezuständen, Flugweg gegenüber Bugrichtung, Ziel außerhalb des HUD und zugeordneten Live-Zeitangaben. Insgesamt 88 erfolgreiche Prüfungen.
- `tests/physical-controls.test.cjs`: sechs Prüfungen zu nicht interaktiven Bildflächen, TDC-Auswahl ohne Zielklick, Mission 04 ohne UFC-Anweisung sowie Treffer-, Rauch-, Pause- und Perspektivzuständen. Insgesamt 94 erfolgreiche Prüfungen.
- `LEHRGANG.md`: Vorschlag für maximal 20 Missionen mit Schwerpunkt, Zweck, Übungsaufgabe und Abschluss.
- `build.cjs`: Erstellt die eigenständig startbare HTML-Datei.
- `server.cjs`: Optionaler lokaler Webserver ohne Abhängigkeiten, nur auf Loopback erreichbar.


Version 0.12.1: Auftrag und Erklärung sind dauerhaft in einer eigenen rechten Spalte sichtbar, auch im Vollbild. Es gibt keinen Schließen-/Ausklappschalter mehr. Die Cockpitmodule sind enger nebeneinander angeordnet; bei schmalen Fenstern scrollt nur der Cockpitbereich horizontal.


Version 0.12.2: FPP und AMPCD bilden einen nach oben gerückten Mittelstapel ohne den bisherigen großen Zwischenraum. Die seitlichen DDI stehen tiefer und sind flacher dimensioniert; die Waffenwahltasten liegen nebeneinander. Die Außenansicht reicht hinter der abgestuften Instrumententafel bis über die seitlichen DDI. Die rechte Spalte mit Auftrag und Erklärung bleibt dauerhaft sichtbar.


Version 0.12.3: Das mittlere FPP mit MASTER MODE beginnt an exakt derselben oberen Rasterkante wie beide DDI. Das AMPCD sitzt direkt darunter und passt in den verbleibenden Bereich. Die Außenansicht und die dauerhaft sichtbare rechte Lernspalte bleiben erhalten.


Version 0.12.4: Größere DDI bei einer um sechs Prozent zurückgenommenen Panelansicht. Die gemeinsame Oberkante mit dem FPP bleibt erhalten. Der HUD-Rahmen verwendet jetzt das native 400:225-Seitenverhältnis, HUD und Treffer-Effekte liegen deckungsgleich darüber. Explizites proportionserhaltendes SVG-Skalieren und eine quadratische AMPCD-Bildfläche verhindern ungleichmäßiges Strecken beim Einpassen.


Version 0.12.5: HUD-Zoom-Button samt zugehöriger Hinweise entfernt. Das gesamte untere Cockpitpanel ist gegenüber Version 0.12.4 nochmals um rund sechs Prozent kleiner. Proportionen und gemeinsame Oberkante der Module sowie die dauerhaft sichtbare rechte Lernspalte bleiben erhalten.


Version 0.14.1: Die rechte Bedienkonsole erhält so viel Höhe wie ihre tatsächlichen Inhalte benötigen. Ein ResizeObserver berücksichtigt umbrochene Statusmeldungen, Fenstergrößen und eingeblendete EW-Tasten. Der reservierte Platz wird im Cockpitraster berücksichtigt; DDI bleiben bei wenig Höhe proportional passend. Die Bedienkonsole hat keinen inneren Scrollbereich mehr.
