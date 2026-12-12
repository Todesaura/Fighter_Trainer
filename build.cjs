const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const html = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n' + read('styles.css') + '\n</style>')
  .replace('<script defer src="src/navigation.js"></script>', () => '<script>\n' + read('src/navigation.js') + '\n</script>')
  .replace('<script defer src="src/flight.js"></script>', () => '<script>\n' + read('src/flight.js') + '\n</script>')
  .replace('<script defer src="src/nav-missions.js"></script>', () => '<script>\n' + read('src/nav-missions.js') + '\n</script>')
  .replace('<script defer src="src/engine.js"></script>', () => '<script>\n' + read('src/engine.js') + '\n</script>')
  .replace('<script defer src="src/feedback.js"></script>', () => '<script>\n' + read('src/feedback.js') + '\n</script>')
  .replace('<script defer src="src/cockpit-navigation.js"></script>', () => '<script>\n' + read('src/cockpit-navigation.js') + '\n</script>')
  .replace('<script defer src="src/app.js"></script>', () => '<script>\nwindow.addEventListener("DOMContentLoaded", function () {\n' + read('src/app.js') + '\n});\n</script>');
fs.writeFileSync(path.join(__dirname, 'Hornet-Trainer.html'), html);
console.log(`Hornet-Trainer.html erstellt (${Buffer.byteLength(html)} Bytes, keine externen Abhängigkeiten).`);
