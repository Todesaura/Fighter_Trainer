const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const A = require('../src/advanced-missions.js');
const Q = require('../src/questions.js');
const C = require('../src/cockpit-navigation.js');
const N = require('../src/navigation.js');
const F = require('../src/feedback.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
function doAction(s, action, value) { assert.equal(H.dispatch(s, action, value), true, s.notice); }
function advance(s, seconds) { for (let i = 0; i < Math.ceil(seconds * 10); i++) H.tick(s, .1); }
function press(s, side, n) { const c = C.command(s, side, n); assert.ok(c, `${side} ${n}`); doAction(s, c.action, c.value); }
function answer(s) { while (A.current(s, H)) { const c = Q.command(s, A.current(s, H).correct, H); assert.ok(c); doAction(s, c.action, c.value); } }
function track(s, id) {
  if (s.track) doAction(s, 'undesignate');
  const t = s.targets.find(t => t.id === id), p = H.position(s, t);
  doAction(s, 'slew', { x: p.x - s.cursor.x, y: p.y - s.cursor.y });
  doAction(s, 'designate'); assert.equal(s.track, id);
}
function fire(s, seconds = 11) { doAction(s, 'arm', 'ARM'); doAction(s, 'fire'); advance(s, seconds); }
function complete(s) { assert.equal(s.phase, 'complete', H.goals(s).filter(g => !g.done).map(g => g.id).join(', ')); assert.ok(H.goals(s).every(g => g.done)); }

test('the expanded course has exactly 20 unique, directly playable missions', () => {
  assert.equal(H.MISSIONS.length, 20);
  assert.equal(new Set(H.MISSIONS.map(m => m.id)).size, 20);
  for (let i = 1; i <= 20; i++) assert.equal(H.createState('m' + i).missionId, 'm' + i);
  for (const m of H.MISSIONS.slice(9)) { assert.ok(m.questions.length); assert.ok(m.kills > 0); assert.match(m.briefingNote, /Spielhilfe/); }
});

test('all nine new missions complete through physical-style controls and confirmed weapon hits', async t => {
  await t.test('10: actual range-scale comparison and radar acquisition', () => {
    const s = begin('m10'); answer(s);
    assert.equal(H.visibleTargets(s).length, 0);
    for (let i = 0; i < 3; i++) doAction(s, 'range', 1);
    assert.equal(s.range, 80); doAction(s, 'range', -1); assert.equal(s.range, 40);
    track(s, 'D01'); fire(s); complete(s);
  });
  await t.test('11: STT-to-RWS-to-STT with sensor cursor', () => {
    const s = begin('m11'); answer(s);
    assert.equal(H.visibleTargets(s).length, 1);
    doAction(s, 'undesignate'); assert.equal(H.visibleTargets(s).length, 2);
    track(s, 'D01'); fire(s); complete(s);
  });
  await t.test('12: RNE is a measured transition, not just a quiz answer', () => {
    const s = begin('m12'); answer(s); doAction(s, 'arm', 'ARM');
    assert.equal(H.readiness(s).ready, false);
    advance(s, 12); assert.equal(H.engagement(s).insideRne, true);
    fire(s); complete(s);
  });
  await t.test('13: friend and unknown contacts stay alive and cannot be fired upon', () => {
    const s = begin('m13'); answer(s); doAction(s, 'arm', 'ARM');
    track(s, 'F01'); assert.equal(H.dispatch(s, 'fire'), false);
    track(s, 'U01'); assert.equal(H.dispatch(s, 'fire'), false); assert.match(s.notice, /ungeklärt/);
    track(s, 'D01'); fire(s); complete(s);
    assert.ok(s.targets.filter(t => !t.hostile).every(t => t.alive));
  });
  await t.test('14: radar track and IR lock are separate, with a successful radar-OFF shot', () => {
    const s = begin('m14'); answer(s);
    doAction(s, 'uncageStart'); advance(s, 1.1); doAction(s, 'uncageEnd');
    doAction(s, 'radar', 'OFF'); assert.equal(s.track, null); assert.equal(s.irLock, 'D01');
    fire(s); complete(s);
  });
  await t.test('15: a planned miss costs no points, restores ammunition, and can be corrected', () => {
    const s = begin('m15'); answer(s); doAction(s, 'arm', 'ARM'); doAction(s, 'fire');
    advance(s, 30); assert.equal(s.kills, 0); assert.equal(s.shots[0].status, 'flying');
    assert.match(Q.notice(s), /Lernhalt/i);
    doAction(s, 'undesignate'); advance(s, .1);
    assert.equal(s.shots[0].status, 'miss'); assert.equal(s.mistakes, 0); assert.equal(s.inventory['7M'], 2);
    track(s, 'D01'); fire(s); complete(s); assert.equal(H.result(s).score, 100);
  });
  await t.test('16: PITBULL learning hold releases only after an active missile loses aircraft radar', () => {
    const s = begin('m16'); answer(s); doAction(s, 'arm', 'ARM'); doAction(s, 'fire');
    advance(s, 30); assert.equal(s.kills, 0); assert.equal(s.shots[0].active, true);
    assert.equal(s.ampcdPage, 'TRAINING'); assert.equal(s.leftPage, 'STORES');
    doAction(s, 'radar', 'OFF'); advance(s, 7); complete(s);
  });
  await t.test('17: off-axis radar contact and confirmed AMRAAM kill', () => {
    const s = begin('m17'); answer(s); track(s, 'D01'); fire(s); complete(s);
    assert.equal(s.nav, null);
  });
  await t.test('18: three different real guidance prerequisites and three confirmed hits', () => {
    const s = begin('m18'); answer(s);
    doAction(s, 'uncageStart'); advance(s, 1.1); doAction(s, 'uncageEnd'); fire(s, 5.2);
    doAction(s, 'weapon', '7M'); track(s, 'D02'); fire(s, 9.2);
    doAction(s, 'weapon', 'AB'); track(s, 'D03'); fire(s, 10.2);
    complete(s); assert.deepEqual(s.shots.map(p => p.weapon), ['9M', '7M', 'AB']);
    assert.equal(s.kills, 3); assert.ok(s.targets.find(t => t.id === 'F01').alive);
  });
});

test('wrong answers, page recovery and pause do not bypass advanced lesson gates', () => {
  const s = begin('m12'), q = A.current(s, H);
  assert.equal(H.dispatch(s, 'advanced-answer', (q.correct + 1) % 3), false);
  assert.equal(A.current(s, H).id, q.id); assert.equal(s.mistakes, 1);
  doAction(s, 'page', { side: 'left', page: 'MENU' }); assert.equal(Q.current(s, H).id, q.id);
  doAction(s, 'pause'); const snapshot = JSON.stringify(s);
  assert.equal(H.dispatch(s, 'advanced-answer', q.correct), false); H.tick(s, 40);
  assert.equal(JSON.stringify(s), snapshot);
  doAction(s, 'pause'); answer(s); doAction(s, 'arm', 'ARM');
  assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.inventory.AB, 4);
});

