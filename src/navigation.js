(function (root) {
  'use strict';
  // WGS84 / UTM: Transverse Mercator, EPSG method 9807 (Krueger series, order 4).
  // MGRS is restricted to the UTM area (80 S to 84 N); UPS is not implemented.
  const R = Math.PI / 180, A = 6378137, F = 1 / 298.257223563, K = .9996;
  const E = Math.sqrt(F * (2 - F)), n = F / (2 - F);
  const B = A / (1 + n) * (1 + n ** 2 / 4 + n ** 4 / 64);
  const alpha = [n / 2 - 2 * n ** 2 / 3 + 5 * n ** 3 / 16 + 41 * n ** 4 / 180, 13 * n ** 2 / 48 - 3 * n ** 3 / 5 + 557 * n ** 4 / 1440, 61 * n ** 3 / 240 - 103 * n ** 4 / 140, 49561 * n ** 4 / 161280];
  const beta = [n / 2 - 2 * n ** 2 / 3 + 37 * n ** 3 / 96 - n ** 4 / 360, n ** 2 / 48 + n ** 3 / 15 - 437 * n ** 4 / 1440, 17 * n ** 3 / 480 - 37 * n ** 4 / 840, 4397 * n ** 4 / 161280];
  const bands = 'CDEFGHJKLMNPQRSTUVWX', rows = 'ABCDEFGHJKLMNPQRSTUV';
  const columns = ['ABCDEFGH', 'JKLMNPQR', 'STUVWXYZ'];
  const minimumNorthing = [1100000, 2000000, 2800000, 3700000, 4600000, 5500000, 6400000, 7300000, 8200000, 9100000, 0, 800000, 1700000, 2600000, 3500000, 4400000, 5300000, 6200000, 7000000, 7900000];
  function validatePoint(p) {
    if (!p || !Number.isFinite(p.lat) || !Number.isFinite(p.lon) || Math.abs(p.lat) > 90 || Math.abs(p.lon) > 180) throw new Error('Breite muss zwischen −90 und 90, Länge zwischen −180 und 180 Grad liegen.');
    return p;
  }
  function parseAngle(input, axis, format) {
    if (!['lat', 'lon'].includes(axis) || !['DCML', 'SEC'].includes(format)) throw new Error('Unbekanntes Koordinatenformat.');
    const raw = String(input).trim().toUpperCase().replace(/,/g, '.');
    const hemispheres = raw.match(/[NSEW]/g) || [];
    if (hemispheres.length !== 1 || !(axis === 'lat' ? 'NS' : 'EW').includes(hemispheres[0])) throw new Error(axis === 'lat' ? 'Bei LAT muss genau N oder S angegeben werden.' : 'Bei LON muss genau E oder W angegeben werden.');
    const body = raw.replace(/[NSEW]/g, '').trim();
    if (/\.\./.test(body)) throw new Error('Doppelte Dezimalpunkte sind ungültig. Trenne Grad und Minuten mit einem Leerzeichen.');
    if (/[^\d\s.°º'"′″:]/u.test(body)) throw new Error('Verwende positive Gradwerte und N/S beziehungsweise E/W für die Hemisphäre.');
    const parts = body.match(/\d+(?:\.\d+)?/g) || [];
    const count = format === 'SEC' ? 3 : 2;
    if (parts.length !== count) throw new Error(format === 'SEC' ? 'SEC erwartet Grad, Minuten und Sekunden, z. B. N36 15 30.0.' : 'DCML erwartet Grad und Dezimalminuten, z. B. N36 15.500. Es sind keine Dezimalgrade.');
    if (!/^\d+$/.test(parts[0]) || (format === 'SEC' && !/^\d+$/.test(parts[1]))) throw new Error('Grad und bei SEC auch Minuten müssen ganze Zahlen sein.');
    const nums = parts.map(Number), limit = axis === 'lat' ? 90 : 180;
    if (nums.some(v => !Number.isFinite(v)) || nums[1] >= 60 || (count === 3 && nums[2] >= 60)) throw new Error('Minuten und Sekunden müssen jeweils kleiner als 60 sein.');
    const value = nums[0] + nums[1] / 60 + (count === 3 ? nums[2] / 3600 : 0);
    if (value > limit) throw new Error(`Dieser ${axis === 'lat' ? 'Breiten' : 'Längen'}wert liegt außerhalb des gültigen Bereichs.`);
    return value * ('SW'.includes(hemispheres[0]) ? -1 : 1);
  }
  function parsePosition(lat, lon, format) { return validatePoint({ lat: parseAngle(lat, 'lat', format), lon: parseAngle(lon, 'lon', format) }); }
  function formatAngle(value, axis, format) {
    if (!Number.isFinite(value) || Math.abs(value) > (axis === 'lat' ? 90 : 180) || !['DCML', 'SEC'].includes(format)) throw new Error('Ungültiger Winkel oder Format.');
    const h = axis === 'lat' ? value < 0 ? 'S' : 'N' : value < 0 ? 'W' : 'E';
    const width = axis === 'lat' ? 2 : 3;
    const units = Math.round(Math.abs(value) * (format === 'SEC' ? 36000 : 60000));
    const perDegree = format === 'SEC' ? 36000 : 60000;
    const degree = Math.floor(units / perDegree), remainder = units % perDegree;
    if (format === 'DCML') return `${h}${String(degree).padStart(width, '0')}° ${(remainder / 1000).toFixed(3).padStart(6, '0')}′`;
    const minute = Math.floor(remainder / 600), second = remainder % 600 / 10;
    return `${h}${String(degree).padStart(width, '0')}° ${String(minute).padStart(2, '0')}′ ${second.toFixed(1).padStart(4, '0')}″`;
  }
  function zoneFor(p) {
    let z = Math.min(60, Math.floor((p.lon + 180) / 6) + 1);
    if (p.lat >= 56 && p.lat < 64 && p.lon >= 3 && p.lon < 12) z = 32;
    if (p.lat >= 72 && p.lat <= 84 && p.lon >= 0 && p.lon < 42) z = p.lon < 9 ? 31 : p.lon < 21 ? 33 : p.lon < 33 ? 35 : 37;
    return z;
  }
  function toUTM(point) {
    const p = validatePoint(point);
    if (p.lat < -80 || p.lat > 84) throw new Error('GRID unterstützt hier nur den UTM-Bereich von 80°S bis 84°N. Polare UPS-Referenzen sind nicht implementiert.');
    const zone = zoneFor(p), lat = p.lat * R, dl = (p.lon - (zone * 6 - 183)) * R;
    const q = Math.asinh(Math.tan(lat)) - E * Math.atanh(E * Math.sin(lat));
    const b = Math.atan(Math.sinh(q)), eta0 = Math.atanh(Math.cos(b) * Math.sin(dl)), xi0 = Math.asin(Math.sin(b) * Math.cosh(eta0));
    let xi = xi0, eta = eta0;
    alpha.forEach((v, i) => { const j = 2 * (i + 1); xi += v * Math.sin(j * xi0) * Math.cosh(j * eta0); eta += v * Math.cos(j * xi0) * Math.sinh(j * eta0); });
    return { zone, south: p.lat < 0, easting: 500000 + K * B * eta, northing: K * B * xi + (p.lat < 0 ? 10000000 : 0) };
  }
  function fromUTM(utm) {
    const ep = (utm.easting - 500000) / (B * K), xp = (utm.northing - (utm.south ? 10000000 : 0)) / (B * K);
    let x = xp, eta = ep;
    beta.forEach((v, i) => { const j = 2 * (i + 1); x -= v * Math.sin(j * xp) * Math.cosh(j * ep); eta -= v * Math.cos(j * xp) * Math.sinh(j * ep); });
    const b = Math.asin(Math.sin(x) / Math.cosh(eta)), qp = Math.asinh(Math.tan(b));
    let q = qp;
    for (let i = 0; i < 12; i++) q = qp + E * Math.atanh(E * Math.tanh(q));
    return validatePoint({ lat: Math.atan(Math.sinh(q)) / R, lon: utm.zone * 6 - 183 + Math.asin(Math.tanh(eta) / Math.cos(b)) / R });
  }
  function toMGRS(p, precision = 4) {
    if (!Number.isInteger(precision) || precision < 1 || precision > 5) throw new Error('MGRS benötigt 1 bis 5 Stellen je Achse.');
    const u = toUTM(p), band = bands[Math.min(19, Math.floor((p.lat + 80) / 8))];
    const column = columns[(u.zone - 1) % 3][Math.floor(u.easting / 100000) - 1];
    const row = rows[(Math.floor(u.northing / 100000) + (u.zone % 2 === 0 ? 5 : 0)) % 20];
    const scale = 10 ** (5 - precision);
    const digits = v => String(Math.floor(((v % 100000) + 100000) % 100000 / scale)).padStart(precision, '0');
    return `${u.zone}${band} ${column}${row} ${digits(u.easting)} ${digits(u.northing)}`;
  }
  function parseMGRS(input) {
    const raw = String(input).trim().toUpperCase();
    if (!/^\d{1,2}[C-HJ-NP-X]\s*[A-HJ-NP-Z]{2}(?:\s*\d+){1,2}$/.test(raw)) throw new Error('GRID erwartet die vollständige MGRS-Referenz: Zone/Band, zwei Gitterbuchstaben und gleich viele Ost-/Nordwertstellen.');
    const compact = raw.replace(/\s+/g, ''), match = compact.match(/^(\d{1,2})([C-HJ-NP-X])([A-HJ-NP-Z])([A-HJ-NP-V])(\d+)$/);
    if (!match) throw new Error('Ungültige MGRS-Gitterbuchstaben. I und O werden nicht verwendet.');
    const [, z, band, col, row, digits] = match, zone = Number(z), precision = digits.length / 2;
    if (zone < 1 || zone > 60 || !Number.isInteger(precision) || precision < 1 || precision > 5) throw new Error('MGRS: Zone 1–60 und 1–5 Stellen je Achse verwenden.');
    const groups = raw.replace(/^\d{1,2}[C-HJ-NP-X]\s*[A-HJ-NP-Z]{2}/, '').trim().split(/\s+/);
    if (groups.length === 2 && groups[0].length !== groups[1].length) throw new Error('Ost- und Nordwert müssen gleich viele Stellen haben.');
    const column = columns[(zone - 1) % 3].indexOf(col);
    if (column < 0 || !rows.includes(row) || (band === 'X' && [32, 34, 36].includes(zone))) throw new Error('Diese Gitterbuchstaben passen nicht zur MGRS-Zone.');
    const scale = 10 ** (5 - precision), bi = bands.indexOf(band);
    const easting = (column + 1) * 100000 + Number(digits.slice(0, precision)) * scale + scale / 2;
    let northing = ((rows.indexOf(row) - (zone % 2 === 0 ? 5 : 0) + 20) % 20) * 100000 + Number(digits.slice(precision)) * scale + scale / 2;
    while (northing < minimumNorthing[bi]) northing += 2000000;
    const p = fromUTM({ zone, south: band < 'N', easting, northing });
    const low = bi * 8 - 80, high = bi === 19 ? 84 : low + 8, allowance = scale / 111000;
    if (p.lat < low - allowance || p.lat > high + allowance) throw new Error('Gitterquadrat und Breitenband passen nicht zusammen.');
    return { ...p, cellSize: scale, grid: `${zone}${band} ${col}${row} ${digits.slice(0, precision)} ${digits.slice(precision)}` };
  }
  function distance(a, b) {
    validatePoint(a); validatePoint(b);
    const dlat = (b.lat - a.lat) * R, dlon = (b.lon - a.lon) * R;
    const h = Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * R) * Math.cos(b.lat * R) * Math.sin(dlon / 2) ** 2;
    return 6371008.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(Math.max(0, 1 - h)));
  }
  function bearing(a, b) {
    const dl = (b.lon - a.lon) * R;
    return (Math.atan2(Math.sin(dl) * Math.cos(b.lat * R), Math.cos(a.lat * R) * Math.sin(b.lat * R) - Math.sin(a.lat * R) * Math.cos(b.lat * R) * Math.cos(dl)) / R + 360) % 360;
  }
  const api = { parseAngle, parsePosition, formatAngle, toUTM, fromUTM, toMGRS, parseMGRS, distance, bearing, validatePoint };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HornetNavigation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
