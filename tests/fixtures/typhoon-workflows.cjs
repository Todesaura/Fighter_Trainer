const assert=require('node:assert/strict');
const T=require('../../src/typhoon-engine.js');
const review=s=>{let p;while(s.phase==='running'&&(p=T.mission(s).steps[s.step])?.confirm&&p.check(s))assert.equal(T.dispatch(s,'continue'),true);};
const act=(s,a,v)=>{assert.equal(T.dispatch(s,a,v),true,`${s.mission}: ${a}: ${s.notice}`);review(s);};
const wait=(s,n)=>{for(let i=0;i<n*10;i++){T.tick(s,.1);review(s);}};
const enter=(s,mode,value)=>{act(s,'entry',mode);for(const char of value)act(s,'key',char);act(s,'key','ENT');};
const arm=s=>{act(s,'mass','LIVE');act(s,'live');act(s,'arm');};
const radar=s=>{act(s,'radar');act(s,'xmit');act(s,'iff');lock(s);};
const lock=s=>{act(s,'focus','L');const p=T.position(s);act(s,'slew',{x:p.x-s.cursor.x,y:p.y-s.cursor.y});act(s,'designate');assert.equal(s.lock,'A');};
const ir=(s,weapon)=>{act(s,'weapon',weapon);act(s,'cool');act(s,'hmd');wait(s,4.1);assert.equal(s.irLock,true);};
const high=s=>{act(s,'range');assert.equal(s.range,80);act(s,'elevation',1);act(s,'elevation',1);};
const right=(s,page)=>act(s,'page',{side:'R',page});
const workflows={
  t1(s){right(s,'STORES');ir(s,'ASRAAM');arm(s);},
  t2(s){radar(s);act(s,'weapon','METEOR');arm(s);},
  t3(s){act(s,'dl');high(s);radar(s);act(s,'weapon','AIM-120C');arm(s);},
  t4(s){act(s,'pirate');ir(s,'IRIS-T');arm(s);},
  t5(s){act(s,'radar');act(s,'xmit');act(s,'iff');act(s,'acm','HUD');wait(s,1.6);assert.equal(s.lock,'A');act(s,'weapon','AIM-9M');act(s,'cool');wait(s,4.1);arm(s);},
  t6(s){act(s,'dass');right(s,'DASS');act(s,'program');act(s,'program');act(s,'dispense');act(s,'emerg');ir(s,'ASRAAM');arm(s);},
  t7(s){act(s,'range');act(s,'range');assert.equal(s.range,20);act(s,'range');radar(s);act(s,'release');lock(s);act(s,'weapon','METEOR');arm(s);},
  t8(s){act(s,'dcl');act(s,'dcl');ir(s,'ASRAAM');arm(s);},
  t9(s){act(s,'dl');radar(s);act(s,'dl');act(s,'weapon','METEOR');arm(s);},
  t10(s){act(s,'dcl');right(s,'STORES');radar(s);act(s,'weapon','GUN');arm(s);},
  t11(s){right(s,'STORES');act(s,'weapon','AIM-120C');act(s,'weapon','METEOR');radar(s);arm(s);},
  t12(s){act(s,'dl');act(s,'dass');right(s,'DASS');high(s);radar(s);act(s,'weapon','METEOR');arm(s);}
};
module.exports={workflows,act,wait,enter,arm,radar,lock,ir,high,right};
