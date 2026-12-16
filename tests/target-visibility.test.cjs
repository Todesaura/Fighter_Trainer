const {test}=require('node:test');
const assert=require('node:assert/strict');
const H=require('../src/engine.js');
const A=require('../src/advanced-missions.js');
const U=require('../src/hud.js');
const F=require('../src/feedback.js');
const EW=require('../src/ew.js');
const T=require('../src/typhoon-engine.js');
const D=require('../src/typhoon-displays.js');
const W=require('./fixtures/typhoon-workflows.cjs');
const act=(s,a,v)=>assert.equal(H.dispatch(s,a,v),true,s.missionId+': '+s.notice);
const wait=(s,n)=>{for(let i=0;i<Math.ceil(n*10);i++)H.tick(s,.1);};
const answer=s=>{let q;while((q=A.current(s,H)))act(s,'advanced-answer',q.correct);};
const track=(s,id='D01')=>{
  if(s.track)act(s,'undesignate');
  const p=H.position(s,s.targets.find(t=>t.id===id));
  act(s,'slew',{x:p.x-s.cursor.x,y:p.y-s.cursor.y});act(s,'designate');
  assert.equal(s.track,id);
};
const ir=s=>{act(s,'uncageStart');wait(s,1.1);act(s,'uncageEnd');};
const radar=(s,weapon)=>{
  act(s,'page',{side:'left',page:'STORES'});act(s,'weapon',weapon);act(s,'radar','OPR');
  act(s,'page',{side:'right',page:'RADAR'});act(s,'range',1);act(s,'range',1);act(s,'focus');track(s);
};
function fire(s,seconds=11){
  act(s,'arm','ARM');const r=H.readiness(s);assert.equal(r.ready,true,r.reason);
  const svg=U.render(s,H,F);
  assert.ok(svg.includes('data-target="'+r.target.id+'"'),s.missionId+': missing target/locator in HUD');
  assert.ok(svg.includes('data-sensor="'+(s.weapon==='9M'?'IR SEEKER':'RADAR')+'"'));
  act(s,'fire');const shot=s.shots.at(-1);assert.equal(shot.targetId,r.target.id);
  wait(s,seconds);return shot;
}
const workflows={
  m1(s){act(s,'page',{side:'left',page:'STORES'});act(s,'weapon','9M');act(s,'cool');wait(s,2.1);ir(s);fire(s);},
  m2(s){radar(s,'7M');fire(s);},
  m3(s){radar(s,'AB');fire(s,4.2);track(s,'D02');fire(s);},
  m4(s){answer(s);act(s,'focus');track(s);fire(s);},
  m5(s){answer(s);track(s);fire(s);},
  m6(s){answer(s);act(s,'cool');act(s,'cool');wait(s,2.1);ir(s);fire(s);},
  m7(s){answer(s);act(s,'weapon','7M');act(s,'weapon','AB');track(s);fire(s);},
  m8(s){while(U.current(s))act(s,'hud-answer',U.current(s).correct);ir(s);fire(s);},
  m9(s){while(U.current(s))act(s,'hud-answer',U.current(s).correct);fire(s);},
  m10(s){answer(s);for(let i=0;i<3;i++)act(s,'range',1);act(s,'range',-1);track(s);fire(s);},
  m11(s){answer(s);track(s);fire(s);},
  m12(s){answer(s);wait(s,12);fire(s);},
  m13(s){answer(s);track(s,'F01');assert.equal(H.dispatch(s,'fire'),false);track(s,'U01');assert.equal(H.dispatch(s,'fire'),false);track(s);fire(s);},
  m14(s){answer(s);ir(s);act(s,'radar','OFF');fire(s);},
  m15(s){answer(s);const p=fire(s,1);act(s,'undesignate');wait(s,.1);assert.equal(p.status,'miss');track(s);fire(s);},
  m16(s){answer(s);const p=fire(s,4.2);act(s,'radar','OFF');wait(s,7);assert.equal(p.status,'hit');},
  m17(s){answer(s);track(s);fire(s);},
  m18(s){answer(s);ir(s);fire(s,5.2);act(s,'weapon','7M');track(s,'D02');fire(s);act(s,'weapon','AB');track(s,'D03');fire(s);},
  m19(s){
    act(s,'page',{side:'right',page:'EW'});act(s,'ew-power');wait(s,1.6);
    act(s,'advanced-answer',A.current(s,H).correct);wait(s,.7);answer(s);wait(s,.1);ir(s);fire(s);
  },
  m20(s){
    const press=n=>{const c=EW.command(s,'right',n);assert.ok(c?.enabled!==false);act(s,c.action,c.value);};
    press(7);act(s,'ew-dispenser','ON');wait(s,15.2);press(10);press(15);press(1);
    act(s,'advanced-answer',A.current(s,H).correct);act(s,'ew-dispense','AFT');wait(s,.8);answer(s);fire(s);
  }
};
for(const m of H.MISSIONS)test(m.id+': actual mission fires at a cued target and attributes every hit to it',()=>{
  const s=H.createState(m.id);act(s,'start');workflows[m.id](s);
  assert.equal(s.phase,'complete',H.goals(s).filter(g=>!g.done).map(g=>g.id).join(','));
  assert.equal(s.kills,m.kills);
  for(const p of s.shots.filter(p=>p.status==='hit'))assert.equal(p.impact.targetId,p.targetId);
});
for(const m of T.missions)test(m.id+': attack display, map and HUD agree on the live air target',()=>{
  const s=T.createState(m.id);W.act(s,'start');W.workflows[m.id](s);
  const p=T.picture(s);assert.ok(p.known);assert.equal(T.targetIndicated(s),true);
  assert.match(D.screen(s,'L'),/data-target="A"/);assert.match(D.hud(s),/data-target="A"/);
  assert.ok(D.screen(s,'L').includes('data-sensor="'+p.source+'"'));
  const mp=T.mapTarget(s);assert.ok(mp);
  if(mp.onScale)assert.match(D.screen(s,'C'),/data-target="A"/);
  else assert.match(D.screen(s,'C'),/A OUTSIDE MAP RANGE/);
  for(const side of ['L','C','R'])assert.doesNotMatch(D.screen(s,side),/NaN|undefined|Infinity/);
  W.act(s,'fire');assert.equal(s.shot.targetId,'A');W.wait(s,8);
  assert.equal(s.lastShot.status,'hit');assert.equal(s.impact.targetId,'A');assert.equal(s.kills,1);
  assert.doesNotMatch(D.screen(s,'L')+D.screen(s,'C')+D.hud(s),/data-target="A"/);
});
test('Typhoon mission 1 shows a helmet cue, then a distinct IR track with radar off',()=>{
  const s=T.createState('t1');W.act(s,'start');
  assert.doesNotMatch(D.screen(s,'L')+D.hud(s),/data-target="A"/);
  W.act(s,'hmd');assert.match(D.hud(s),/HMD CUE - NO IR LOCK/);
  W.act(s,'sr');W.act(s,'cool');W.wait(s,4.1);
  assert.equal(s.radar,false);assert.equal(T.geometry(s).local,false);
  assert.match(D.screen(s,'L'),/data-sensor="IR SEEKER"/);
  assert.match(D.screen(s,'L'),/RADAR SILENT/);assert.match(D.hud(s),/IR LOCK/);
});
test('PIRATE gives an angle cue without fabricating a ranged map contact or a weapon lock',()=>{
  const s=T.createState('t4');W.act(s,'start');W.act(s,'pirate');
  assert.equal(T.picture(s).source,'IRST ANGLE');assert.equal(T.picture(s).ranged,false);
  assert.match(D.screen(s,'L'),/data-sensor="IRST ANGLE"/);
  assert.match(D.screen(s,'L'),/RANGE -/);assert.equal(T.mapTarget(s),null);
  assert.match(D.screen(s,'C'),/BEARING ONLY/);assert.equal(s.irLock,false);
  assert.equal(T.dispatch(s,'fire'),false);
});
test('Typhoon cannot fire from hidden pictures, a lost cue, or a stale off-axis IR lock',()=>{
  const s=T.createState('t1');W.act(s,'start');W.workflows.t1(s);const stock=s.stocks.ASRAAM;
  W.act(s,'hud');W.act(s,'page',{side:'L',page:'STORES'});W.act(s,'page',{side:'C',page:'STORES'});
  assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.stocks.ASRAAM,stock);
  W.act(s,'hud');W.act(s,'hmd');assert.equal(T.dispatch(s,'fire'),false);
  W.act(s,'hmd');s.heading=180;s.irLock=true;
  assert.equal(T.dispatch(s,'fire'),false);assert.equal(s.stocks.ASRAAM,stock);
  W.wait(s,.1);assert.equal(s.irLock,false);
});
test('Typhoon map projection follows heading, orientation and scale; data link is not local radar',()=>{
  const s=T.createState('t3');W.act(s,'start');W.act(s,'dl');const p=T.mapTarget(s);
  assert.equal(T.picture(s).source,'DATALINK');assert.equal(T.geometry(s).local,false);assert.equal(p.onScale,false);
  W.act(s,'mapRange');W.act(s,'mapRange');assert.equal(T.mapTarget(s).onScale,true);
  s.heading=40;const rotated=T.mapTarget(s);assert.ok(rotated.x<160);
  W.act(s,'north');assert.ok(Math.abs(T.mapTarget(s).x-160)<.01);
  W.act(s,'dl');assert.equal(T.mapTarget(s),null);assert.doesNotMatch(D.screen(s,'C'),/data-target="A"/);
});
test('Typhoon radar support loss before active phase misses; after active phase remains autonomous',()=>{
  const a=T.createState('t2');W.act(a,'start');W.workflows.t2(a);W.act(a,'fire');W.wait(a,1);W.act(a,'radar');W.wait(a,7);
  assert.equal(a.kills,0);assert.equal(a.lastShot.status,'miss');assert.equal(a.stocks.METEOR,4);
  W.act(a,'radar');W.lock(a);W.act(a,'fire');W.wait(a,3.2);assert.equal(a.shot.active,true);
  W.act(a,'radar');W.wait(a,4);assert.equal(a.kills,1);assert.equal(a.phase,'complete');
});
test('Hornet seeker cannot acquire an unseen target behind the aircraft or beyond IR range',()=>{
  for(const [bearing,range]of [[180,3.2],[0,30]]){
    const s=H.createState('m1');act(s,'start');s.targets[0].bearing=bearing;s.targets[0].range=range;
    act(s,'weapon','9M');act(s,'cool');wait(s,2.1);ir(s);assert.equal(s.irLock,null);
    assert.equal(H.dispatch(s,'fire'),false);assert.equal(s.attempts,0);
  }
});
test('Hornet revalidates stale radar geometry at launch and while supporting a missile',()=>{
  const s=H.createState('m2');act(s,'start');radar(s,'7M');act(s,'arm','ARM');
  s.targets[0].bearing=100;assert.equal(H.dispatch(s,'fire'),false);assert.equal(s.attempts,0);
  s.targets[0].bearing=0;act(s,'fire');s.targets[0].range=100;wait(s,.1);
  assert.equal(s.track,null);assert.equal(s.shots[0].status,'miss');assert.equal(s.kills,0);
});
