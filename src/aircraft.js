(function () {
  'use strict';
  const registry = new Map();
  const selector = document.getElementById('aircraft-select');
  const roots = {hornet:document.getElementById('hornet-app'),typhoon:document.getElementById('typhoon-app')};
  let current = null;
  function choose(id) {
    if (!registry.has(id)) return;
    if (current) registry.get(current).leave();
    for (const [key,element] of Object.entries(roots)) element.hidden=key!==id;
    selector.hidden=true; current=id;
    document.body.dataset.aircraft=id;
    registry.get(id).enter();
    window.dispatchEvent(new Event('resize'));
  }
  function menu() {
    if(current)registry.get(current).leave();
    current=null;document.body.dataset.aircraft='selection';
    for(const element of Object.values(roots))element.hidden=true;
    selector.hidden=false;
    selector.querySelector('button').focus({preventScroll:true});
  }
  selector.addEventListener('click',e=>{const b=e.target.closest('[data-aircraft]');if(b)choose(b.dataset.aircraft);});
  document.querySelectorAll('[data-aircraft-menu]').forEach(b=>b.addEventListener('click',menu));
  window.FighterAircraft={register:(id,api)=>registry.set(id,api),choose,menu,isActive:id=>current===id};
})();
