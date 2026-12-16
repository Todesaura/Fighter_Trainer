const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function fixture() {
  const source = fs.readFileSync(path.join(__dirname, '../src/app.js'), 'utf8');
  const start = source.indexOf('  function fitCockpitControls() {');
  const end = source.indexOf('  if (window.ResizeObserver)', start);
  assert.ok(start >= 0 && end > start);
  const properties = new Map(); let writes = 0;
  const dashboard = { clientHeight: 470, style: { getPropertyValue: key => properties.get(key) || '', setProperty: (key, value) => { properties.set(key, value); writes++; } } };
  const panel = { parentElement: dashboard, get offsetHeight() { return Math.max(162, parseFloat(properties.get('--console-fit-height')) || 0); } };
  const body = { parentElement: panel, scrollHeight: 230 };
  const ddi = { querySelector: selector => ({ offsetHeight: selector === '.ddi-topline' ? 15 : 14 }) };
  const context = vm.createContext({
    $: id => id === 'right-console-body' ? body : ddi,
    getComputedStyle: element => element === panel ? { paddingTop: '5px', paddingBottom: '5px', borderTopWidth: '1px', borderBottomWidth: '1px' } : element === dashboard ? { paddingTop: '4px', paddingBottom: '4px', rowGap: '4px' } : { paddingLeft: '5px', paddingRight: '5px', borderTopWidth: '1px', borderBottomWidth: '1px', borderLeftWidth: '1px', borderRightWidth: '1px' }
  });
  vm.runInContext(source.slice(start, end), context);
  return { body, panel, dashboard, properties, fit: () => vm.runInContext('fitCockpitControls()', context), writes: () => writes };
}

test('wrapped instructions and EW controls reserve their entire measured height', () => {
  const f = fixture(); f.fit();
  assert.ok(f.panel.offsetHeight >= f.body.scrollHeight + 12);
  const width = parseFloat(f.properties.get('--ddi-fit-width'));
  assert.ok(width + 19 <= f.dashboard.clientHeight - f.panel.offsetHeight - 12);
  f.body.scrollHeight = 300; f.fit();
  assert.ok(f.panel.offsetHeight >= 312);
  assert.ok(parseFloat(f.properties.get('--ddi-fit-width')) < width);
});

test('removing temporary controls returns space to the displays rather than keeping stale dimensions', () => {
  const f = fixture(); f.fit(); const before = parseFloat(f.properties.get('--ddi-fit-width'));
  f.body.scrollHeight = 130; f.fit();
  assert.equal(f.panel.offsetHeight, 162);
  assert.ok(parseFloat(f.properties.get('--ddi-fit-width')) > before);
});

test('identical resize notifications do not repeatedly rewrite layout styles', () => {
  const f = fixture(); f.fit(); const before = f.writes();
  for (let i = 0; i < 50; i++) f.fit();
  assert.equal(f.writes(), before);
});
