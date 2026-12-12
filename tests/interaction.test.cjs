const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const F = require('../src/feedback.js');
function prepare() {
  const s = H.createState('m3'); H.dispatch(s, 'start');
  H.dispatch(s, 'page', { side: 'left', page: 'STORES' });
  H.dispatch(s, 'weapon', 'AB'); H.dispatch(s, 'radar', 'OPR');
  H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  H.dispatch(s, 'range', 1); H.dispatch(s, 'range', 1);
  H.dispatch(s, 'focus'); H.dispatch(s, 'arm', 'ARM');
  return s;
}
test('marking a contact is distinct from confirming it and never fires a weapon', () => {
  const s = prepare();
  assert.equal(F.targetControls(s).selected, null);
  assert.equal(F.targetControls(s).canConfirm, false);
  H.dispatch(s, 'cursor', 'D01');
  let model = F.targetControls(s);
  assert.equal(model.selected.id, 'D01'); assert.equal(model.tracked, null);
  assert.equal(model.canConfirm, true); assert.equal(model.confirmLabel, 'D01 verfolgen');
  assert.match(model.status, /markiert/); assert.equal(s.attempts, 0);
  H.dispatch(s, 'designate'); model = F.targetControls(s);
  assert.equal(model.tracked.id, 'D01'); assert.equal(model.canConfirm, false);
  assert.equal(model.canRelease, true); assert.match(model.status, /wird verfolgt/);
  assert.equal(s.attempts, 0); assert.equal(s.inventory.AB, 4);
});
test('contact helper explains missing radar, display, focus and range separately', () => {
  const s = H.createState('m3'); H.dispatch(s, 'start');
  assert.match(F.targetControls(s).status, /RADAR auf OPR/);
  H.dispatch(s, 'radar', 'OPR'); assert.match(F.targetControls(s).status, /RDR ATTK/);
  H.dispatch(s, 'page', { side: 'right', page: 'RADAR' });
  assert.match(F.targetControls(s).status, /Rechtes Display bedienen/);
  H.dispatch(s, 'focus'); assert.match(F.targetControls(s).status, /Radarskala vergrößern/);
  assert.equal(F.targetControls(s).canConfirm, false);
});
test('support warning remains until active phase, then target switching works', () => {
  const s = prepare(); H.dispatch(s, 'cursor', 'D01'); H.dispatch(s, 'designate'); H.dispatch(s, 'fire');
  assert.equal(F.targetControls(s).supportRequired, true);
  assert.match(F.targetControls(s).status, /Lösen lässt den Übungsschuss verfehlen/);
  H.tick(s, 4.2); assert.equal(F.targetControls(s).supportRequired, false);
  H.dispatch(s, 'undesignate');
  assert.equal(F.targetControls(s).visible.length, 3);
  H.dispatch(s, 'cursor', 'D02'); H.dispatch(s, 'designate'); H.dispatch(s, 'fire');
  H.tick(s, 10.1);
  assert.equal(s.phase, 'complete'); assert.equal(s.kills, 2);
});
test('keyboard cursor movement and mouse marking produce the same confirmation state', () => {
  const keyboard = prepare(), mouse = prepare();
  const p = H.position(keyboard, keyboard.targets[0]);
  H.dispatch(keyboard, 'slew', { x: p.x - keyboard.cursor.x, y: p.y - keyboard.cursor.y });
  H.dispatch(mouse, 'cursor', 'D01');
  assert.equal(F.targetControls(keyboard).selected.id, F.targetControls(mouse).selected.id);
  assert.equal(F.targetControls(keyboard).canConfirm, true);
  H.dispatch(keyboard, 'designate'); H.dispatch(mouse, 'designate');
  assert.equal(keyboard.track, mouse.track);
});
test('paused controls cannot confirm or release a contact', () => {
  const s = prepare(); H.dispatch(s, 'cursor', 'D01'); H.dispatch(s, 'pause');
  assert.equal(F.targetControls(s).canConfirm, false);
  H.dispatch(s, 'pause'); H.dispatch(s, 'designate'); H.dispatch(s, 'pause');
  assert.equal(F.targetControls(s).canRelease, false);
});
test('unchanged displays preserve existing nodes across repeated render ticks', () => {
  let writes = 0;
  const display = { set innerHTML(value) { writes++; } };
  assert.equal(F.updateDisplay(display, '<g data-target="D01"></g>'), true);
  for (let i = 0; i < 100; i++) assert.equal(F.updateDisplay(display, '<g data-target="D01"></g>'), false);
  assert.equal(writes, 1);
  assert.equal(F.updateDisplay(display, '<g data-target="D01" aria-pressed="true"></g>'), true);
  assert.equal(writes, 2);
  const otherDisplay = { set innerHTML(value) { writes++; } };
  assert.equal(F.updateDisplay(otherDisplay, '<g data-target="D01"></g>'), true);
  assert.equal(writes, 3);
});
