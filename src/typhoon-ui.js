(function () {
  'use strict';
  const T=window.TyphoonTrainer,G=window.TyphoonGuide,A=window.FighterAircraft;
  const root=document.getElementById('typhoon-app');
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const b=(a,label,v='',extra='')=>`<button type="button" data-t-action="${a}" data-t-value="${esc(v)}" ${extra}>${label}</button>`;
  const toggle=(a,label)=>b(a,label,'',`data-t-toggle="${a}" aria-pressed="false"`);
  const sideName={L:'Linkes',C:'Mittleres',R:'Rechtes'};
  function display(side) {
    return `<section class="ty-mhdd ty-mhdd-${side}" aria-label="${sideName[side]} MHDD"><header><span>${side} MHDD</span>${b('zoom','↗',side,`aria-label="${sideName[side]} MHDD vergrößern"`)}</header><div class="ty-display-unit"><div class="ty-edge ty-edge-left">${Array.from({length:6},(_,i)=>b('osb','',`${side}:${i}`,`aria-label="${side} Randtaste links ${i+1}"`)).join('')}</div><svg id="ty-screen-${side}" viewBox="0 0 320 320" aria-label="${sideName[side]} MHDD; Bedienung mit Randtasten und Cursor"></svg><div class="ty-edge ty-edge-right">${Array.from({length:6},(_,i)=>b('osb','',`${side}:${i+6}`,`aria-label="${side} Randtaste rechts ${i+1}"`)).join('')}</div><div class="ty-edge ty-edge-bottom">${Array.from({length:6},(_,i)=>b('osb','',`${side}:${i+12}`,`aria-label="${side} Randtaste unten ${i+1}"`)).join('')}</div></div><footer><span>◉ BRT</span><span id="ty-focus-${side}">XY CURSOR</span><span>CONT ◉</span></footer></section>`;
  }
  root.innerHTML=`<header class="ty-topbar"><button class="ty-back" data-t-action="aircraft">← Flugzeugwahl</button><div class="ty-brand">TYPHOON <small>SYSTEMS TRAINER</small></div><span class="ty-build">VIDEO-MOD / ÖFFENTLICHE QUELLEN</span><div class="ty-nav">${b('course','Missionen <span id="ty-course-count">0/12</span>')}${b('guide','Systemguide')}${b('audio','Funk AN','','id="ty-audio" aria-pressed="true"')}</div></header>
    <main class="ty-main"><div class="ty-heading"><div><p class="eyebrow">EUROFIGHTER / SYSTEMS SCHOOL</p><h1 id="ty-mission-title"></h1></div><div class="ty-heading-actions"><span id="ty-time">00:00</span>${b('pause','Pause','','id="ty-pause"')}${b('assist','Assist Mode','','id="ty-assist" title="Gesuchtes Bedienelement kurz gelb markieren"')}${b('restart','Neu starten')}</div></div>
    <div class="ty-workspace"><section class="ty-station" aria-label="Typhoon-Cockpit"><div class="ty-stationbar"><span id="ty-task-short">Briefing lesen</span>${b('zoom','Gesamtansicht','')}</div><div class="ty-cockpit" id="ty-cockpit">
    <div class="ty-exterior" aria-hidden="true"><div class="ty-landscape" id="ty-landscape"><div class="ty-clouds"></div><div class="ty-ground"></div></div></div><div class="ty-canopy"></div>
    <div class="ty-hud"><svg id="ty-hud" viewBox="0 0 500 260" aria-label="Typhoon HUD"></svg><div class="ty-impact" id="ty-impact" hidden><i></i><span></span></div></div>
    <div class="ty-instrument-panel"><div class="ty-glareshield">
      <section class="ty-mdef" aria-label="Dateneingabefeld"><div class="ty-entry-readout"><span id="ty-entry-mode">COM1</span><strong id="ty-entry-buffer">_</strong><small id="ty-entry-status">ENT zum Übernehmen</small></div><div class="ty-entry-functions">${['COM1','COM2','BINGO'].map(x=>b('entry',x,x)).join('')}</div><div class="ty-keypad">${['1','2','3','4','5','6','7','8','9','CLR','0','ENT','X'].map(x=>b('key',x,x)).join('')}</div></section>
      <section class="ty-dlcp" aria-label="Display- und Modusbedienfeld"><div class="ty-dlcp-row">${toggle('hud','HUD')}${toggle('hmd','HMD')}${toggle('dcl','DCL')}${b('program','DASS PGM')}</div><div class="ty-warning" id="ty-warning" role="status">SYSTEMS READY</div><div class="ty-small-readout" id="ty-small-readout"></div></section>
      <div class="ty-standby" aria-label="Standby-Lageanzeige"><div class="ty-adi">W <span>+</span> E</div><span>STBY ATTITUDE</span><div id="ty-engine-summary"></div></div>
    </div><div class="ty-display-row">${display('L')}${display('C')}${display('R')}</div>
    <div class="ty-consoles"><section class="ty-switch-panel" aria-label="Systemschalter und Waffenfreigaben"><div class="ty-mass"><label>MASS</label>${['SAFE','STBY','LIVE'].map(x=>b('mass',x,x)).join('')}${toggle('live','WEAPON LIVE')}</div><div class="ty-system-switches">${[['radar','RADAR ON'],['xmit','XMIT NORM'],['iff','IFF NORM'],['dl','DL ON'],['dass','DASS ON'],['cool','IR COOL'],['pirate','PIRATE ON'],['ecm','ECM ON']].map(([a,l])=>toggle(a,l)).join('')}</div></section>
    <section class="ty-hotas" aria-label="Virtuelle HOTAS-Bedienelemente"><div class="ty-hotas-title">HOTAS · BEDIENHILFE IM COCKPIT</div><div class="ty-hotas-row">${b('ml','↑ M/L')}${b('sr','→ SR')}${b('weapon','↓ GUN','GUN')}${toggle('arm','ARM')}${b('focus','FOCUS','','id="ty-focus-control"')}${b('release','RTN SEARCH')}</div><div class="ty-hotas-row">${b('acm','ACM VERT','VERT')}${b('acm','ACM HUD','HUD')}${b('acm','ACM OFF','OFF')}${b('dispense','DISPENSE')}${b('emerg','EMERG')}</div><div class="ty-cursor-controls"><div class="ty-arrows">${b('slew','←','left','aria-label="Cursor links"')}${b('slew','↑','up','aria-label="Cursor oben"')}${b('slew','↓','down','aria-label="Cursor unten"')}${b('slew','→','right','aria-label="Cursor rechts"')}</div>${b('designate','CURSOR DEPRESS <kbd>Enter</kbd>')}${b('fire','A/A TRIGGER <kbd>Space</kbd>','','class="ty-trigger"')}</div></section></div></div></div>
    <div class="ty-radio"><strong>FUNK</strong><p id="ty-radio" aria-live="polite"></p></div></section>
    <aside class="ty-sidebar" aria-label="Auftrag und Erklärung"><div class="ty-sidebar-tabs">${b('lesson','Auftrag','','id="ty-lesson-tab"')}${b('guide','Systemguide','','id="ty-guide-tab"')}</div><div id="ty-lesson-panel"></div><div id="ty-guide-panel" hidden><label for="ty-guide-select">SYSTEM WÄHLEN</label><select id="ty-guide-select">${G.sections.map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select><article id="ty-guide-content"></article></div></aside></div></main>
    <dialog id="ty-dialog" aria-labelledby="ty-dialog-title"><div id="ty-dialog-content"></div></dialog>`;
  const $=id=>document.getElementById(id);
  let s=T.createState(),zoom='',guide='overview',sidebar='lesson',spoken='',lastPanel='',lastRadio='',audio=true,assistStep='';
  let progress={},storage=true;
  const storageKey='typhoon-trainer-aircombat-v2';
  try {const current=localStorage.getItem(storageKey);const saved=JSON.parse(current||localStorage.getItem('typhoon-trainer-progress-v1')||'{}');if(!current)for(const id of ['t1','t7','t8','t9','t10','t11'])delete saved[id];for(const m of T.missions)if(saved?.[m.id]===true)progress[m.id]=true;}catch{storage=false;}
  const text=(x,y,t,cls='')=>`<text x="${x}" y="${y}" ${cls}>${esc(t)}</text>`;
  const line=(x,y,a,b)=>`<path d="M${x} ${y}L${a} ${b}" fill="none"/>`;
  function setHTML(el,html){if(el.innerHTML!==html)el.innerHTML=html;}
  function osb(side,index){
    if(s.menus[side])return ['ATTK','MAP','STORES','DASS','ENG','FUEL','NAV'][index]?['page',{side,page:['ATTK','MAP','STORES','DASS','ENG','FUEL','NAV'][index]}]:null;
    if(index===0)return ['menu',side];
    const page=s.pages[side];
    if(page==='ATTK')return {1:['range'],2:['elevation',1],3:['elevation',-1],4:['release']}[index]||null;
    if(page==='MAP')return {1:['north'],2:['mapRange']}[index]||null;
    if(page==='DASS'&&index===1)return ['program'];
    return null;
  }
  function osbLabel(side,i){if(s.menus[side])return ['ATTK','MAP','STORES','DASS','ENG','FUEL','NAV'][i]||'—';if(i===0)return 'MENU';return s.pages[side]==='ATTK'?({1:'RNG',2:'EL +',3:'EL −',4:'RTN'}[i]||'—'):s.pages[side]==='MAP'?({1:'N-UP',2:'RNG'}[i]||'—'):s.pages[side]==='DASS'&&i===1?'PGM':'—';}
  const screen=side=>window.TyphoonDisplays.screen(s,side);
  const hud=()=>window.TyphoonDisplays.hud(s);
  function speak(){if(!audio||!A.isActive('typhoon')||s.paused||s.phase==='briefing'||spoken===s.radio)return;spoken=s.radio;try{const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^en/i.test(v.lang));if(voice&&window.SpeechSynthesisUtterance){window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.radio);u.voice=voice;u.rate=1;window.speechSynthesis.speak(u);}}catch{/* Captions remain visible. */}}
  function lesson(){
    const m=T.mission(s),step=m.steps[s.step];
    if(s.phase==='briefing')return `<p class="eyebrow">BRIEFING / ${s.mission.toUpperCase()}</p><h2>${esc(m.title)}</h2><p>${esc(m.intro)}</p><div class="ty-callout"><strong>Das lernst du</strong><p>${esc(m.steps.slice(0,4).map(x=>x.title).join(' · '))}</p></div><p>Keine Flugsteuerung. Zeiten und Waffenwirkung sind Übungswerte. ${m.ag?'Buddy-Lase: Code 1688.':'Abschluss: ein simuliertes Übungsziel treffen.'}</p>${b('start','Mission starten →','','class="ty-primary"')}${b('read-guide','Passendes Guidekapitel',m.guide)}`;
    if(s.phase==='complete')return `<p class="eyebrow">ÜBUNG ABGESCHLOSSEN</p><h2>Treffer bestätigt</h2><p>Du hast alle ${m.steps.length} Lernschritte abgeschlossen. Zeit: ${Math.floor(s.time)} s.</p><p>Der Treffer ist ein geskriptetes Lernergebnis. RNE und SHOOT sind keine Treffergarantie außerhalb dieser Übung.</p>${b('next','Nächste Mission →','','class="ty-primary"')}${b('course','Alle 12 Missionen')}${b('restart','Wiederholen')}`;
    return window.TyphoonDisplays.lessonStep(s)+`<details class="ty-checklist"><summary>Alle Lernschritte (${s.step}/${m.steps.length})</summary><ol>${m.steps.map((x,i)=>`<li ${i<s.step?'class="done"':''}><details><summary>${esc(x.title)}</summary><p>${esc(x.instruction)}</p></details></li>`).join('')}</ol></details><p class="ty-limits">Mod-Bedienmodell · öffentliche Quellen · schematische Übungswerte</p>`;

  }
  function renderGuide(){const g=G.sections.find(x=>x.id===guide)||G.sections[0];const steps=T.mission(s).steps.filter(p=>p.guide===g.id);const walkthrough=steps.length?'<h3>Schrittweise in dieser Mission</h3><ol>'+steps.map(p=>'<li><details><summary>'+esc(p.title)+'</summary><p>'+esc(p.instruction)+'</p></details></li>').join('')+'</ol>':'';$('ty-guide-select').value=g.id;setHTML($('ty-guide-content'),`<span class="ty-guide-badge">${esc(g.status)}</span><h2>${esc(g.heading)}</h2><p>${esc(g.explanation)}</p><h3>So ist es im Trainer umgesetzt</h3><p>${esc(g.trainer)}</p>${walkthrough}<a href="${g.url}" target="_blank" rel="noopener">Video ab ${Math.floor(g.time/60)}:${String(g.time%60).padStart(2,'0')} ↗</a><p class="ty-limits">Quelle: Grim Reapers, Tutorial zum Community-Mod. Automatisches Transkript und ausgewählte Cockpitbilder ausgewertet; keine vollständige reale Typhoon-Betriebsanleitung.</p><a href="${G.manufacturer}" target="_blank" rel="noopener">Eurofighter: offizielle Systemübersicht ↗</a>`);}
  function render(){
    if(!A.isActive('typhoon'))return;
    $('ty-mission-title').textContent=s.mission.toUpperCase()+' · '+T.mission(s).title;
    $('ty-course-count').textContent=Object.keys(progress).length+'/12';
    $('ty-time').textContent=`${String(Math.floor(s.time/60)).padStart(2,'0')}:${String(Math.floor(s.time%60)).padStart(2,'0')}`;
    $('ty-assist').disabled=s.phase!=='running';
    const assistKey=s.mission+':'+s.phase+':'+s.step;if(assistKey!==assistStep){window.FighterAssist.clear(root);assistStep=assistKey;}
    $('ty-pause').disabled=s.phase!=='running';$('ty-pause').textContent=s.paused?'Fortsetzen':'Pause';
    const reason=T.ready(s,s.mode==='AS');
    $('ty-warning').textContent=s.paused?'PAUSE':s.phase==='complete'?'TARGET HIT':reason||'SHOOT · TRAINING WINDOW';
    $('ty-small-readout').textContent=`${s.mode} / ${s.weapon||'NO WEAPON'} · C${s.chaff} F${s.flares} · TRAIN P${s.program}`;
    $('ty-entry-mode').textContent=s.entryMode;$('ty-entry-buffer').textContent=s.buffer||'_';
    $('ty-entry-status').textContent=s.entryMode==='SYS TIME'?(s.ins?'INS ALIGNED':s.timeSet?'ALIGN '+Math.max(0,8-s.align).toFixed(0)+' S':'ÜBUNG: 102020 · ENT'):s.entryMode==='STP'?'AKTIV STP '+s.stp:s.entryMode==='COM1'?s.com1:s.entryMode==='COM2'?s.com2:s.entryMode==='TACAN'?(s.tacan||'—'):s.entryMode==='ILS'?(s.ils==='11030'?'110.30':'NO SIGNAL'):s.entryMode==='GPWS'?s.gpws+' FT':s.entryMode==='BINGO'?s.bingo+' KG':s.qnh+' HPA';
    $('ty-engine-summary').textContent=`L ${s.engineL?'64':'00'}% / R ${s.engineR?'64':'00'}%`;
    $('ty-focus-control').textContent='FOCUS '+s.focus;
    const toggleKeys={cool:'coolOn',live:'weaponLive',arm:'hotasArm',dcl:'declutter'};
    root.querySelectorAll('[data-t-toggle]').forEach(el=>{const on=!!s[toggleKeys[el.dataset.tToggle]||el.dataset.tToggle];el.setAttribute('aria-pressed',String(on));});
    root.querySelectorAll('[data-t-action="mass"]').forEach(el=>el.setAttribute('aria-pressed',String(s.mass===el.dataset.tValue)));
    for(const side of ['L','C','R']){
      setHTML($('ty-screen-'+side),screen(side));$('ty-focus-'+side).textContent=s.focus===side?'◆ CURSOR':'MONITOR';
      root.querySelectorAll(`[data-t-action="osb"][data-t-value^="${side}:"]`).forEach(el=>{const i=Number(el.dataset.tValue.split(':')[1]),label=osbLabel(side,i);el.textContent=label;el.disabled=label==='—';el.setAttribute('aria-label',`${sideName[side]} MHDD: ${label}`);});
    }
    setHTML($('ty-hud'),hud());
    $('ty-landscape').style.transform=`rotate(${-s.bank*.45}deg) translateX(${-s.heading*.8}px)`;
    const impactRel=s.impact?((s.impact.bearing-s.heading+540)%360)-180:null;
    $('ty-impact').hidden=s.hitAge===null||s.hitAge>5||impactRel===null||Math.abs(impactRel)>25;
    if(impactRel!==null){$('ty-impact').style.left=((250+impactRel*7)/500*100)+'%';$('ty-impact').style.top=(97/260*100)+'%';}$('ty-impact').classList.toggle('ty-hit-flash',s.hitAge!==null&&s.hitAge<.8);
    $('ty-task-short').textContent=s.phase==='briefing'?'Briefing rechts lesen':s.phase==='complete'?'Mission abgeschlossen':T.mission(s).steps[s.step].title;
    $('ty-lesson-panel').hidden=sidebar!=='lesson';$('ty-guide-panel').hidden=sidebar!=='guide';
    $('ty-lesson-tab').setAttribute('aria-pressed',String(sidebar==='lesson'));$('ty-guide-tab').setAttribute('aria-pressed',String(sidebar==='guide'));
    const activeStep=T.mission(s).steps[s.step];const signature=[s.mission,s.phase,s.step,s.paused,activeStep?.confirm?activeStep.check(s):false].join(':');if(signature!==lastPanel){setHTML($('ty-lesson-panel'),lesson());lastPanel=signature;}
    let notice=$('ty-notice');if(!notice){notice=document.createElement('p');notice.id='ty-notice';notice.setAttribute('role','status');root.querySelector('.ty-sidebar-tabs').after(notice);}notice.textContent=s.notice;notice.hidden=!s.notice;
    if(lastRadio!==s.radio){$('ty-radio').textContent=s.radio;lastRadio=s.radio;speak();}
    if(s.phase==='complete'&&!progress[s.mission]){progress[s.mission]=true;try{localStorage.setItem(storageKey,JSON.stringify(progress));}catch{storage=false;}}
  }
  function choose(id){window.FighterAssist.clear(root);s=T.createState(id);spoken='';lastPanel='';lastRadio='';sidebar='lesson';zoom='';$('ty-cockpit').removeAttribute('data-zoom');window.speechSynthesis?.cancel();render();}
  function showCourse(){const dialog=$('ty-dialog');$('ty-dialog-content').innerHTML=`<button data-t-action="dialog-close" class="ty-dialog-close" aria-label="Schließen">×</button><p class="eyebrow">TYPHOON / 12 MISSIONEN</p><h2 id="ty-dialog-title">Ein System nach dem anderen</h2><p>Alle Übungen sind direkt wählbar. Dein Hornet-Fortschritt bleibt getrennt gespeichert.</p><div class="ty-course-grid">${T.missions.map((m,i)=>b('mission',`<small>${String(i+1).padStart(2,'0')} ${progress[m.id]?'✓ ABGESCHLOSSEN':''}</small><strong>${esc(m.title)}</strong><span>${esc(m.intro)}</span>`,m.id)).join('')}</div><p class="ty-limits">${storage?'Fortschritt wird lokal im Browser gespeichert.':'Speicher nicht verfügbar: Fortschritt nur für diese Sitzung.'}</p>`;dialog.showModal();}
  function guideOpen(id){if(id)guide=id;sidebar='guide';renderGuide();render();}
  function act(a,v){
    if(a==='assist'){if(s.phase==='running'){zoom='';$('ty-cockpit').removeAttribute('data-zoom');render();window.FighterAssist.flash(root,window.FighterAssist.typhoonTargets(s,T));}return;}
    window.FighterAssist.clear(root);
    if(a==='aircraft'){A.menu();return;}
    if(a==='course'){showCourse();return;}
    if(a==='guide'||a==='read-guide'){guideOpen(a==='read-guide'?v:undefined);return;}
    if(a==='lesson'){sidebar='lesson';render();return;}
    if(a==='audio'){audio=!audio;$('ty-audio').textContent=audio?'Funk AN':'Funk AUS';$('ty-audio').setAttribute('aria-pressed',String(audio));if(!audio)window.speechSynthesis?.cancel();else {spoken='';speak();}return;}
    if(a==='dialog-close'){$('ty-dialog').close();return;}
    if(a==='mission'){$('ty-dialog').close();choose(v);return;}
    if(a==='restart'){choose(s.mission);return;}
    if(a==='next'){const i=T.missions.findIndex(m=>m.id===s.mission);choose(T.missions[(i+1)%T.missions.length].id);return;}
    if(a==='zoom'){zoom=zoom===v?'':v;$('ty-cockpit').dataset.zoom=zoom;return;}
    if(a==='osb'){const [side,i]=v.split(':');const action=osb(side,Number(i));if(action){act(...action);}return;}
    if(a==='slew')v={left:{x:-.04},right:{x:.04},up:{y:-.04},down:{y:.04}}[v]||v;
    if(a==='pause'&&!s.paused)window.speechSynthesis?.cancel();
    T.dispatch(s,a,v);render();if(a==='start')speak();
  }
  root.addEventListener('click',e=>{const el=e.target.closest('[data-t-action]');if(el&&!el.disabled)act(el.dataset.tAction,el.dataset.tValue);});
  $('ty-guide-select').addEventListener('change',e=>{guide=e.target.value;renderGuide();});
  window.addEventListener('keydown',e=>{
    if(!A.isActive('typhoon')||$('ty-dialog').open||e.ctrlKey||e.altKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;
    if(e.code==='Escape'){act('zoom','');return;}
    if(e.target.closest('button,a')&&['Space','Enter'].includes(e.code))return;
    if(e.repeat&&!e.code.startsWith('Arrow'))return;
    const map={ArrowLeft:['slew','left'],ArrowRight:['slew','right'],ArrowUp:['slew','up'],ArrowDown:['slew','down'],Enter:['designate'],Space:['fire'],KeyP:['pause'],KeyR:['focus'],KeyU:['release']};
    if(map[e.code]){e.preventDefault();act(...map[e.code]);}
  });
  let previous=performance.now();setInterval(()=>{const now=performance.now(),dt=Math.min(.3,(now-previous)/1000);previous=now;if(A.isActive('typhoon')&&!$('ty-dialog').open){T.tick(s,dt);render();}},80);
  A.register('typhoon',{enter(){renderGuide();render();},leave(){window.FighterAssist.clear(root);if($('ty-dialog').open)$('ty-dialog').close();window.speechSynthesis?.cancel();}});
})();
