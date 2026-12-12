const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');

function begin(id) { const s = H.createState(id); H.dispatch(s, 'start'); return s; }
function stores(s) { H.dispatch(s, 'page', { side: 'left', page: 'STORES' }); }
function prepareRadar(s, weapon) {
  stores(s); H.dispatch(s, 'weapon', weapon); H.dispatch(s, 'radar', 'OPR');
  H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1); H.dispatch(s, 'focus');
  H.dispatch(s, 'arm', 'ARM');
}
function track(s, id) { H.dispatch(s, 'cursor', id); H.dispatch(s, 'designate'); }
function advance(s, n) { for (let i = 0; i < n * 10; i++) H.tick(s, .1); }

test('all three missions can be completed through their actual system prerequisites', async t => {
  await t.test('mission 1: cooled IR seeker, no radar, one confirmed kill', () => {
    const s = begin('m1'); stores(s);
    H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'cool'); advance(s, 2.1);
    H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); advance(s, 1.1); H.dispatch(s, 'uncageEnd');
    assert.equal(s.irLock, 'D01'); assert.equal(H.readiness(s).ready, true);
    H.dispatch(s, 'fire'); advance(s, 5.2);
    assert.equal(s.phase, 'complete'); assert.equal(s.kills, 1);
    assert.equal(s.inventory['9M'], 1); assert.ok(H.goals(s).every(g => g.done));
  });
  await t.test('mission 2: SARH requires uninterrupted support until impact', () => {
    const s = begin('m2'); prepareRadar(s, '7M'); track(s, 'D01');
    assert.equal(s.track, 'D01'); H.dispatch(s, 'fire'); advance(s, 9.2);
    assert.equal(s.kills, 1); assert.equal(s.phase, 'complete');
  });
  await t.test('mission 3: ARH handoff, second target, two kills; friendly survives', () => {
    const s = begin('m3'); prepareRadar(s, 'AB'); track(s, 'D01'); H.dispatch(s, 'fire');
    advance(s, 4.2); assert.equal(s.shots[0].active, true);
    H.dispatch(s, 'undesignate'); track(s, 'D02'); H.dispatch(s, 'fire'); advance(s, 10.2);
    assert.equal(s.kills, 2); assert.equal(s.phase, 'complete');
    assert.equal(s.targets.find(t => t.id === 'F01').alive, true);
    assert.equal(s.inventory.AB, 2); assert.ok(H.goals(s).every(g => g.done));
  });
});
test('briefing rejects controls and cannot progress the simulation', () => {
  const s = H.createState(); H.dispatch(s, 'weapon', '9M'); H.tick(s, 100);
  assert.equal(s.weapon, null); assert.equal(s.elapsed, 0);
});
test('SAFE and SIM inhibit launch and consume no ammunition', () => {
  for (const mode of ['SAFE', 'SIM']) {
    const s = begin('m2'); prepareRadar(s, '7M'); track(s, 'D01'); H.dispatch(s, 'arm', mode);
    assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.shots.length, 0); assert.equal(s.inventory['7M'], 2);
  }
});
test('wrong weapon and unchecked stores inhibit launch', () => {
  const s = begin('m2'); prepareRadar(s, 'AB'); track(s, 'D01');
  assert.equal(H.dispatch(s, 'fire'), false); assert.match(s.notice, /AIM-7M/);
  H.dispatch(s, 'weapon', '7M'); delete s.milestones.stores;
  assert.equal(H.dispatch(s, 'fire'), false); assert.match(s.notice, /Beladung/);
});
test('IR seeker cannot lock without cooling or sufficient hold time', () => {
  const s = begin('m1'); H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'uncageStart'); advance(s, 3);
  assert.equal(s.irLock, null); H.dispatch(s, 'cool'); advance(s, 2.1);
  H.dispatch(s, 'uncageStart'); advance(s, .4); H.dispatch(s, 'uncageEnd');
  assert.equal(s.irLock, null); assert.equal(s.uncageTime, 0);
  H.dispatch(s, 'uncageStart'); advance(s, 1.1); assert.equal(s.irLock, 'D01');
  H.dispatch(s, 'cool'); assert.equal(s.irLock, null); assert.equal(s.coolTime, 0);
});
test('radar scale and focus determine whether a contact can be designated', () => {
  const s = begin('m2'); H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  assert.equal(H.visibleTargets(s).length, 0); assert.equal(H.dispatch(s, 'designate'), false);
  H.dispatch(s, 'focus'); H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1);
  assert.equal(H.visibleTargets(s).length, 1); track(s, 'D01'); assert.equal(s.track, 'D01');
});
test('keyboard-like TDC slewing can select a contact without mouse target snapping', () => {
  const s = begin('m2'); prepareRadar(s, '7M');
  const p = H.position(s, s.targets[0]);
  H.dispatch(s, 'slew', { x: p.x - s.cursor.x, y: p.y - s.cursor.y });
  H.dispatch(s, 'designate'); assert.equal(s.track, 'D01');
});
test('losing SARH support produces a miss and supplies a retry without deadlock', () => {
  const s = begin('m2'); prepareRadar(s, '7M'); track(s, 'D01'); H.dispatch(s, 'fire'); advance(s, 2);
  H.dispatch(s, 'undesignate'); advance(s, .1);
  assert.equal(s.shots[0].status, 'miss'); assert.equal(s.kills, 0); assert.equal(s.inventory['7M'], 2);
  track(s, 'D01'); H.dispatch(s, 'fire'); advance(s, 9.2);
  assert.equal(s.phase, 'complete'); assert.equal(s.attempts, 2);
});
test('ARH loses support before active phase, but can finish autonomously afterwards', () => {
  const s = begin('m3'); prepareRadar(s, 'AB'); track(s, 'D01'); H.dispatch(s, 'fire'); advance(s, 2);
  H.dispatch(s, 'undesignate'); advance(s, .1); assert.equal(s.shots[0].status, 'miss');
  track(s, 'D01'); H.dispatch(s, 'fire'); advance(s, 4.2); H.dispatch(s, 'radar', 'OFF'); advance(s, 6);
  assert.equal(s.shots[1].status, 'hit'); assert.equal(s.kills, 1);
  assert.equal(s.phase, 'running'); // both targets are required
});
test('friendly aircraft cannot be fired upon and is never counted as a kill', () => {
  const s = begin('m3'); prepareRadar(s, 'AB'); track(s, 'F01');
  assert.equal(H.dispatch(s, 'fire'), false); assert.match(s.notice, /verbündetes/);
  assert.equal(s.inventory.AB, 4); assert.equal(s.kills, 0);
});
test('duplicate launch at a target already under engagement is rejected', () => {
  const s = begin('m2'); prepareRadar(s, '7M'); track(s, 'D01'); H.dispatch(s, 'fire');
  assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.shots.length, 1); assert.equal(s.inventory['7M'], 1);
});
test('pause freezes cooling, seeker, missile and mission clock; resume continues', () => {
  const s = begin('m2'); prepareRadar(s, '7M'); track(s, 'D01'); H.dispatch(s, 'fire');
  advance(s, 2); H.dispatch(s, 'pause'); const snapshot = JSON.stringify(s);
  H.tick(s, 60); assert.equal(JSON.stringify(s), snapshot);
  assert.equal(H.dispatch(s, 'undesignate'), false); H.dispatch(s, 'pause'); advance(s, 7.2);
  assert.equal(s.phase, 'complete');
});
test('completed missions cannot be altered and scores reflect help and mistakes only', () => {
  const s = begin('m2'); prepareRadar(s, '7M'); H.dispatch(s, 'hint'); H.dispatch(s, 'fire');
  track(s, 'D01'); H.dispatch(s, 'fire'); advance(s, 9.2);
  assert.equal(H.result(s).score, 93); assert.equal(s.phase, 'complete');
  const snapshot = JSON.stringify(s); H.dispatch(s, 'fire'); H.tick(s, 100);
  assert.equal(JSON.stringify(s), snapshot);
});
test('unknown missions and invalid control values do not corrupt simulation state', () => {
  assert.throws(() => H.createState('missing'));
  const s = begin('m1'), snapshot = JSON.stringify(s);
  H.dispatch(s, 'radar', 'oops'); H.dispatch(s, 'arm', 'oops'); H.dispatch(s, 'weapon', 'oops');
  H.tick(s, NaN); H.tick(s, -2);
  assert.equal(JSON.stringify(s), snapshot);
});