test('the mixed scenario rejects the wrong weapon for an individually assigned target', () => {
  const s = begin('m18'); answer(s); doAction(s, 'arm', 'ARM');
  doAction(s, 'weapon', 'AB'); track(s, 'D02');
  assert.equal(H.dispatch(s, 'fire'), false); assert.match(s.notice, /AIM-7M/); assert.equal(s.attempts, 0);
});

test('advanced questions use answer buttons independent of the selected cockpit page', () => {
  for (let i = 10; i <= 18; i++) {
    const s = begin('m' + i), q = Q.current(s, H), html = Q.renderAnswers(q);
    assert.equal(s.leftPage, 'STORES');
    for (let n = 0; n < 3; n++) assert.ok(html.includes('data-question-index="' + n + '"'));
    assert.equal(Q.command(s, 1, H).action, 'advanced-answer');
    doAction(s, 'page', { side: 'left', page: 'MENU' });
    assert.equal(Q.current(s, H).id, q.id);
  }
});

test('unknown contacts remain visibly distinct from friendly contacts in the optional training view', () => {
  const s = begin('m13'); answer(s);
  const t = s.targets.find(t => t.id === 'U01'), p = H.position(s, t);
  doAction(s, 'slew', { x: p.x - s.cursor.x, y: p.y - s.cursor.y });
  assert.match(F.targetControls(s).status, /ungeklärt/);
  assert.doesNotMatch(F.targetControls(s).status, /verbündet/);
  assert.match(F.renderTraining(s), /data-training-target="U01" class="unknown-contact"/);
});

test('premature AMRAAM support loss is recoverable in the autonomy mission', () => {
  const s = begin('m16'); answer(s); doAction(s, 'arm', 'ARM'); doAction(s, 'fire');
  advance(s, 2); doAction(s, 'radar', 'OFF'); advance(s, .1);
  assert.equal(s.shots[0].status, 'miss'); assert.equal(s.inventory.AB, 4);
  doAction(s, 'radar', 'OPR'); track(s, 'D01'); doAction(s, 'fire');
  advance(s, 20); assert.equal(s.shots[1].active, true);
  doAction(s, 'radar', 'OFF'); advance(s, 7); complete(s);
});
