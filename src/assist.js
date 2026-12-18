(function(root){
  'use strict';
  const active=new WeakMap();
  const button=(action,value)=>`[data-t-action="${action}"]${value===undefined?'':`[data-t-value="${value}"]`}`;
  const bezel=(side,index)=>button('osb',side+':'+index);
  function page(s,side,name,field,open=false){
    if(s.menus[side])return [bezel(side,['ATTK','MAP','STORES','DASS','ENG','FUEL','NAV'].indexOf(name))];
    const selected=s.formatSelections?.[side];
    if(s.pages[side]!==name||open&&!(selected?.page===name&&selected.step===s.step))return [bezel(side,0)];
    return ['#ty-screen-'+side+(field?' '+field:'')];
  }
  function typhoonTargets(s,T){
    if(s.phase!=='running')return [];
    const p=T.mission(s).steps[s.step];if(!p)return [];
    const id=p.id.replace(/-again$/,'');
    if(id.startsWith('weapon-'))return [button(id==='weapon-GUN'?'weapon':['ASRAAM','IRIS-T','AIM-9M'].includes(id.slice(7))?'sr':'ml',id==='weapon-GUN'?'GUN':undefined)];
    const attack=field=>page(s,'L','ATTK',field);
    const cursor=()=>s.pages.L!=='ATTK'||s.menus.L?attack():s.focus!=='L'?[button('focus')]:['#ty-screen-L [data-target="A"]','.ty-arrows'];
    const ranges=index=>s.pages.L!=='ATTK'||s.menus.L?attack():[bezel('L',index)];
    const map={
      stores:()=>page(s,'R','STORES','[data-assist-field="stores-stock"]',true),
      'cool-on':()=>[button('cool')], 'cool-ready':()=>[button('cool'),'#ty-warning'],
      'hmd-on':()=>[button('hmd')],
      'ir-check':()=>!s.coolOn?[button('cool')]:!s.hmd&&s.lock!=='A'?[button('hmd')]:['#ty-hud [data-assist-field="ir-lock"]',...attack('[data-target="A"]')],
      mass:()=>[button('mass','LIVE')],live:()=>[button('live')],arm:()=>[button('arm')],
      ready:()=>!s.weaponLive?[button('live')]:s.mass!=='LIVE'?[button('mass','LIVE')]:!s.hotasArm?[button('arm')]:['#ty-warning','#ty-hud [data-assist-field="weapon-ready"]'],
      launch:()=>[button('fire')],hit:()=>['#ty-hud [data-assist-field="shot-status"]',...attack('[data-target="A"]')],
      'radar-on':()=>[button('radar')],xmit:()=>[button('xmit')],iff:()=>[button('iff')],
      focus:()=>s.pages.L!=='ATTK'||s.menus.L?attack():[button('focus')],
      cursor,track:()=>s.pages.L!=='ATTK'||s.menus.L?attack():s.focus!=='L'?[button('focus')]:[button('designate')],
      'dl-on':()=>[button('dl')],'dl-read':()=>['#ty-hud [data-target="A"]',...attack('[data-target="A"]')],
      range80:()=>ranges(1),elevation:()=>ranges(2),
      pirate:()=>[button('pirate')],'pirate-read':()=>attack('[data-target="A"]'),
      'acm-mode':()=>[button('acm','HUD')],'acm-track':()=>attack('[data-assist-field="radar-status"]'),
      'dass-on':()=>[button('dass')],'dass-page':()=>page(s,'R','DASS',undefined,true),'dass-read':()=>page(s,'R','DASS','[data-assist-field="dass-emitter"]'),
      program:()=>[button('program')],dispense:()=>[button('dispense')],stock:()=>page(s,'R','DASS','[data-assist-field="cm-stock"]'),emerg:()=>[button('emerg')],
      range20:()=>ranges(1),'range-read':()=>attack('[data-assist-field="radar-range"]'),range40:()=>ranges(1),release:()=>[button('release')],
      declutter:()=>[button(s.hud?'dcl':'hud')],'declutter-read':()=>['#ty-hud'],restore:()=>[button('dcl')],
      'dl-off':()=>[button('dl')],'local-read':()=>attack('[data-assist-field="radar-status"]'),'amraam-read':()=>page(s,'R','STORES','[data-assist-field="store-AIM-120C"]')
    };
    return map[id]?.()||[];
  }
  function clear(container){
    const previous=active.get(container);if(!previous)return;
    clearTimeout(previous.timer);previous.elements.forEach(el=>el.classList.remove('assist-flash'));active.delete(container);
  }
  function flash(container,selectors){
    clear(container);
    const elements=[...new Set(selectors.flatMap(selector=>[...container.querySelectorAll(selector)]))];
    if(!elements.length)return;
    elements.forEach(el=>{void el.getBoundingClientRect();el.classList.add('assist-flash');});
    elements[0].scrollIntoView?.({block:'nearest',inline:'nearest',behavior:'instant'});
    active.set(container,{elements,timer:setTimeout(()=>clear(container),1600)});
  }
  const api={typhoonTargets,flash,clear};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FighterAssist=api;
})(typeof window!=='undefined'?window:globalThis);
