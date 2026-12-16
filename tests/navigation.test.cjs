const { test } = require('node:test');
const assert = require('node:assert/strict');
const N = require('../src/navigation.js');
const H = require('./fixtures/legacy-navigation.cjs');
const F = require('../src/feedback.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };
function input(s, field, text) { H.dispatch(s, 'nav-input', { field, text }); }
function point(s, format) {
  const p = H.MISSIONS.find(m => m.id === s.missionId).navigation.point;
  H.dispatch(s, 'nav-format', format);
  if (format === 'GRID') input(s, 'grid', N.toMGRS(p, 4));
  else { input(s, 'lat', N.formatAngle(p.lat, 'lat', format)); input(s, 'lon', N.formatAngle(p.lon, 'lon', format)); }
  H.dispatch(s, 'nav-parse'); H.dispatch(s, 'nav-verify');
}
function finish(s) {
  assert.equal(H.dispatch(s, 'nav-fly'), true, s.notice);
  for (let i = 0; i < 900 && s.nav.pilot.phase !== 'arrived'; i++) H.tick(s, .1);
  assert.equal(s.nav.pilot.phase, 'arrived');
  H.dispatch(s, 'arm', 'ARM'); H.dispatch(s, 'uncageStart'); H.tick(s, 1.1); H.dispatch(s, 'uncageEnd');
  assert.equal(H.dispatch(s, 'fire'), true, s.notice); H.tick(s, 5.2);
  assert.equal(s.phase, 'complete'); assert.equal(s.kills, 1);
}
test('all four navigation missions complete through navigation and a confirmed drone kill', async t => {
  await t.test('04: identify latitude, choose matching map point, verify, fly and finish', () => {
    const s = begin('m4'); H.dispatch(s, 'nav-read', 'LAT'); H.dispatch(s, 'nav-marker', 'ALPHA'); H.dispatch(s, 'nav-verify'); finish(s);
  });
  await t.test('05: SEC input, verify, compare DCML without moving point, fly and finish', () => {
    const s = begin('m5'); point(s, 'SEC'); const before = { ...s.nav.preview };
    H.dispatch(s, 'nav-format', 'DCML'); assert.deepEqual(s.nav.preview, before); finish(s);
  });
  await t.test('06: full MGRS grid input, midpoint verification, fly and finish', () => {
    const s = begin('m6'); point(s, 'GRID'); assert.equal(s.nav.preview.cellSize, 10); finish(s);
  });
  await t.test('07: verify, save, select, review, fly and finish', () => {
    const s = begin('m7'); point(s, 'DCML'); H.dispatch(s, 'nav-save');
    assert.equal(s.nav.activeId, 'WYPT 1'); H.dispatch(s, 'nav-select', 'WYPT 2'); H.dispatch(s, 'nav-review'); finish(s);
  });
});
test('DCML and SEC represent the same geographic point and hemispheres are respected', () => {
  assert.equal(N.parseAngle('N47 12.500', 'lat', 'DCML'), N.parseAngle('N47 12 30', 'lat', 'SEC'));
  assert.equal(N.parseAngle('W029 45.000', 'lon', 'DCML'), -29.75);
  assert.equal(N.parseAngle('S36 15.000', 'lat', 'DCML'), -36.25);
  for (const format of ['SEC', 'DCML']) for (const p of [{ lat: 36.375, lon: -29.625 }, { lat: -33.8568, lon: 151.2153 }]) {
    const q = N.parsePosition(N.formatAngle(p.lat, 'lat', format), N.formatAngle(p.lon, 'lon', format), format);
    assert.ok(N.distance(p, q) < 3);
  }
});
test('rounding to the next degree produces valid formatted minutes and seconds', () => {
  for (const format of ['SEC', 'DCML']) {
    const formatted = N.formatAngle(12.999999999, 'lat', format);
    assert.ok(Math.abs(N.parseAngle(formatted, 'lat', format) - 13) < 1e-8);
  }
});
test('coordinate parser rejects missing hemisphere, wrong units, invalid components and ranges', () => {
  for (const [value, axis, format] of [['36 15.0', 'lat', 'DCML'], ['E36 15', 'lat', 'DCML'], ['N36 60', 'lat', 'DCML'], ['N90 00 01', 'lat', 'SEC'], ['W180 00 01', 'lon', 'SEC'], ['N36 15.5 0', 'lat', 'SEC'], ['N36.25', 'lat', 'DCML'], ['N36 15 30', 'lat', 'DCML'], ['N36 -15', 'lat', 'DCML']]) assert.throws(() => N.parseAngle(value, axis, format), value);
});
test('UTM agrees with the central meridian invariant and published Eiffel Tower vector', () => {
  const origin = N.toUTM({ lat: 0, lon: 3 });
  assert.equal(origin.zone, 31); assert.equal(origin.easting, 500000); assert.equal(origin.northing, 0);
  const u = N.toUTM({ lat: 48.8582, lon: 2.2945 });
  assert.ok(Math.abs(u.easting - 448251.7952) < .02);
  assert.ok(Math.abs(u.northing - 5411932.6777) < .02);
  assert.equal(N.toMGRS({ lat: 48.8582, lon: 2.2945 }, 5), '31U DQ 48251 11932');
});
test('MGRS round trips on both hemispheres, multiple zones and high latitudes within cell size', () => {
  for (const p of [{ lat: 36.25, lon: -29.75 }, { lat: -33.8568, lon: 151.2153 }, { lat: 60, lon: 6 }, { lat: 78, lon: 20 }, { lat: 84, lon: 20 }, { lat: 0.01, lon: -177.1 }, { lat: -79.9, lon: 12.1 }]) {
    const code = N.toMGRS(p, 5), q = N.parseMGRS(code);
    assert.ok(N.distance(p, q) < 1, code);
  }
  assert.equal(N.toUTM({ lat: 60, lon: 6 }).zone, 32);
  assert.equal(N.toUTM({ lat: 78, lon: 20 }).zone, 33);
});
test('NGA MGRS example decodes to its expected UTM square and coordinate offsets', () => {
  const p = N.parseMGRS('15SWC8081751205'), utm = N.toUTM(p);
  assert.equal(utm.zone, 15); assert.ok(Math.abs(utm.easting - 580817.5) < .02);
  assert.ok(Math.abs(utm.northing - 4251205.5) < .02);
});
test('MGRS validates zone, equal digit counts, grid letters and unsupported polar data', () => {
  for (const s of ['DQ 48251 11932', '61U DQ 48251 11932', '31I DQ 48251 11932', '31U IQ 48251 11932', '31U DQ 123 4567', '31U DQ 123456 123456', '32X AA 00000 00000']) assert.throws(() => N.parseMGRS(s), s);
  assert.throws(() => N.toMGRS({ lat: 89, lon: 0 }));
  assert.equal(N.parseMGRS('31UDQ4825111932').cellSize, 1);
});
test('incorrect point, format mismatch and premature fire do not bypass navigation', () => {
  const s = begin('m4'); H.dispatch(s, 'nav-read', 'LON'); H.dispatch(s, 'nav-marker', 'BRAVO');
  assert.equal(H.dispatch(s, 'nav-verify'), false); assert.equal(H.dispatch(s, 'nav-fly'), false);
  assert.equal(H.dispatch(s, 'fire'), false); assert.equal(s.attempts, 0);
  const f = begin('m5'); input(f, 'lat', 'N36 22 30'); input(f, 'lon', 'W029 37 30');
  assert.equal(H.dispatch(f, 'nav-parse'), false); assert.equal(f.nav.preview, null);
});
test('format comparison, saving, selection and review each gate their intended stage', () => {
  const s = begin('m5'); point(s, 'SEC'); assert.equal(H.dispatch(s, 'nav-fly'), false);
  H.dispatch(s, 'nav-format', 'DCML'); assert.equal(H.dispatch(s, 'nav-fly'), true);
  const w = begin('m7'); point(w, 'DCML'); assert.equal(H.dispatch(w, 'nav-fly'), false);
  H.dispatch(w, 'nav-save'); assert.equal(H.dispatch(w, 'nav-review'), false);
  H.dispatch(w, 'nav-select', 'WYPT 2'); assert.equal(H.dispatch(w, 'nav-fly'), false);
  H.dispatch(w, 'nav-review'); assert.equal(H.dispatch(w, 'nav-fly'), true);
});
test('navigation flight pauses, keeps an immutable destination and captures it without snapping', () => {
  const s = begin('m4'); H.dispatch(s, 'nav-read', 'LAT'); H.dispatch(s, 'nav-marker', 'ALPHA'); H.dispatch(s, 'nav-verify'); H.dispatch(s, 'nav-fly');
  H.tick(s, 3); H.dispatch(s, 'pause'); const before = JSON.stringify(s.nav); H.tick(s, 90);
  assert.equal(JSON.stringify(s.nav), before); H.dispatch(s, 'pause');
  assert.equal(H.dispatch(s, 'nav-marker', 'BRAVO'), false);
  for (let i = 0; i < 900 && s.nav.pilot.phase !== 'arrived'; i++) H.tick(s, .1);
  assert.equal(s.nav.pilot.phase, 'arrived');
  const d = N.distance(s.nav.pilot.arrivalPoint, H.MISSIONS.find(m => m.id === 'm4').navigation.point);
  assert.ok(d <= s.nav.pilot.captureRadius && d > 1);
  const passed = { ...s.nav.own }; H.tick(s, 1);
  assert.ok(N.distance(passed, s.nav.own) > 350);
});
test('editing coordinates invalidates the previously verified input', () => {
  const s = begin('m7'); point(s, 'DCML'); assert.equal(s.nav.verified, true);
  input(s, 'lon', 'E029 36.600'); assert.equal(s.nav.verified, false);
  assert.equal(H.dispatch(s, 'nav-save'), false); assert.equal(H.dispatch(s, 'nav-fly'), false);
});
test('HSI and map render the same destination and show off-map positions clearly', () => {
  const s = begin('m7'); point(s, 'DCML'); H.dispatch(s, 'nav-save'); H.dispatch(s, 'nav-select', 'WYPT 2');
  const config = H.MISSIONS.find(m => m.id === 'm7').navigation;
  assert.match(F.renderHSI(s), /WYPT 2/); assert.match(F.renderNavigationMap(s, config), /GEPRÜFT/);
  assert.deepEqual(F.navigationDestination(s), s.nav.waypoints[1]);
  s.nav.preview = { lat: -36, lon: 29 };
  assert.match(F.renderNavigationMap(s, config), /AUSSERHALB/);
});
