(function (root) {
  'use strict';
  const weapons = {
    ASRAAM:{type:'IR',stock:2}, 'IRIS-T':{type:'IR',stock:2}, 'AIM-9M':{type:'IR',stock:2},
    'AIM-120C':{type:'ARH',stock:2}, METEOR:{type:'ARH',stock:4}, GUN:{type:'GUN',stock:150},
    'PAVEWAY IV':{type:'LGB',stock:2}, 'GBU-48':{type:'LGB',stock:2}
  };
  const Lessons=typeof module!=='undefined'&&module.exports?require('./typhoon-lessons.js'):root.TyphoonLessons;
  const missions=Lessons.createLessons({picture,targetIndicated,ready});
  const programs = [[2,0],[0,2],[2,2],[4,0],[0,4],[4,4],[6,2],[2,6]];
  function createState(id='t1') {
    const m=missions.find(x=>x.id===id); if(!m) throw Error('Unknown Typhoon mission');
    return {mission:id,phase:'briefing',paused:false,time:0,step:0,checked:[],acknowledged:[],notice:'',serial:0,radio:'Range Control: Read the briefing, then start.',
      battery:!m.cold,canopy:!m.cold,apu:'OFF',apuTime:0,pumpL:!m.cold,pumpR:!m.cold,cocks:!m.cold,gen:!m.cold,ecs:!m.cold,
      engineL:!m.cold,engineR:!m.cold,ins:!m.cold,align:0,timeSet:false,airborne:!m.cold,
      radar:false,xmit:false,iff:false,dl:false,dass:false,pirate:false,ecm:false,coolOn:false,cool:0,irLock:false,hmd:false,hud:true,declutter:false,laser:false,
      mass:'SAFE',weaponLive:false,hotasArm:false,weapon:null,mode:'NAV',range:40,elevation:0,acm:'OFF',acmTime:0,
      pages:{L:'ATTK',C:'MAP',R:m.cold?'ENG':'STORES'},menus:{L:false,C:false,R:false},formatSelections:{},focus:'L',cursor:{x:.5,y:m.distant?.25:m.near?.875:.3},lock:null,
      stp:1,north:false,mapRange:20,heading:0,desiredHeading:0,bank:0,entryMode:'COM1',buffer:'',entered:{},com1:'305.000',com2:'127.500',tacan:'',ils:'',qnh:1013,bingo:1200,gpws:50,
      stocks:Object.fromEntries(Object.entries(weapons).map(([k,v])=>[k,v.stock])),chaff:60,flares:60,program:1,dispensed:0,emerg:0,
      releasedTrack:false,reacquired:false,kills:0,shot:null,hitAge:null,identified:false,targetDead:false,closing:0,lastProgram:null,
      lights:false,deice:false,probe:false,crossfeed:false,brake:!!m.cold,fcs:false
    };
  }
  function mission(s){return missions.find(m=>m.id===s.mission);}
  function target(s){ const m=mission(s);return {id:'A',bearing:Math.sin(s.time/22)*4,range:Math.max(m.near?1:7,(m.distant?60:m.near?5:28)-s.closing),alt:m.distant?40000:20000,hostile:true}; }
  function geometry(s){const t=target(s); const rel=((t.bearing-s.heading+540)%360)-180;return {...t,rel,x:.5+rel/120,y:1-t.range/s.range,local:s.radar&&s.xmit&&s.airborne&&!s.targetDead&&Math.abs(rel)<=60&&t.range<=s.range&&Math.abs(t.alt-(20000+s.elevation*1500))<=10000};}
  function position(s){ const g=geometry(s); return {x:g.x,y:g.y}; }
  // One target geometry and explicit sensor provenance for every cockpit view.
  function picture(s) {
    const g=geometry(s),alive=s.airborne&&!s.targetDead&&(s.battery||s.gen);
    const visual=alive&&s.hmd&&g.range<=8&&Math.abs(g.rel)<=25;
    const ir=alive&&s.coolOn&&s.cool>=4&&weapons[s.weapon]?.type==='IR'&&g.range<=8&&Math.abs(g.rel)<=60&&(visual||s.lock==='A'&&g.local);
    const radar=alive&&g.local,dl=alive&&s.dl,pirate=alive&&s.pirate&&Math.abs(g.rel)<=60;
    const source=radar?'RADAR':ir?'IR SEEKER':visual?'HMD VISUAL':dl?'DATALINK':pirate?'IRST ANGLE':null;
    return {...g,radar,dl,visual,ir,pirate,ranged:radar||dl||visual||ir,source,known:!!source};
  }
  function mapTarget(s) {
    const p=picture(s);if(!p.known||!p.ranged)return null;
    const angle=(s.north?p.bearing:p.rel)*Math.PI/180,r=100*p.range/s.mapRange;
    return {...p,x:160+Math.sin(angle)*r,y:160-Math.cos(angle)*r,onScale:p.range<=s.mapRange};
  }
  function targetIndicated(s) {
    const p=picture(s);if(!p.known)return false;
    const shown=page=>Object.keys(s.pages).some(side=>s.pages[side]===page&&!s.menus[side]);
    return s.hud||shown('ATTK')&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1||shown('MAP')&&!!mapTarget(s)?.onScale;
  }
  function mapPoint(s,x,y){const a=(s.north?0:-s.heading)*Math.PI/180,dx=(30+x*260)-160,dy=(40+y*240)-160;return {x:(160+dx*Math.cos(a)-dy*Math.sin(a)-30)/260,y:(160+dx*Math.sin(a)+dy*Math.cos(a)-40)/240};}
  function progress(s){if(s.phase!=='running')return; const list=mission(s).steps; while(s.step<list.length&&list[s.step].done(s)){s.checked.push(s.step);s.step++;} if(s.step===list.length){s.phase='complete';s.radio='Range Control: Exercise complete. Good work.';}}
  function say(s,t){s.notice=t;s.serial++;return false;}
  function ready(s,ag=false){
    if(!s.airborne)return 'Der virtuelle Abflug ist noch nicht abgeschlossen.';
    if(!s.weapon)return 'Zuerst eine Waffe auswählen.';
    if(s.mass!=='LIVE')return 'MASS steht nicht auf LIVE (linke Konsole).';
    if(!s.weaponLive)return 'WEAPON LIVE fehlt (linke Konsole).';
    if(!s.hotasArm)return 'HOTAS ARM fehlt (rechte Konsole).';
    const w=weapons[s.weapon];
    if(!s.stocks[s.weapon])return 'Für diese Waffe ist kein Bestand mehr vorhanden.';
    if(s.targetDead)return 'Das Übungsziel ist bereits getroffen.';
    if(s.shot)return 'Eine Übungswaffe ist bereits unterwegs.';
    if(ag){if(w.type!=='LGB'||s.mode!=='AS')return 'A/S und eine GBU/Paveway auswählen.';if(s.stp!==6||!s.laser)return 'STP 6 und LASER ARM für das Buddy-Lase-Szenario fehlen.';if(!releaseWindow(s))return 'Noch außerhalb des vorgegebenen RELEASE-Fensters.';}
    else {if(w.type==='LGB')return 'Für Bomben die getrennte A/S RELEASE verwenden.';if(!mission(s).near&&w.type==='IR'&&target(s).range>8)return 'IR-Ziel außerhalb des Übungsfensters.';if(w.type==='IR'&&(!s.irLock||!picture(s).ir))return 'IR LOCK fehlt: Kühlung und Radarzuweisung oder HMD prüfen.';if(w.type!=='IR'&&(s.lock!=='A'||!geometry(s).local))return 'Eigene Radarverfolgung fehlt: Datenlink allein genügt nicht.';if(w.type!=='IR'&&!s.identified)return 'Zielidentität ungeklärt: IFF NORM aktivieren.';if(w.type==='GUN'&&target(s).range>5)return 'Die Kanonenübung verlangt ein nahes Ziel.';}
    if(!ag&&!targetIndicated(s))return 'Ziel A ist auf keinem aktiven Display angezeigt. HUD, ATTK oder MAP aufrufen.';
    return '';
  }
  function releaseWindow(s){return s.stp===6&&Math.abs(s.heading-20)<5&&s.time%14>=5&&s.time%14<=11;}
  function dispatch(s,a,v){
    if(a==='start'&&s.phase==='briefing'){s.phase='running';s.radio='Range Control: Systems are yours. Flight path is handled by the virtual pilot.';progress(s);return true;}
    if(a==='pause'&&s.phase==='running'){s.paused=!s.paused;return true;}
    if(s.phase!=='running'||s.paused)return false;
    if(a==='continue'){
      const p=mission(s).steps[s.step];
      if(!p?.confirm||!p.check(s))return say(s,'Prüfe zuerst die im aktuellen Schritt beschriebene Anzeige.');
      s.acknowledged.push(s.step);s.notice='';progress(s);return true;
    }
    const toggles={battery:'battery',canopy:'canopy',pumpL:'pumpL',pumpR:'pumpR',cocks:'cocks',gen:'gen',ecs:'ecs',radar:'radar',xmit:'xmit',iff:'iff',dl:'dl',dass:'dass',pirate:'pirate',ecm:'ecm',cool:'coolOn',hmd:'hmd',hud:'hud',dcl:'declutter',laser:'laser',live:'weaponLive',arm:'hotasArm',north:'north',lights:'lights',deice:'deice',probe:'probe',crossfeed:'crossfeed',brake:'brake',fcs:'fcs'};
    if(toggles[a]) {s[toggles[a]]=!s[toggles[a]];if(a==='radar'||a==='xmit'){s.lock=null;} if(a==='cool'&&!s.coolOn){s.cool=0;s.irLock=false;}}
    else switch(a){
      case 'mass':if(!['SAFE','STBY','LIVE'].includes(v))return false;s.mass=v;break;
      case 'apu':if(!s.battery)return say(s,'BAT ON fehlt.');if(v==='START'&&s.apu!=='STBY')return say(s,'APU zuerst auf STBY stellen.');if(!['STBY','START','OFF'].includes(v))return false;s.apu=v;s.apuTime=0;break;
      case 'engine':if(!['L','R'].includes(v))return false;if(s.apu!=='RUN'||!s.cocks||!s['pump'+v]||!s.ecs||!s.gen)return say(s,'APU RUN, Pumpe, COCKS OPEN, GEN und ECS prüfen.');s['engine'+v]=true;break;
      case 'focus':s.focus=['L','C','R'].includes(v)?v:['L','C','R'][(['L','C','R'].indexOf(s.focus)+1)%3];break;
      case 'slew':s.cursor.x=Math.max(.02,Math.min(.98,s.cursor.x+(v?.x||0)));s.cursor.y=Math.max(.02,Math.min(.98,s.cursor.y+(v?.y||0)));break;
      case 'range':s.range=[20,40,80][([20,40,80].indexOf(s.range)+1)%3];break;
      case 'mapRange':s.mapRange=[20,40,80][([20,40,80].indexOf(s.mapRange)+1)%3];break;
      case 'elevation':s.elevation=Math.max(-20,Math.min(20,s.elevation+(v>0?5:-5)));break;
      case 'page':if(!v||!['L','C','R'].includes(v.side)||!['ATTK','MAP','STORES','DASS','ENG','FUEL','NAV'].includes(v.page))return false;s.pages[v.side]=v.page;s.menus[v.side]=false;s.formatSelections[v.side]={page:v.page,step:s.step};s.focus=v.side;break;
      case 'menu':if(!['L','C','R'].includes(v))return false;s.menus[v]=!s.menus[v];s.focus=v;break;
      case 'designate':if(s.pages[s.focus]==='MAP'){const pts=[[.25,.25,5],[.7,.35,6],[.5,.75,1]];const p=pts.find(p=>{const v=mapPoint(s,p[0],p[1]);return Math.hypot(s.cursor.x-v.x,s.cursor.y-v.y)<.13;});if(!p)return say(s,'Cursor über einen Kartenpunkt bewegen.');s.stp=p[2];s.desiredHeading=s.stp===5?40:s.stp===6?20:0;break;}if(s.pages[s.focus]!=='ATTK')return say(s,'Für Radarverfolgung FOCUS L und ATTK wählen.');{const g=geometry(s);if(g.local&&Math.hypot(s.cursor.x-g.x,s.cursor.y-g.y)<.13){s.lock='A';if(s.releasedTrack)s.reacquired=true;s.identified=s.iff;s.radio='Pilot: Contact A, radar track established.';}else{s.lock=null;return say(s,g.local?'Cursor näher zum A-Symbol bewegen.':'Kein lokaler Track am Cursor: RADAR, XMIT, RNG und ELEV prüfen.');}}break;
      case 'release':if(s.lock==='A')s.releasedTrack=true;s.lock=null;s.acm='OFF';break;
      case 'acm':if(!['VERT','HUD','OFF'].includes(v))return false;s.acm=v;s.acmTime=0;s.lock=null;break;
      case 'weapon':if(!weapons[v])return false;s.weapon=v;s.mode=weapons[v].type==='LGB'?'AS':'AA';break;
      case 'sr':s.weapon=['ASRAAM','IRIS-T','AIM-9M'][(['ASRAAM','IRIS-T','AIM-9M'].indexOf(s.weapon)+1)%3];s.mode='AA';break;
      case 'ml':s.weapon=s.weapon==='AIM-120C'?'METEOR':'AIM-120C';s.mode='AA';break;
      case 'as':s.mode='AS';s.weapon=null;break;
      case 'gbu':s.weapon=s.weapon==='PAVEWAY IV'?'GBU-48':'PAVEWAY IV';s.mode='AS';break;
      case 'program':s.program=s.program%8+1;break;
      case 'dispense':case 'emerg':{if(!s.dass)return say(s,'DASS zuerst einschalten.');const [c,f]=a==='emerg'?[4,4]:programs[s.program-1];if(s.chaff<c||s.flares<f)return say(s,'Nicht genügend Täuschmittel für das gesamte Übungspaket.');s.chaff-=c;s.flares-=f;if(a==='emerg')s.emerg++;else {s.dispensed++;s.lastProgram=s.program;}s.radio='Pilot: Countermeasures.';break;}
      case 'entry':if(!['STP','COM1','COM2','TACAN','ILS','SYS TIME','GPWS','BINGO','QNH'].includes(v))return false;s.entryMode=v;s.buffer='';break;
      case 'key':if(v==='CLR'){s.buffer='';break;}if(v==='ENT'){if(!enter(s))return false;break;}if(/^[0-9X]$/.test(String(v))&&s.buffer.length<9)s.buffer+=v;else return false;break;
      case 'fire':case 'bomb':{if(!mission(s).steps[s.step]?.launch)return say(s,'Zuerst den aktuellen Lernschritt rechts abschließen; danach folgt die Waffenabgabe.');const reason=ready(s,a==='bomb');if(reason)return say(s,reason);const w=weapons[s.weapon];s.stocks[s.weapon]-=w.type==='GUN'?Math.min(15,s.stocks[s.weapon]):1;s.shot={targetId:'A',bearing:target(s).bearing,range:target(s).range,alt:target(s).alt,age:0,duration:w.type==='GUN'?1.5:w.type==='LGB'?7:6,type:w.type,weapon:s.weapon,active:w.type!=='ARH'};s.radio=w.type==='IR'?'Pilot: Fox Two.':w.type==='ARH'?'Pilot: Fox Three.':w.type==='LGB'?'Pilot: Paveway away.':'Pilot: Guns, guns, guns.';break;}
      default:return false;
    }
    s.notice='';refresh(s);progress(s);return true;
  }
  function enter(s){const b=s.buffer,n=Number(b),m=s.entryMode;let valid=false;
    if(m==='SYS TIME'){valid=b==='102020'&&s.battery&&s.apu==='RUN';if(valid){s.timeSet=true;s.align=0;}}
    if(m==='STP'){valid=/^[1-6]$/.test(b);if(valid){s.stp=n;s.desiredHeading=n===5?40:n===6?20:0;}}
    if(m==='TACAN'){valid=/^(?:[1-9]|[1-9][0-9]|1[01][0-9]|12[0-6])X$/.test(b);if(valid)s.tacan=b;}
    if(m==='ILS'){valid=/^1[01][0-9]{3}$/.test(b);if(valid)s.ils=b;}
    if(m==='COM1'||m==='COM2'){valid=/^[0-9]{6}$/.test(b)&&n>=118000&&n<=399975;if(valid)s[m.toLowerCase()]=(n/1000).toFixed(3);}
    if(m==='GPWS'||m==='BINGO'||m==='QNH'){valid=/^\d{2,5}$/.test(b)&&n>0&&(m!=='QNH'||n>=950&&n<=1050);if(valid)s[m.toLowerCase()]=n;}
    if(!valid)return say(s,'Eingabe nicht übernommen. Zahlenformat und Auftrag rechts prüfen; CLR löscht die Eingabe.');s.entered[m]=true;s.buffer='';return true;
  }
  function refresh(s){
    if(s.lock&&!geometry(s).local){s.lock=null;s.identified=false;}
    if(s.iff&&s.lock==='A')s.identified=true;
    s.irLock=picture(s).ir;
  }
  function tick(s,dt){if(!Number.isFinite(dt)||dt<=0||s.paused||s.phase!=='running'&&s.phase!=='complete')return;
    if(s.hitAge!==null)s.hitAge+=dt;
    if(s.phase==='complete')return;
    s.time+=dt;
    if(s.apu==='START'){s.apuTime+=dt;if(s.apuTime>=3)s.apu='RUN';}
    if(s.timeSet&&!s.ins){s.align+=dt;if(s.align>=8)s.ins=true;}
    if(s.engineL&&s.engineR&&s.ins&&s.apu==='OFF')s.airborne=true;
    if(s.coolOn)s.cool=Math.min(4,s.cool+dt);
    const delta=((s.desiredHeading-s.heading+540)%360)-180;const turn=Math.sign(delta)*Math.min(Math.abs(delta),dt*4);s.heading=(s.heading+turn+360)%360;s.bank+=(Math.max(-18,Math.min(18,delta*1.5))-s.bank)*Math.min(1,dt*2);
    if(s.acm!=='OFF'&&s.radar&&s.xmit&&mission(s).near){s.acmTime+=dt;if(s.acmTime>=1.5&&geometry(s).local){s.lock='A';s.identified=s.iff;}}
    if(s.airborne&&!mission(s).near)s.closing+=dt*.15;
    refresh(s);
    if(s.shot){
      const p=s.shot;
      if(!p.active&&(s.lock!==p.targetId||!geometry(s).local)){
        s.step=mission(s).steps.findIndex(x=>x.launch);s.checked=s.checked.filter(i=>i<s.step);s.stocks[p.weapon]++;s.lastShot={...p,status:'miss'};s.shot=null;
        s.notice='Radarunterstützung vor aktiver Sucherphase verloren. Kein Treffer; Ersatzflugkörper bereit.';s.serial++;
        s.radio='Pilot: Lost radar support. Training missile missed.';
      }else{
        p.age+=dt;
        if(!p.active&&p.age>=3){p.active=true;s.radio='Pilot: Pitbull. Active seeker.';}
        if(p.age>=p.duration){s.targetDead=true;s.kills++;s.hitAge=0;s.impact={targetId:p.targetId,bearing:target(s).bearing,range:target(s).range};s.lastShot={...p,status:'hit'};s.lock=null;s.irLock=false;s.shot=null;s.radio='Range Control: Target A hit. Splash.';}
      }
    }
    refresh(s);progress(s);
  }
  const api={weapons,missions,programs,createState,dispatch,tick,mission,target,geometry,position,picture,mapTarget,targetIndicated,mapPoint,ready,releaseWindow};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  root.TyphoonTrainer=api;
})(typeof window!=='undefined'?window:globalThis);
