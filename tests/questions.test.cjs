const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const H = require('./fixtures/legacy-navigation.cjs');
const U = require('../src/hud.js');
const A = require('../src/advanced-missions.js');
const C = require('../src/cockpit-navigation.js');
const Q = require('../src/questions.js');
const begin = id => { const s = H.createState(id); H.dispatch(s, 'start'); return s; };

test('the question region is inside the permanent instruction column and outside the cockpit', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const stack = [], ancestors = new Map(), voids = new Set(['meta', 'link', 'input', 'br', 'hr', 'img', 'use']);
  for (const match of html.matchAll(/<\/?([A-Za-z][\w:-]*)\b[^>]*>/g)) {
    const tag = match[1], token = match[0];
    if (token.startsWith('</')) { stack.pop(); continue; }
    const id = token.match(/\bid="([^"]+)"/)?.[1];
    if (id) ancestors.set(id, stack.map(x => x.id));
    if (!voids.has(tag) && !token.endsWith('/>')) stack.push({ tag, id });
  }
  for (const id of ['lesson-question', 'question-title', 'question-answers', 'question-feedback']) {
    assert.ok(ancestors.get(id).includes('mission-panel'), id);
    assert.ok(!ancestors.get(id).includes('cockpit'), id);
  }
});

test('no mission opens a quiz display and the removed quiz pages cannot be selected', () => {
  for (const m of H.MISSIONS) {
    const s = begin(m.id);
    for (const side of ['left', 'right', 'ampcd']) {
      assert.ok(!['LESSON', 'HUDLESSON'].includes(s[side + 'Page']));
      for (const page of ['LESSON', 'HUDLESSON']) assert.equal(H.dispatch(s, 'page', { side, page }), false);
    }
  }
  assert.equal(U.command, undefined); assert.equal(A.command, undefined);
  assert.equal(U.tutorialDisplay, undefined); assert.equal(A.render, undefined);
});

test('the LAT/LON question is answered in the sidebar while navigation glass stays free of questions', () => {
  const s = begin('m4'), m = H.MISSIONS.find(m => m.id === 'm4');
  assert.equal(Q.current(s, H).choices.length, 2);
  let c = Q.command(s, 1, H); assert.equal(c.value, 'LON'); assert.equal(H.dispatch(s, c.action, c.value), false);
  assert.equal(Q.current(s, H).id, 'navRead');
  c = Q.command(s, 0, H); assert.equal(H.dispatch(s, c.action, c.value), true);
  assert.equal(Q.current(s, H), null);
  assert.doesNotMatch(C.data(s, m.navigation), /ANTWORT|FRAGE|WAS BESCHREIBT|RICHTIG/);
  for (const n of [1, 2]) assert.equal(C.command(s, 'right', n), null);
});

test('HUD and advanced questions remain available while cockpit display pages change', () => {
  for (const id of ['m8', 'm9', 'm10', 'm18']) {
    const s = begin(id), q = Q.current(s, H);
    H.dispatch(s, 'page', { side: 'left', page: 'MENU' });
    H.dispatch(s, 'page', { side: 'right', page: 'STORES' });
    assert.equal(Q.current(s, H).id, q.id);
    assert.ok(Q.command(s, 0, H));
    assert.match(Q.renderAnswers(q), /data-question-index="0"/);
    H.dispatch(s, 'pause');
    assert.equal(Q.current(s, H).enabled, false); assert.equal(Q.command(s, 0, H), null);
    assert.match(Q.renderAnswers(Q.current(s, H)), /disabled/);
  }
});

test('answer rendering escapes text and identifies the question so stale clicks can be rejected', () => {
  const html = Q.renderAnswers({ id: 'check-1', choices: ['<img src=x>', 'A & B'], enabled: true });
  assert.doesNotMatch(html, /<img/); assert.match(html, /&lt;img/); assert.match(html, /A &amp; B/);
  assert.match(html, /data-question-id="check-1"/);
  assert.equal(Q.command(begin('m4'), 2, H), null);
  assert.equal(Q.current(H.createState('m8'), H), null);
});
