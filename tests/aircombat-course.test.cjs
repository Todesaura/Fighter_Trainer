const { test } = require('node:test');
const assert = require('node:assert/strict');
const H = require('../src/engine.js');
const A = require('../src/advanced-missions.js');
const T = require('../src/typhoon-engine.js');
const act = (s, a, v) => assert.equal(H.dispatch(s, a, v), true, s.notice);
const tick = (s, n) => { for (let i=0;i<n*10;i++) H.tick(s,.1); };
const track = s => {
  if(s.track)act(s,'undesignate');
  const p=H.position(s,s.targets[0]);act(s,'slew',{x:p.x-s.cursor.x,y:p.y-s.cursor.y});act(s,'designate');
};
test('the live course contains only airborne combat system lessons with mandatory kills', () => {
  assert.equal(H.MISSIONS.length,20);assert.equal(T.missions.length,12);
  for(const m of H.MISSIONS){
    assert.ok(!m.navigation,m.id);assert.ok(m.kills>=1,m.id);
    assert.ok(m.goals.some(g=>/^hit\d+$/.test(g.id)),m.id);
    const s=H.createState(m.id);act(s,'start');tick(s,60);
    assert.equal(s.kills,0);assert.equal(s.phase,'running');
  }
  for(const m of T.missions){
    assert.ok(!m.cold&&!m.ag,m.id);assert.equal(T.createState(m.id).airborne,true);
    assert.match(m.steps.at(-1).done.toString(),/kills/);
  }
});
for(const id of ['m4','m5','m6','m7'])test(id+' requires the practical system task and a confirmed air target kill',()=>{
  const s=H.createState(id);act(s,'start');
  const q=A.current(s,H);
  assert.equal(H.dispatch(s,'advanced-answer',(q.correct+1)%3),false);
  act(s,'advanced-answer',q.correct);act(s,'arm','ARM');
  assert.equal(H.dispatch(s,'fire'),false);assert.equal(s.attempts,0);
  if(id==='m4'){act(s,'focus');track(s);}
  if(id==='m5'){act(s,'undesignate');track(s);}
  if(id==='m6'){
    act(s,'cool');assert.equal(s.irCool,false);act(s,'cool');tick(s,2.1);
    act(s,'uncageStart');tick(s,1.1);act(s,'uncageEnd');
  }
  if(id==='m7'){act(s,'weapon','7M');act(s,'weapon','AB');track(s);}
  assert.equal(s.phase,'running');assert.equal(s.kills,0);
  assert.equal(H.goals(s).filter(g=>g.id.startsWith('adv-')&&!g.done).length,0);
  act(s,'fire');assert.equal(s.phase,'running');assert.equal(s.kills,0);
  tick(s,11);assert.equal(s.kills,1);assert.equal(s.phase,'complete');
  assert.ok(H.goals(s).every(g=>g.done));
});
test('Typhoon radar lesson cannot skip range comparison or release/reacquisition',()=>{
  const s=T.createState('t7');T.dispatch(s,'start');
  for(const a of ['radar','xmit','iff'])T.dispatch(s,a);
  let p=T.position(s);T.dispatch(s,'slew',{x:p.x-s.cursor.x,y:p.y-s.cursor.y});T.dispatch(s,'designate');
  assert.equal(s.step,0);assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.reacquired,false);
  T.dispatch(s,'release');assert.equal(s.reacquired,false);
  T.dispatch(s,'designate');assert.equal(s.reacquired,true);
  assert.equal(s.step,0);assert.equal(s.kills,0);
});
