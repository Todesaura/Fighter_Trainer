const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('every static element used by the app exists exactly once in the document', () => {
  const html = read('index.html'), app = read('src/app.js');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size, 'duplicate element IDs');
  for (const [, id] of app.matchAll(/\$\('([^']+)'\)/g)) assert.ok(ids.includes(id), 'Missing element: ' + id);
});
test('offline deliverable contains the current source with no external runtime dependencies', () => {
  const html = read('Hornet-Trainer.html');
  assert.ok(html.includes(read('styles.css')));
  assert.ok(html.includes(read('src/engine.js')));
  assert.ok(html.includes(read('src/advanced-missions.js')));
  assert.ok(html.includes(read('src/ew.js')));
  assert.ok(html.includes(read('src/questions.js')));
  assert.ok(html.includes(read('src/navigation.js')));
  assert.ok(html.includes(read('src/flight.js')));
  assert.ok(html.includes(read('src/nav-missions.js')));
  assert.ok(html.includes(read('src/feedback.js')));
  assert.ok(html.includes(read('src/app.js')));
  assert.ok(html.includes(read('src/cockpit-navigation.js')));
  assert.ok(html.includes(read('src/hud.js')));
  assert.ok(html.includes(read('src/effects.js')));
  assert.doesNotMatch(html, /<script[^>]+\bsrc\s*=/i);
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/i);
  assert.doesNotMatch(html, /<(?:img|iframe)[^>]+src="https?:/i);
  for (const file of ['typhoon-guide','typhoon-lessons','typhoon-engine','aircraft','assist','typhoon-displays','typhoon-ui']) assert.ok(html.includes(read('src/'+file+'.js')));
  assert.equal([...html.matchAll(/<script>/g)].length, 19);
});
test('all bundled JavaScript blocks parse as standalone scripts', () => {
  const html = read('Hornet-Trainer.html');
  for (const [, source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) assert.doesNotThrow(() => new vm.Script(source));
});
