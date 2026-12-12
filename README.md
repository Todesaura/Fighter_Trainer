# Hornet Systems Trainer

Spielbarer Browser-Prototyp eines F/A-18C-Cockpittrainers. Feste Ansicht mit Displayzoom, deutsche Lernhilfen, englische Cockpitbeschriftungen. Die Flugbahn ist vorgegeben; die Pfeiltasten bewegen nur den Sensorcursor.

## Änderungen in Version 0.8 – verständliche Missionseinleitungen

Alle sieben Missionen erklären vor dem Start das jeweilige System, den Zweck der Bedienung und den erwarteten Lernnachweis. Mission 01 erklärt die AIM-9M als passive IR-Kurzstreckenwaffe, Detektorkühlung und CAGE/UNCAGE sowie den Unterschied zwischen einer öffentlichen Reichweitenangabe und berechneten RMIN/RMAX/RNE. NAVAIR nennt 10–18 miles in seiner öffentlichen Produktübersicht; diese Originaleinheit wird nicht als NM ausgegeben. Das DCS-Handbuch beschreibt die AIM-9-Reichweitenanzeigen bei Radaraufschaltung und ein blinkendes SHOOT innerhalb RNE. Das ist keine Treffergarantie.

Der aktuelle Trainer berechnet weiterhin keine No-Escape-Zone und zeigt keinen vollständigen NIRD/ASE-Kreis. Sein SHOOT bestätigt Bedienbedingungen. Diese Grenze steht direkt im Briefing, damit niemand nach einer noch nicht vorhandenen Anzeige suchen muss. Mission 02 erklärt halbaktive Radarlenkung und getrennte Sensor-/Display-/Fokuszustände, Mission 03 die aktive Sucherphase und den Zielwechsel. Missionen 04–07 erklären Koordinaten, Formate, MGRS-Auflösung und gespeicherte gegenüber aktiven Wegpunkten.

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
| Rechtes DATA | OSB 11 / ENTER | Eingabe darstellen; alternativ ENT im UFC |
| Rechtes DATA | OSB 12 / CHECK | Kartenposition prüfen |
| Rechtes DATA, Mission 07 | OSB 13 / SAVE | Als WYPT 2 speichern |
| Rechtes DATA, Mission 07 | OSB 3 / WPT1, OSB 4 / WPT2 | Aktiven Wegpunkt wählen |
| Rechtes DATA, Mission 07 | OSB 14 / REVIEW | Aktiven Wegpunkt und Navigationsdaten bestätigen |
| HSI oder DATA | OSB 15 / FLY | Geprüfte Route starten |
| DDI | OSB 18 / MENU | Über MENU und DATA (OSB 9) beziehungsweise HSI links (OSB 10) zurückkehren |

Displaybeschriftungen sind zusätzlich anklickbar und per Tab/Enter bedienbar. UFC-Zahlen, Hemisphäre, Punkt und Leerzeichen lassen sich anklicken; vollständige MGRS-Buchstaben können per Tastatur eingegeben werden. Eingaben bleiben während des Flugs gesperrt; N-UP/H-UP bleibt bedienbar. Nach dem Treffpunkt erscheint die bekannte Waffenlernansicht rechts. Die Wende bleibt im Außenhorizont, HUD und auf der Karte sichtbar.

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

Missionen 01–07 sind spielbar, 08–20 bleiben Vorschläge. Diese Missionen starten seit Version 0.7 direkt mit HSI links und DATA rechts im Cockpit; nach dem Treffpunkt erscheint die Waffenlernansicht rechts. Alle neuen Aufgaben besitzen Zweck, erwartete Anzeigeänderung und Erklärung der Folgen eines fehlenden Schritts. Der Projektstand besteht 71 automatisierte Prüfungen einschließlich aller sieben vollständigen Missionsabläufe, Koordinaten-Referenzwerte, Formatfehler, MGRS-Rückumrechnungen, Positionsprüfung, Wegpunktwahl und pausiertem Pilotenflug. Eine praktische Sichtprüfung der Browserdarstellung war in dieser Umgebung weiterhin nicht möglich.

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
- `LEHRGANG.md`: Vorschlag für maximal 20 Missionen mit Schwerpunkt, Zweck, Übungsaufgabe und Abschluss.
- `build.cjs`: Erstellt die eigenständig startbare HTML-Datei.
- `server.cjs`: Optionaler lokaler Webserver ohne Abhängigkeiten, nur auf Loopback erreichbar.
