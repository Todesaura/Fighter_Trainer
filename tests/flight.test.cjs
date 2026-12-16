const { test } = require('node:test');
const assert = require('node:assert/strict');
const P = require('../src/flight.js');
const N = require('../src/navigation.js');
const H = require('./fixtures/legacy-navigation.cjs');
const F = require('../src/feedback.js');
const C = require('../src/cockpit-navigation.js');
const near = (a, b, eps = 1e-5) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
function beginFlight() {
  const s = H.createState('m4');
  H.dispatch(s, 'start'); H.dispatch(s, 'nav-read', 'LAT');
  H.dispatch(s, 'nav-marker', 'ALPHA'); H.dispatch(s, 'nav-verify');
  H.dispatch(s, 'nav-fly');
  return s;
}

test('flight starts at the existing position and heading, then moves along the nose through a banked turn', () => {
  const s = beginFlight(), p = s.nav.pilot;
  near(p.heading, 120); near(p.bank, 0); assert.deepEqual(s.nav.own, p.from);
  for (let i = 0; i < 250; i++) {
    const before = { ...s.nav.own }, oldHeading = p.heading, oldBank = p.bank;
    H.tick(s, .01);
    const dt = .01 * p.timeScale;
    const middleHeading = P.wrap(oldHeading + P.angleDifference(p.heading, oldHeading) / 2);
    near(P.angleDifference(N.bearing(before, s.nav.own), middleHeading), 0, 1e-6);
    near(N.distance(before, s.nav.own), p.speedKnots * 1852 / 3600 * dt, 1e-5);
    assert.ok(Math.abs(p.bank) <= 24);
    assert.ok(Math.abs(p.bank - oldBank) <= 6 * dt + 1e-8);
    assert.ok(p.bank <= 0, 'target is to the left');
    assert.ok(P.angleDifference(p.heading, oldHeading) <= 0);
  }
  assert.ok(p.heading < 100 && p.bank < -20);
  assert.ok(p.trail.length > 10);
  // The actual path departs substantially from the old straight interpolation.
  const direct = N.bearing(p.from, p.to), flown = N.bearing(p.from, s.nav.own);
  assert.ok(Math.abs(P.angleDifference(flown, direct)) > 25);
});

test('bank determines turn rate and shortest heading errors work across north', () => {
  near(P.angleDifference(1, 359), 2); near(P.angleDifference(359, 1), -2);
  for (const [heading, desired, sign] of [[359, 20, 1], [1, 340, -1]]) {
    const own = { lat: 36.1, lon: -29.95 }, nav = { own, pilot: P.create(heading) };
    P.start(nav, P.forward(own, desired, 50000)); P.advance(nav, .02);
    const p = nav.pilot;
    assert.equal(Math.sign(p.bank), sign);
    near(p.turnRate, 9.80665 * Math.tan(p.bank * Math.PI / 180) / (350 * 1852 / 3600) * 180 / Math.PI);
    assert.ok(p.heading >= 0 && p.heading < 360);
  }
});

test('waypoint capture preserves movement and rolls the aircraft level on the continuing flight', () => {
  const s = beginFlight(), p = s.nav.pilot;
  for (let i = 0; i < 900 && p.phase !== 'arrived'; i++) H.tick(s, .02);
  assert.equal(p.phase, 'arrived');
  assert.ok(N.distance(p.arrivalPoint, p.to) <= 150);
  assert.ok(N.distance(p.arrivalPoint, p.to) > 1, 'no snap to coordinate');
  const before = { ...s.nav.own }; H.tick(s, 3);
  assert.ok(N.distance(before, s.nav.own) > 1000);
  near(p.bank, 0); near(p.turnRate, 0);
  assert.equal(p.stage, 'continuing');
});

test('heading-up projection keeps ownship centred and forward points above it at an undistorted scale', () => {
  const s = beginFlight(), config = H.MISSIONS.find(m => m.id === 'm4').navigation;
  for (const heading of [0, 47, 120, 270, 359]) {
    s.nav.pilot.heading = heading;
    const q = F.navigationProjection(s.nav, config), own = q.project(s.nav.own);
    const ahead = q.project(P.forward(s.nav.own, heading, 1000));
    const right = q.project(P.forward(s.nav.own, heading + 90, 1000));
    near(own.x, q.origin.x); near(own.y, q.origin.y);
    near(ahead.x, own.x); assert.ok(ahead.y < own.y);
    near(right.y, own.y); assert.ok(right.x > own.x);
    near(own.y - ahead.y, right.x - own.x);
  }
  const pointBefore = { ...s.nav.own };
  assert.equal(H.dispatch(s, 'nav-orientation', 'NORTH'), true);
  assert.deepEqual(s.nav.own, pointBefore);
  const svg = F.renderNavigationMap(s, config);
  assert.match(svg, /NORD OBEN/); assert.match(svg, /rotate\(359\)/);
  H.dispatch(s, 'pause'); assert.equal(H.dispatch(s, 'nav-orientation', 'HEADING'), false);
});

test('both cockpit DDIs and the flight trail reflect the same turn rather than an unchanged display', () => {
  const s = beginFlight(), config = H.MISSIONS.find(m => m.id === 'm4').navigation;
  const before = F.renderHSI(s); H.tick(s, 2);
  assert.notEqual(F.renderHSI(s), before);
  assert.match(F.renderHSI(s), new RegExp(`HDG ${s.nav.pilot.heading.toFixed(0).padStart(3, '0')}`));
  assert.match(C.data(s, config), /EINDREHEN/);
  assert.match(C.data(s, config), /BANK -24/);
  assert.match(C.map(s, config), new RegExp(`data-heading="${s.nav.pilot.heading.toFixed(2)}"`));
  assert.match(F.renderNavigationMap(s, config), /class="nav-trail"/);
});

test('radar contact positions use bearing relative to the nose and reject contacts outside the forward sector', () => {
  const s = H.createState('m4'); H.dispatch(s, 'start');
  s.nav.pilot.phase = 'arrived'; s.radar = 'OPR'; s.rightPage = 'RADAR';
  const t = s.targets[0]; t.geo = P.forward(s.nav.own, 60, 3.2 * 1852);
  s.nav.pilot.heading = 30; near(H.targetGeometry(s, t).bearing, 30);
  assert.ok(H.position(s, t).x > .5); assert.equal(H.visibleTargets(s).length, 1);
  s.nav.pilot.heading = 60; near(H.position(s, t).x, .5);
  s.nav.pilot.heading = 180; assert.equal(H.visibleTargets(s).length, 0);
  s.radar = 'OFF'; s.nav.pilot.heading = 60; assert.equal(H.visibleTargets(s).length, 0);
});

test('substepping produces the same trajectory independently of the render tick size', () => {
  const a = beginFlight(), b = beginFlight();
  H.tick(a, 2); for (let i = 0; i < 100; i++) H.tick(b, .02);
  near(N.distance(a.nav.own, b.nav.own), 0, 1e-5);
  near(a.nav.pilot.heading, b.nav.pilot.heading); near(a.nav.pilot.bank, b.nav.pilot.bank);
});
