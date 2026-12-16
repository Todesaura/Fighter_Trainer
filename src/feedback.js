(function (root) {
  'use strict';
  const H = typeof module !== 'undefined' && module.exports ? require('./engine.js') : root.HornetTrainer;
  const N = typeof module !== 'undefined' && module.exports ? require('./navigation.js') : root.HornetNavigation;
  const P = typeof module !== 'undefined' && module.exports ? require('./flight.js') : root.HornetFlight;
  const U = typeof module !== 'undefined' && module.exports ? require('./hud.js') : root.HornetHUD;
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${escape(value)}</text>`;
  const displayCache = new WeakMap();
  function updateDisplay(element, markup) {
    if (displayCache.get(element) === markup) return false;
    element.innerHTML = markup;
    displayCache.set(element, markup);
    return true;
  }
  function renderShootCue(s, x, y, size = 14) {
    // Keep the cue and its blink phase frozen while manually paused.
    const ready = H.readiness(s.paused ? { ...s, paused: false } : s);
    if (!ready.ready) return '';
    const e = H.engagement(s), blink = !!e?.insideRne;
    const opacity = blink && Math.floor(s.elapsed * 2) % 2 ? 0 : 1;
    return `<g data-shoot="${blink ? 'rne' : 'steady'}" opacity="${opacity}">${text(x, y, 'SHOOT', `text-anchor="middle" font-size="${size}"`)}</g>`;
  }
  function renderNird(s, showRange = true) {
    const e = H.engagement(s); if (!e) return '';
    const cx = 200, cy = 106, r = 40;
    const point = (range, radius) => { const a = Math.min(1.12, range / e.rmax) * 300 * Math.PI / 180; return { x: cx + Math.sin(a) * radius, y: cy - Math.cos(a) * radius }; };
    let svg = `<g data-nird="${escape(e.targetId)}"><circle class="line" cx="${cx}" cy="${cy}" r="${r}"/>`;
    const a = point(e.rmin, r), b = point(e.rne, r), sweep = (e.rne - e.rmin) / e.rmax * 300;
    svg += `<path class="line" d="M${a.x} ${a.y} A${r} ${r} 0 ${sweep > 180 ? 1 : 0} 1 ${b.x} ${b.y}" style="stroke-width:3" opacity=".35"/>`;
    for (const [key, name] of [['rmin', 'RMIN'], ['rne', 'RNE'], ['rmax', 'RMAX']]) {
      const inner = point(e[key], r - 3), outer = point(e[key], r + 5), label = point(e[key], r + 11);
      svg += `<g data-range-cue="${key}"><path class="line" d="M${inner.x} ${inner.y} ${outer.x} ${outer.y}"/>`;
      if (key === 'rne') {
        const tip = point(e.rne, r + 8), left = point(e.rne - e.rmax * .014, r + 2), right = point(e.rne + e.rmax * .014, r + 2);
        svg += `<path class="line" d="M${tip.x} ${tip.y} ${left.x} ${left.y} ${right.x} ${right.y}Z"/>`;
      }
      svg += text(label.x + (label.x < cx ? -3 : 3), label.y + 3, `${name} ${e[key].toFixed(1)}`, `text-anchor="${label.x < cx ? 'end' : 'start'}" font-size="8"`) + '</g>';
    }
    const marker = point(e.range, r), left = point(e.range - e.rmax * .025, r - 8), right = point(e.range + e.rmax * .025, r - 8);
    svg += `<path class="line" data-target-range="${e.range.toFixed(2)}" d="M${left.x} ${left.y} ${marker.x} ${marker.y} ${right.x} ${right.y}"/><circle cx="${cx + Math.sin(e.bearing * Math.PI / 180) * 18}" cy="${cy}" r="2"/>`;
    if (showRange) svg += text(200, 165, `${e.range.toFixed(1)} RNG`, 'text-anchor="middle" font-size="12"');
    if (!e.pending && !e.inRange) svg += text(200, 58, e.tooClose ? 'RMIN' : 'OUT OF RANGE', 'text-anchor="middle" font-size="11"');
    return svg + '</g>';
  }
  function renderRadarEnvelope(s) {
    const e = H.engagement(s); if (!e) return '';
    const y = range => Math.max(49, Math.min(281, (.9 - range / s.range * .78) * 320));
    let svg = `<g data-launch-zone="${escape(e.targetId)}"><path class="line" d="M274 ${y(e.rmax)}V${y(e.rmin)}"/><path class="line" d="M274 ${y(e.rne)}V${y(e.rmin)}" style="stroke-width:4" opacity=".35"/>`;
    for (const [key, name] of [['rmin', 'RMIN'], ['rne', 'RNE'], ['rmax', 'RMAX']]) svg += `<path class="line" d="M269 ${y(e[key])}h10"/>` + text(264, y(e[key]) + 3, `${name} ${e[key].toFixed(1)}`, 'text-anchor="end" font-size="8"');
    svg += `<path class="line" data-zone-range="${e.range.toFixed(2)}" d="m284 ${y(e.range)}-7-4v8Z"/>`;
    return svg + renderShootCue(s, 160, 280, 13) + '</g>';
  }
  function targetControls(s) {
    const visible = H.visibleTargets(s), selected = H.contactUnderCursor(s);
    const tracked = s.targets.find(t => t.alive && t.id === s.track) || null;
    const ready = s.radar === 'OPR' && s.rightPage === 'RADAR' && s.focus === 'right';
    const running = s.phase === 'running' && !s.paused;
    const supportRequired = s.shots.some(p => p.status === 'flying' && !p.active && p.targetId === s.track);
    let status;
    if (s.radar !== 'OPR') status = 'Zuerst RADAR auf OPR stellen.';
    else if (s.rightPage !== 'RADAR') status = 'Zuerst rechts RDR ATTK öffnen.';
    else if (s.focus !== 'right') status = 'Zuerst „Rechtes Display bedienen“ oder R drücken.';
    else if (tracked) status = `${tracked.id} wird verfolgt · STT.${supportRequired ? ' Radarunterstützung halten; Lösen lässt den Übungsschuss verfehlen.' : ' Für einen Zielwechsel zuerst die Verfolgung lösen.'}`;
    else if (!visible.length) status = 'Keine Kontakte auf dieser Skala. Radarskala vergrößern.';
    else if (selected) status = `${selected.id} markiert. Jetzt „Kontakt verfolgen“ oder Enter drücken.${selected.hostile ? '' : selected.affiliation === 'unknown' ? ' Szenarioidentifikation: ungeklärt; keine Freigabe.' : ' Szenarioidentifikation: verbündet.'}`;
    else status = 'TDC mit Pfeiltasten oder dem Steuerkreuz auf einen Kontakt bewegen. Dann TDC DEPRESS / Enter drücken.';
    return { visible, selected, tracked, ready, status, supportRequired,
      canConfirm: running && ready && !!selected && !tracked,
      canRelease: running && !!tracked,
      confirmLabel: tracked ? `${tracked.id} wird verfolgt` : selected ? `${selected.id} verfolgen` : 'Kontakt verfolgen'
    };
  }
  function shotLabel(shot) {
    if (shot.status === 'hit') return 'TREFFER BESTÄTIGT';
    if (shot.status === 'miss') return 'VERFEHLT · ERSATZ BEREIT';
    if (shot.weapon === '9M') return 'IR-SUCHER VERFOLGT';
    if (shot.weapon === '7M') return 'RADARUNTERSTÜTZUNG HALTEN';
    return shot.active ? 'PITBULL · SUCHER AKTIV' : 'RADARUNTERSTÜTZUNG';
  }
  // This is an explicitly labelled training overlay, never a simulated radar return.
  // It intentionally remains available with the aircraft radar OFF and after ARH handoff.
  function renderTraining(s) {
    if (s.nav && s.nav.pilot.phase !== 'arrived') return text(160, 25, 'NAVIGATION AKTIV', 'text-anchor="middle"') + text(160, 115, 'TREFFPUNKT PRÜFEN', 'text-anchor="middle"') + text(160, 145, 'WAFFENÜBUNG NACH ANKUNFT', 'text-anchor="middle" font-size="10"') + text(160, 205, 'VIRTUELLER PILOT', 'text-anchor="middle"') + text(160, 228, s.nav.pilot.phase === 'flying' ? 'UNTERWEGS · ZEITRAFFER' : 'WARTET AUF GEPRÜFTE ROUTE', 'text-anchor="middle" font-size="9"') + text(160, 307, 'MENU', 'text-anchor="middle"');
    const far = Math.max(...s.targets.map(t => t.rangeReference ?? H.targetGeometry(s, t).range), 1) * 1.2;
    const position = target => { const g = H.targetGeometry(s, target); return { x: 160 + g.bearing * 2.8, y: 207 - g.range / far * 145 }; };
    let svg = text(160, 19, 'LERNANSICHT', 'text-anchor="middle" font-size="13"') +
      text(160, 36, 'SPIELHILFE · KEIN RADARBILD', 'text-anchor="middle" font-size="9"') +
      `<path class="line faint" d="M22 51h276v169H22Z M160 55v160 M26 141h268" stroke-dasharray="3 5"/>` +
      `<path class="line" d="m160 193 5 13 13 5v4l-16-3-2 4-2-4-16 3v-4l13-5Z"/>` +
      text(25, 67, `RADAR ${s.radar}`, 'font-size="9"') + text(25, 213, 'EIGENES FLUGZEUG', 'font-size="7"');
    for (const target of s.targets) {
      const p = position(target), locked = s.irLock === target.id || s.track === target.id;
      svg += `<g data-training-target="${escape(target.id)}" class="${target.hostile ? '' : target.affiliation === 'unknown' ? 'unknown-contact' : 'friendly'}">`;
      if (target.alive) {
        svg += target.affiliation === 'unknown' ? `<circle class="line" cx="${p.x}" cy="${p.y}" r="6"/>` : target.hostile ? `<path class="line" d="m${p.x} ${p.y - 6} 6 6-6 6-6-6Z"/>` : `<path class="line" d="M${p.x - 6} ${p.y + 5}v-11h12v11Z"/>`;
        if (locked) svg += `<circle class="line" cx="${p.x}" cy="${p.y}" r="13"/>`;
        svg += text(p.x + 10, p.y + 3, target.id, 'font-size="9"');
      } else {
        svg += `<path class="line" d="m${p.x - 8} ${p.y - 8} 16 16m0-16-16 16"/><circle class="line" cx="${p.x}" cy="${p.y}" r="15" opacity=".4"/>` +
          text(p.x + 18, p.y + 3, `${target.id} TREFFER`, 'font-size="8"');
      }
      svg += '</g>';
    }
    for (const shot of s.shots.filter(p => p.status === 'flying')) {
      const target = s.targets.find(t => t.id === shot.targetId);
      if (!target) continue;
      const end = position(target), progress = Math.min(1, shot.age / H.WEAPONS[shot.weapon].flight);
      const x = 160 + (end.x - 160) * progress, y = 201 + (end.y - 201) * progress;
      svg += `<g data-training-missile="${shot.id}"><path class="line faint" d="M160 201 ${end.x} ${end.y}" stroke-dasharray="3 4"/><path class="line" d="m${x} ${y - 6} 4 9-4-2-4 2Z"/>` +
        text(x + 8, y + 9, shot.weapon, 'font-size="8"') + '</g>';
    }
    const envelope = H.engagement(s);
    if (envelope) svg += text(160, 49, `RNG ${envelope.range.toFixed(1)}  MIN ${envelope.rmin.toFixed(1)}  RNE ${envelope.rne.toFixed(1)}  MAX ${envelope.rmax.toFixed(1)} NM`, 'text-anchor="middle" font-size="7"') + renderShootCue(s, 160, 183, 12);
    const shots = s.shots.slice(-2);
    if (shots.length) {
      shots.forEach((shot, i) => {
        const y = 239 + i * 27, progress = Math.min(1, shot.age / H.WEAPONS[shot.weapon].flight);
        svg += text(24, y, `${shot.weapon} → ${shot.targetId}: ${shotLabel(shot)}`, 'font-size="8"') +
          `<rect x="24" y="${y + 6}" width="272" height="2" opacity=".2"/><rect x="24" y="${y + 6}" width="${272 * progress}" height="2"/>`;
      });
    } else if (s.weapon === '9M') {
      svg += text(160, 242, s.irLock ? 'IR-SUCHER: ZIEL ERFASST' : s.uncaging ? 'IR-SUCHER SUCHT …' : s.coolTime >= 2 ? 'IR-SUCHER BEREIT' : 'IR-SUCHER NICHT GEKÜHLT', 'text-anchor="middle" font-size="10"') +
        text(160, 266, s.irLock ? 'FOX TWO BEIM START' : 'C HALTEN: IR-SUCHER FREIGEBEN', 'text-anchor="middle" font-size="9"');
    } else svg += text(160, 251, 'NOCH KEIN FLUGKÖRPER GESTARTET', 'text-anchor="middle" font-size="9"');
    svg += text(160, 288, 'ZIEL- UND FLUGBAHN SCHEMATISCH', 'text-anchor="middle" font-size="7" class="faint"') + text(160, 307, 'MENU', 'text-anchor="middle"');
    return svg;
  }
  function navigationDestination(s) {
    if (!s.nav) return null;
    if (s.nav.pilot.to) return s.nav.pilot.to;
    return s.nav.kind === 'waypoint' ? s.nav.waypoints.find(p => p.id === s.nav.activeId) : s.nav.preview;
  }
  function renderHSI(s) {
    const nav = s.nav, destination = nav ? navigationDestination(s) : null, flight = U.flight(s), heading = flight.heading;
    const targetBearing = destination ? N.bearing(nav.own, destination) : heading;
    const a = P.angleDifference(targetBearing, heading) * Math.PI / 180, x = 160 + Math.sin(a) * 65, y = 144 - Math.cos(a) * 65;
    let svg = text(160, 18, 'HSI · KURS OBEN', 'text-anchor="middle" font-size="11"') + text(160, 38, `HDG ${heading.toFixed(0).padStart(3, '0')}°T`, 'text-anchor="middle" font-size="12"') + `<circle class="line" cx="160" cy="144" r="87"/><circle class="line faint" cx="160" cy="144" r="60"/>`;
    for (let degree = 0; degree < 360; degree += 30) {
      const angle = (degree - heading) * Math.PI / 180, dx = Math.sin(angle), dy = -Math.cos(angle);
      svg += `<path class="line" d="M${160 + dx * 79} ${144 + dy * 79} ${160 + dx * 86} ${144 + dy * 86}"/>`;
      const label = degree % 90 === 0 ? ['N', 'E', 'S', 'W'][degree / 90] : String(degree / 10);
      svg += text(160 + dx * 69, 148 + dy * 69, label, 'text-anchor="middle" font-size="10"');
    }
    svg += '<path class="line" d="m160 131 5 10 16 8v4l-18-3-3 7-3-7-18 3v-4l16-8Z"/>';
    if (!nav) svg += text(160, 245, 'KEIN NAVIGATIONSPUNKT GEWAEHLT', 'text-anchor="middle" font-size="8"');
    if (destination) svg += `<path class="line" d="M160 144 ${x} ${y}"/><path class="line" d="m${x} ${y - 6} 6 6-6 6-6-6Z"/>` + text(160, 245, `${nav.kind === 'waypoint' ? nav.activeId : 'TREFFPUNKT'} · BRG ${targetBearing.toFixed(0).padStart(3, '0')}°T`, 'text-anchor="middle" font-size="9"') + text(160, 265, `${(N.distance(nav.own, destination) / 1852).toFixed(2)} NM`, 'text-anchor="middle"');
    else svg += text(160, 260, 'NO POSITION', 'text-anchor="middle"');
    return svg + text(160, 286, `BANK ${flight.bank.toFixed(0)}° · ${!nav ? 'NAV' : nav.pilot.phase === 'arrived' ? 'WEITERFLUG' : nav.pilot.stage === 'turning' ? 'EINDREHEN' : 'NAVIGATION'}`, 'text-anchor="middle" font-size="9"') + text(160, 307, 'MENU', 'text-anchor="middle"');
  }
  function navigationProjection(nav, config) {
    const b = config.bounds, middle = { lat: (b.north + b.south) / 2, lon: (b.west + b.east) / 2 };
    const up = nav.orientation === 'HEADING' ? nav.pilot.heading : 0;
    const center = nav.orientation === 'HEADING' ? nav.own : middle;
    const width = N.distance({ lat: middle.lat, lon: b.west }, { lat: middle.lat, lon: b.east });
    const height = N.distance({ lat: b.south, lon: middle.lon }, { lat: b.north, lon: middle.lon });
    const scale = Math.min(556 / width, 316 / height) * .88;
    const origin = { x: 324, y: nav.orientation === 'HEADING' ? 254 : 194 };
    function project(point) {
      const d = N.distance(center, point), angle = (N.bearing(center, point) - up) * Math.PI / 180;
      return { x: origin.x + Math.sin(angle) * d * scale, y: origin.y - Math.cos(angle) * d * scale };
    }
    return { project, up, scale, origin };
  }
  function renderNavigationMap(s, config) {
    const nav = s.nav, b = config.bounds;
    const projection = navigationProjection(nav, config), xy = projection.project;
    const inside = p => { const v = xy(p); return v.x >= 46 && v.x <= 602 && v.y >= 36 && v.y <= 352; };
    let svg = '<defs><clipPath id="nav-map-clip"><rect x="46" y="36" width="556" height="316"/></clipPath></defs><rect x="0" y="0" width="640" height="410" fill="#0c1c23"/>' + text(48, 21, 'FIKTIVER ÜBUNGSSEKTOR · WGS84', 'font-size="11"') + text(600, 21, nav.orientation === 'HEADING' ? 'KURS OBEN' : 'NORD OBEN', 'font-size="11" text-anchor="end"');
    svg += '<g clip-path="url(#nav-map-clip)">';
    for (let i = 0; i <= 4; i++) {
      const lat = b.south + i * (b.north - b.south) / 4, lon = b.west + i * (b.east - b.west) / 4;
      const a = xy({ lat, lon: b.west }), z = xy({ lat, lon: b.east }), c = xy({ lat: b.south, lon }), d = xy({ lat: b.north, lon });
      svg += `<path class="nav-grid-line" d="M${a.x} ${a.y} ${z.x} ${z.y}M${c.x} ${c.y} ${d.x} ${d.y}"/>` + text(a.x + 3, a.y - 5, lat.toFixed(2) + '°', 'font-size="8"') + text(c.x + 3, c.y - 3, lon.toFixed(2) + '°', 'font-size="8"');
    }
    if (nav.kind === 'grid' || nav.format === 'GRID') {
      const corners = [{ lat: b.south, lon: b.west }, { lat: b.north, lon: b.east }, { lat: b.south, lon: b.east }, { lat: b.north, lon: b.west }].map(N.toUTM);
      const minE = Math.floor(Math.min(...corners.map(p => p.easting)) / 10000) * 10000, maxE = Math.max(...corners.map(p => p.easting));
      const minN = Math.floor(Math.min(...corners.map(p => p.northing)) / 10000) * 10000, maxN = Math.max(...corners.map(p => p.northing));
      for (let e = minE; e <= maxE; e += 10000) {
        const a = xy(N.fromUTM({ zone: 26, south: false, easting: e, northing: minN })), z = xy(N.fromUTM({ zone: 26, south: false, easting: e, northing: maxN + 10000 }));
        svg += `<path class="utm-grid-line" d="M${a.x} ${a.y} ${z.x} ${z.y}"/>` + text(z.x + 4, 51, `E ${e / 1000}k`, 'font-size="9" class="grid-label"');
      }
      for (let north = minN; north <= maxN; north += 10000) {
        const a = xy(N.fromUTM({ zone: 26, south: false, easting: minE, northing: north })), z = xy(N.fromUTM({ zone: 26, south: false, easting: maxE + 10000, northing: north }));
        svg += `<path class="utm-grid-line" d="M${a.x} ${a.y} ${z.x} ${z.y}"/>` + text(52, a.y - 4, `N ${north / 1000}k`, 'font-size="9" class="grid-label"');
      }
    }
    const own = xy(nav.own), destination = navigationDestination(s);
    if (nav.pilot.trail.length > 1) {
      const points = nav.pilot.trail.map(xy);
      svg += `<path class="nav-trail" d="M${points.map(p => `${p.x} ${p.y}`).join(' L')} L${own.x} ${own.y}"/>`;
    }
    if (destination && inside(destination)) {
      const p = xy(destination);
      svg += `<path class="nav-route" d="M${own.x} ${own.y} ${p.x} ${p.y}"/>`;
    }
    for (const marker of config.markers) {
      const p = xy(marker);
      svg += `<g class="nav-map-marker" data-nav-marker="${marker.id}" role="img" aria-label="Kartenpunkt ${marker.id}"><path class="map-marker" d="m${p.x} ${p.y - 7} 7 7-7 7-7-7Z"/>${text(p.x + 12, p.y + 4, marker.id, 'font-size="11"')}</g>`;
    }
    if (nav.preview && inside(nav.preview)) {
      const p = xy(nav.preview);
      svg += `<g class="${nav.verified ? 'map-verified' : 'map-preview'}"><circle cx="${p.x}" cy="${p.y}" r="13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="${p.x}" cy="${p.y}" r="3"/>${text(p.x + 16, p.y - 13, nav.verified ? 'GEPRÜFT' : 'EINGABE', 'font-size="10"')}</g>`;
    }
    for (const wp of nav.kind === 'waypoint' ? nav.waypoints : []) {
      const p = xy(wp);
      svg += `<circle cx="${p.x}" cy="${p.y}" r="7" fill="none" stroke="${wp.id === nav.activeId ? '#bce6a0' : '#718c8d'}" stroke-width="2"/>` + text(p.x + 11, p.y + 15, wp.id, 'font-size="10"');
    }
    svg += `<g class="nav-ownship" data-heading="${nav.pilot.heading.toFixed(2)}" transform="translate(${own.x} ${own.y}) rotate(${nav.pilot.heading - projection.up})"><path d="M0-17 4-2 17 7 17 12 4 7 3 15 8 19-8 19-3 15-4 7-17 12-17 7-4-2Z"/></g>` + text(own.x + 24, own.y + 4, 'DU', 'font-size="10"') + '</g>';
    svg += `<g transform="translate(569 65) rotate(${-projection.up})"><path d="M0-18 5-6 0-9-5-6Z" fill="#d9d4ad"/>${text(0, -23, 'N', 'text-anchor="middle" font-size="11"')}</g>`;
    if (nav.preview && !inside(nav.preview)) svg += text(324, 196, 'EINGABE AUSSERHALB DES KARTENAUSSCHNITTS', 'text-anchor="middle" font-size="13" class="outside-map"');
    return svg + text(48, 381, 'Linie: geflogener Weg · gestrichelt: Richtung zum Wegpunkt', 'font-size="9"') + text(48, 403, nav.kind === 'grid' || nav.format === 'GRID' ? 'UTM-Raster: 10 km · Eingabezelle separat in Metern angegeben' : 'Metrische Lernprojektion · kein Gelände- oder Radarbild', 'font-size="9"');
  }
  function renderBriefingContent(mission) {
    const topics = (mission.briefing || []).map(topic => `<section class="briefing-topic"><h3>${escape(topic.title)}</h3><p>${escape(topic.body)}</p></section>`).join('');
    const terms = mission.briefingTerms?.length ? `<table class="help-table briefing-terms"><caption>Reichweitenanzeigen: Begriffe verstehen</caption><tbody>${mission.briefingTerms.map(item => `<tr><th scope="row">${escape(item.term)}</th><td>${escape(item.meaning)}</td></tr>`).join('')}</tbody></table>` : '';
    const note = mission.briefingNote ? `<p class="briefing-scope"><strong>Was diese Übung tatsächlich zeigt</strong>${escape(mission.briefingNote)}</p>` : '';
    const sources = mission.briefingSources?.length ? `<p class="briefing-references">Öffentliche Referenzen: ${mission.briefingSources.map(source => `<a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">${escape(source.label)}</a>`).join(' · ')}</p>` : '';
    return `<p class="briefing-controls-note">DDI-Bildflächen sind keine Touchscreens. Drücke die zugehörigen physischen Randtasten außerhalb des Bildes.</p><div class="briefing-topics" aria-label="Grundlagen und Lernziel">${topics}</div>${terms}${note}${sources}`;
  }
  const api = { shotLabel, renderTraining, targetControls, updateDisplay, renderHSI, renderNavigationMap, navigationDestination, navigationProjection, renderBriefingContent, renderNird, renderRadarEnvelope, renderShootCue };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetFeedback = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
