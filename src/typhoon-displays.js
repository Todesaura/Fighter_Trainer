(function(root){
  'use strict';
  const T=typeof module!=='undefined'&&module.exports?require('./typhoon-engine.js'):root.TyphoonTrainer;
  const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text=(x,y,t,cls='')=>`<text x="${x}" y="${y}" ${cls}>${esc(t)}</text>`;
  const line=(x,y,a,b)=>`<path d="M${x} ${y}L${a} ${b}" fill="none"/>`;
  function symbol(x,y,label,kind='unknown',dashed=false,locked=false){const color={hostile:'#ff8a75',friend:'#7ce7ac',unknown:'#e6bc68',ir:'#b7e5df'}[kind];return `<g stroke="${color}" fill="none" ${dashed?'stroke-dasharray="3 3"':''}>${kind==='friend'?`<circle cx="${x}" cy="${y}" r="7"/>`:`<path d="M${x} ${y-8}l8 8-8 8-8-8Z"/>`}${locked?`<rect x="${x-13}" y="${y-13}" width="26" height="26"/>`:''}${line(x,y-8,x,y-19)}</g>${text(x+12,y+4,label,`fill="${color}" stroke="none"`)}`;}
  function map(s){return `<g stroke="#29433e" stroke-width="1" fill="none"><path d="M25 280Q140 160 60 40M30 70L290 230M10 210L280 80M80 10L160 290"/><path d="M50 10Q170 130 300 180" stroke="#344b65" stroke-width="8"/></g><g stroke="#538174" fill="none"><circle cx="160" cy="160" r="100"/><path d="M160 35v250M35 160h250"/></g>${text(145,42,s.north?'N':'HDG')}${[[.25,.25,5],[.7,.35,6],[.5,.75,1]].map(([x,y,n])=>symbol(x*260+30,y*240+40,String(n),s.stp===n?'friend':'unknown')).join('')}`;}
  function screen(s,side){
    const page=s.pages[side],g=T.picture(s),w=T.weapons[s.weapon];
    let markup=text(15,20,s.menus[side]?'FORMAT MENU':page)+text(200,20,side+' / '+(s.focus===side?'CURSOR':'MONITOR'));
    if(s.menus[side])return markup+text(35,100,'FORMAT VIA BEZEL')+text(35,135,'RANDTASTE WÄHLEN');
    if(!s.battery&&!s.gen)return text(60,160,'NO ELECTRICAL POWER');
    if(page==='ATTK'){
      markup+=`<g stroke="#29443d" fill="none"><path d="M30 40H290V280H30Z M30 100H290 M30 160H290 M30 220H290 M95 40V280 M160 40V280 M225 40V280"/></g>${text(23,307,'−60°')}${text(140,307,'OWN')}${text(265,307,'+60°')}${text(240,42,s.range+' NM','data-assist-field="radar-range"')}${text(35,62,'EL '+s.elevation+'°')}${text(35,80,`${10+s.elevation*1.5}–${30+s.elevation*1.5} KFT`)}${text(38,278,s.radar&&s.xmit?'RADAR '+(s.lock?'STT':s.acm!=='OFF'?'ACM '+s.acm:'TWS'):'RADAR SILENT','data-assist-field="radar-status"')}`;
      if(g.known&&g.ranged&&g.x>=0&&g.x<=1&&g.y>=0&&g.y<=1)markup+='<g data-target="A" data-sensor="'+g.source+'">'+symbol(30+g.x*260,40+g.y*240,'A '+g.source,g.ir?'ir':s.iff||s.dl?'hostile':'unknown',!g.radar,s.lock==='A'||g.ir)+'</g>';
      if(!g.radar&&(g.ir||g.visual))markup+=text(35,97,'HMD / IR - TRAIN RANGE','font-size="9"');
      if(s.dl||s.radar&&s.xmit){markup+=symbol(90,180,'F','friend',s.dl&&!s.radar);markup+=symbol(235,130,'U','unknown',s.dl&&!s.radar);}
      if(g.pirate&&!g.ranged)markup+='<g data-target="A" data-sensor="IRST ANGLE">'+symbol(30+g.x*260,115,'A IRST / RANGE -','ir',true)+'</g>';
      if(s.lock)markup+=text(45,245,`A ${g.range.toFixed(1)} NM / ${(g.alt/1000).toFixed(0)} KFT`);
      if(s.shot){const f=Math.min(1,s.shot.age/s.shot.duration);markup+='<g data-weapon-target="'+s.shot.targetId+'">'+symbol(160+(30+g.x*260-160)*f,280+(40+g.y*240-280)*f,'M → '+s.shot.targetId,'ir',true)+'</g>';}
    }else if(page==='MAP'){
      markup+=`<g transform="rotate(${s.north?0:-s.heading},160,160)">${map(s)}</g><g transform="rotate(${s.north?s.heading:0},160,160)"><path d="M160 148l7 20-7-4-7 4Z" fill="#93e6b3"/></g>${text(25,301,`STP ${s.stp} / ${s.mapRange} NM / ${s.north?'N-UP':'HDG-UP'}`)}`;
      const p=T.mapTarget(s);if(p&&p.onScale)markup+='<g data-target="A" data-sensor="'+p.source+'">'+symbol(p.x,p.y,'A',p.ir?'ir':'hostile',!p.radar,s.lock==='A'||p.ir)+'</g>';else if(p)markup+=text(40,70,'A OUTSIDE MAP RANGE','font-size="10"');else if(g.pirate)markup+=text(40,70,'A IRST / BEARING ONLY','font-size="10"');
    }else if(page==='STORES'){
      markup+=`<path d="M160 55l16 75 55 65v15l-64-23-7 62-7-62-64 23v-15l55-65Z" fill="#172f2a" stroke="#5d9a83"/>`;
      markup+='<g data-assist-field="stores-stock">';
      Object.entries(s.stocks).filter(([name])=>T.weapons[name].type!=='LGB').forEach(([name,n],i)=>{markup+='<g data-assist-field="store-'+name+'">'+text(22,58+i*26,`${name===s.weapon?'>':' '} ${name}`,`fill="${name===s.weapon?'#d8dc9c':'#88cda6'}"`)+text(269,58+i*26,n)+'</g>';});markup+='</g>';markup+=text(25,290,`MASS ${s.mass} / ${s.weaponLive?'LIVE':'TRAIN'} / ${s.hotasArm?'ARM':'SAFE'}`);
    }else if(page==='DASS'){
      markup+=`<g fill="none" stroke="#3e6556"><circle cx="160" cy="160" r="110"/><circle cx="160" cy="160" r="65"/>${line(160,42,160,278)}${line(42,160,278,160)}</g><path d="M160 147l7 23-7-5-7 5Z" fill="#a7e9bc"/>`;
      if(s.dass)markup+='<g data-assist-field="dass-emitter">'+symbol(230,225,'SA-6','hostile')+'</g>'+symbol(115,74,'AIR','unknown');else markup+=text(100,130,'DASS OFF');
      markup+=text(30,290,`C ${s.chaff}  F ${s.flares}  TRAIN P${s.program}`,'data-assist-field="cm-stock"')+text(45,48,'PRIORITY / NOT RANGE');
    }else if(page==='ENG'){
      const on=s.engineL||s.engineR;markup+=text(38,65,'ENGINE   L     R')+text(38,102,`RPM %   ${s.engineL?'64':'00'}    ${s.engineR?'64':'00'}`)+text(38,138,`TEMP C  ${s.engineL?'480':'020'}   ${s.engineR?'480':'020'}`)+text(38,174,`APU      ${s.apu}`)+text(38,210,s.ins?'INS ALIGNED':s.timeSet?`INS ALIGN ${Math.max(0,8-s.align).toFixed(0)} S`:'INS: SET SYS TIME')+text(38,248,on?'TRAINING VALUES':'ENGINES STOPPED');
    }else if(page==='FUEL'){
      const total=5200-s.time*.12;markup+=text(35,70,`TOTAL  ${total.toFixed(0)} KG`)+text(35,110,`FWD    ${(total*.52).toFixed(0)} KG`)+text(35,150,`AFT    ${(total*.48).toFixed(0)} KG`)+text(35,190,`BINGO  ${s.bingo} KG`)+text(35,238,'SYNTHETIC TANK DATA');
    }else if(page==='NAV'){
      markup+=text(25,65,`STP ${s.stp}  BRG ${String(Math.round(s.desiredHeading)).padStart(3,'0')}`)+text(25,102,`TAC ${s.tacan||'—'} ${s.tacan==='67X'?'TST / 21 NM':'NO SIGNAL'}`)+text(25,140,`ILS ${s.ils==='11030'?'110.30 / TST':'NO SIGNAL'}`)+text(25,176,`QNH ${s.qnh} HPA`)+text(25,212,`COM1 ${s.com1}`)+text(25,246,`COM2 ${s.com2}`);
      if(s.ils==='11030')markup+=`<g transform="translate(230,155)" stroke="#c5de96" fill="none"><path d="M-30 0H30M0-30V30"/><circle cx="${Math.sin(s.time/6)*10}" cy="${Math.cos(s.time/7)*8}" r="6"/></g>`;
    }
    if(s.focus===side)markup+=`<g stroke="#f1da7b" fill="none"><path d="M${30+s.cursor.x*260-10} ${40+s.cursor.y*240-5}v10m20-10v10"/></g>`;
    if(w&&s.weapon&&side==='L')markup+=text(220,65,s.weapon,'font-size="10"');
    return markup;
  }
  function hud(s){
    if(!s.hud||!s.battery&&!s.gen)return '';
    const head=String(Math.round(s.heading)).padStart(3,'0'),w=T.weapons[s.weapon],r=T.target(s).range;
    let h=`<g class="ty-hud-lines"><path d="M205 40h90M250 32v16M175 110h55m40 0h55M230 110v-7m40 7v-7 M230 145h40M230 80h40"/><circle cx="250" cy="129" r="7"/><path d="M233 129h10m14 0h10m-17-17v10"/></g>${text(235,26,head)}${text(80,92,s.airborne?'350':'000')}${text(356,92,s.airborne?'20000':'00000')}${text(348,111,'BARO')}${text(350,150,'RA '+(s.airborne?'18000':'0'))}${text(88,112,s.airborne?'M 0.72':'M 0.00')}${text(87,148,'1.0 G')}${text(207,227,`${s.mode} ${s.weapon||'—'}`)}`;
    if(!s.declutter)h+=text(80,185,'GS '+(s.airborne?'410':'0'))+text(315,185,`STP ${s.stp} / 21 NM`)+text(312,204,`GPWS ${s.gpws} FT`)+text(80,204,'BULL 179 / 35');
    const p=T.picture(s);
    if(p.known){const off=Math.abs(p.rel)>25,x=off?(p.rel<0?55:445):250+p.rel*7;
      h+='<g data-target="A" data-sensor="'+p.source+'">'+(off?text(x,97,(p.rel<0?'← ':'→ ')+Math.round(Math.abs(p.rel))+'°'):symbol(x,97,'A',p.ir?'ir':'hostile',!p.radar,s.lock==='A'||p.ir))+text(160,58,'A / '+p.source,'font-size="11"')+'</g>';
      if(p.ir)h+=text(213,72,'IR LOCK','data-assist-field="ir-lock"');if(p.visual&&!p.ir)h+=text(165,73,'HMD CUE - NO IR LOCK','font-size="10"');
    }
    if((s.lock||s.irLock)&&w&&['ARH','IR'].includes(w.type)){h+=`<path d="M415 58v130m-5-110h10m-10 70h10" fill="none"/><rect x="410" y="102" width="10" height="35" fill="#9fe7a5" fill-opacity=".25"/>${text(430,99,'RNE')}${text(429,157,r.toFixed(0))}${text(211,173,T.ready(s)?'INHIBIT':'SHOOT','data-assist-field="weapon-ready"')}${text(420,181,'TRAIN')}`;}
    if(s.mode==='AS'){const win=T.releaseWindow(s);h+=`<path d="M250 55v140M235 ${win?160:120}h30M235 160h30" fill="none"/>${text(210,58,'L1688')}${text(210,177,win?'RELEASE':'ALIGN')}`;}
    if(s.weapon==='GUN')h+=`<circle cx="250" cy="97" r="19" fill="none"/>${text(210,172,T.ready(s)?'INHIBIT':'SHOOT','data-assist-field="weapon-ready"')}`;
    if(s.shot)h+=text(155,248,`A / ${s.shot.active?'TTG '+Math.max(0,Math.ceil(s.shot.duration-s.shot.age)):'ACT '+Math.max(0,Math.ceil(3-s.shot.age))} / ${s.shot.weapon}`,'data-assist-field="shot-status"');
    return h;
  }
  function lessonStep(s) {
    const m=T.mission(s),p=m.steps[s.step];if(!p)return '';
    const enabled=!s.paused&&(!p.confirm||p.check(s));
    return `<article data-lesson-step="${esc(p.id)}"><p class="eyebrow">AUFTRAG / SCHRITT ${s.step+1} VON ${m.steps.length}</p><progress max="${m.steps.length}" value="${s.step}"></progress><h2>${esc(p.title)}</h2><p class="ty-instruction">${esc(p.instruction)}</p>${p.confirm?`<button type="button" class="ty-primary" data-t-action="continue" ${enabled?'':'disabled'}>Geprüft – weiter</button>`:''}<button type="button" data-t-action="read-guide" data-t-value="${esc(p.guide)}">System genauer erklären</button></article>`;
  }
  const api={screen,hud,lessonStep};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.TyphoonDisplays=api;
})(typeof window!=='undefined'?window:globalThis);
