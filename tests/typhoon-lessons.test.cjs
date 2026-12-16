const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../src/typhoon-engine.js');
const D=require('../src/typhoon-displays.js');

test('all Typhoon lessons have individual actions, expected displays and explanations',()=>{
  for(const m of T.missions){
    assert.equal(new Set(m.steps.map(p=>p.id)).size,m.steps.length,m.id);
    for(const p of m.steps){
      for(const field of ['action','why','expected','without']){
        assert.equal(typeof p[field],'string',m.id+'/'+p.id+'/'+field);
        assert.ok(p[field].trim().length>(field==='action'?10:30),m.id+'/'+p.id+'/'+field);
      }
    }
    assert.equal(m.steps.filter(p=>p.launch).length,1);
    assert.equal(m.steps.at(-1).id,'hit');
  }
});

test('mission 1 starts with a persistent explanation and separates each IR control',()=>{
  const s=T.createState('t1');T.dispatch(s,'start');
  assert.equal(s.step,0);T.tick(s,60);assert.equal(s.step,0);
  const ids=T.mission(s).steps.map(p=>p.id);
  for(const id of ['weapon-ASRAAM','cool-on','cool-ready','hmd-on','ir-check','mass','live','arm','ready','launch','hit'])assert.ok(ids.includes(id));
  assert.equal(T.dispatch(s,'continue'),true);
  assert.equal(T.mission(s).steps[s.step].id,'weapon-ASRAAM');
  assert.equal(T.dispatch(s,'continue'),false);
});

test('observation confirmation requires the described display and is blocked during pause',()=>{
  const s=T.createState('t1');T.dispatch(s,'start');
  T.dispatch(s,'page',{side:'R',page:'DASS'});
  assert.equal(T.dispatch(s,'continue'),false);assert.equal(s.step,0);
  assert.match(D.lessonStep(s),/data-t-action="continue" disabled/);
  T.dispatch(s,'page',{side:'R',page:'STORES'});T.dispatch(s,'pause');
  assert.equal(T.dispatch(s,'continue'),false);assert.equal(s.step,0);
  assert.match(D.lessonStep(s),/data-t-action="continue" disabled/);
  T.dispatch(s,'pause');assert.equal(T.dispatch(s,'continue'),true);
});

test('IR preparation advances one task at a time and does not skip target observation',()=>{
  const s=T.createState('t1');T.dispatch(s,'start');T.dispatch(s,'continue');
  T.dispatch(s,'sr');assert.equal(T.mission(s).steps[s.step].id,'cool-on');
  T.dispatch(s,'cool');assert.equal(T.mission(s).steps[s.step].id,'cool-ready');
  T.tick(s,4.1);assert.equal(T.mission(s).steps[s.step].id,'hmd-on');
  T.dispatch(s,'hmd');assert.equal(T.mission(s).steps[s.step].id,'ir-check');
  T.tick(s,30);assert.equal(T.mission(s).steps[s.step].id,'ir-check');
  assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.kills,0);
  T.dispatch(s,'continue');assert.equal(T.mission(s).steps[s.step].id,'mass');
  T.dispatch(s,'mass','LIVE');assert.equal(T.mission(s).steps[s.step].id,'live');
  T.dispatch(s,'live');assert.equal(T.mission(s).steps[s.step].id,'arm');
  T.dispatch(s,'arm');assert.equal(T.mission(s).steps[s.step].id,'ready');
  assert.equal(T.dispatch(s,'fire'),false);T.dispatch(s,'continue');
  assert.equal(T.mission(s).steps[s.step].id,'launch');T.dispatch(s,'fire');
  assert.equal(T.mission(s).steps[s.step].id,'hit');assert.equal(s.kills,0);
  T.tick(s,7);assert.equal(s.phase,'complete');assert.equal(s.kills,1);
});

test('read-only observation steps cannot be acknowledged in advance',()=>{
  const s=T.createState('t2');T.dispatch(s,'start');
  for(let i=0;i<5;i++)assert.equal(T.dispatch(s,'continue'),false);
  assert.deepEqual(s.acknowledged,[]);assert.equal(s.step,0);
  T.dispatch(s,'radar');assert.equal(T.mission(s).steps[s.step].id,'xmit');
  T.dispatch(s,'xmit');assert.equal(T.mission(s).steps[s.step].id,'iff');
  T.dispatch(s,'iff');assert.equal(T.mission(s).steps[s.step].id,'cursor');
  T.tick(s,1);assert.equal(T.mission(s).steps[s.step].id,'cursor');
});

test('lesson cards show the action, visible outcome and purpose without changing simulation',()=>{
  for(const m of T.missions){
    const s=T.createState(m.id);T.dispatch(s,'start');const p=m.steps[s.step],before=JSON.stringify(s);
    const html=D.lessonStep(s);
    assert.ok(html.includes(p.id));assert.match(html,/So bedienst du es/);
    assert.match(html,/Daran erkennst du es/);assert.match(html,/Warum dieser Schritt/);
    assert.match(html,/Wenn der Schritt offen bleibt/);
    assert.equal(html.includes('data-t-action="continue"'),!!p.confirm);
    assert.equal(JSON.stringify(s),before);
  }
});

test('exported guide includes the complete small-step walkthrough for every mission',()=>{
  const guide=fs.readFileSync(require.resolve('../TYPHOON-GUIDE.md'),'utf8');
  assert.match(guide,/Schrittweise Tutorials/);
  for(const m of T.missions)for(const p of m.steps){
    assert.ok(guide.includes(p.title),m.id+'/'+p.id);
    assert.ok(guide.includes(p.action),m.id+'/'+p.id);
    assert.ok(guide.includes(p.expected),m.id+'/'+p.id);
  }
});

test('lesson factory and renderer load in browser script order without CommonJS',()=>{
  const context=vm.createContext({window:{}});
  for(const name of ['typhoon-lessons','typhoon-engine','typhoon-displays'])vm.runInContext(fs.readFileSync(require.resolve('../src/'+name+'.js'),'utf8'),context);
  const t=context.window.TyphoonTrainer,d=context.window.TyphoonDisplays,s=t.createState('t1');
  t.dispatch(s,'start');assert.match(d.lessonStep(s),/Geprüft/);
});
