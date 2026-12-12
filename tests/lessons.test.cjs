const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const F = require('../src/feedback.js');

test('every implemented learning goal explains purpose, observation and consequence', () => {
  for (const mission of H.MISSIONS) {
    assert.ok(mission.briefing.length >= 2, `${mission.id}: missing mission introduction`);
    const rendered = F.renderBriefingContent(mission);
    for (const topic of mission.briefing) {
      assert.ok(topic.body.length > 100, `${mission.id}: incomplete topic`);
      assert.ok(rendered.includes(topic.title), `${mission.id}: invisible topic`);
    }
    assert.ok(rendered.includes(mission.briefingNote));
    const state = H.createState(mission.id);
    for (const goal of H.goals(state)) {
      for (const field of ['why', 'observe', 'without']) {
        assert.equal(typeof goal[field], 'string', `${mission.id}/${goal.id}: ${field}`);
        assert.ok(goal[field].trim().length > 30, `${mission.id}/${goal.id}: incomplete ${field}`);
      }
    }
  }
});
test('reading explanations does not advance goals, cost points or alter simulation state', () => {
  for (const mission of H.MISSIONS) {
    const state = H.createState(mission.id); H.dispatch(state, 'start');
    const before = JSON.stringify(state), score = H.result(state).score;
    for (let i = 0; i < 10; i++) H.goals(state).forEach(g => [g.why, g.observe, g.without]);
    F.renderBriefingContent(mission);
    assert.equal(JSON.stringify(state), before);
    assert.equal(H.result(state).score, score);
  }
});
test('IR and semi-active radar completion goals have distinct explanations', () => {
  const infrared = H.goals(H.createState('m1')).find(g => g.id === 'hit1');
  const radar = H.goals(H.createState('m2')).find(g => g.id === 'hit1');
  assert.notEqual(infrared.why, radar.why);
  assert.notEqual(infrared.observe, radar.observe);
  assert.notEqual(infrared.without, radar.without);
});
