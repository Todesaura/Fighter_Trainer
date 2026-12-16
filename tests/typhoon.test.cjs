const {test}=require('node:test');
const assert=require('node:assert/strict');
const T=require('../src/typhoon-engine.js');
const G=require('../src/typhoon-guide.js');
const {workflows,act,wait,enter,arm,radar,lock,ir,high,right}=require('./fixtures/typhoon-workflows.cjs');
for(const m of T.missions)test(m.id+' completes through cockpit commands and a simulated hit',()=>{
  const s=T.createState(m.id);act(s,'start');workflows[m.id](s);
  assert.equal(s.step,m.steps.findIndex(p=>p.launch),`stuck on ${m.steps[s.step]?.title}`);
  act(s,m.ag?'bomb':'fire');assert.equal(s.kills,0);assert.ok(s.shot);
  wait(s,8);assert.equal(s.kills,1);assert.equal(s.phase,'complete');assert.equal(s.checked.length,m.steps.length);
});
test('every Typhoon exercise starts airborne and requires a confirmed air-to-air hit',()=>{
  for(const m of T.missions){
    const s=T.createState(m.id);assert.equal(s.airborne,true);assert.ok(!m.cold&&!m.ag);
    act(s,'start');wait(s,60);assert.equal(s.phase,'running');assert.equal(s.kills,0);
    assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.kills,0);
  }
});

test('datalink is visible without supplying a local STT radar track',()=>{
  const s=T.createState('t3');act(s,'start');act(s,'dl');assert.equal(T.geometry(s).local,false);
  assert.equal(T.dispatch(s,'designate'),false);assert.equal(s.lock,null);
  high(s);radar(s);assert.equal(T.geometry(s).local,true);assert.equal(s.lock,'A');
  act(s,'xmit');assert.equal(s.lock,null);assert.equal(s.dl,true);
});
test('weapon interlocks and lesson prerequisites reject early shots without consuming stock',()=>{
  const s=T.createState('t2');act(s,'start');radar(s);act(s,'weapon','METEOR');
  assert.match(T.ready(s),/MASS/);assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.stocks.METEOR,4);
  act(s,'mass','LIVE');assert.match(T.ready(s),/WEAPON/);act(s,'live');assert.match(T.ready(s),/HOTAS/);act(s,'arm');
  act(s,'fire');assert.equal(s.stocks.METEOR,3);assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.stocks.METEOR,3);
});
test('countermeasure quantities are bounded, atomic and independent of own radar',()=>{
  const s=T.createState('t6');act(s,'start');assert.equal(T.dispatch(s,'dispense'),false);act(s,'dass');
  act(s,'program');act(s,'program');act(s,'dispense');assert.equal(s.chaff,58);assert.equal(s.flares,58);assert.equal(s.radar,false);
  for(let i=0;i<14;i++)act(s,'emerg');assert.equal(s.chaff,2);assert.equal(s.flares,2);assert.equal(T.dispatch(s,'emerg'),false);assert.equal(s.chaff,2);
});
test('pause freezes alignment, virtual motion and weapons; no action changes systems while paused',()=>{
  const s=T.createState('t2');act(s,'start');radar(s);act(s,'weapon','METEOR');arm(s);act(s,'fire');act(s,'pause');
  const snapshot=JSON.stringify(s);T.tick(s,10);assert.equal(JSON.stringify(s),snapshot);assert.equal(T.dispatch(s,'radar'),false);
  act(s,'pause');wait(s,7);assert.equal(s.kills,1);
});
test('IR lock is separate from radar and clears when cooling is removed',()=>{
  const s=T.createState('t4');act(s,'start');act(s,'pirate');ir(s,'IRIS-T');assert.equal(s.lock,null);assert.equal(s.radar,false);act(s,'cool');assert.equal(s.irLock,false);
});
test('input errors preserve committed navigation settings and require ENT',()=>{
  const s=T.createState('t7');act(s,'start');act(s,'entry','STP');act(s,'key','5');assert.equal(s.stp,1);act(s,'key','ENT');assert.equal(s.stp,5);
  act(s,'entry','STP');act(s,'key','9');assert.equal(T.dispatch(s,'key','ENT'),false);assert.equal(s.stp,5);act(s,'key','CLR');assert.equal(s.buffer,'');
});
test('pilot turns progressively and display geometry changes with heading',()=>{
  const s=T.createState('t7');act(s,'start');const before=T.geometry(s).rel;enter(s,'STP','5');wait(s,2);assert.ok(s.heading>0&&s.heading<40);assert.ok(s.bank>0);assert.ok(T.geometry(s).rel<before);wait(s,10);assert.ok(Math.abs(s.heading-40)<.1);
});
test('cursor uses screen directions and selects the rotated map point',()=>{
  const s=T.createState('t7');act(s,'start');enter(s,'STP','6');wait(s,6);act(s,'focus','C');
  const p=T.mapPoint(s,.25,.25);act(s,'slew',{x:p.x-s.cursor.x,y:p.y-s.cursor.y});act(s,'designate');assert.equal(s.stp,5);
});
test('merely selecting P3 does not satisfy the DASS dispense task',()=>{
  const s=T.createState('t6');act(s,'start');act(s,'dass');right(s,'DASS');act(s,'dispense');act(s,'program');act(s,'program');assert.equal(T.mission(s).steps[s.step].id,'dispense');act(s,'dispense');assert.equal(T.mission(s).steps[s.step].id,'emerg');
});
test('guide covers every lesson reference and separates video evidence from concept demos',()=>{
  const ids=new Set(G.sections.map(g=>g.id));assert.equal(ids.size,G.sections.length);
  for(const m of T.missions){assert.ok(ids.has(m.guide));for(const p of m.steps)assert.ok(ids.has(p.guide));}
  for(const id of ['startup','ins','iff','radar','tracks','mids','meteor','arming','acm','ir','pirate','hmd','hud','nav','tacan','radio','dass','cm','gun','ag','support','limits','intercept'])assert.ok(ids.has(id));
  assert.match(G.sections.find(g=>g.id==='pirate').status,/Konzeptdemo/);
  assert.match(G.sections.find(g=>g.id==='limits').status,/Referenz/);
  assert.ok(G.sections.every(g=>g.url.startsWith(G.VIDEO+'&t=')&&g.time>=0&&g.time<=2907));
});
