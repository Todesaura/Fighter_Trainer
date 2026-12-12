(function (root) {
  'use strict';
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const radians = Math.PI / 180;
  const wrap = degrees => (degrees % 360 + 360) % 360;
  const angleDifference = (to, from) => (wrap(to - from) + 540) % 360 - 180;
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  function forward(point, heading, distance) {
    const lat = point.lat * radians, lon = point.lon * radians, a = distance / 6371008.8, h = heading * radians;
    const p = Math.asin(Math.sin(lat) * Math.cos(a) + Math.cos(lat) * Math.sin(a) * Math.cos(h));
    const l = lon + Math.atan2(Math.sin(h) * Math.sin(a) * Math.cos(lat), Math.cos(a) - Math.sin(lat) * Math.sin(p));
    return { lat: p / radians, lon: ((l / radians + 540) % 360) - 180 };
  }
  function create(heading = 90) {
    return { phase: 'holding', heading: wrap(heading), bank: 0, speedKnots: 350, timeScale: 12, elapsed: 0, simElapsed: 0,
      from: null, to: null, arrivalPoint: null, captureRadius: 150, turnRate: 0, stage: 'waiting', trail: [], trailClock: 0 };
  }
  function start(nav, destination) {
    const p = nav.pilot;
    p.from = { ...nav.own }; p.to = { lat: destination.lat, lon: destination.lon };
    p.phase = 'flying'; p.stage = 'turning'; p.elapsed = 0; p.simElapsed = 0; p.bank = 0;
    p.trail = [{ ...nav.own }]; p.trailClock = 0; p.arrivalPoint = null;
    nav.orientation = 'HEADING';
  }
  // Deliberately limited level-flight model: no wind, sideslip, pitch or F/A-18 FCS.
  // Bank produces a bounded heading rate; translation always follows that heading.
  function advance(nav, delta) {
    const p = nav.pilot;
    if (!['flying', 'arrived'].includes(p.phase) || !Number.isFinite(delta) || delta <= 0) return false;
    let remaining = delta, arrived = false;
    while (remaining > 1e-9) {
      const step = Math.min(remaining, .02), scale = p.phase === 'flying' ? p.timeScale : 2;
      remaining -= step;
      const dt = step * scale, speed = p.speedKnots * 1852 / 3600;
      p.elapsed += step; p.simElapsed += dt;
      const error = p.phase === 'flying' ? angleDifference(N.bearing(nav.own, p.to), p.heading) : 0;
      const desiredBank = p.phase === 'flying' ? clamp(error * .8 - p.turnRate * 2.5, -24, 24) : 0;
      p.bank += clamp(desiredBank - p.bank, -6 * dt, 6 * dt);
      const oldHeading = p.heading;
      p.turnRate = 9.80665 * Math.tan(p.bank * radians) / speed / radians;
      p.heading = wrap(p.heading + p.turnRate * dt);
      const middleHeading = wrap(oldHeading + angleDifference(p.heading, oldHeading) / 2);
      nav.own = forward(nav.own, middleHeading, speed * dt);
      if (p.phase === 'flying') {
        p.stage = Math.abs(error) > 4 || Math.abs(p.bank) > 4 ? 'turning' : 'cruise';
        if (N.distance(nav.own, p.to) <= p.captureRadius) {
          p.phase = 'arrived'; p.stage = 'continuing'; p.arrivalPoint = { ...nav.own }; arrived = true;
        }
      } else p.stage = 'continuing';
      p.trailClock += dt;
      if (p.trailClock >= 2) { p.trail.push({ ...nav.own }); p.trailClock = 0; if (p.trail.length > 500) p.trail.shift(); }
    }
    return arrived;
  }
  const api = { wrap, angleDifference, forward, create, start, advance };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetFlight = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
