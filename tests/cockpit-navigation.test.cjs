const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./fixtures/legacy-navigation.cjs');
const N = require('../src/navigation.js');
const C = require('../src/cockpit-navigation.js');
const Q = require('../src/questions.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
function press(s, side, number) {
  const c = C.command(s, side, number);
  assert.ok(c?.enabled, `${s.missionId} ${side} OSB ${number}: unavailable`);
  assert.equal(H.dispatch(s, c.action, c.value), true, s.notice);
}
function input(s, field, value) { assert.equal(H.dispatch(s, 'nav-input', { field, text: value }), true); }
function entry(s, format) {
  const p = H.MISSIONS.find(m => m.id === s.missionId).navigation.point;
  press(s, 'right', { DCML: 6, SEC: 7, GRID: 8 }[format]);
  if (format === 'GRID') input(s, 'grid', N.toMGRS(p, 4));
  else { input(s, 'lat', N.formatAngle(p.lat, 'lat', format)); input(s, 'lon', N.formatAngle(p.lon, 'lon', format)); }
  assert.equal(C.command(s, 'right', 11), null);
  assert.equal(H.dispatch(s, 'nav-parse'), true); // physical UFC ENT
  press(s, 'right', 12);
}
function finish(s) {
  press(s, 'right', 15);
  for (let i = 0; i < 900 && s.nav.pilot.phase !== 'arrived'; i++) H.tick(s, .1);
  assert.equal(s.nav.pilot.phase, 'arrived');
  assert.equal(s.ampcdPage, 'HSI'); assert.equal(s.rightPage, 'TRAINING');
  H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); H.tick(s, 1.1); H.dispatch(s, 'uncageEnd');
  assert.equal(H.dispatch(s, 'fire'), true); H.tick(s, 5.2); assert.equal(s.phase, 'complete');
}

test('all navigation missions complete using the cockpit OSB command mapping and UFC input', async t => {
  await t.test('04: LAT, map point, CHECK and FLY on the right DDI and AMPCD', () => {
    const s = begin('m4'); assert.equal(s.rightPage, 'NAVDATA');
    { const c = Q.command(s, 0, H); assert.equal(H.dispatch(s, c.action, c.value), true); } press(s, 'ampcd', 11); press(s, 'right', 12); finish(s);
  });
  await t.test('05: SEC, UFC coordinates, ENTER, CHECK, DCML and FLY', () => {
    const s = begin('m5'); entry(s, 'SEC'); press(s, 'right', 6); finish(s);
  });
  await t.test('06: GRID, UFC reference, ENTER, CHECK and FLY', () => {
    const s = begin('m6'); entry(s, 'GRID'); finish(s);
  });
  await t.test('07: DCML, ENTER, CHECK, SAVE, WPT2, REVIEW and FLY', () => {
    const s = begin('m7'); entry(s, 'DCML'); press(s, 'right', 13);
    assert.equal(s.nav.activeId, 'WYPT 1'); press(s, 'right', 4); press(s, 'right', 14); finish(s);
  });
});

test('cockpit commands preserve mission gates and disable editing during flight and pause', () => {
  const s = begin('m7');
  for (const n of [4, 12, 13, 14, 15]) assert.equal(C.command(s, 'right', n).enabled, false);
  entry(s, 'DCML'); assert.equal(C.command(s, 'right', 15).enabled, false);
  press(s, 'right', 13); press(s, 'right', 4); press(s, 'right', 14); press(s, 'right', 15);
  for (const n of [4, 6, 7, 8, 12, 13, 14, 15]) assert.equal(C.command(s, 'right', n).enabled, false);
  assert.equal(C.command(s, 'right', 11), null);
  assert.equal(C.command(s, 'ampcd', 7).enabled, true);
  H.dispatch(s, 'pause');
  for (const side of ['left', 'right', 'ampcd']) for (let n = 1; n <= 20; n++) if (C.command(s, side, n)) assert.equal(C.command(s, side, n).enabled, false);
});

test('both navigation displays can be recovered through their cockpit menus', () => {
  const s = begin('m4'); press(s, 'right', 18); press(s, 'right', 9); assert.equal(s.rightPage, 'NAVDATA');
  press(s, 'ampcd', 18); press(s, 'ampcd', 10); assert.equal(s.ampcdPage, 'HSI');
  const other = begin('m1'); assert.equal(H.dispatch(other, 'page', { side: 'right', page: 'NAVDATA' }), false);
});

test('the rendered DDI pages contain reference, selected position and working cockpit command targets', () => {
  const s = begin('m4'), config = H.MISSIONS.find(m => m.id === 'm4').navigation;
  assert.match(H.goals(s).find(g => g.id === 'navRead').detail, /rechten Lernspalte/);
  assert.doesNotMatch(C.data(s, config), /HIER ANTWORTEN|WAS BESCHREIBT/);
  assert.equal(C.command(s, 'right', 1), null); assert.equal(C.command(s, 'right', 2), null);
  assert.doesNotMatch(C.data(s, config), /UFC EINGABE|EINGABE IM UFC/);
  { const c = Q.command(s, 0, H); assert.equal(H.dispatch(s, c.action, c.value), true); } press(s, 'ampcd', 11);
  assert.equal(s.nav.met.navRead, true); assert.equal(Q.current(s, H), null);
  assert.match(C.data(s, config), /TREFFPUNKTNACHRICHT/); assert.match(C.data(s, config), /KARTENPUNKT ALPHA/);
  assert.match(C.data(s, config), /data-cockpit-osb="12"/);
  assert.match(C.map(s, config, 'ampcd'), /data-nav-marker="ALPHA"/);
  assert.match(C.map(s, config, 'ampcd'), /class="ddi-nav-map"/);
  press(s, 'right', 12); press(s, 'right', 15); H.tick(s, 2);
  assert.match(C.data(s, config), /EINDREHEN/); assert.match(C.map(s, config, 'ampcd'), /class="nav-trail"/);
});

test('every system control and display belongs to the cockpit; detached navigation and camera are absent', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const stack = [], ancestors = new Map(), elements = new Map();
  const voids = new Set(['meta', 'link', 'input', 'br', 'hr', 'img', 'use']);
  for (const match of html.matchAll(/<\/?([A-Za-z][\w:-]*)\b[^>]*>/g)) {
    const token = match[0], tag = match[1];
    if (token.startsWith('</')) {
      assert.equal(stack.at(-1)?.tag, tag, `unbalanced HTML: ${token}`); stack.pop(); continue;
    }
    const id = token.match(/\bid="([^"]+)"/)?.[1];
    if (id) { ancestors.set(id, stack.map(e => e.id)); elements.set(id, tag); }
    if (!voids.has(tag) && !token.endsWith('/>')) stack.push({ tag, id });
  }
  assert.equal(stack.length, 0);
  for (const id of ['left-screen', 'right-screen', 'ampcd-screen', 'fpp', 'ew-controls', 'rwr-power-button', 'ew-dispenser-row', 'ew-dispense-controls', 'navigation-form', 'nav-lat', 'nav-lon', 'nav-grid', 'ufc-keys', 'focus-button', 'confirm-target-button', 'uncage-button', 'release-target-button', 'trigger-button', 'cool-button']) assert.ok(ancestors.get(id).includes('cockpit'), id);
  for (const id of ['navigation-panel', 'navigation-map', 'pilot-flight-view', 'navigation-workspace', 'contact-list']) assert.equal(elements.has(id), false, id);
  assert.ok(ancestors.get('navigation-form').includes('ufc'));
});
