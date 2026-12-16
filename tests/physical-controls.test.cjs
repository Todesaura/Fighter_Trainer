const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./fixtures/legacy-navigation.cjs');
const F = require('../src/feedback.js');
const C = require('../src/cockpit-navigation.js');
const Q = require('../src/questions.js');
const U = require('../src/hud.js');
const FX = require('../src/effects.js');
const P = require('../src/flight.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
function hit() {
  const s = begin('m1'); H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', '9M'); H.dispatch(s, 'cool'); H.tick(s, 2);
  H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); H.tick(s, 1.1); H.dispatch(s, 'uncageEnd');
  H.dispatch(s, 'fire'); H.tick(s, 5.2); return s;
}

test('DDI and HUD glass are graphics, with no screen selection event handlers', () => {
  const s = begin('m4'), config = H.MISSIONS.find(m => m.id === 'm4').navigation;
  const graphics = C.data(s, config) + C.map(s, config) + U.render(s, H, F);
  assert.doesNotMatch(graphics, /role="button"|tabindex=/);
  const app = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
  assert.doesNotMatch(app, /closest\('\[data-(?:target|nav-marker|cockpit-osb|hud-answer|hud-info)\]'/);
  assert.match(app, /setPointerCapture/); assert.match(app, /data-tdc|dataset\.tdcX/);
});

test('radar target can be acquired by physical-style TDC slewing and depress without cursor snapping', () => {
  const s = begin('m2'); H.dispatch(s, 'page', { side: 'left', page: 'STORES' }); H.dispatch(s, 'weapon', '7M');
  H.dispatch(s, 'radar', 'OPR'); H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1); H.dispatch(s, 'focus'); H.dispatch(s, 'arm', 'ARM');
  const p = H.position(s, s.targets[0]);
  for (const axis of ['x', 'y']) for (let n = 0; n < 40 && Math.abs(p[axis] - s.cursor[axis]) > .015; n++) H.dispatch(s, 'slew', { [axis]: Math.sign(p[axis] - s.cursor[axis]) * .025 });
  assert.equal(s.cursorTarget, null); assert.equal(H.contactUnderCursor(s).id, 'D01');
  assert.equal(H.dispatch(s, 'designate'), true); assert.equal(H.dispatch(s, 'fire'), true);
  H.tick(s, 9.2); assert.equal(s.phase, 'complete');
});

test('mission 04 has no UFC/ENT instruction and its selection is fully available on physical OSBs', () => {
  const s = begin('m4');
  for (const goal of H.goals(s)) for (const field of ['detail', 'hint', 'why', 'observe', 'without']) assert.doesNotMatch(goal[field], /\bUFC\b|\bENT\b/, goal.id);
  for (const [side, number] of [['right', 1], ['ampcd', 11], ['right', 12]]) {
    const c = side === 'right' && number === 1 ? Q.command(s, 0, H) : C.command(s, side, number); assert.ok(c && c.enabled !== false); assert.equal(H.dispatch(s, c.action, c.value), true);
  }
  assert.equal(s.nav.verified, true); assert.equal(s.nav.preview.lat, 36.25);
});

test('only confirmed hits create a single distant flash followed by smoke, which expires', () => {
  const s = hit(), fx = FX.create();
  assert.ok(s.shots[0].impact); assert.equal(s.shots[0].impact.targetId, 'D01');
  const miss = { ...s, shots: [{ ...s.shots[0], status: 'miss' }] };
  FX.advance(fx, miss, .1); assert.equal(fx.impacts.length, 0);
  FX.advance(fx, s, .1); assert.equal(fx.impacts.length, 1);
  assert.match(FX.render(fx, s, U.flight(s)), /data-impact-phase="fire"/);
  FX.advance(fx, s, .3); assert.equal(fx.impacts.length, 1);
  assert.match(FX.render(fx, s, U.flight(s)), /data-impact-phase="smoke"/);
  FX.advance(fx, s, 1); const smoke = FX.render(fx, s, U.flight(s));
  assert.doesNotMatch(smoke, /data-impact-phase="fire"/); assert.match(smoke, /data-impact-phase="smoke"/);
  FX.advance(fx, s, 6); FX.advance(fx, s, .1); assert.equal(fx.impacts.length, 0); assert.equal(FX.render(fx, s, U.flight(s)), '');
});

test('visual time continues after completion without changing gameplay, and freezes when paused', () => {
  const s = hit(), fx = FX.create(), before = JSON.stringify(s);
  FX.advance(fx, s, .1); FX.advance(fx, s, 1);
  assert.equal(JSON.stringify(s), before); assert.equal(s.phase, 'complete'); assert.equal(fx.time, 1.1);
  const paused = { ...s, paused: true }, frozen = JSON.stringify(fx);
  FX.advance(fx, paused, 20); assert.equal(JSON.stringify(fx), frozen);
  assert.deepEqual(FX.create(), { time: 0, seen: [], impacts: [] });
});

test('the effect follows the impact bearing and distance rather than appearing at screen centre', () => {
  const s = hit(), impact = s.shots[0].impact, f = U.flight(s);
  assert.equal(FX.project(impact, s, f).x, 200);
  assert.ok(FX.project(impact, s, { ...f, heading: f.heading + 10 }).x < 200);
  const fx = FX.create(); FX.advance(fx, s, .1);
  assert.equal(FX.render(fx, s, { ...f, heading: f.heading + 90 }), '');
  const own = { lat: 36.1, lon: -29.95 }, geo = P.forward(own, 90, 10 * 1852);
  const fixed = { ...impact, geo, range: 10, worldBearing: 90 };
  const far = FX.project(fixed, { nav: { own } }, f);
  const near = FX.project(fixed, { nav: { own: P.forward(own, 90, 4 * 1852) } }, f);
  assert.ok(near.scale > far.scale); assert.ok(Math.abs(near.x - 200) < 1);
});
