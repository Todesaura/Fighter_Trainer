const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('./fixtures/legacy-navigation.cjs');
const U = require('../src/hud.js');
const Q = require('../src/questions.js');
const F = require('../src/feedback.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
function answer(s) {
  const step = U.current(s), command = Q.command(s, step.correct, H);
  assert.ok(command); assert.equal(H.dispatch(s, command.action, command.value), true, s.notice);
}
function questions(s) { while (U.current(s)) answer(s); }

test('HUD I completes through cockpit answers, prepared IR controls and confirmed hit', () => {
  const s = begin('m8');
  assert.equal(s.rightPage, 'RADAR'); assert.equal(s.weapon, null);
  questions(s); assert.equal(s.hudLesson.complete, true); assert.equal(s.weapon, '9M');
  assert.equal(s.coolTime, 2); assert.equal(s.leftPage, 'TRAINING');
  H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); H.tick(s, 1.1); H.dispatch(s, 'uncageEnd');
  assert.equal(H.dispatch(s, 'fire'), true); H.tick(s, 5.2);
  assert.equal(s.phase, 'complete'); assert.equal(s.kills, 1); assert.ok(H.goals(s).every(g => g.done));
});

test('HUD II completes through questions and a live ACT-to-TTG sequence', () => {
  const s = begin('m9'); questions(s);
  assert.equal(H.dispatch(s, 'fire'), true); assert.equal(s.inventory.AB, 3);
  H.tick(s, 2); assert.deepEqual(U.timeCue(s, H), { phase: 'ACT', seconds: 2, targetId: 'D01', preview: false });
  H.tick(s, 2.1); assert.equal(s.shots[0].active, true);
  assert.deepEqual(U.timeCue(s, H), { phase: 'TTG', seconds: 6, targetId: 'D01', preview: false });
  assert.match(U.render(s, H, F), /6 TTG/); H.tick(s, 6.2);
  assert.equal(s.phase, 'complete'); assert.equal(s.kills, 1); assert.equal(U.timeCue(s, H), null);
});

test('wrong answers, invalid commands and weapon controls cannot skip HUD questions', () => {
  const s = begin('m9'), item = U.current(s);
  assert.equal(H.dispatch(s, 'hud-answer', (item.correct + 1) % 3), false);
  assert.equal(s.hudLesson.index, 0); assert.equal(s.mistakes, 1);
  assert.equal(H.dispatch(s, 'hud-answer', 99), false);
  assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.attempts, 0);
  assert.equal(H.dispatch(s, 'weapon', '9M'), false); assert.equal(s.weapon, 'AB');
  assert.equal(typeof U.command, 'undefined');
  assert.equal(H.dispatch(s, 'page', { side: 'left', page: 'HUDLESSON' }), false);
  assert.equal(H.dispatch(begin('m1'), 'page', { side: 'right', page: 'HUDLESSON' }), false);
});

test('tutorials preserve snapshots, can recover through MENU and respect pause', () => {
  const s = begin('m9'), range = s.targets[0].range;
  H.tick(s, 60); assert.equal(s.targets[0].range, range); assert.equal(s.hudLesson.index, 0);
  H.dispatch(s, 'page', { side: 'right', page: 'MENU' });
  assert.equal(Q.current(s, H).id, U.current(s).id);
  assert.equal(Q.command(s, U.current(s).correct, H).action, 'hud-answer');
  H.dispatch(s, 'pause'); const before = JSON.stringify(s);
  H.tick(s, 100); assert.equal(H.dispatch(s, 'hud-answer', U.current(s).correct), false);
  assert.equal(JSON.stringify(s), before); assert.equal(Q.current(s, H).enabled, false);
});

test('nose-up descent separates waterline, flight path, angle of attack and vertical speed', () => {
  const s = begin('m8'); answer(s); answer(s);
  assert.equal(U.current(s).id, 'hud-flightpath');
  const f = U.flight(s); assert.ok(f.pitch > 0 && f.gamma < 0 && f.vsi < 0);
  assert.equal(f.aoa, f.pitch - f.gamma);
  const svg = U.render(s, H, F);
  assert.match(svg, /data-flight-path="-2"/); assert.match(svg, /-1500/);
  assert.match(svg, /data-hud-part="attitude"[^]*?hud-part-active/);
});

test('each question highlights a present symbol, keeps answers in the sidebar and has no invalid SVG numbers', () => {
  for (const id of ['m8', 'm9']) {
    const s = begin(id);
    while (U.current(s)) {
      const step = U.current(s), hud = U.render(s, H, F), ddi = Q.renderAnswers(Q.current(s, H));
      assert.match(hud, new RegExp(`data-hud-part="${step.focus}"`));
      assert.match(hud, /class="hud-focus"/);
      for (let n = 0; n < 3; n++) assert.ok(ddi.includes(`data-question-index="${n}"`));
      assert.doesNotMatch(hud + ddi, /NaN|undefined|Infinity|--\d/);
      answer(s);
    }
  }
});

test('off-screen target locator replaces the target marker; RNE and staged ACT/TTG stay distinct', () => {
  const s = begin('m9'); answer(s); answer(s);
  assert.equal(U.current(s).id, 'hud-rne'); assert.match(U.render(s, H, F), /data-shoot="rne"/);
  answer(s); const locator = U.render(s, H, F);
  assert.match(locator, /data-hud-part="locator"/); assert.match(locator, /85°/); assert.doesNotMatch(locator, /data-hud-part="target"/);
  answer(s); assert.deepEqual(U.timeCue(s, H), { phase: 'ACT', seconds: 3, targetId: 'D01', preview: true });
  answer(s); assert.deepEqual(U.timeCue(s, H), { phase: 'TTG', seconds: 5, targetId: 'D01', preview: true });
  assert.equal(s.shots.length, 0); assert.equal(s.kills, 0);
});

test('flight and weapon fields are available in existing missions and live timers retain their shot target', () => {
  const s = begin('m3'); H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', 'AB'); H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1); H.dispatch(s, 'focus'); H.dispatch(s, 'arm', 'ARM');
  H.dispatch(s, 'cursor', 'D01'); H.dispatch(s, 'designate'); H.dispatch(s, 'fire'); H.tick(s, 4.2);
  H.dispatch(s, 'undesignate'); H.dispatch(s, 'cursor', 'D02'); H.dispatch(s, 'designate');
  assert.equal(U.timeCue(s, H).targetId, 'D01');
  const hud = U.render(s, H, F);
  for (const part of ['heading', 'speed', 'altitude', 'attitude', 'airdata', 'vertical', 'targetdata', 'time', 'weapon']) assert.ok(hud.includes(`data-hud-part="${part}"`));
  assert.match(hud, /3 AB/); assert.match(hud, /RNG/); assert.match(hud, /Vc/);
});

test('heading tape wraps at north without displaying 360 and renders both locator directions', () => {
  const s = begin('m4'); s.nav.pilot.heading = 359.9;
  assert.match(U.render(s, H, F), />000<\/text>/);
  const combat = begin('m9'); combat.targets[0].bearing = -85;
  const hud = U.render(combat, H, F);
  assert.match(hud, /data-hud-part="locator"/); assert.doesNotMatch(hud, /--\d|NaN|undefined/);
});
