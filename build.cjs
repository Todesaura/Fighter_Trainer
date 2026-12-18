const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '\n</style>')
  .replace('<script defer src="src/navigation.js"></script>', () => '<script>\n' + read('src/navigation.js') + '\n</script>')
  .replace('<script defer src="src/flight.js"></script>', () => '<script>\n' + read('src/flight.js') + '\n</script>')
  .replace('<script defer src="src/nav-missions.js"></script>', () => '<script>\n' + read('src/nav-missions.js') + '\n</script>')
  .replace('<script defer src="src/hud.js"></script>', () => '<script>\n' + read('src/hud.js') + '\n</script>')
  .replace('<script defer src="src/advanced-missions.js"></script>', () => '<script>\n' + read('src/advanced-missions.js') + '\n</script>')
  .replace('<script defer src="src/ew.js"></script>', () => '<script>\n' + read('src/ew.js') + '\n</script>')
  .replace('<script defer src="src/engine.js"></script>', () => '<script>\n' + read('src/engine.js') + '\n</script>')
  .replace('<script defer src="src/feedback.js"></script>', () => '<script>\n' + read('src/feedback.js') + '\n</script>')
  .replace('<script defer src="src/cockpit-navigation.js"></script>', () => '<script>\n' + read('src/cockpit-navigation.js') + '\n</script>')
  .replace('<script defer src="src/effects.js"></script>', () => '<script>\n' + read('src/effects.js') + '\n</script>')
  .replace('<script defer src="src/questions.js"></script>', () => '<script>\n' + read('src/questions.js') + '\n</script>')
  .replace('<script defer src="src/typhoon-guide.js"></script>', () => '<script>\n' + read('src/typhoon-guide.js') + '\n</script>')
  .replace('<script defer src="src/typhoon-lessons.js"></script>', () => '<script>\n' + read('src/typhoon-lessons.js') + '\n</script>')
  .replace('<script defer src="src/typhoon-engine.js"></script>', () => '<script>\n' + read('src/typhoon-engine.js') + '\n</script>')
  .replace('<script defer src="src/aircraft.js"></script>', () => '<script>\nwindow.addEventListener("DOMContentLoaded", function () {\n' + read('src/aircraft.js') + '\n});\n</script>')
  .replace('<script defer src="src/typhoon-displays.js"></script>', () => '<script>\n' + read('src/typhoon-displays.js') + '\n</script>')
  .replace('<script defer src="src/assist.js"></script>', () => '<script>\n' + read('src/assist.js') + '\n</script>')
  .replace('<script defer src="src/typhoon-ui.js"></script>', () => '<script>\nwindow.addEventListener("DOMContentLoaded", function () {\n' + read('src/typhoon-ui.js') + '\n});\n</script>')
  .replace('<script defer src="src/app.js"></script>', () => '<script>\nwindow.addEventListener("DOMContentLoaded", function () {\n' + read('src/app.js') + '\n});\n</script>');
fs.writeFileSync(path.join(__dirname, 'Hornet-Trainer.html'), html);
console.log(`Hornet-Trainer.html erstellt (${Buffer.byteLength(html)} Bytes, keine externen Abhängigkeiten).`);
const typhoon = require('./src/typhoon-engine.js');
const guide = require('./src/typhoon-guide.js');
const time = t => Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
const handbook = '# Typhoon — Systemguide und Lehrgang\n\nVersion 0.19.1, 18. Dezember 2026.\n\n'
  + 'Grundlage: [Grim Reapers: NEW Eurofighter — Controls, Start, Nav, A-A, A-G, DASS Guide & Mission](https://www.youtube.com/watch?v=YU7G5C-X3zg). Ausgewertet: vollständiges automatisch erzeugtes Transkript und ausgewählte Cockpitbilder. Das Video behandelt einen Community-Mod. Es ersetzt keine reale Typhoon-Betriebsanleitung. Unklare Schalter und unfertige Funktionen werden ausdrücklich als solche erfasst.\n\n'
  + '[Eurofighter: offizielle Cockpit- und Sensorübersicht]('+guide.manufacturer+').\n\n'
  + '## 12 Luftkampf-Missionen\n\n| Nr. | Mission | Das lernst du |\n| --- | --- | --- |\n'
  + typhoon.missions.map((m,i)=>'| '+String(i+1).padStart(2,'0')+' | '+m.title+' | '+m.intro+' |').join('\n')
  + '\n\nAlle Missionen beginnen bereits in der Luft, sind direkt erreichbar und enden verpflichtend mit einem bestätigten Luftzielabschuss. Es gibt keine Start-, Lande-, Navigations- oder Luft-Boden-Missionen. Flugsteuerung übernimmt der virtuelle Pilot. Daten-/Waffenzahlen, Zeiten, Flugkörperflug und Gegenmaßnahmen sind Lernmodelle.\n\n'
  + '## Schrittweise Tutorials\n\n' + typhoon.missions.map((m,i)=>'### '+String(i+1).padStart(2,'0')+' – '+m.title+'\n\n'+m.steps.map((p,j)=>'#### '+(j+1)+'. '+p.title+'\n\n'+p.instruction+'\n\n'+(p.confirm?'Nach der Anzeigenprüfung mit **Geprüft – weiter** fortfahren.\n\n':'')).join('')).join('')
  + '## Bedienung\n\n- Physische Randtasten: Formate und Optionen; keine Touchscreens.\n- FOCUS / R: XY-Cursor zwischen L/C/R wechseln.\n- Pfeile: Cursor bewegen. CURSOR DEPRESS / Enter: bestätigen.\n- Linkes Datenfeld: Funktion wählen, Ziffern drücken, ENT übernehmen; CLR löscht.\n- M/L und SR: Waffenfamilien durchschalten.\n- Space: A/A-Abzug.\n- P: manuelle Pause. Kein Pausieren beim Verlassen des Fensters mit der Maus.\n- Instrumenten-Zoom über ↗; Esc oder Gesamtansicht schließt.\n- Auftrag/Warum und Systemguide bleiben rechts.\n- Funk ist optional; Untertitel bleiben sichtbar.\n- Flugzeugwahl stoppt nur das inaktive Cockpit; Fortschritt je Flugzeug getrennt.\n\n'
  + guide.sections.map(g=>'## '+g.title+'\n\n**'+g.status+'** · [Video '+time(g.time)+']('+g.url+')\n\n### '+g.heading+'\n\n'+g.explanation+'\n\n**Umsetzung im Trainer:** '+g.trainer+'\n').join('\n');
fs.writeFileSync(path.join(__dirname,'TYPHOON-GUIDE.md'),handbook);
