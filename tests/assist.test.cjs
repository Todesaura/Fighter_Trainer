const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const T=require('../src/typhoon-engine.js');
const A=require('../src/assist.js');
const D=require('../src/typhoon-displays.js');

test('STORES opening instructions highlight MENU even when STORES is initially displayed',()=>{
  for(const m of T.missions.filter(m=>m.steps.some(p=>p.id==='stores'))){
    const s=T.createState(m.id);T.dispatch(s,'start');s.step=m.steps.findIndex(p=>p.id==='stores');
    assert.equal(s.pages.R,'STORES');
    assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="osb"][data-t-value="R:0"]'],m.id);
    T.dispatch(s,'menu','R');
    assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="osb"][data-t-value="R:2"]'],m.id);
    T.dispatch(s,'page',{side:'R',page:'STORES'});
    assert.deepEqual(A.typhoonTargets(s,T),['#ty-screen-R [data-assist-field="stores-stock"]'],m.id);
    assert.match(D.screen(s,'R'),/data-assist-field="stores-stock"/);
  }
});

test('every control action points to buttons rather than an entire display',()=>{
  const controls=new Set(['cool-on','hmd-on','mass','live','arm','launch','radar-on','xmit','iff','focus','track','dl-on','range80','elevation','pirate','acm-mode','dass-on','dass-page','program','dispense','emerg','range20','range40','release','declutter','restore','dl-off']);
  for(const m of T.missions){
    const s=T.createState(m.id);T.dispatch(s,'start');
    for(let i=0;i<m.steps.length;i++){
      const id=m.steps[i].id.replace(/-again$/,'');if(!controls.has(id)&&!id.startsWith('weapon-'))continue;
      s.step=i;
      assert.ok(A.typhoonTargets(s,T).every(selector=>selector.startsWith('[data-t-action=')),m.id+'/'+id);
    }
  }
});

test('observation assists identify actual display fields for range, track, stock and emitter',()=>{
  const cases=[['t7','range-read','L','ATTK','radar-range'],['t9','local-read','L','ATTK','radar-status'],['t6','stock','R','DASS','cm-stock'],['t6','dass-read','R','DASS','dass-emitter'],['t11','amraam-read','R','STORES','store-AIM-120C']];
  for(const [mission,step,side,format,field]of cases){
    const s=T.createState(mission);T.dispatch(s,'start');s.step=T.mission(s).steps.findIndex(p=>p.id===step);
    s.pages[side]=format;s.dass=true;
    assert.deepEqual(A.typhoonTargets(s,T),['#ty-screen-'+side+' [data-assist-field="'+field+'"]']);
    assert.ok(D.screen(s,side).includes('data-assist-field="'+field+'"'),mission+'/'+field);
  }
});

test('every Typhoon step has an assist target without changing mission state',()=>{
  for(const m of T.missions){
    const s=T.createState(m.id);T.dispatch(s,'start');
    for(let i=0;i<m.steps.length;i++){
      s.step=i;const before=JSON.stringify(s),targets=A.typhoonTargets(s,T);
      assert.ok(targets.length,m.id+'/'+m.steps[i].id);assert.equal(JSON.stringify(s),before);
    }
    s.phase='complete';assert.deepEqual(A.typhoonTargets(s,T),[]);
  }
});

test('assist follows actual MHDD menu state before pointing at a format or range button',()=>{
  const s=T.createState('t6');T.dispatch(s,'start');s.step=T.mission(s).steps.findIndex(p=>p.id==='dass-page');
  assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="osb"][data-t-value="R:0"]']);
  T.dispatch(s,'menu','R');assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="osb"][data-t-value="R:3"]']);
  T.dispatch(s,'page',{side:'R',page:'DASS'});assert.deepEqual(A.typhoonTargets(s,T),['#ty-screen-R [data-assist-field="dass-emitter"]']);
  const high=T.createState('t3');T.dispatch(high,'start');high.step=T.mission(high).steps.findIndex(p=>p.id==='range80');
  assert.deepEqual(A.typhoonTargets(high,T),['[data-t-action="osb"][data-t-value="L:1"]']);
  T.dispatch(high,'page',{side:'L',page:'STORES'});assert.deepEqual(A.typhoonTargets(high,T),['[data-t-action="osb"][data-t-value="L:0"]']);
});

test('assist points at the exact switch and can be used while paused',()=>{
  const s=T.createState('t2');T.dispatch(s,'start');T.dispatch(s,'pause');
  assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="radar"]']);
  s.step=T.mission(s).steps.findIndex(p=>p.id==='mass');
  assert.deepEqual(A.typhoonTargets(s,T),['[data-t-action="mass"][data-t-value="LIVE"]']);
  assert.equal(s.paused,true);assert.equal(s.mass,'SAFE');
});

test('flash is temporary, restarts on repeat and clears the previous target',()=>{
  const timers=new Map();let serial=0;
  const context=vm.createContext({window:{},setTimeout(fn,delay){assert.equal(delay,1600);timers.set(++serial,fn);return serial;},clearTimeout(id){timers.delete(id);}});
  vm.runInContext(fs.readFileSync(require.resolve('../src/assist.js'),'utf8'),context);
  const assist=context.window.FighterAssist;
  const element=()=>({classes:new Set(),getBoundingClientRect(){return {};},scrollIntoView(){},get classList(){return {add:name=>this.classes.add(name),remove:name=>this.classes.delete(name)};}});
  const a=element(),b=element(),container={querySelectorAll(selector){return selector==='a'?[a]:selector==='b'?[b]:[];}};
  assist.flash(container,['a']);assert.ok(a.classes.has('assist-flash'));assert.equal(timers.size,1);
  assist.flash(container,['b']);assert.equal(a.classes.size,0);assert.ok(b.classes.has('assist-flash'));assert.equal(timers.size,1);
  [...timers.values()][0]();assert.equal(b.classes.size,0);assert.equal(timers.size,0);
  assist.flash(container,['a']);assist.clear(container);assert.equal(a.classes.size,0);assert.equal(timers.size,0);
});

test('both cockpits place Assist Mode beside Pause and bundle its runtime offline',()=>{
  const read=p=>fs.readFileSync(require.resolve('../'+p),'utf8');
  assert.match(read('index.html'),/id="pause-button"[^]*?id="assist-button"/);
  assert.match(read('src/typhoon-ui.js'),/id="ty-pause"[^]*?id="ty-assist"/);
  assert.match(read('src/app.js'),/assist-button'\).addEventListener\('click',assist\)/);
  assert.ok(read('Hornet-Trainer.html').includes(read('src/assist.js')));
});
