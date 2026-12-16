const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const F = require('../src/feedback.js');
function infrared() {
  const s = H.createState('m1'); H.dispatch(s, 'start');
  H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'cool'); H.tick(s, 2);
  H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); H.tick(s, 1.1); H.dispatch(s, 'uncageEnd');
  return s;
}
function radar() {
  const s = H.createState('m3'); H.dispatch(s, 'start');
  H.dispatch(s, 'page', { side: 'left', page: 'STORES' }); H.dispatch(s, 'weapon', 'AB');
  H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1); H.dispatch(s, 'focus'); H.dispatch(s, 'arm', 'ARM');
  H.dispatch(s, 'cursor', 'D01'); H.dispatch(s, 'designate');
  return s;
}

test('range indications require acquisition and never attach to a friendly or premature navigation target', () => {
  for (const id of ['m1', 'm2', 'm3', 'm4']) {
    const s = H.createState(id); H.dispatch(s, 'start');
    assert.equal(H.engagement(s), null); assert.equal(F.renderNird(s), ''); assert.equal(F.renderRadarEnvelope(s), '');
  }
  const s = radar(); H.dispatch(s, 'undesignate'); H.dispatch(s, 'cursor', 'F01'); H.dispatch(s, 'designate');
  assert.equal(H.engagement(s), null); assert.equal(F.renderShootCue(s, 0, 0), '');
});

test('RMIN and RMAX gate launch while waiting for RNE is optional', () => {
  const s = infrared(), t = s.targets[0], p = H.RANGE_PRESETS['9M'];
  for (const [range, reason] of [[p.rmin - .01, /RMIN/], [p.rmax + .01, /RMAX/]]) {
    t.range = range; assert.equal(H.readiness(s).ready, false); assert.match(H.readiness(s).reason, reason);
    assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.attempts, 0); assert.equal(F.renderShootCue(s, 0, 0), '');
  }
  for (const range of [p.rmin, p.rne, p.rmax]) { t.range = range; assert.equal(H.readiness(s).ready, true); }
  t.range = p.rne + .1;
  assert.equal(H.engagement(s).insideRne, false); assert.match(F.renderShootCue(s, 0, 0), /data-shoot="steady"/);
  assert.equal(H.dispatch(s, 'fire'), true);
});

test('the prepared approach moves RNG into RNE and all cockpit presentations share its value', () => {
  const s = infrared(), initial = H.engagement(s).range;
  assert.match(F.renderShootCue(s, 200, 58), /data-shoot="steady"/); H.tick(s, 4);
  const e = H.engagement(s); assert.ok(e.range < initial); assert.equal(e.insideRne, true);
  assert.match(F.renderShootCue(s, 200, 58), /data-shoot="rne"/);
  assert.ok(F.renderNird(s).includes(`data-target-range="${e.range.toFixed(2)}"`));
  assert.ok(F.renderRadarEnvelope(s).includes(`data-zone-range="${e.range.toFixed(2)}"`));
  assert.ok(F.renderTraining(s).includes(`RNG ${e.range.toFixed(1)}`));
  assert.equal(s.radar, 'OFF'); assert.equal(H.visibleTargets(s).length, 0);
});

test('SHOOT blinks only in RNE, freezes during pause and respects arm state', () => {
  const s = infrared(); H.tick(s, 4); s.elapsed = 10;
  assert.match(F.renderShootCue(s, 0, 0), /opacity="1"/);
  s.elapsed = 10.6; assert.match(F.renderShootCue(s, 0, 0), /opacity="0"/);
  H.dispatch(s, 'pause'); const cue = F.renderShootCue(s, 0, 0), range = H.engagement(s).range;
  H.tick(s, 20); assert.equal(F.renderShootCue(s, 0, 0), cue); assert.equal(H.engagement(s).range, range);
  H.dispatch(s, 'pause'); H.dispatch(s, 'arm', 'SAFE'); assert.equal(F.renderShootCue(s, 0, 0), '');
});

test('switching targets replaces the entire range solution and losing radar removes it', () => {
  const s = radar(); assert.equal(H.engagement(s).targetId, 'D01'); assert.equal(H.engagement(s).insideRne, true);
  H.dispatch(s, 'undesignate'); assert.equal(F.renderNird(s), '');
  H.dispatch(s, 'cursor', 'D02'); H.dispatch(s, 'designate');
  const e = H.engagement(s); assert.equal(e.targetId, 'D02'); assert.equal(e.range, 31); assert.equal(e.insideRne, false);
  assert.match(F.renderShootCue(s, 0, 0), /data-shoot="steady"/);
  H.dispatch(s, 'radar', 'OFF'); assert.equal(H.engagement(s), null); assert.equal(F.renderRadarEnvelope(s), '');
});

test('an in-flight missile suppresses another shoot cue and RNE does not replace ARH support', () => {
  const s = radar(); assert.equal(H.engagement(s).insideRne, true);
  H.dispatch(s, 'fire'); assert.equal(F.renderShootCue(s, 0, 0), '');
  H.dispatch(s, 'undesignate'); H.tick(s, .1);
  assert.equal(s.shots[0].status, 'miss'); assert.equal(s.kills, 0);
});

test('a learner can wait within RNE indefinitely without passing through RMIN', () => {
  const s = infrared(); H.tick(s, 600);
  const e = H.engagement(s); assert.ok(e.range > e.rmin && e.range < e.rne);
  assert.equal(H.readiness(s).ready, true); assert.equal(H.dispatch(s, 'fire'), true);
  H.tick(s, 5.2); assert.equal(s.phase, 'complete'); assert.equal(F.renderNird(s), ''); assert.equal(F.renderShootCue(s, 0, 0), '');
});

test('normalized markers are distinguishable and the radar retains off-scale numeric boundaries', () => {
  const s = radar(), nird = F.renderNird(s);
  for (const key of ['rmin', 'rne', 'rmax']) assert.ok(nird.includes(`data-range-cue="${key}"`));
  assert.match(F.renderRadarEnvelope(s), /MAX 42.0/); assert.equal(s.range, 40);
  assert.doesNotMatch(nird, /NaN|undefined|Infinity/);
});
