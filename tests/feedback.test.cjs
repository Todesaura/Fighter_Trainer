const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('../src/engine.js');
const F = require('../src/feedback.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
const advance = (s, n) => { for (let i = 0; i < n * 10; i++) H.tick(s, .1); };
function radar(s, weapon) {
  H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', weapon); H.dispatch(s, 'arm', 'ARM');
  H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1); H.dispatch(s, 'focus');
  H.dispatch(s, 'cursor', 'D01'); H.dispatch(s, 'designate');
}
test('mission 2 independently teaches scale and sensor focus in either order', () => {
  const s = begin('m2'); H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1);
  const goals = H.goals(s);
  assert.equal(goals.find(g => g.id === 'scale').done, true);
  assert.equal(goals.find(g => g.id === 'focus').done, false);
  H.dispatch(s, 'focus'); assert.equal(H.goals(s).find(g => g.id === 'focus').done, true);
  const other = begin('m2'); H.dispatch(other, 'radar', 'OPR'); H.dispatch(other, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(other, 'focus');
  assert.equal(H.goals(other).find(g => g.id === 'focus').done, true);
  assert.equal(H.goals(other).find(g => g.id === 'scale').done, false);
});
test('sensor-focus hint refers to a visible, wired, specifically highlighted button', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const m = H.MISSIONS.find(m => m.id === 'm2');
  const goal = m.goals.find(g => g.id === 'focus');
  assert.equal(goal.focus, 'sensorFocus');
  assert.match(goal.hint, /Sensor Control Switch/);
  assert.match(goal.hint, /Raute/);
  assert.match(html, /<button[^>]*data-action="focus"[^>]*id="focus-button"[^>]*data-guide="sensorFocus"/);
  assert.match(html, /Rechtes Display bedienen/);
});
test('IR mission starts with a labelled training display, without inventing radar contacts', () => {
  const s = begin('m1');
  assert.equal(s.radar, 'OFF'); assert.equal(s.rightPage, 'TRAINING');
  assert.equal(H.visibleTargets(s).length, 0);
  const svg = F.renderTraining(s);
  assert.match(svg, /KEIN RADARBILD/); assert.match(svg, /data-training-target="D01"/);
  assert.doesNotMatch(svg, /PITBULL/);
});
test('Sidewinder seeker and flight are visible in training display with radar OFF', () => {
  const s = begin('m1'); H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'cool'); advance(s, 2.1);
  H.dispatch(s, 'uncageStart'); advance(s, 1.1); H.dispatch(s, 'uncageEnd');
  assert.match(F.renderTraining(s), /IR-SUCHER: ZIEL ERFASST/);
  H.dispatch(s, 'fire'); advance(s, 1);
  const svg = F.renderTraining(s);
  assert.match(svg, /data-training-missile="1"/); assert.match(svg, /IR-SUCHER VERFOLGT/);
  assert.doesNotMatch(svg, /PITBULL/);
  advance(s, 5); assert.match(F.renderTraining(s), /TREFFER BESTÄTIGT/);
});
test('AIM-9 still works when aircraft radar is on; IR guidance remains independent', () => {
  const s = begin('m1'); radar(s, '9M'); H.dispatch(s, 'cool'); advance(s, 2.1);
  H.dispatch(s, 'uncageStart'); advance(s, 1.1); H.dispatch(s, 'uncageEnd');
  assert.equal(H.readiness(s).ready, true); H.dispatch(s, 'fire');
  assert.equal(s.leftPage, 'TRAINING'); H.dispatch(s, 'radar', 'OFF'); advance(s, 5.2);
  assert.equal(s.phase, 'complete'); assert.equal(s.shots[0].status, 'hit');
});
test('firing a radar missile opens training display while retaining the radar display and focus', () => {
  const s = begin('m2'); radar(s, '7M'); H.dispatch(s, 'fire');
  assert.equal(s.leftPage, 'TRAINING'); assert.equal(s.rightPage, 'RADAR'); assert.equal(s.focus, 'right');
  assert.equal(s.track, 'D01'); assert.match(F.renderTraining(s), /RADARUNTERSTÜTZUNG HALTEN/);
});
test('AMRAAM training marker remains visible after Pitbull even with aircraft radar OFF', () => {
  const s = begin('m3'); radar(s, 'AB'); H.dispatch(s, 'fire'); advance(s, 4.2);
  H.dispatch(s, 'radar', 'OFF'); H.dispatch(s, 'undesignate');
  const svg = F.renderTraining(s);
  assert.match(svg, /PITBULL · SUCHER AKTIV/); assert.match(svg, /data-training-missile="1"/);
  assert.equal(H.visibleTargets(s).length, 0);
  advance(s, 6); assert.match(F.renderTraining(s), /D01 TREFFER/);
});
test('radio calls match weapon type, and final hit survives a same-tick completion event', () => {
  for (const [id, weapon, call] of [['m2', '7M', 'fox one'], ['m3', 'AB', 'fox three']]) {
    const s = begin(id); radar(s, weapon); H.dispatch(s, 'fire');
    assert.ok(s.log.some(e => e.radio?.text.toLowerCase().includes(call)));
    advance(s, 10.2);
    assert.ok(s.log.some(e => e.kind === 'hit' && e.radio?.translation.includes('Treffer bestätigt')));
    if (weapon === '7M') {
      assert.equal(s.phase, 'complete'); assert.equal(s.log[0].kind, 'complete');
      assert.ok(s.log.some(e => e.kind === 'hit' && e.radio));
    } else assert.ok(s.log.some(e => e.kind === 'active' && e.radio.text.includes('pitbull')));
  }
  const s = begin('m1'); H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'cool'); advance(s, 2.1); H.dispatch(s, 'arm', 'ARM');
  H.dispatch(s, 'uncageStart'); advance(s, 1.1); H.dispatch(s, 'fire');
  assert.ok(s.log.some(e => e.radio?.text.includes('fox two')));
  assert.ok(!s.log.some(e => e.radio?.text.includes('pitbull')));
});
test('training page is accessible through page controls and does not fabricate TDC focus', () => {
  const s = begin('m2'); H.dispatch(s, 'page', { side: 'left', page: 'TRAINING' });
  assert.equal(s.leftPage, 'TRAINING'); assert.equal(s.focus, null);
});
