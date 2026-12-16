(function (root) {
  'use strict';
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function create() { return { time: 0, seen: [], impacts: [] }; }
  function advance(fx, s, delta) {
    if (!['running', 'complete'].includes(s.phase) || s.paused || !Number.isFinite(delta) || delta <= 0) return;
    fx.time += delta;
    for (const shot of s.shots) {
      if (shot.status !== 'hit' || !shot.impact || fx.seen.includes(shot.id)) continue;
      fx.seen.push(shot.id); fx.impacts.push({ ...shot.impact, id: shot.id, born: fx.time });
    }
    fx.impacts = fx.impacts.filter(impact => fx.time - impact.born < 6);
  }
  function project(impact, s, flight) {
    let bearing = impact.worldBearing, range = impact.range;
    if (impact.geo && s.nav) { bearing = N.bearing(s.nav.own, impact.geo); range = N.distance(s.nav.own, impact.geo) / 1852; }
    const relative = ((bearing - flight.heading) % 360 + 540) % 360 - 180;
    const elevation = Math.atan2(impact.altitude - flight.altitude, Math.max(.1, range) * 6076.12) * 180 / Math.PI;
    return { x: 200 + relative * 2.4, y: 106 + (flight.pitch - elevation) * 2,
      visible: Math.abs(relative) <= 25 && Math.abs(elevation) < 25, scale: clamp(2.4 / Math.sqrt(Math.max(.1, range)), .7, 1.5) };
  }
  function render(fx, s, flight) {
    let svg = '';
    for (const impact of fx.impacts) {
      const age = fx.time - impact.born, p = project(impact, s, flight);
      if (!p.visible || age < 0 || age >= 6) continue;
      svg += `<g data-impact="${impact.id}" transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${-flight.bank}) scale(${p.scale.toFixed(3)})">`;
      if (age < .8) {
        const radius = 2 + Math.sin(Math.min(1, age / .55) * Math.PI / 2) * 3.5;
        svg += `<g data-impact-phase="fire" opacity="${(1 - age / .8).toFixed(3)}"><ellipse cx="0" cy="0" rx="${radius.toFixed(2)}" ry="${(radius * .72).toFixed(2)}" fill="#d96b21"/><ellipse cx="-.7" cy="-.5" rx="${(radius * .63).toFixed(2)}" ry="${(radius * .47).toFixed(2)}" fill="#ffc56a"/>`;
        if (age < .18) svg += `<circle cx="-.3" cy="-.4" r="${(2.1 * (1 - age / .18)).toFixed(2)}" fill="#fff1c8"/>`;
        for (let n = 0; n < 4; n++) {
          const a = n * 1.7 + .4, distance = age * 8;
          svg += `<circle cx="${(Math.cos(a) * distance).toFixed(2)}" cy="${(Math.sin(a) * distance + age * age * 2).toFixed(2)}" r=".45" fill="#edac52"/>`;
        }
        svg += '</g>';
      }
      if (age > .12) {
        const fade = Math.min(1, (age - .12) / .4) * Math.max(0, 1 - age / 6);
        svg += `<g data-impact-phase="smoke" opacity="${(fade * .62).toFixed(3)}">`;
        for (let n = 0; n < 5; n++) {
          const t = Math.max(0, age - n * .12), x = t * .8 + Math.sin(n * 1.8) * (1 + t * .15), y = -t * (1.3 + n * .18) - n * .8;
          svg += `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(1.7 + t * .48 + n * .2).toFixed(2)}" fill="${n % 2 ? '#6d716c' : '#414740'}"/>`;
        }
        svg += '</g>';
      }
      svg += '</g>';
    }
    return svg;
  }
  const api = { create, advance, project, render };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetEffects = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
