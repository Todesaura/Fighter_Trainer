const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const EW = require('../src/ew.js');
const A = require('../src/advanced-missions.js');
const Q = require('../src/questions.js');
const F = require('../src/feedback.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
const act = (s, action, value) => assert.equal(H.dispatch(s, action, value), true, s.notice);
function advance(s, seconds) { for (let i = 0; i < Math.ceil(seconds * 10); i++) H.tick(s, .1); }
function press(s, side, n) { const c = EW.command(s, side, n); assert.ok(c && c.enabled !== false, `${side} OSB ${n} disabled`); act(s, c.action, c.value); }
function answer(s) { const q = A.current(s, H); assert.ok(q); const c = Q.command(s, q.correct, H); assert.ok(c); act(s, c.action, c.value); }
function manual(s) {
  press(s, 'right', 7); act(s, 'ew-dispenser', 'ON'); advance(s, 15.1);
  press(s, 'right', 10); press(s, 'right', 15); press(s, 'right', 1);
  assert.equal(s.ew.program, 2);
}
function finished(s) { assert.equal(s.phase, 'complete', H.goals(s).filter(g => !g.done).map(g => g.id).join(', ')); assert.equal(s.kills, 1); }

test('mission 19 completes through passive reception, two warning states and a radar-OFF Sidewinder hit', () => {
  const s = begin('m19');
  assert.equal(H.MISSIONS.length, 20); assert.equal(s.radar, 'OFF');
  assert.equal(Q.current(s, H).enabled, false);
  press(s, 'right', 7); act(s, 'ew-power'); advance(s, 1.6);
  assert.equal(s.ew.emitter.state, 'SEARCH'); assert.equal(s.ew.emitter.bearing, 35);
  assert.match(EW.render(s), /NEUER LUFTSENDER/); answer(s);
  advance(s, .7); assert.equal(s.ew.emitter.state, 'TRACK'); assert.match(EW.render(s), /VERFOLGUNG/);
  answer(s); advance(s, .1); assert.equal(s.ew.emitter, null);
  act(s, 'arm', 'ARM'); act(s, 'uncageStart'); advance(s, 1.1); act(s, 'uncageEnd');
  act(s, 'fire'); advance(s, 5.2); finished(s);
  assert.equal(s.radar, 'OFF'); assert.equal(s.ampcdPage, 'TRAINING');
  assert.equal(s.leftPage, 'STORES'); assert.equal(s.rightPage, 'EW');
  assert.equal(H.result(s).score, 100);
});

test('mission 20 completes through actual boot, MAN 2 selection, two bursts, inventory reading and an AMRAAM hit', () => {
  const s = begin('m20'); press(s, 'right', 7); act(s, 'ew-dispenser', 'ON');
  assert.equal(EW.bootStatus(s.ew), 'SF TEST'); advance(s, 5.1);
  assert.equal(EW.bootStatus(s.ew), 'PBIT GO'); assert.equal(s.ew.ready, false);
  advance(s, 10.1); assert.equal(EW.bootStatus(s.ew), 'STBY');
  assert.deepEqual(s.ew.stock, { chaff: 14, flare: 18 });
  press(s, 'right', 10); press(s, 'right', 15); press(s, 'right', 1); answer(s);
  act(s, 'ew-dispense', 'AFT'); assert.deepEqual(s.ew.stock, { chaff: 14, flare: 18 });
  advance(s, .1); assert.deepEqual(s.ew.stock, { chaff: 12, flare: 17 });
  advance(s, .6); assert.deepEqual(s.ew.stock, { chaff: 10, flare: 16 });
  assert.equal(s.ew.execution, null); assert.equal(s.ew.met['ew-test'], true);
  assert.match(Q.renderAnswers(Q.current(s, H)), /10 Chaff \/ 16 Flares/);
  answer(s); assert.equal(s.ew.closureReleased, true); assert.equal(s.rightPage, 'RADAR'); assert.equal(s.track, 'D01');
  act(s, 'arm', 'ARM'); act(s, 'fire'); advance(s, 10.2); finished(s);
  assert.equal(H.result(s).score, 100);
});

test('the receiver and its sound are independent of own radar and the selected display', () => {
  const s = begin('m19'); act(s, 'ew-power'); advance(s, 1.6);
  assert.equal(s.rightPage, 'MENU'); assert.equal(s.ew.emitter.state, 'SEARCH');
  assert.equal(s.ew.met['ew-new'], undefined);
  const e = s.ew, born = e.toneBorn;
  assert.equal(EW.audio({ ...s, elapsed: born + .05 }).on, true);
  assert.equal(EW.audio({ ...s, elapsed: born + .18 }).on, false);
  assert.equal(EW.audio({ ...s, elapsed: born + .27 }).on, true);
  act(s, 'radar', 'OPR'); assert.equal(s.ew.emitter.state, 'SEARCH');
  act(s, 'radar', 'OFF'); press(s, 'right', 7); answer(s); advance(s, .7);
  assert.equal(s.ew.emitter.state, 'TRACK'); const lockBorn = s.ew.toneBorn;
  assert.equal(EW.audio({ ...s, elapsed: lockBorn + 1.05 }).on, true);
  assert.equal(EW.audio({ ...s, elapsed: lockBorn + 1.5 }).on, false);
  act(s, 'ew-power'); assert.equal(EW.audio(s).on, false);
  assert.match(EW.render(s), /ALR-67 OFF/); assert.doesNotMatch(EW.render(s), /data-ew-emitter/);
});

test('answers and firing cannot bypass missing EW events, boot or countermeasure completion', () => {
  const s = begin('m20'), q = A.current(s, H), stock = { ...s.ew.stock };
  assert.equal(H.dispatch(s, 'advanced-answer', q.correct), false); assert.equal(s.mistakes, 0);
  assert.equal(H.dispatch(s, 'ew-dispense', 'AFT'), false);
  act(s, 'ew-dispenser', 'ON'); advance(s, 5.2);
  assert.equal(H.dispatch(s, 'ew-select'), false); assert.equal(H.dispatch(s, 'ew-dispense', 'AFT'), false);
  assert.deepEqual(s.ew.stock, stock); assert.equal(s.ew.execution, null);
  act(s, 'arm', 'ARM'); assert.equal(H.readiness(s).ready, false); assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.attempts, 0);
});

