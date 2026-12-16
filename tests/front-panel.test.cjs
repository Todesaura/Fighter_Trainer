const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('./fixtures/legacy-navigation.cjs');
const F = require('../src/feedback.js');
const C = require('../src/cockpit-navigation.js');
const U = require('../src/hud.js');
const Q = require('../src/questions.js');

test('the third display renders independently in every mission, including those without navigation data', () => {
  for (const mission of H.MISSIONS) {
    const s = H.createState(mission.id);
    assert.equal(s.ampcdPage, 'HSI');
    const svg = s.nav ? C.map(s, mission.navigation, 'ampcd') : F.renderHSI(s);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    assert.match(svg, /HSI/);
    assert.match(svg, new RegExp(String(Math.round(U.flight(s).heading)).padStart(3, '0')));
  }
});

test('AMPCD page changes preserve both DDIs, radar tracking and verified navigation', () => {
  const s = H.createState('m4'); H.dispatch(s, 'start');
  for (const [side, number] of [['right', 1], ['ampcd', 11], ['right', 12]]) {
    const c = side === 'right' && number === 1 ? Q.command(s, 0, H) : C.command(s, side, number);
    assert.equal(H.dispatch(s, c.action, c.value), true);
  }
  const point = JSON.stringify(s.nav.preview);
  for (const page of ['TRAINING', 'MENU', 'HSI']) {
    assert.equal(H.dispatch(s, 'page', { side: 'ampcd', page }), true);
    assert.equal(s.leftPage, 'STORES'); assert.equal(s.rightPage, 'NAVDATA');
    assert.equal(s.nav.verified, true); assert.equal(JSON.stringify(s.nav.preview), point);
    assert.match(s.notice, /^AMPCD:/);
  }
  assert.equal(H.dispatch(s, 'page', { side: 'ampcd', page: 'RADAR' }), false);
  assert.equal(s.ampcdPage, 'HSI');
  H.dispatch(s, 'pause');
  assert.equal(H.dispatch(s, 'page', { side: 'ampcd', page: 'TRAINING' }), false);
});

test('browser global script order supports the new AMPCD rendering without CommonJS', () => {
  const context = vm.createContext({});
  const root = path.resolve(__dirname, '..');
  for (const file of ['navigation', 'flight', 'nav-missions', 'hud', 'advanced-missions', 'ew', 'engine', 'feedback', 'cockpit-navigation', 'effects', 'questions']) {
    vm.runInContext(fs.readFileSync(path.join(root, 'src', file + '.js'), 'utf8'), context);
  }
  const result = vm.runInContext("HornetTrainer.MISSIONS.map(m => HornetFeedback.renderHSI(HornetTrainer.createState(m.id)))", context);
  assert.equal(result.length, 20);
  for (const svg of result) assert.doesNotMatch(svg, /NaN|undefined/);
});
