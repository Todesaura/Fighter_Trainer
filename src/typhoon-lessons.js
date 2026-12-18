(function(root) {
  'use strict';
  function createLessons({picture,targetIndicated,ready}) {
    const task=(id,title,action,why,expected,guide,done,extra={})=>({
      id,title,action,observe:action,why,expected,guide,done,
      without:'Der Schritt bleibt offen, solange die genannte Voraussetzung fehlt. Prüfe den beschriebenen Schalter und die Anzeige; anschließend kannst du fortfahren.',...extra
    });
    const read=(id,title,action,why,expected,guide,check)=>task(id,title,action,why,expected,guide,
      s=>check(s)&&s.acknowledged.includes(s.step),{confirm:true,check});
    const weapon=(name)=>task('weapon-'+name,name+' auswählen',
      name==='GUN'?'Drücke GUN auf der rechten HOTAS-Konsole.':(name==='ASRAAM'||name==='IRIS-T'||name==='AIM-9M'?'Drücke SR':'Drücke M/L')+' auf der rechten HOTAS-Konsole, bis '+name+' ausgewählt ist.',
      'Die Waffenwahl legt den Waffentyp fest. Sie ersetzt weder Zielerfassung noch die drei getrennten Freigaben.',
      'Im HUD steht A/A '+name+'. STORES kennzeichnet den ausgewählten Typ und seinen Restbestand.','stores',s=>s.weapon===name);
    const stores=()=>read('stores','Waffenbestand auf STORES prüfen',
      'Öffne am rechten MHDD mit MENU das Format STORES. Lies die Waffenarten und Restbestände. Bestätige danach mit Weiter.',
      'Vor der Waffenwahl sollst du wissen, welche Typen und Bestände vorhanden sind. Das rechte Display zeigt Systemdaten; der Cursorfokus ist eine eigene Einstellung.',
      'Rechts steht STORES. Neben ASRAAM steht anfangs 2, neben METEOR 4 und neben GUN 150.','stores',s=>s.pages.R==='STORES'&&!s.menus.R);
    const radarPower=()=>[
      task('radar-on','Radar einschalten','Drücke RADAR ON auf der linken Systemkonsole.',
        'Das Radargerät und seine Sendefreigabe werden getrennt bedient. RADAR allein genügt noch nicht für eine lokale Erfassung.',
        'RADAR ON ist aktiv. Solange XMIT fehlt, zeigt ATTK weiterhin RADAR SILENT.','radar',s=>s.radar),
      task('xmit','Radarsendung freigeben','Drücke XMIT NORM auf der linken Systemkonsole.',
        'Erst die Sendefreigabe ermöglicht im Trainer die eigene Radarsuche innerhalb der eingestellten Abdeckung.',
        'Auf ATTK verschwindet RADAR SILENT. Ein erreichbarer eigener Kontakt trägt die Quelle RADAR.','radar',s=>s.xmit)
    ];
    const identify=()=>task('iff','IFF auf NORM schalten','Drücke IFF NORM links auf der Systemkonsole.',
      'IFF ist eine Identifikationshilfe. Die Freigabe für A stammt hier ausdrücklich aus dem Szenario; eine fehlende Antwort allein beweist keine Feindzugehörigkeit.',
      'IFF NORM ist aktiv. A ist das freigegebene Übungsziel; F bleibt als Freund gekennzeichnet.','iff',s=>s.iff);
    const acquire=(suffix='')=>[
      task('focus'+suffix,'Cursor dem linken ATTK zuweisen','Falls links ein anderes Format geöffnet ist: MENU, ATTK. Drücke danach FOCUS auf der HOTAS-Konsole, bis L angezeigt wird.',
        'Der XY-Cursor bedient genau ein MHDD. Der Fokus wählt das Display, aber noch kein Ziel.',
        'Die HOTAS-Taste zeigt FOCUS L. Links steht ATTK und oben L / CURSOR.','overview',s=>s.focus==='L'&&s.pages.L==='ATTK'&&!s.menus.L),
      read('cursor'+suffix,'Cursor auf Kontakt A legen','Bewege den Cursor mit den Pfeiltasten oder dem Pfeilfeld auf das A-Symbol. Wenn er bereits dort liegt, prüfe die Position. Drücke dann Weiter.',
        'Die Cursorposition ist zunächst nur eine Markierung. Erst CURSOR DEPRESS übernimmt den Kontakt zur Verfolgung.',
        'Die gelben Cursormarken umschließen A. A ist ein lokaler RADAR-Kontakt innerhalb der Anzeige.','tracks',s=>{const p=picture(s);return p.radar&&Math.hypot(s.cursor.x-p.x,s.cursor.y-p.y)<.13;}),
      task('track'+suffix,'Kontakt A bestätigen','Drücke CURSOR DEPRESS auf der rechten Konsole oder Enter.',
        'Der Waffenrechner benötigt für diese Radarwaffen eine eigene bestätigte Zielverfolgung; ein Datenlinksymbol allein genügt nicht.',
        'ATTK zeigt RADAR STT. A erhält einen Verfolgungsrahmen sowie Entfernung und Zielhöhe.','tracks',s=>s.lock==='A')
    ];
    const radar=()=>[...radarPower(),identify(),...acquire()];
    const cool=()=>[
      task('cool-on','IR-Sucherkühlung einschalten','Drücke IR COOL auf der linken Systemkonsole.',
        'Ein ausgewählter IR-Flugkörper hat einen eigenen Bereitschaftszustand. Waffenwahl und Kühlung sind getrennte Aufgaben.',
        'IR COOL ist aktiv. Der Sucher ist während der kurzen Vorbereitungszeit noch nicht einsatzbereit.','ir',s=>s.coolOn),
      task('cool-ready','Sucherbereitschaft abwarten','Lasse IR COOL eingeschaltet und warte vier Sekunden. Du musst keine weitere Taste drücken.',
        'Die vier Sekunden sind ein verkürzter Übungswert. Ein eingeschalteter Schalter bedeutet noch nicht, dass die Vorbereitung beendet ist.',
        'Nach der Kühlzeit kann der Sucher eine passende Zielzuweisung nutzen. IR LOCK erscheint erst bei tatsächlicher Erfassung.','ir',s=>s.cool>=4)
    ];
    const helmet=()=>task('hmd-on','Helmhinweis einschalten','Drücke HMD im oberen Display-Bedienfeld.',
      'Der feste Helm-Übungsblick gibt eine Suchrichtung vor. Er ersetzt keine Sucherbereitschaft und erzeugt keinen Radartrack.',
      'A erscheint mit einer HMD- beziehungsweise IR-Quellenangabe im HUD und auf ATTK.','hmd',s=>s.hmd);
    const irCheck=(silent=false)=>read('ir-check','IR-Erfassung am Ziel prüfen',
      'Lies den Zielhinweis zu A im HUD und auf ATTK. Prüfe IR LOCK. '+(silent?'Lasse das Radar ausgeschaltet. ':'')+'Drücke nach dem Vergleich Weiter.',
      'Der Zielhinweis zeigt, wohin der Sucher blickt. Erst IR LOCK bestätigt den erfassten Kontakt. RADAR SILENT und eine gültige IR-Erfassung können gleichzeitig bestehen.',
      'IR LOCK ist sichtbar. A ist als IR SEEKER gekennzeichnet, sofern kein zusätzlicher eigener Radartrack angezeigt wird.',
      'ir',s=>s.irLock&&targetIndicated(s)&&(!silent||!s.radar));
    const ir=(name,withHelmet=true,silent=false)=>[weapon(name),...cool(),...(withHelmet?[helmet()]:[]),irCheck(silent)];
    const arm=()=>[
      task('mass','MASS auf LIVE schalten','Drücke MASS LIVE links auf der Systemkonsole.',
        'Die zentrale Freigabe ist die erste von drei getrennten Freigaben im gezeigten Mod-Bedienmodell.',
        'MASS zeigt LIVE. WEAPON LIVE und HOTAS ARM müssen zusätzlich freigegeben werden.','arming',s=>s.mass==='LIVE'),
      task('live','Waffenstatus auf LIVE stellen','Drücke WEAPON LIVE neben den MASS-Tasten.',
        'Der Waffenstatus TRAIN und die zentrale Freigabe sind unterschiedliche Zustände.',
        'WEAPON LIVE ist aktiv; die Waffenstatuszeile zeigt LIVE statt TRAIN.','arming',s=>s.weaponLive),
      task('arm','HOTAS ARM einschalten','Drücke ARM auf der rechten HOTAS-Konsole.',
        'Der zusätzliche Arm-Befehl vervollständigt die drei Mod-Freigaben. Er ersetzt keine gültige Zielerfassung.',
        'ARM ist aktiv. MASS LIVE, WEAPON LIVE und ARM sind jetzt gemeinsam gesetzt.','arming',s=>s.hotasArm)
    ];
    const finish=(guide='meteor')=>[
      ...arm(),
      read('ready','Abschussbereitschaft prüfen','Prüfe Ziel A und die Freigabeanzeige. Lies SHOOT im HUD. Bei INHIBIT steht der fehlende Zustand im Warnfeld. Drücke dann Weiter.',
        'Ein ausgewählter Waffentyp ist noch keine vollständige Abschussbereitschaft. Zielerfassung und Freigaben müssen gleichzeitig gültig sein.',
        'A ist angezeigt; das HUD und Warnfeld melden SHOOT. Die Entfernung und Waffenwerte bleiben Übungswerte.',guide,s=>!ready(s)),
      task('launch','Waffe auf A abgeben','Drücke A/A TRIGGER rechts oder die Leertaste.',
        'Erst der Abzug startet den Flugkörper beziehungsweise die Kanonensalve. Eine Freigabe allein ist noch kein Abschuss.',
        'WEAPON AWAY erscheint. Der Funk meldet Fox Two, Fox Three oder Guns entsprechend der ausgewählten Waffe.',guide,s=>!!s.shot||s.kills>0,{launch:true}),
      task('hit','Bestätigten Abschuss abwarten','Beobachte den Flug bis zur Treffermeldung. Bei Radarwaffen: Halte RADAR und XMIT sowie den Track bis zum aktiven Sucher; ACT wechselt danach zu TTG.',
        'Die gestartete Waffe ist noch kein bestätigter Treffer. Früher Verlust der Radarunterstützung führt zum Fehlschuss mit Ersatzflugkörper. IR-Waffen benötigen nach dem Start keinen Radartrack.',
        'Nach dem Flug meldet der Funk Target A hit. Erst der bestätigte Treffer beendet die Mission.',guide,s=>s.kills>0)
    ];
    const range80=()=>task('range80','Radarbereich auf 80 NM stellen','Drücke RNG an der linken ATTK-Randtaste, bis 80 NM angezeigt wird.',
      'Ein entfernter Kontakt kann außerhalb der aktuell dargestellten Entfernung liegen. Die Skala ändert nicht den seitlichen Suchwinkel.',
      'Oben auf ATTK steht 80 NM. Der entfernte Kontakt liegt nun innerhalb der Entfernungsskala.','radar',s=>s.range===80);
    const elevation=()=>task('elevation','Antennenhöhe auf +10 stellen','Drücke EL + an der linken ATTK-Randtaste zweimal, bis EL +10 angezeigt wird.',
      'Entfernungsbereich und Höhenabdeckung sind verschiedene Einstellungen. Der hohe Kontakt braucht zusätzlich die passende Antennenhöhe.',
      'EL zeigt 10 Grad; die darunter angegebene Höhenabdeckung umfasst das Ziel bei 40 KFT.','radar',s=>s.elevation>=10);
    const dl=()=>task('dl-on','Datenlink einschalten','Drücke DL ON auf der linken Systemkonsole.',
      'AWACS liefert ein fremdes Lagebild. Ein Datenlinkkontakt ist noch kein eigener Radarlock.',
      'Das HUD kennzeichnet A als DATALINK. Auf einer zu kleinen Karte steht A OUTSIDE MAP RANGE.','mids',s=>s.dl);
    const dass=()=>[
      task('dass-on','DASS einschalten','Drücke DASS ON links auf der Systemkonsole.',
        'Der Warnempfänger arbeitet unabhängig vom eigenen Angriffsradar.',
        'DASS ON ist aktiv. Die Warninformationen können auf dem rechten MHDD aufgerufen werden.','dass',s=>s.dass),
      task('dass-page','DASS-Format rechts öffnen','Drücke am rechten MHDD MENU und anschließend die Randtaste DASS.',
        'Das Einschalten eines Systems und das Auswählen seines Anzeigeformats sind getrennte Handlungen.',
        'Rechts steht DASS. Die Rundumdarstellung zeigt die vorbereiteten Emitter.','dass',s=>s.pages.R==='DASS'&&!s.menus.R),
      read('dass-read','Richtung der Warnung lesen','Suche SA-6 rechts hinten in der DASS-Darstellung. Vergleiche die Rundumsicht mit dem nach vorn gerichteten ATTK. Drücke dann Weiter.',
        'Die DASS-Ringe kennzeichnen Priorität; sie sind keine präzise Entfernungsskala. Ein Emitter ist nicht automatisch das Luftziel A.',
        'SA-6 steht rechts unten in der Rundumsicht. Das eigene Radar muss dafür nicht eingeschaltet sein.','dass',s=>s.dass&&s.pages.R==='DASS')
    ];
    const missions=[
      {id:'t1',title:'Der erste IR-Abschuss',intro:'Du beginnst bereits in der Luft. Lerne Waffenbestand, Auswahl, Kühlung und Helmzuweisung in einzelnen Schritten. Der bestätigte IR-Abschuss beendet die Übung.',guide:'ir',near:true,
        steps:[stores(),...ir('ASRAAM',true,true),...finish('ir')]},
      {id:'t2',title:'Meteor: die drei Freigaben',intro:'Schalte Radar und Sendefreigabe getrennt ein. Weise den Cursor zu, bestätige A und prüfe jede der drei Freigaben vor dem Meteor-Abschuss.',guide:'meteor',
        steps:[...radar(),weapon('METEOR'),...finish()]},
      {id:'t3',title:'AWACS ist kein Radarlock',intro:'Vergleiche erst den fremden Datenlinkkontakt mit einer eigenen Erfassung. Passe Entfernung und Antennenhöhe getrennt an; danach folgt der AMRAAM-Abschuss.',guide:'mids',distant:true,
        steps:[dl(),read('dl-read','Fremden Kontakt erkennen','Lies DATALINK am HUD-Zielhinweis. Auf ATTK ist ein sichtbarer Datenlinkkontakt gestrichelt. Bestätige mit Weiter.',
          'Eine fremde Lageinformation liefert noch keine eigene Zielverfolgung für die Radarwaffe.','A ist als DATALINK gekennzeichnet; RADAR ist noch ausgeschaltet.','mids',s=>s.dl&&!picture(s).radar),range80(),elevation(),...radar(),weapon('AIM-120C'),...finish()]},
      {id:'t4',title:'IR: Suchkopf statt Radar',intro:'Unterscheide PIRATE-Winkelhinweis, Helmzuweisung und Suchererfassung. Jede Anzeige wird einzeln erklärt. Das Radar bleibt für den IR-Abschuss ausgeschaltet.',guide:'ir',near:true,
        steps:[task('pirate','PIRATE-Konzeptdemo einschalten','Drücke PIRATE ON links auf der Systemkonsole.',
          'Der passive Sensor liefert in dieser Konzeptdemo einen Winkelhinweis und keine gemessene Radarentfernung.',
          'ATTK zeigt A IRST / RANGE -. Auf der Karte steht BEARING ONLY.','pirate',s=>s.pirate),
          read('pirate-read','Winkelhinweis von Erfassung unterscheiden','Vergleiche IRST / RANGE - auf ATTK mit dem fehlenden Radartrack. Drücke danach Weiter.',
            'PIRATE ist ein eigener passiver Sensor. Sein Winkelhinweis ist weder ein Radar-STT noch bereits ein Lock des Waffensuchers.',
            'A ist als IRST ANGLE gekennzeichnet. IR LOCK fehlt noch.','pirate',s=>picture(s).pirate&&!s.irLock),...ir('IRIS-T',true,true),...finish('ir')]},
      {id:'t5',title:'ACM & Sidewinder',intro:'Aktiviere Radar, Sendefreigabe und IFF einzeln. Wähle anschließend den ACM-Suchmodus und beobachte seine Erfassung vor der Übergabe an die Sidewinder.',guide:'acm',near:true,
        steps:[...radarPower(),identify(),task('acm-mode','ACM HUD auswählen','Drücke ACM HUD auf der rechten HOTAS-Konsole.',
          'Der Modus verwendet einen begrenzten vorwärts gerichteten Suchraum für nahe Kontakte.',
          'ATTK zeigt den Modus ACM HUD, solange noch kein STT besteht.','acm',s=>s.acm==='HUD'),
          task('acm-track','Automatische Erfassung abwarten','Lasse Radar und XMIT eingeschaltet. Warte etwa zwei Sekunden; der virtuelle Pilot richtet das Flugzeug aus.',
            'Die Moduswahl und der daraus entstehende Zieltrack sind zwei verschiedene Zustände.',
            'A erhält einen Rahmen; ATTK zeigt RADAR STT.','acm',s=>s.acm==='HUD'&&s.lock==='A'),...ir('AIM-9M',false),...finish('ir')]},
      {id:'t6',title:'DASS: Warnung rundum',intro:'Schalte den Warnempfänger ein, lies die Rundumsicht und führe Programmwahl und Ausgabe getrennt aus. Anschließend folgt der bekannte IR-Abschuss.',guide:'dass',near:true,
        steps:[...dass(),task('program','TRAIN P3 auswählen','Drücke DASS PGM oben am Bedienfeld, bis TRAIN P3 angezeigt wird.',
          'Die Programmwahl legt ein Übungspaket fest. Die Auswahl allein verbraucht noch keine Täuschmittel.',
          'DASS zeigt TRAIN P3; der Bestand bleibt zunächst 60C und 60F.','cm',s=>s.program===3),
          task('dispense','Gewähltes Programm ausgeben','Drücke DISPENSE auf der rechten HOTAS-Konsole einmal.',
            'Erst die Ausgabe verbraucht das gewählte Paket. TRAIN P3 enthält hier zwei Chaff und zwei Flares.',
            'Der Bestand sinkt auf 58C und 58F.','cm',s=>s.lastProgram===3),
          read('stock','Verbrauch prüfen','Lies C und F unten auf DASS. Vergleiche den Bestand mit dem Ausgangswert 60/60. Drücke Weiter.',
            'Eine Ausgabe lässt sich am tatsächlichen Bestand prüfen. Das Übungspaket garantiert keine Abwehrwirkung.',
            'Nach genau einer P3-Ausgabe stehen C 58 und F 58.','cm',s=>s.lastProgram===3),
          task('emerg','Notpaket ausgeben','Drücke EMERG auf der rechten Konsole einmal.',
            'Das Notpaket ist vom ausgewählten normalen Programm getrennt. Es verbraucht hier zusätzlich 4C und 4F.',
            'Nach der ersten P3-Ausgabe und einem Notpaket verbleiben C 54 und F 54.','cm',s=>s.emerg>0),...ir('ASRAAM'),...finish('ir')]},
      {id:'t7',title:'Radar: Suchraum und Neuaufschaltung',intro:'Vergleiche die Entfernungsskalen. Bestätige A, löse STT und erfasse denselben Kontakt erneut. Jeder Bedienvorgang wird einzeln geführt.',guide:'tracks',
        steps:[task('range20','20 NM einstellen','Drücke RNG am linken ATTK, bis 20 NM angezeigt wird.',
          'Die NM-Skala begrenzt die dargestellte Entfernung, nicht den seitlichen Suchwinkel.','ATTK zeigt 20 NM. Der vorbereitete Kontakt liegt anfangs weiter entfernt.','radar',s=>s.range===20),
          read('range-read','Entfernungsskala lesen','Prüfe die Angabe 20 NM oben im ATTK. Drücke Weiter.',
            'Ein Kontakt außerhalb der dargestellten Entfernung wird durch diese Skala noch nicht sichtbar.','20 NM ist ein Anzeigebereich und keine Änderung der Waffenleistung.','radar',s=>s.range===20),
          task('range40','Auf 40 NM erweitern','Drücke RNG, bis 40 NM angezeigt wird.',
            'Der weitere Bereich kann den vorbereiteten Kontakt nach Aktivierung des Radars zeigen.','Oben auf ATTK steht jetzt 40 NM statt 20 NM. Der dargestellte Entfernungsbereich ist größer.','radar',s=>s.range===40),...radar(),
          task('release','STT lösen','Drücke RTN SEARCH auf der rechten HOTAS-Konsole oder U.',
            'Das Lösen beendet die konzentrierte Verfolgung; es bestätigt noch keinen neuen Track.',
            'Der Rahmen um A verschwindet. ATTK kehrt zur Suche zurück.','tracks',s=>s.releasedTrack&&!s.lock),
          ...acquire('-again'),weapon('METEOR'),...finish()]},
      {id:'t8',title:'HUD und IR-Zielhinweis',intro:'Vergleiche reduziertes und vollständiges HUD. Wähle anschließend die IR-Waffe und prüfe Helmhinweis, Kühlung und Erfassung getrennt.',guide:'hmd',near:true,
        steps:[task('declutter','HUD reduzieren','Lasse HUD eingeschaltet und drücke DCL oben im Bedienfeld.',
          'Declutter reduziert die Informationsmenge. Es verändert weder Waffenfreigabe noch Zielerfassung.','Zusatzangaben wie GS und der Steuerpunkthinweis verschwinden.','hud',s=>s.hud&&s.declutter),
          read('declutter-read','Reduzierte Darstellung ansehen','Vergleiche Kurs, Fahrt und Höhe mit den ausgeblendeten Zusatzangaben. Drücke Weiter.',
            'Du sollst den Darstellungswechsel erkennen, bevor du die vollständige Anzeige wiederherstellst.','Die grundlegenden Flugwerte bleiben sichtbar.','hud',s=>s.hud&&s.declutter),
          task('restore','Vollständiges HUD wiederherstellen','Drücke DCL erneut.',
            'Ein Darstellungswechsel ändert keine gespeicherten Systemzustände.','GS und die ergänzenden Angaben sind wieder sichtbar.','hud',s=>s.hud&&!s.declutter),...ir('ASRAAM'),...finish('ir')]},
      {id:'t9',title:'IFF und Datenlink im Luftkampf',intro:'Schalte den Datenlink ein und stelle anschließend die eigene Radarverfolgung her. Prüfe getrennt, was beim Ausschalten des Datenlinks erhalten bleibt.',guide:'iff',
        steps:[dl(),...radar(),task('dl-off','Datenlink ausschalten','Drücke DL ON erneut, sodass der Datenlink ausgeschaltet ist.',
          'Eine bestehende eigene Radarverfolgung ist von den eingeblendeten AWACS-Daten unabhängig.','DL ist aus. Der eigene STT-Rahmen um A bleibt sichtbar.','mids',s=>!s.dl&&s.lock==='A'&&s.identified),
          read('local-read','Eigenen Track überprüfen','Lies RADAR STT auf ATTK und die Quelle RADAR im Zielhinweis. Drücke Weiter.',
            'Der verbleibende Track stammt aus dem eigenen Sensor. Datenlink, Identifikation und Radarverfolgung sind getrennte Systemzustände.',
            'A bleibt bei ausgeschaltetem DL als eigener Radartrack angezeigt.','mids',s=>!s.dl&&s.lock==='A'),weapon('METEOR'),...finish()]},
      {id:'t10',title:'HUD & Kanone',intro:'Reduziere das HUD, prüfe den Waffenbestand und verfolge A im Radar. Wähle danach die Kanone und schließe die Übung mit einer bestätigten Luftzielbekämpfung ab.',guide:'gun',near:true,
        steps:[task('declutter','HUD reduzieren','Lasse HUD eingeschaltet und drücke DCL.',
          'Die reduzierte Darstellung lässt wichtige Flug- und Zielhinweise sichtbar.','DCL ist aktiv; ergänzende HUD-Angaben verschwinden.','hud',s=>s.hud&&s.declutter),stores(),...radar(),weapon('GUN'),...finish('gun')]},
      {id:'t11',title:'AMRAAM und Meteor auswählen',intro:'Prüfe STORES und wähle zunächst AIM-120C, danach Meteor. Jede Auswahl wird erklärt, bevor du Zieltrack und Freigaben für den Abschuss herstellst.',guide:'stores',
        steps:[stores(),weapon('AIM-120C'),read('amraam-read','AMRAAM-Auswahl prüfen','Lies AIM-120C auf STORES und im HUD. Drücke Weiter.',
          'Typ und Restbestand gehören zusammen. Die Auswahl allein verändert keine der drei Waffenfreigaben.','AIM-120C ist markiert; anfangs sind zwei Flugkörper verfügbar.','stores',s=>s.weapon==='AIM-120C'),weapon('METEOR'),...radar(),...finish()]},
      {id:'t12',title:'Typhoon: der Abfangauftrag',intro:'Verbinde die bekannten Systeme im Luftkampf. Datenlink, DASS, Entfernungsskala, Antennenhöhe, Zielverfolgung und Freigaben werden weiterhin einzeln geführt.',guide:'intercept',distant:true,
        steps:[dl(),...dass(),range80(),elevation(),...radar(),weapon('METEOR'),...finish()]}
    ];
    const instructions={
      stores:'Öffne rechts über MENU das Format STORES, um die verfügbaren Waffen und ihre Restbestände vor der Auswahl zu prüfen.',
      'cool-on':'Drücke IR COOL auf der linken Systemkonsole, um die Kühlung des ausgewählten IR-Suchers einzuschalten.',
      'cool-ready':'Warte bei eingeschaltetem IR COOL vier Sekunden, bis der Sucher für die Zielerfassung bereit ist.',
      'hmd-on':'Drücke HMD im oberen Bedienfeld, um dem IR-Sucher über den festen Helm-Übungsblick die Richtung zu Ziel A vorzugeben.',
      'ir-check':'Prüfe IR LOCK am Zielhinweis zu A, um die tatsächliche Suchererfassung vom bloßen Helmhinweis zu unterscheiden.',
      mass:'Drücke MASS LIVE links auf der Systemkonsole, um die zentrale Waffenfreigabe als erste der drei erforderlichen Freigaben zu setzen.',
      live:'Drücke WEAPON LIVE neben den MASS-Tasten, um den Waffenstatus von TRAIN auf LIVE zu schalten.',
      arm:'Drücke ARM auf der rechten HOTAS-Konsole, um die dritte Waffenfreigabe zu setzen.',
      ready:'Prüfe Ziel A und SHOOT im HUD vor dem Schuss; bei INHIBIT nennt das Warnfeld die noch fehlende Voraussetzung.',
      launch:'Drücke A/A TRIGGER rechts oder die Leertaste, um die ausgewählte Waffe auf das erfasste Ziel A abzugeben.',
      hit:'Warte auf Target A hit und halte bei Radarwaffen RADAR, XMIT und den Zieltrack bis zum Wechsel von ACT auf TTG, damit die Radarunterstützung nicht vorzeitig abbricht.',
      'radar-on':'Drücke RADAR ON auf der linken Systemkonsole, um das Radargerät einzuschalten; für die Suche brauchst du zusätzlich XMIT NORM und für Identifikationshinweise IFF.',
      xmit:'Drücke XMIT NORM auf der linken Systemkonsole, um die Radarsendung freizugeben und Kontakte im eingestellten Suchbereich zu erfassen.',
      iff:'Drücke IFF NORM links auf der Systemkonsole, um Identifikationshinweise zu erhalten; eine fehlende Antwort allein bedeutet nicht feindlich.',
      focus:'Öffne links bei Bedarf über MENU das Format ATTK und wähle mit FOCUS die Anzeige L, damit der Cursor das linke Display bedient.',
      cursor:'Lege den gelben Cursor mit den Pfeiltasten auf Kontakt A, um das Ziel für die anschließende Bestätigung zu markieren.',
      track:'Drücke CURSOR DEPRESS rechts oder Enter, um den markierten Kontakt A zu bestätigen und die Radarverfolgung STT aufzubauen.',
      'dl-on':'Drücke DL ON links auf der Systemkonsole, um die fremden AWACS-Lageinformationen einzublenden, die noch keinen eigenen Radarlock liefern.',
      'dl-read':'Prüfe DATALINK am HUD-Zielhinweis zu A, um den fremden Kontakt von einer eigenen Radarerfassung zu unterscheiden.',
      range80:'Drücke RNG an der linken ATTK-Randtaste bis 80 NM, damit der entfernte Kontakt innerhalb der dargestellten Entfernung liegt.',
      elevation:'Drücke EL + an der linken ATTK-Randtaste bis EL 10, damit die Höhenabdeckung den hohen Kontakt bei 40 KFT umfasst.',
      pirate:'Drücke PIRATE ON links auf der Systemkonsole, um den passiven Winkelhinweis zu A ohne gemessene Radarentfernung einzublenden.',
      'pirate-read':'Prüfe IRST / RANGE - auf ATTK, um den passiven Winkelhinweis von einem Radartrack und dem Lock des Waffensuchers zu unterscheiden.',
      'acm-mode':'Drücke ACM HUD auf der rechten HOTAS-Konsole, um den begrenzten Radarsuchraum für nahe Ziele vor dem Flugzeug auszuwählen.',
      'acm-track':'Warte bei eingeschaltetem RADAR und XMIT etwa zwei Sekunden auf den STT-Rahmen um A, der die automatische ACM-Erfassung bestätigt.',
      'dass-on':'Drücke DASS ON links auf der Systemkonsole, um den unabhängig vom eigenen Radar arbeitenden Warnempfänger einzuschalten.',
      'dass-page':'Öffne rechts über MENU das Format DASS, um die Richtungen der empfangenen Radar-Emitter zu sehen.',
      'dass-read':'Suche SA-6 rechts hinten in der DASS-Rundumsicht; die Ringe zeigen Priorität und keine präzise Entfernung zum Emitter.',
      program:'Drücke DASS PGM oben am Bedienfeld bis TRAIN P3, um das Übungspaket mit zwei Chaff und zwei Flares auszuwählen.',
      dispense:'Drücke DISPENSE rechts einmal, um TRAIN P3 auszugeben und den Bestand um zwei Chaff und zwei Flares zu verringern.',
      stock:'Prüfe nach einer P3-Ausgabe C 58 und F 58 unten auf DASS, um den tatsächlichen Verbrauch gegenüber dem Ausgangsbestand 60/60 zu bestätigen.',
      emerg:'Drücke EMERG rechts einmal, um das separate Notpaket mit zusätzlich vier Chaff und vier Flares auszugeben.',
      range20:'Drücke RNG am linken ATTK bis 20 NM, um den dargestellten Entfernungsbereich zu verkleinern.',
      'range-read':'Prüfe 20 NM oben auf ATTK; die Skala begrenzt die dargestellte Entfernung und verändert weder Suchwinkel noch Waffenleistung.',
      range40:'Drücke RNG am linken ATTK bis 40 NM, damit der vorbereitete Kontakt nach der Radaraktivierung im dargestellten Bereich liegt.',
      release:'Drücke RTN SEARCH rechts oder U, um die STT-Verfolgung zu lösen und zur Radarsuche zurückzukehren.',
      declutter:'Drücke bei eingeschaltetem HUD die Taste DCL oben im Bedienfeld, um ergänzende Angaben auszublenden.',
      'declutter-read':'Vergleiche das reduzierte HUD mit der vorherigen Anzeige; Kurs, Fahrt und Höhe bleiben trotz ausgeblendeter Zusatzangaben sichtbar.',
      restore:'Drücke DCL erneut, um die vollständige HUD-Darstellung mit den ergänzenden Angaben wiederherzustellen.',
      'dl-off':'Schalte DL links wieder aus und halte den Radartrack auf A, um die Unabhängigkeit der eigenen Verfolgung vom Datenlink zu prüfen.',
      'local-read':'Prüfe bei ausgeschaltetem DL den Hinweis RADAR STT auf ATTK, der die weiterhin bestehende eigene Verfolgung von A bestätigt.',
      'amraam-read':'Prüfe AIM-120C und den Restbestand auf STORES, um die gewählte Waffenart vor dem Wechsel zu Meteor zu bestätigen.'
    };
    for(const m of missions)for(const p of m.steps){
      const id=p.id.replace(/-again$/,'');
      if(id.startsWith('weapon-')){
        const name=id.slice(7),short=['ASRAAM','IRIS-T','AIM-9M'].includes(name);
        p.instruction=name==='GUN'?'Drücke GUN auf der rechten HOTAS-Konsole, um die Kanone auszuwählen und ihren Munitionsbestand auf STORES zu prüfen.':`Drücke ${short?'SR':'M/L'} auf der rechten HOTAS-Konsole bis ${name}, um diesen Waffentyp für den Luftkampf auszuwählen.`;
      }else p.instruction=instructions[id];
      if(!p.instruction)throw Error('Fehlende Aufgabenanweisung: '+m.id+'/'+p.id);
    }
    return missions;
  }
  const api={createLessons};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TyphoonLessons=api;
})(typeof window!=='undefined'?window:globalThis);