test('pause freezes boot and burst timing, silences warnings and rejects physical inputs', () => {
  const s = begin('m20'); act(s, 'ew-dispenser', 'ON'); advance(s, 2);
  act(s, 'pause'); let before = JSON.stringify(s); H.tick(s, 30);
  assert.equal(H.dispatch(s, 'ew-dispenser', 'OFF'), false); assert.equal(JSON.stringify(s), before);
  assert.equal(EW.audio(s).on, false);
  act(s, 'pause'); advance(s, 13.1); press(s, 'right', 7); press(s, 'right', 10); press(s, 'right', 15); press(s, 'right', 1);
  act(s, 'ew-dispense', 'AFT'); advance(s, .1); act(s, 'pause'); before = JSON.stringify(s);
  H.tick(s, 30); assert.equal(JSON.stringify(s), before);
  act(s, 'pause'); advance(s, .6); assert.deepEqual(s.ew.stock, { chaff: 10, flare: 16 });
});

test('power loss cancels pending bursts without restoring already dispensed inventory', () => {
  const s = begin('m20'); manual(s); act(s, 'ew-dispense', 'AFT'); advance(s, .1);
  act(s, 'ew-dispenser', 'OFF'); advance(s, 10);
  assert.deepEqual(s.ew.stock, { chaff: 12, flare: 17 }); assert.equal(s.ew.met['ew-test'], undefined);
  act(s, 'ew-dispenser', 'ON'); advance(s, 15.1);
  assert.deepEqual(s.ew.stock, { chaff: 12, flare: 17 }); assert.equal(s.ew.ready, true);
});

test('FWD uses program 5 while AFT uses the selected program; BYPASS uses direct fixed release', () => {
  const s = begin('m20'); manual(s); act(s, 'ew-dispense', 'FWD'); advance(s, .1);
  assert.deepEqual(s.ew.stock, { chaff: 12, flare: 18 }); assert.equal(s.ew.met['ew-test'], undefined);
  act(s, 'ew-dispenser', 'BYPASS'); act(s, 'ew-dispense', 'AFT'); advance(s, .1);
  assert.deepEqual(s.ew.stock, { chaff: 12, flare: 16 });
  act(s, 'ew-dispense', 'FWD'); advance(s, .1); assert.deepEqual(s.ew.stock, { chaff: 10, flare: 16 });
  assert.equal(s.ew.met['ew-test'], undefined);
});

test('program selection does not dispense; it wraps six profiles and stock never becomes negative', () => {
  const s = begin('m20'); manual(s);
  for (let i = 0; i < 6; i++) press(s, 'right', 1);
  assert.equal(s.ew.program, 2); assert.deepEqual(s.ew.stock, { chaff: 14, flare: 18 });
  for (let i = 0; i < 3; i++) { act(s, 'ew-dispense', 'AFT'); advance(s, .7); }
  assert.deepEqual(s.ew.stock, { chaff: 2, flare: 12 });
  const before = { ...s.ew.stock }; assert.equal(H.dispatch(s, 'ew-dispense', 'AFT'), false);
  advance(s, 20); assert.deepEqual(s.ew.stock, before); assert.equal(s.ew.execution, null);
});

test('the inventory question reads actual stock after an interrupted and repeated test', () => {
  const s = begin('m20'); manual(s); answer(s);
  act(s, 'ew-dispense', 'AFT'); advance(s, .1); act(s, 'ew-dispenser', 'OFF');
  act(s, 'ew-dispenser', 'ON'); advance(s, 15.1); press(s, 'right', 10); press(s, 'right', 15);
  assert.equal(s.ew.program, 2); act(s, 'ew-dispense', 'AFT'); advance(s, .7);
  assert.match(Q.renderAnswers(Q.current(s, H)), /8 Chaff \/ 15 Flares/);
  press(s, 'right', 18); assert.equal(Q.current(s, H).enabled, false);
  press(s, 'right', 7); answer(s); assert.equal(s.ew.closureReleased, true);
});

test('EW and lesson pages recover through bezel menus and contain only passive graphics', () => {
  for (const id of ['m19', 'm20']) {
    const s = begin(id); press(s, 'right', 7); press(s, 'right', 18); press(s, 'right', 7);
    assert.equal(s.rightPage, 'EW');
    act(s, 'page', { side: 'left', page: 'MENU' }); assert.ok(Q.current(s, H));
    const graphic = EW.render(s) + F.renderTraining(s);
    assert.doesNotMatch(graphic, /role="button"|tabindex|NaN|undefined|Infinity/);
  }
});
