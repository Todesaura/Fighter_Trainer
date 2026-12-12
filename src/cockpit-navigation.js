(function (root) {
  'use strict';
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const F = typeof module !== 'undefined' && module.exports ? require('./feedback.js') : root.HornetFeedback;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${escape(value)}</text>`;
  const heading = value => String((Math.round(value) + 360) % 360).padStart(3, '0');
  function command(s, side, number) {
    if (!s.nav) return null;
    const nav = s.nav, page = s[side + 'Page'];
    const editing = nav.pilot.phase === 'holding';
    const c = (label, action, value, guide, enabled = true) => ({ label, action, value, guide, enabled: enabled && s.phase === 'running' && !s.paused });
    if (number === 18) return c('MENU', 'page', { side, page: 'MENU' });
    if (page === 'MENU' && number === 9) return c('NAV DATA', 'page', { side, page: 'NAVDATA' }, 'navEntry');
    if (page === 'MENU' && number === 10 && side === 'left') return c('HSI', 'page', { side, page: 'HSI' }, 'navMap');
    if (page === 'HSI') {
      if (number === 6) return c('DATA', 'page', { side: 'right', page: 'NAVDATA' }, 'navEntry');
      if (number === 7) return c('N-UP', 'nav-orientation', 'NORTH', 'navMap');
      if (number === 8) return c('H-UP', 'nav-orientation', 'HEADING', 'navMap');
      if (number >= 11 && number <= 13 && nav.kind === 'read') return c(['ALPHA', 'BRAVO', 'CHARLIE'][number - 11], 'nav-marker', ['ALPHA', 'BRAVO', 'CHARLIE'][number - 11], 'navMap', editing);
    }
    if (page === 'NAVDATA') {
      if (number >= 6 && number <= 8) return c(['DCML', 'SEC', 'GRID'][number - 6], 'nav-format', ['DCML', 'SEC', 'GRID'][number - 6], 'navEntry', editing && nav.kind !== 'read');
      if (number === 10) return c('TRAIN', 'page', { side, page: 'TRAINING' }, '', nav.pilot.phase === 'arrived');
      if (number === 1 && nav.kind === 'read') return c('LAT', 'nav-read', 'LAT', 'navRead', editing);
      if (number === 2 && nav.kind === 'read') return c('LON', 'nav-read', 'LON', 'navRead', editing);
      if (number === 3 && nav.kind === 'waypoint') return c('WPT1', 'nav-select', 'WYPT 1', 'navWaypoint', editing);
      if (number === 4 && nav.kind === 'waypoint') return c('WPT2', 'nav-select', 'WYPT 2', 'navWaypoint', editing && nav.waypoints.length > 1);
      if (number === 11 && nav.kind !== 'read') return c('ENTER', 'nav-parse', undefined, 'navEntry', editing);
      if (number === 12) return c('CHECK', 'nav-verify', undefined, 'navMap', editing && !!nav.preview);
      if (number === 13 && nav.kind === 'waypoint') return c('SAVE', 'nav-save', undefined, 'navWaypoint', editing && nav.verified);
      if (number === 14 && nav.kind === 'waypoint') return c('REVIEW', 'nav-review', undefined, 'navWaypoint', editing && nav.verified && nav.activeId === 'WYPT 2');
    }
    if (['HSI', 'NAVDATA'].includes(page) && number === 15) {
      const missing = s.nav.kind === 'read' ? !nav.met.navRead : s.nav.kind === 'formats' ? !nav.met.navCompare : s.nav.kind === 'waypoint' ? !nav.met.navReview : !nav.met.navGrid;
      return c('FLY', 'nav-fly', undefined, 'navFly', editing && nav.verified && !missing);
    }
    return null;
  }
  function labels(s, side) {
    let svg = '';
    for (let number = 1; number <= 20; number++) {
      const c = command(s, side, number); if (!c) continue;
      let x, y, anchor = 'middle', width = 46, height = 22;
      if (number <= 5) { x = 5; y = 266 - (number - 1) * 51; anchor = 'start'; }
      else if (number <= 10) { x = 58 + (number - 6) * 51; y = 20; }
      else if (number <= 15) { x = 315; y = 62 + (number - 11) * 51; anchor = 'end'; }
      else { x = 262 - (number - 16) * 51; y = 307; }
      const left = anchor === 'start' ? x : anchor === 'end' ? x - width : x - width / 2;
      svg += `<g data-cockpit-osb="${number}" data-cockpit-side="${side}" role="button" tabindex="${c.enabled ? 0 : -1}" aria-disabled="${!c.enabled}" aria-label="${escape(c.label)}" class="nav-display-command ${c.enabled ? '' : 'nav-command-disabled'}"><rect x="${left}" y="${y - 15}" width="${width}" height="${height}" fill="transparent"/>${text(x, y, c.label, `text-anchor="${anchor}" font-size="9"`)}</g>`;
    }
    return svg;
  }
  function map(s, config, side = 'left') {
    const nav = s.nav, dest = F.navigationDestination(s);
    return text(160, 40, `HSI  ${nav.orientation === 'HEADING' ? 'H-UP' : 'N-UP'}  HDG ${heading(nav.pilot.heading)}°T`, 'text-anchor="middle" font-size="10"') +
      `<svg class="ddi-nav-map" x="46" y="53" width="224" height="181" viewBox="46 36 556 316" overflow="hidden">${F.renderNavigationMap(s, config).replaceAll('font-size="8"', 'font-size="16"').replaceAll('font-size="10"', 'font-size="18"').replaceAll('font-size="11"', 'font-size="18"')}</svg>` +
      text(160, 249, `BANK ${nav.pilot.bank.toFixed(0)}°  ${nav.pilot.phase === 'flying' ? '12×' : nav.pilot.phase === 'arrived' ? '2×' : 'HOLD'}`, 'text-anchor="middle" font-size="10"') +
      text(160, 270, dest ? `BRG ${heading(N.bearing(nav.own, dest))}°T  ${(N.distance(nav.own, dest) / 1852).toFixed(1)} NM` : 'TREFFPUNKT AUSWÄHLEN', 'text-anchor="middle" font-size="10"') +
      text(160, 288, 'BLAU: FLUGSPUR · GRÜN: ZIELRICHTUNG', 'text-anchor="middle" font-size="7"') + labels(s, side);
  }
  function coordinates(p, format, y) {
    if (!p) return text(160, y, 'NO POSITION · UFC EINGABE', 'text-anchor="middle" font-size="9"');
    if (format === 'GRID') return text(160, y, N.toMGRS(p, 4), 'text-anchor="middle" font-size="10"');
    return text(160, y, N.formatAngle(p.lat, 'lat', format), 'text-anchor="middle" font-size="11"') + text(160, y + 18, N.formatAngle(p.lon, 'lon', format), 'text-anchor="middle" font-size="11"');
  }
  function data(s, config, side = 'right') {
    const nav = s.nav, dest = F.navigationDestination(s);
    let svg = text(160, 43, 'HSI DATA · LERNMODELL', 'text-anchor="middle" font-size="11"') + text(160, 65, 'TREFFPUNKTNACHRICHT · WGS84', 'text-anchor="middle" font-size="8"') + coordinates(config.point, config.inputFormat, 84);
    if (nav.pilot.phase === 'holding') {
      svg += text(160, 124, nav.kind === 'read' ? nav.met.navRead ? 'RICHTIG: N/S IST LAT' : 'WAS BESCHREIBT NORD/SÜD?' : `POSN / ${nav.format}`, 'text-anchor="middle" font-size="10"') +
        (nav.kind === 'read' ? text(160, 140, nav.met.navRead ? 'NÄCHSTER SCHRITT: KARTE LINKS' : 'HIER ANTWORTEN: LAT ODER LON', 'text-anchor="middle" font-size="8"') : '') +
        (nav.kind === 'read' && !nav.preview ? text(160, 164, 'KEINE TEXTEINGABE NÖTIG', 'text-anchor="middle" font-size="8"') : coordinates(nav.preview, nav.format, 158)) +
        text(160, 197, nav.kind === 'waypoint' ? `AKTIV: ${nav.activeId}` : nav.selectedMarker ? `KARTENPUNKT ${nav.selectedMarker}` : nav.kind === 'read' ? 'LAT / LON: LINKER DISPLAYRAND' : 'EINGABE IM UFC', 'text-anchor="middle" font-size="9"') +
        text(160, 219, nav.verified ? 'POSITION GEPRÜFT ✓' : 'POSITION NOCH NICHT GEPRÜFT', 'text-anchor="middle" font-size="8"') +
        text(160, 240, nav.kind === 'waypoint' ? `WPT2: ${nav.waypoints.length > 1 ? 'GESPEICHERT' : 'NICHT GESPEICHERT'}` : nav.kind === 'formats' ? `FORMATVERGLEICH ${nav.met.navCompare ? '✓' : 'NOCH OFFEN'}` : '', 'text-anchor="middle" font-size="8"');
    } else {
      svg += text(160, 145, nav.pilot.phase === 'arrived' ? 'TREFFPUNKT PASSIERT' : 'VIRTUELLER PILOT', 'text-anchor="middle" font-size="12"') + text(160, 173, `HDG ${heading(nav.pilot.heading)}°T`, 'text-anchor="middle" font-size="20"') + text(160, 199, `BANK ${nav.pilot.bank.toFixed(0)}°`, 'text-anchor="middle" font-size="13"') + text(160, 224, nav.pilot.stage === 'turning' ? 'EINDREHEN' : 'WEITERFLUG', 'text-anchor="middle" font-size="11"');
    }
    if (dest) svg += text(160, 277, `${(N.distance(nav.own, dest) / 1852).toFixed(2)} NM / ${heading(N.bearing(nav.own, dest))}°T`, 'text-anchor="middle" font-size="10"');
    return svg + labels(s, side);
  }
  const api = { command, map, data };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetCockpitNavigation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
