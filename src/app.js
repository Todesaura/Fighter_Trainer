(function () {
  'use strict';
  const H = window.HornetTrainer;
  const F = window.HornetFeedback;
  const N = window.HornetNavigation;
  const C = window.HornetCockpitNavigation;
  const $ = id => document.getElementById(id);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
  const storageKey = 'hornet-trainer-progress-v1';
  let progress = {};
  let storageAvailable = true;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    for (const m of H.MISSIONS) {
      const r = saved?.[m.id];
      if (r?.complete === true && Number.isFinite(r.score) && r.score >= 0 && r.score <= 100) progress[m.id] = r;
    }
  } catch { storageAvailable = false; }
  let s = H.createState('m1');
  let lastTasks = '', lastNotice = '', lastEvent = 0, hintText = '', hintUntil = 0;
  let zoom = null, modalType = '', pausedForModal = false, hintTimer = null, toastTimer = null, completionShown = false, completionDue = null;
  let audioEnabled = true, audioContext = null, seekerOsc = null, seekerGain = null;
  let radioEnabled = true;
  let explanationSignature = '';
  let activeUfcField = 'nav-lat';

  function setScreen(id, markup) {
    // Keep interactive SVG nodes and their focus alive between actual state changes.
    F.updateDisplay($(id), markup);
  }
  function markContact(id) {
    if (act('cursor', id)) $('right-screen').focus({ preventScroll: true });
  }

  function cancelRadio() {
    try { window.speechSynthesis?.cancel(); } catch { /* Subtitles remain available. */ }
  }
  function localRadioVoice() {
    try {
      const voices = window.speechSynthesis?.getVoices().filter(v => v.localService) || [];
      return voices.find(v => /^en[-_]US/i.test(v.lang)) || voices.find(v => /^en/i.test(v.lang));
    } catch { return undefined; }
  }
  function updateRadioButton() {
    const voice = localRadioVoice();
    $('radio-button').setAttribute('aria-pressed', String(radioEnabled));
    $('radio-button').textContent = radioEnabled ? 'FUNK AN' : 'FUNK STUMM';
    $('radio-availability').textContent = !audioEnabled || !radioEnabled ? 'Sprachausgabe stumm · Untertitel aktiv.' : voice ? 'Lokale Sprachausgabe + Untertitel.' : 'Untertitel aktiv · keine lokale englische Stimme verfügbar.';
  }
  function playRadio(radio) {
    $('radio-speaker').textContent = radio.speaker;
    $('radio-caption').textContent = radio.text;
    $('radio-translation').textContent = radio.translation;
    updateRadioButton();
    if (!radioEnabled || !audioEnabled || s.paused) return;
    const voice = localRadioVoice();
    if (!voice || !window.SpeechSynthesisUtterance) return;
    try {
      const utterance = new window.SpeechSynthesisUtterance(radio.text);
      utterance.voice = voice; utterance.lang = voice.lang;
      utterance.rate = 1.08; utterance.pitch = radio.speaker === 'RANGE CONTROL' ? .85 : 1;
      utterance.volume = .65;
      window.speechSynthesis.speak(utterance);
    } catch { /* Radio captions work even if synthesis is blocked. */ }
  }

  function initAudio() {
    if (!audioEnabled) return;
    try {
      if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        seekerOsc = audioContext.createOscillator(); seekerGain = audioContext.createGain();
        seekerOsc.type = 'triangle'; seekerOsc.frequency.value = 230;
        seekerGain.gain.value = 0; seekerOsc.connect(seekerGain); seekerGain.connect(audioContext.destination); seekerOsc.start();
      }
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch { audioEnabled = false; updateAudioButton(); }
  }
  function ping(frequency, duration = 0.18) {
    if (!audioEnabled || !audioContext) return;
    const osc = audioContext.createOscillator(), gain = audioContext.createGain();
    osc.type = 'sine'; osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + duration);
    osc.connect(gain); gain.connect(audioContext.destination); osc.start(); osc.stop(audioContext.currentTime + duration);
  }
  function updateAudio() {
    if (s.paused || !audioEnabled) cancelRadio();
    if (!audioContext || !seekerGain) return;
    const audible = audioEnabled && s.phase === 'running' && !s.paused && s.weapon === '9M' && (s.irLock || s.uncaging);
    seekerGain.gain.setTargetAtTime(audible ? 0.018 : 0, audioContext.currentTime, .08);
    seekerOsc.frequency.setTargetAtTime(s.irLock ? 480 : 180, audioContext.currentTime, .12);
  }
  function updateAudioButton() {
    $('audio-button').setAttribute('aria-pressed', String(audioEnabled));
    $('audio-button').querySelector('span').textContent = audioEnabled ? 'Ton an' : 'Ton aus';
    updateRadioButton();
  }
  function toast(text) {
    $('toast').textContent = text; $('toast').classList.add('visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3600);
  }
  function act(action, value) {
    const before = s.eventSerial;
    const accepted = H.dispatch(s, action, value);
    if (s.eventSerial !== before) hintUntil = 0;
    render();
    return accepted;
  }
  const text = (x, y, value, extra = '') => `<text x="${x}" y="${y}" ${extra}>${esc(value)}</text>`;
  const line = (x1, y1, x2, y2, extra = '') => `<line class="line" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${extra}/>`;
  function boxed(x, y, label, active = true) {
    const w = label.length * 7.3 + 10;
    return `${active ? `<rect class="line" x="${x - w / 2}" y="${y - 12}" width="${w}" height="17"/>` : ''}${text(x, y, label, 'text-anchor="middle"')}`;
  }
  function menuScreen(side) {
    return (s.nav ? text(211, 21, 'DATA', 'text-anchor="middle" font-size="10"') : '') + text(160, 19, 'TRAIN', 'text-anchor="middle"') + text(58, 21, 'STORES', 'text-anchor="middle"') +
      (side === 'right' ? text(260, 21, 'RDR', 'text-anchor="middle"') : s.nav ? text(260, 21, 'HSI', 'text-anchor="middle"') : '') +
      `<path class="line faint" d="M65 70h190v172H65Z M78 87h164M78 222h164"/>` +
      text(160, 127, 'F/A-18C', 'text-anchor="middle" font-size="21"') +
      text(160, 153, 'TACTICAL MENU', 'text-anchor="middle" font-size="11"') +
      text(160, 188, 'SYSTEMS TRAINING', 'text-anchor="middle" font-size="9" class="faint"') +
      text(160, 245, side === 'left' ? 'STORES → OSB 6' : 'RDR ATTK → OSB 10', 'text-anchor="middle" font-size="9" class="faint"') +
      text(160, 265, 'LERNANSICHT → OSB 8', 'text-anchor="middle" font-size="8" class="faint"') +
      text(160, 306, 'MENU', 'text-anchor="middle"');
  }
  function storesScreen() {
    const selected = s.weapon;
    const count = key => s.inventory[key];
    let output = text(160, 21, 'STORES', 'text-anchor="middle"') + text(160, 54, `${s.masterArm}    ${s.masterMode}`, 'text-anchor="middle"') +
      `<path class="line" d="M160 84 171 128 232 178 232 191 174 169 170 219 188 232 188 239 160 231 132 239 132 232 150 219 146 169 88 191 88 178 149 128Z"/>` +
      line(51, 185, 87, 185) + line(232, 185, 268, 185) + line(119, 190, 119, 212) + line(201, 190, 201, 212) +
      boxed(49, 166, '9M', selected === '9M') + text(49, 185, String(Math.ceil(count('9M') / 2)), 'text-anchor="middle"') +
      boxed(271, 166, '9M', selected === '9M') + text(271, 185, String(Math.floor(count('9M') / 2)), 'text-anchor="middle"') +
      boxed(96, 235, '7M', selected === '7M') + text(96, 253, String(count('7M')), 'text-anchor="middle"') +
      boxed(224, 235, 'AB', selected === 'AB') + text(224, 253, String(count('AB')), 'text-anchor="middle"') +
      text(160, 277, selected ? `${selected}  ${H.readiness(s).ready ? 'RDY' : 'SEL'}` : 'NO WPN SELECTED', 'text-anchor="middle" font-size="11"') + text(160, 307, 'MENU', 'text-anchor="middle"');
    if (selected === '7M') output += text(9, 87, 'NORM', 'font-size="10"') + text(9, 112, 'MED', 'font-size="10"');
    if (selected === 'AB') output += text(9, 87, 'SIZE', 'font-size="9"') + text(9, 104, 'MED', 'font-size="10"') + text(9, 139, 'RCS', 'font-size="9"') + text(9, 156, 'MED', 'font-size="10"');
    return output;
  }
  function radarScreen() {
    let output = text(17, 20, s.track ? 'STT' : 'RWS') + text(88, 20, 'INTL') + text(160, 20, s.radar === 'OPR' ? 'OPR' : s.radar, 'text-anchor="middle"') +
      text(266, 20, s.weapon || '—', 'text-anchor="middle"') + text(308, 62, '↑', 'text-anchor="end" font-size="18"') + text(308, 90, String(s.range), 'text-anchor="end"') + text(308, 119, '↓', 'text-anchor="end" font-size="18"') +
      line(36, 44, 36, 287) + line(284, 44, 284, 287) + line(36, 287, 284, 287) + text(20, 67, '4B', 'font-size="10"') + text(17, 258, '140°', 'font-size="9"') +
      text(160, 306, 'MENU', 'text-anchor="middle"') + text(44, 306, 'RSET', 'font-size="10"') + text(268, 306, 'DATA', 'font-size="10"');
    if (s.focus === 'right') output += `<path class="line focus-diamond" d="m300 25 8 8-8 8-8-8Z"/>`;
    else output += text(160, 43, 'KEIN TDC-FOKUS · R DRÜCKEN', 'text-anchor="middle" font-size="8"');
    for (let i = 1; i < 4; i++) output += line(36, 287 - i * 62, 284, 287 - i * 62, 'opacity=".16" stroke-dasharray="3 5"');
    for (let i = 1; i < 4; i++) output += line(36 + i * 62, 44, 36 + i * 62, 287, 'opacity=".10" stroke-dasharray="3 5"');
    if (s.radar !== 'OPR') {
      return output + text(160, 150, s.radar === 'OFF' ? 'RADAR OFF' : 'STANDBY', 'text-anchor="middle" font-size="18"') + text(160, 174, 'RADAR SWITCH → OPR', 'text-anchor="middle" font-size="9" class="faint"');
    }
    if (!s.track && s.phase === 'running') {
      output += '<g class="radar-sweep"><path class="line" d="M43 45v240" opacity=".30"/><path class="line" d="M39 45v240" opacity=".08"/></g>';
    }
    const selected = H.contactUnderCursor(s);
    for (const t of H.visibleTargets(s)) {
      const p = H.position(s, t), x = p.x * 320, y = p.y * 320, tracked = s.track === t.id;
      const shape = tracked ? `<path class="line" d="M${x - 11} ${y - 11}h22v22h-22Z"/>` : t.hostile ? `<rect x="${x - 5}" y="${y - 2}" width="10" height="4"/>` : `<path class="line" d="M${x - 7} ${y + 3}v-10h14v10"/>`;
      output += `<g class="contact ${selected?.id === t.id ? 'marked-contact' : ''} ${t.hostile ? '' : 'friendly'}" data-target="${t.id}" role="button" tabindex="0" aria-pressed="${selected?.id === t.id}" aria-label="${t.id}, ${t.hostile ? 'Übungsdrohne' : 'verbündet'}. Anklicken zum Markieren; Enter zum Verfolgen."><rect class="contact-hitbox" x="${x - 25}" y="${y - 22}" width="50" height="44"/>${shape}${selected?.id === t.id && !tracked ? `<circle class="line" cx="${x}" cy="${y}" r="15" stroke-dasharray="3 3"/>` : ''}${text(x + 11, y + 3, t.id, 'font-size="10"')}${text(x - 13, y - 10, String(t.altitude), 'font-size="8"')}</g>`;
    }
    if (s.focus === 'right') {
      const x = s.cursor.x * 320, y = s.cursor.y * 320;
      output += `<path class="line" d="M${x - 10} ${y - 7}v14m20-14v14"/>`;
    }
    const track = s.targets.find(t => t.id === s.track);
    if (track) output += text(160, 43, `${track.id}   ${H.targetGeometry(s, track).range.toFixed(1)} NM`, 'text-anchor="middle" font-size="10"');
    else if (selected) output += text(160, 43, `${selected.id} MARKIERT · ENTER = VERFOLGEN`, 'text-anchor="middle" font-size="8"');
    return output;
  }
  function renderHUD() {
    const bank = s.nav?.pilot.bank || 0, heading = s.nav?.pilot.heading ?? 90;
    $('world-view').style.transform = `rotate(${-bank}deg)`;
    let output = text(50, 37, '350') + text(310, 37, '15000') + line(44, 44, 90, 44) + line(307, 44, 365, 44) + text(200, 21, String(Math.round(heading) % 360).padStart(3, '0'), 'text-anchor="middle"') +
      `<path class="line" d="M125 30h150 M145 26v8m35-8v8m40-8v8m35-8v8 M192 111l8-5 8 5m-8-5v-8"/><g transform="rotate(${-bank} 200 105)"><path class="line" d="M110 105h38m104 0h38 M160 94h25v-4h30v4h25"/></g>` +
      text(70, 180, s.masterMode) + text(285, 180, s.weapon ? `${s.inventory[s.weapon]} ${s.weapon}` : 'SAFE');
    const locked = s.irLock || s.track;
    if (locked) output += `<path class="line" d="M186 70h28v28h-28Z"/><circle class="line" cx="200" cy="84" r="3"/>`;
    else if (s.phase === 'running' && s.missionId === 'm1') output += `<path class="line" d="m196 84 4-2 4 2-4-1Z"/><circle class="line" cx="200" cy="84" r="29" opacity=".55"/>`;
    if (H.readiness(s).ready) output += text(200, 150, 'SHOOT', 'text-anchor="middle" font-size="17"');
    const shot = s.shots.findLast(p => p.status === 'flying');
    if (shot) {
      const p = Math.min(1, shot.age / H.WEAPONS[shot.weapon].flight);
      output += `<circle cx="${200 + Math.sin(p * 4) * 12}" cy="${190 - p * 105}" r="2"/><path class="line" opacity=".4" d="M200 205 200 ${190 - p * 105}"/>`;
    }
    if (s.phase === 'complete') output += text(200, 64, 'MISSION COMPLETE', 'text-anchor="middle" font-size="14"');
    setScreen('hud', output);
  }
  function osbConfig(side, number) {
    const page = s[side + 'Page'];
    const navigationCommand = C.command(s, side, number);
    if (navigationCommand) return navigationCommand;
    if (number === 18) return { label: 'MENU', action: 'page', value: { side, page: 'MENU' } };
    if (page === 'MENU') {
      if (number === 8) return { label: 'Lernansicht öffnen (Spielhilfe)', action: 'page', value: { side, page: 'TRAINING' } };
      if (number === 6) return { label: 'STORES öffnen', action: 'page', value: { side, page: 'STORES' }, guide: side === 'left' ? 'stores' : '' };
      if (number === 10 && side === 'right') return { label: 'RDR ATTK öffnen', action: 'page', value: { side, page: 'RADAR' }, guide: 'radar' };
      if (number === 10 && side === 'left' && s.nav) return { label: 'HSI-Navigationsanzeige öffnen', action: 'page', value: { side, page: 'HSI' } };
    }
    if (page === 'RADAR' && number === 11) return { label: 'Radarskala erhöhen', action: 'range', value: 1, guide: 'range' };
    if (page === 'RADAR' && number === 12) return { label: 'Radarskala verringern', action: 'range', value: -1 };
    return null;
  }
  function setupBezels() {
    for (const side of ['left', 'right']) for (const [edge, start] of [['left', 1], ['top', 6], ['right', 11], ['bottom', 16]]) {
      const holder = $(side + '-' + edge);
      for (let i = 0; i < 5; i++) {
        const n = start + i, button = document.createElement('button');
        button.dataset.osb = String(n); button.dataset.side = side;
        button.addEventListener('click', () => { const config = osbConfig(side, n); if (config && config.enabled !== false) act(config.action, config.value); });
        holder.append(button);
      }
    }
  }
  function renderBezels() {
    for (const b of document.querySelectorAll('[data-osb]')) {
      const c = osbConfig(b.dataset.side, Number(b.dataset.osb));
      b.disabled = !c || c.enabled === false || s.phase !== 'running' || s.paused;
      b.setAttribute('aria-label', `${b.dataset.side === 'left' ? 'Linkes' : 'Rechtes'} DDI OSB ${b.dataset.osb}${c ? ': ' + c.label : ' – nicht Teil dieser Übung'}`);
      b.title = b.getAttribute('aria-label');
      if (c?.guide) b.dataset.guide = c.guide; else delete b.dataset.guide;
    }
  }
  function renderControls() {
    document.querySelectorAll('[data-action]').forEach(b => {
      b.disabled = s.phase !== 'running' || s.paused;
      const key = b.dataset.action === 'arm' ? 'masterArm' : b.dataset.action;
      if (b.dataset.value) {
        const selected = s[key] === b.dataset.value;
        b.classList.toggle('selected', selected); b.setAttribute('aria-pressed', String(selected));
      }
    });
    $('cool-button').classList.toggle('on', s.irCool);
    $('cool-button').setAttribute('aria-pressed', String(s.irCool));
    $('cool-button').lastElementChild.textContent = s.irCool ? (s.coolTime < 2 ? 'KÜHLT' : 'NORM') : 'OFF';
    $('uncage-button').disabled = s.phase !== 'running' || s.paused;
    $('uncage-button').title = 'CAGE: Sucher an Blickrichtung gebunden. UNCAGE: Sucher zum Verfolgen einer Wärmequelle freigeben. Hier C oder diese Taste etwa eine Sekunde halten, bis ZIEL ERFASST. Erst der Abzug löst den Schuss aus.';
    $('uncage-button').classList.toggle('active', !!s.irLock || s.uncaging);
    $('focus-button').classList.toggle('active', s.focus === 'right');
    $('focus-button').setAttribute('aria-pressed', String(s.focus === 'right'));
    $('sensor-focus-strip').hidden = (s.missionId === 'm1' || !!s.nav) && s.rightPage !== 'RADAR';
    $('focus-status').textContent = s.focus === 'right' ? '◇ Fokus rechts · Der TDC-Cursor bedient das rechte Display.' : 'Noch kein Sensorfokus · SCS weist den TDC-Cursor einem Display zu.';
    $('mode-aa').classList.toggle('mode-lit', s.masterMode === 'A/A');
    $('mode-nav').classList.toggle('mode-lit', s.masterMode === 'NAV');
    const r = H.readiness(s);
    $('trigger-button').classList.toggle('ready', r.ready);
    $('trigger-button').title = r.ready ? 'Abzug betätigen · Leertaste' : r.reason;
    $('weapon-ready').textContent = r.ready ? 'SHOOT · BEREIT' : s.shots.some(p => p.status === 'flying') ? 'FLUGKÖRPER UNTERWEGS' : 'WAFFE NICHT BEREIT';
    $('pause-button').disabled = s.phase !== 'running';
    setScreen('pause-button', s.paused ? '▶ <span>Fortsetzen</span>' : 'Ⅱ <span>Pause</span>');
    $('hint-button').disabled = s.phase !== 'running' || s.paused;
  }
  function renderTasks() {
    const goals = H.goals(s), done = goals.filter(g => g.done).length;
    const first = goals.findIndex(g => !g.done), signature = goals.map(g => +g.done).join('') + s.missionId;
    $('task-count').textContent = `${done} / ${goals.length}`;
    $('task-progress').style.width = `${done / goals.length * 100}%`;
    if (signature !== lastTasks) {
      $('task-list').innerHTML = goals.map((g, i) => `<li class="task ${g.done ? 'done' : i === first ? 'current' : ''}" ${i === first ? 'aria-current="step"' : ''}><span class="task-number">${g.done ? '✓' : String(i + 1).padStart(2, '0')}</span><div><strong>${esc(g.title)}</strong><p>${esc(g.detail)}</p><button class="task-why" data-explain-goal="${g.id}" aria-label="Warum: ${esc(g.title)}">Warum dieser Schritt? ↗</button></div></li>`).join('');
      lastTasks = signature;
    }
  }
  function renderExplanation() {
    const goal = H.goals(s).find(g => !g.done);
    const signature = s.missionId + ':' + (goal?.id || 'complete');
    if (signature === explanationSignature) return;
    explanationSignature = signature;
    $('step-explanation-title').textContent = goal?.title || 'Zusammenhang verstanden';
    $('step-why').textContent = goal?.why || H.MISSIONS.find(m => m.id === s.missionId).debrief;
    $('step-observation').hidden = !goal;
    $('step-consequence').hidden = !goal;
    $('step-consequence').open = false;
    $('step-observe').textContent = goal?.observe || '';
    $('step-without').textContent = goal?.without || '';
  }
  function renderTargetControls() {
    const model = F.targetControls(s);
    $('target-control-panel').hidden = s.radar !== 'OPR' || s.rightPage !== 'RADAR';
    if ($('target-selection-status').textContent !== model.status) $('target-selection-status').textContent = model.status;
    $('target-selection-status').classList.toggle('support-warning', model.supportRequired);
    $('confirm-target-label').textContent = model.confirmLabel;
    $('confirm-target-button').disabled = !model.canConfirm;
    $('release-target-button').disabled = !model.canRelease;
    $('release-target-button').title = model.supportRequired ? 'Radarunterstützung wird noch benötigt. Lösen führt im Spiel zum Fehlschuss.' : 'Radarverfolgung lösen und weitere Kontakte anzeigen.';
  }
  function renderNavigation() {
    const nav = s.nav;
    $('cockpit').classList.toggle('navigation-cockpit', !!nav);
    const entry = !!nav && nav.kind !== 'read';
    const editing = entry && s.phase === 'running' && !s.paused && nav.pilot.phase === 'holding';
    $('navigation-form').hidden = !entry; $('ufc-comm').hidden = entry;
    $('ufc').classList.toggle('entry-active', entry);
    $('ufc-nav-mode').textContent = nav ? 'POSN / ' + nav.format : 'POSN';
    $('ufc-hint').textContent = nav ? 'LERN-UFC · TASTATUR MÖGLICH' : 'COMM PRESET';
    $('nav-latlon-fields').hidden = nav?.format === 'GRID'; $('nav-grid-fields').hidden = nav?.format !== 'GRID';
    for (const [field, id] of [['lat', 'nav-lat'], ['lon', 'nav-lon'], ['grid', 'nav-grid']]) {
      const input = $(id); input.disabled = !editing;
      if (nav && input.value !== nav.draft[field]) input.value = nav.draft[field];
    }
    $('nav-lat').placeholder = nav?.format === 'SEC' ? 'N36 15 30.0' : 'N36 15.500';
    $('nav-lon').placeholder = nav?.format === 'SEC' ? 'W029 45 00.0' : 'W029 45.000';
    $('nav-grid').placeholder = '26S KF 5290 1518';
    $('nav-parse-button').disabled = !editing;
    for (const key of $('ufc-keys').querySelectorAll('button')) key.disabled = !editing;
  }
  function displayScreen(side) {
    const page = s[side + 'Page'];
    const config = H.MISSIONS.find(m => m.id === s.missionId).navigation;
    if (page === 'HSI' && s.nav) return C.map(s, config, side);
    if (page === 'NAVDATA' && s.nav) return C.data(s, config, side);
    return page === 'MENU' ? menuScreen(side) : page === 'TRAINING' ? F.renderTraining(s) : page === 'HSI' ? F.renderHSI(s) : page === 'STORES' ? storesScreen() : radarScreen();
  }
  function renderEvents() {
    const events = s.shots.slice(-3).reverse();
    $('flight-events').innerHTML = events.map(p => {
      const weapon = H.WEAPONS[p.weapon];
      const status = F.shotLabel(p);
      return `<div class="shot-event ${p.status === 'hit' ? 'hit-event' : p.status === 'miss' ? 'miss-event' : p.active ? 'active-shot' : ''}">${weapon.name} → ${p.targetId}<br><strong>${status}</strong>${p.status === 'flying' ? `<div class="event-progress"><i style="width:${Math.min(100, p.age / weapon.flight * 100)}%"></i></div>` : ''}</div>`;
    }).join('');
  }
  function render() {
    const m = H.MISSIONS.find(m => m.id === s.missionId);
    $('mission-number').textContent = m.number; $('mission-title').textContent = m.title;
    $('mission-subtitle').textContent = m.subtitle;
    $('kill-count').innerHTML = `${s.kills} <em>/ ${m.kills}</em>`;
    $('mission-time').textContent = clock(s.elapsed);
    $('course-count').textContent = `${Object.keys(progress).length}/${H.MISSIONS.length}`;
    setScreen('left-screen', displayScreen('left'));
    setScreen('right-screen', displayScreen('right'));
    $('cockpit').classList.toggle('sim-paused', s.paused);
    renderHUD(); renderBezels(); renderControls(); renderTargetControls(); renderTasks(); renderExplanation(); renderNavigation(); renderEvents(); updateAudio();
    if (hintUntil > performance.now()) $('instructor-text').textContent = hintText;
    else if (s.notice !== lastNotice || $('instructor-text').textContent === hintText) { $('instructor-text').textContent = s.notice || 'Lies das Briefing und starte deine Mission.'; lastNotice = s.notice; }
    const stateLabel = s.phase === 'briefing' ? 'BRIEFING · SYSTEME VORBEREITET' : s.phase === 'complete' ? 'MISSION ERFOLGREICH' : s.paused ? 'ÜBUNG PAUSIERT' : s.shots.some(p => p.status === 'flying') ? 'FLUGKÖRPER IN DER LUFT' : 'ÜBUNG AKTIV · FLUGBAHN VORGEGEBEN';
    $('system-status').innerHTML = '<span class="status-dot"></span> ' + stateLabel;
    if (s.eventSerial !== lastEvent) {
      // Process every new event: a final hit and completion can occur in the same tick.
      for (const entry of s.log.filter(e => e.id > lastEvent).reverse()) {
        if (entry.kind === 'hit') ping(800, .4);
        if (entry.kind === 'launch') ping(180, .3);
        if (entry.kind === 'warning') ping(320, .12);
        if (entry.radio) playRadio(entry.radio);
      }
      lastEvent = s.eventSerial;
    }
    if (s.phase === 'complete' && !completionShown) {
      if (completionDue === null) completionDue = performance.now() + 2600;
      if (performance.now() >= completionDue && !$('modal').open) finishMission();
    }
  }
  function clearHint() { document.querySelectorAll('.guide-highlight').forEach(e => e.classList.remove('guide-highlight')); clearTimeout(hintTimer); }
  function hint() {
    if (s.phase !== 'running' || s.paused) return;
    const next = H.goals(s).find(g => !g.done); if (!next) return;
    H.dispatch(s, 'hint'); hintText = next.hint; hintUntil = performance.now() + 18000;
    clearHint();
    const targets = document.querySelectorAll(`[data-guide="${next.focus}"]`);
    targets.forEach(e => e.classList.add('guide-highlight'));
    if (targets.length) targets[0].scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    hintTimer = setTimeout(clearHint, 12000); render();
  }
  function setZoom(value) {
    zoom = value; $('cockpit').classList.toggle('zoom-ufc', value === 'ufc'); $('cockpit').classList.toggle('zoom-left', value === 'left'); $('cockpit').classList.toggle('zoom-right', value === 'right');
    document.querySelectorAll('[data-zoom]').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.zoom === value)); b.setAttribute('aria-label', b.dataset.zoom === value ? 'Vergrößerung schließen' : b.dataset.zoom === 'ufc' ? 'UFC vergrößern' : `${b.dataset.zoom === 'left' ? 'Linkes' : 'Rechtes'} Display vergrößern`); });
  }
  function openModal(type, html, pause = true) {
    if (pause && s.phase === 'running' && !s.paused) { s.paused = true; pausedForModal = true; }
    s.uncaging = false; modalType = type;
    $('modal-content').innerHTML = `<div class="modal-inner">${html}</div>`;
    if (!$('modal').open) $('modal').showModal();
    updateAudio();
  }
  function closeModal() {
    if (modalType === 'briefing') { startMission(); return; }
    if (modalType === 'debrief') return;
    if (s.phase === 'briefing') { showBriefing(); return; }
    $('modal').close(); modalType = '';
    if (pausedForModal && s.phase === 'running') s.paused = false;
    pausedForModal = false; render();
  }
  const closeButton = '<button class="modal-close" data-modal-action="close" aria-label="Dialog schließen">×</button>';
  function showGoalExplanation(id) {
    const goal = H.goals(s).find(g => g.id === id);
    if (!goal) return;
    openModal('goal-explanation', `${closeButton}<p class="modal-eyebrow">VERSTEHEN / ${esc(goal.done ? 'BEREITS GEÜBT' : 'LERNSCHRITT')}</p><h2 id="modal-title">${esc(goal.title)}</h2><dl class="goal-explanation-list"><dt>Was tust du?</dt><dd>${esc(goal.detail)}</dd><dt>Warum?</dt><dd>${esc(goal.why)}</dd><dt>Woran erkennst du die Wirkung?</dt><dd>${esc(goal.observe)}</dd><dt>Was passiert ohne diesen Schritt?</dt><dd>${esc(goal.without)}</dd></dl><p class="result-note">Erklärungen kosten keine Lernpunkte. Die laufende Übung pausiert beim Lesen.</p><div class="modal-actions"><button class="button primary" data-modal-action="close">Verstanden · zurück zur Übung</button></div>`);
  }
  function showBriefing() {
    const m = H.MISSIONS.find(m => m.id === s.missionId);
    openModal('briefing', `<p class="modal-eyebrow">WEAPONS SCHOOL / MISSION ${m.number}</p><h2 id="modal-title">${m.title}</h2><p class="modal-subtitle">${m.subtitle}</p><p class="modal-copy">${esc(m.intro)}</p>${F.renderBriefingContent(m)}<div class="briefing-grid"><div><h3>DAS LERNST DU</h3><ul class="learning-list">${m.learn.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><div class="brief-stats"><span><small>DAUER</small><strong>${m.duration}</strong></span><span><small>ABSCHLUSS</small><strong>${m.kills} ${m.kills === 1 ? 'ABSCHUSS' : 'ABSCHÜSSE'}</strong></span><span><small>FLUGSTEUERUNG</small><strong>ÜBERNIMMT PILOT</strong></span><span><small>TRAINING</small><strong>${m.difficulty}</strong></span></div></div><div class="modal-actions"><p>KEIN ZEITDRUCK. HINWEISE JEDERZEIT ABRUFBAR.</p><button class="button primary" data-modal-action="start" autofocus>Mission starten ↗</button></div><div class="modal-actions" style="margin-top:12px"><button class="button secondary" data-modal-action="missions">Alle drei Missionen ansehen</button></div>`, false);
    $('modal-content').querySelector('[data-modal-action="missions"]').textContent = `Alle ${H.MISSIONS.length} Missionen ansehen`;
  }
  function startMission() {
    $('modal').close(); modalType = ''; pausedForModal = false; initAudio();
    H.dispatch(s, 'start'); render(); $('hint-button').focus({ preventScroll: true });
    if (s.nav) $('cockpit').scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  function chooseMission(id) {
    cancelRadio();
    clearHint(); hintUntil = 0; hintText = ''; s = H.createState(id); lastNotice = ''; lastTasks = ''; lastEvent = 0;
    pausedForModal = false; completionShown = false; completionDue = null; activeUfcField = 'nav-lat'; setZoom(null);
    $('radio-speaker').textContent = 'RANGE CONTROL'; $('radio-caption').textContent = 'Standing by.';
    $('radio-translation').textContent = 'Bereit für die nächste Übung.';
    render(); showBriefing();
  }
  function showMissions() {
    const cards = H.MISSIONS.map(m => `<button class="mission-card ${m.id === s.missionId ? 'current-card' : ''}" data-mission="${m.id}"><span class="card-number">${m.number}</span><span><strong>${m.title}</strong><small>${m.subtitle} · ${m.duration}</small></span><span class="card-result">${progress[m.id] ? `✓ ${progress[m.id].score}/100` : `${m.kills} ${m.kills === 1 ? 'ZIEL' : 'ZIELE'} ↗`}</span></button>`).join('');
    openModal('missions', `${closeButton}<p class="modal-eyebrow">DEIN LEHRGANG</p><h2 id="modal-title">Vom Sucher zum System.</h2><p class="modal-copy">Drei Missionen, drei Lenkprinzipien. Jede Mission endet mit bestätigten Abschüssen im virtuellen Übungsraum. Alle Missionen sind direkt zugänglich.</p><div class="mission-cards">${cards}</div><p class="result-note">Beim Missionswechsel beginnt die ausgewählte Übung neu. Abgeschlossene Ergebnisse bleiben erhalten.</p>`);
    $('modal-content').querySelector('.modal-copy').textContent = `${H.MISSIONS.length} spielbare Missionen: drei Waffenübungen und vier Navigationsmissionen. Jede endet mit einer bestätigten Waffenübung im virtuellen Übungsraum. Alle Missionen sind direkt zugänglich.`;
  }
  function showHelp() {
    openModal('help', `${closeButton}<p class="modal-eyebrow">COCKPIT / BEDIENUNG</p><h2 id="modal-title">Du bedienst die Systeme.</h2><p class="modal-copy">Die Flugbahn ist vorgegeben. Klicke die kleinen Randtasten an den Displays. Das Symbol oben rechts am jeweiligen Display vergrößert die Ansicht. Helle Randtasten sind in dieser Übung bedienbar.</p><table class="help-table"><tbody><tr><td>Shift + S / W / D</td><td>Sidewinder / Sparrow / AMRAAM auswählen</td></tr><tr><td>R</td><td>SCS RIGHT: Sensorfokus auf das rechte DDI</td></tr><tr><td>Radarstrich anklicken</td><td>TDC auf den Kontakt bewegen (Maus-Unterstützung)</td></tr><tr><td>Pfeiltasten</td><td>TDC bewegen; keine Flugsteuerung</td></tr><tr><td>Enter</td><td>TDC DEPRESS: markierten Kontakt verfolgen</td></tr><tr><td>C halten</td><td>CAGE/UNCAGE: IR-Sucher zum Verfolgen freigeben</td></tr><tr><td>U</td><td>UNDESIGNATE: Radarverfolgung lösen</td></tr><tr><td>Leertaste</td><td>Abzug betätigen</td></tr><tr><td>P / Escape</td><td>Pause / Displayzoom schließen</td></tr></tbody></table><p class="source-note">Tastaturbelegung und Maus-Unterstützung sind für dieses Spiel festgelegt. Nicht behandelte Cockpitteile sind vorbereitet. Hinweise erklären den aktuellen Lernschritt; Fehlversuche lassen sich direkt wiederholen.</p>`);
    const explanation = document.createElement('p');
    explanation.className = 'source-note';
    explanation.textContent = 'SCS = Sensor Control Switch. In diesen Übungen legt SCS RIGHT den TDC-Bedienfokus auf das rechte DDI; die Raute oben rechts bestätigt ihn. Die große Taste unter den Displays oder R löst diesen HOTAS-Befehl aus. Ein Ziel wird damit noch nicht erfasst. Die zusätzliche Lernansicht zeigt Ziele und Flugkörper auch ohne Radar; sie ist ausdrücklich eine Spielhilfe. Fox Two = AIM-9M, Fox One = AIM-7M, Fox Three = AIM-120B. Pitbull = aktiver Radarsucher der AIM-120, kein Zustand der AIM-9. Funksprüche werden mit lokaler englischer Browserstimme gesprochen, falls verfügbar; Untertitel bleiben immer sichtbar.';
    $('modal-content').firstElementChild.append(explanation);
  }
  function showSources() {
    const base = 'https://assets.chucksguides.com/aircraft/dcs/fa-18c/4d70f7a30d50eb0fbae20bc97f295a9b/';
    const pages = [[371, 'STORES / SMS'], [580, 'AIM-9M und Weapon Select'], [582, 'AIM-9M mit Radarunterstützung'], [589, 'AIM-7M und Sensorfokus'], [590, 'TDC und Radarverfolgung'], [593, 'AIM-120B / AB'], [598, 'PITBULL / aktiver Radarsucher'], [261, 'FOX ONE / TWO / THREE'], [185, 'Radarskala'], [187, 'RWS und TDC-Fokus'], [674, 'LATLN / DCML / SEC'], [675, 'WYPT / POSN / GRID'], [685, 'MGRS-Gitterreferenz']];
    openModal('sources', `${closeButton}<p class="modal-eyebrow">QUELLEN / MODELLUMFANG</p><h2 id="modal-title">Dokumentiert. Klar eingegrenzt.</h2><p class="modal-copy">Bedienbegriffe und ausgewählte Zusammenhänge orientieren sich an Chuck’s DCS Guide zur F/A-18C Hornet. Recherche: 11. Dezember 2026. Grafiken und Erklärtexte wurden für diesen Trainer neu erstellt.</p><div class="source-links">${pages.map(([p, t]) => `<a href="${base}${p}.page.html" target="_blank" rel="noopener noreferrer">${t} ↗<br><small>Chuck’s Guide · Seite ${p}</small></a>`).join('')}<a href="https://www.digitalcombatsimulator.com/en/downloads/documentation/dcs-hornet_early_access_guide_en/" target="_blank" rel="noopener noreferrer">Offizielles DCS-Handbuch ↗<br><small>Ergänzende Referenz</small></a></div><div class="source-note"><strong>Dieser Stand ist ein spielbarer Lernprototyp, keine vollständige originalgetreue Simulation.</strong> Implementiert sind ein Ausschnitt der DDI-Menüs, Waffenwahl mit automatischem A/A, Freigabe, IR-Kühlung, Sensorfokus und eine vereinfachte STT-Verfolgung. Displaylayout, Stationsbelegung und Sucherverhalten sind schematisch. Flugbahn, Zielpositionen, Erfassung, Sucheraktivierung und Trefferzeiten sind vorgegeben; es gibt keine realistische Flugkörperphysik, keine vollständige Radar- oder IFF-Simulation. Radarunterstützung wird als vereinfachte Spielregel geprüft. Freund-/Übungszielkennung stammt aus dem Szenario. Die automatischen Treffermeldungen gehören ausschließlich zum Spiel.</div>`);
    const explanation = document.createElement('p');
    explanation.className = 'source-note';
    explanation.textContent = 'Die LERNANSICHT / TRAIN-Seite wurde als Spielhilfe ergänzt. Sie zeigt schematische Ziel- und Flugkörperpositionen, auch bei ausgeschaltetem Radar und nach Pitbull; sie behauptet keine echte Radarspur und keine reale zusätzliche Cockpitseite. Die Funkausgabe verwendet synthetische lokale Browserstimmen mit eigenen kurzen Übungsdialogen. Die Art und Verfügbarkeit der Stimme hängt vom Browser ab.';
    $('modal-content').firstElementChild.append(explanation);
  }
  function finishMission() {
    completionShown = true;
    const m = H.MISSIONS.find(m => m.id === s.missionId), r = H.result(s);
    if (!progress[s.missionId] || r.score > progress[s.missionId].score) progress[s.missionId] = r;
    try { localStorage.setItem(storageKey, JSON.stringify(progress)); }
    catch { storageAvailable = false; document.querySelector('footer>span').textContent = 'FORTSCHRITT NUR FÜR DIESE SITZUNG VERFÜGBAR'; toast('Fortschritt konnte in diesem Browser nicht gespeichert werden.'); }
    clearHint();
    $('course-count').textContent = `${Object.keys(progress).length}/${H.MISSIONS.length}`;
    const next = H.MISSIONS[H.MISSIONS.indexOf(m) + 1];
    openModal('debrief', `<div class="result-emblem">✓</div><p class="modal-eyebrow">MISSION ${m.number} / ABGESCHLOSSEN</p><h2 id="modal-title">${m.kills === 1 ? 'Treffer. Verstanden.' : 'Zwei Treffer. Ein Schritt weiter.'}</h2><p class="modal-copy">${m.debrief}</p><div class="results-row"><span><strong>${r.kills}/${m.kills}</strong><small>ABSCHÜSSE</small></span><span><strong>${r.score}</strong><small>LERNPUNKTE / 100</small></span><span><strong>${clock(r.elapsed)}</strong><small>MISSIONSZEIT</small></span><span><strong>${r.hints}</strong><small>HINWEISE</small></span></div><p class="result-note">${r.attempts} Schuss/Schüsse · ${r.mistakes} korrigierte Fehlversuche. Kein Zeitabzug. Bestes Ergebnis ${storageAvailable ? 'lokal gespeichert' : 'für diese Sitzung vorgemerkt'}.</p><div class="modal-actions"><button class="button secondary" data-modal-action="replay">Noch einmal üben</button><button class="button primary" ${next ? `data-mission="${next.id}"` : 'data-modal-action="missions"'}>${next ? 'Nächste Mission ↗' : 'Zum Lehrgang ↗'}</button></div>`, false);
  }
  setupBezels();
  document.querySelectorAll('[data-action]').forEach(b => b.addEventListener('click', () => act(b.dataset.action, b.dataset.value)));
  document.querySelectorAll('[data-zoom]').forEach(b => b.addEventListener('click', () => setZoom(zoom === b.dataset.zoom ? null : b.dataset.zoom)));
  for (const id of ['left-screen', 'right-screen']) {
    $(id).addEventListener('click', e => { const t = e.target.closest('[data-target]'); if (t) markContact(t.dataset.target); });
    $(id).addEventListener('keydown', e => {
      const t = e.target.closest('[data-target]');
      if (t && (e.key === 'Enter' || e.code === 'Space')) {
        e.preventDefault(); e.stopPropagation();
        if (act('cursor', t.dataset.target) && e.key === 'Enter') act('designate');
      }
    });
  }
  const uncage = $('uncage-button');
  uncage.addEventListener('pointerdown', e => { if (!uncage.disabled) { e.preventDefault(); uncage.setPointerCapture(e.pointerId); initAudio(); act('uncageStart'); } });
  uncage.addEventListener('pointerup', () => act('uncageEnd'));
  uncage.addEventListener('pointercancel', () => act('uncageEnd'));
  uncage.addEventListener('lostpointercapture', () => { if (s.uncaging) act('uncageEnd'); });
  uncage.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat) { e.preventDefault(); e.stopPropagation(); act('uncageStart'); } });
  uncage.addEventListener('keyup', e => { if (e.code === 'Space') { e.preventDefault(); e.stopPropagation(); act('uncageEnd'); } });
  $('overview-button').addEventListener('click', () => setZoom(null));
  $('training-view-button').addEventListener('click', () => {
    if (s.phase !== 'running' || s.paused) { toast('Starte oder setze die Mission fort, um die Lernansicht umzuschalten.'); return; }
    act('page', { side: s.rightPage === 'RADAR' ? 'left' : 'right', page: 'TRAINING' });
  });
  $('missions-button').addEventListener('click', showMissions);
  $('help-button').addEventListener('click', showHelp);
  $('sources-button').addEventListener('click', showSources);
  $('pause-button').addEventListener('click', () => act('pause'));
  $('hint-button').addEventListener('click', hint);
  $('task-list').addEventListener('click', e => {
    const button = e.target.closest('[data-explain-goal]');
    if (button) showGoalExplanation(button.dataset.explainGoal);
  });
  $('cockpit').addEventListener('click', e => {
    const button = e.target.closest('[data-cockpit-osb]');
    if (button) { const c = C.command(s, button.dataset.cockpitSide, Number(button.dataset.cockpitOsb)); if (c?.enabled) { initAudio(); act(c.action, c.value); } }
    const marker = e.target.closest('[data-nav-marker]');
    if (marker && marker.getAttribute('role') === 'button') act('nav-marker', marker.dataset.navMarker);
  });
  $('cockpit').addEventListener('keydown', e => {
    const interactive = e.target.closest('[data-cockpit-osb], [data-nav-marker]');
    if (interactive && (e.key === 'Enter' || e.code === 'Space')) { e.preventDefault(); e.stopPropagation(); interactive.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
  });
  $('navigation-form').addEventListener('submit', e => { e.preventDefault(); act('nav-parse'); });
  for (const [field, id] of [['lat', 'nav-lat'], ['lon', 'nav-lon'], ['grid', 'nav-grid']]) {
    $(id).addEventListener('input', e => act('nav-input', { field, text: e.target.value }));
    $(id).addEventListener('focus', () => { activeUfcField = id; });
  }
  $('ufc-keys').addEventListener('pointerdown', e => { if (e.target.closest('button')) e.preventDefault(); });
  $('ufc-keys').addEventListener('click', e => {
    const key = e.target.closest('[data-ufc-key]'); if (!key || key.disabled) return;
    if (key.dataset.ufcKey === 'ENT') { act('nav-parse'); return; }
    const input = $(s.nav?.format === 'GRID' ? 'nav-grid' : activeUfcField === 'nav-grid' ? 'nav-lat' : activeUfcField);
    if (input.disabled) return;
    const start = input.selectionStart ?? input.value.length, end = input.selectionEnd ?? start;
    const value = key.dataset.ufcKey === 'CLR' ? '' : input.value.slice(0, start) + key.dataset.ufcKey + input.value.slice(end);
    input.value = value; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus({ preventScroll: true });
    const next = key.dataset.ufcKey === 'CLR' ? 0 : start + key.dataset.ufcKey.length; input.setSelectionRange(next, next);
  });
  $('audio-button').addEventListener('click', () => { audioEnabled = !audioEnabled; if (audioEnabled) initAudio(); updateAudioButton(); updateAudio(); });
  $('radio-button').addEventListener('click', () => { radioEnabled = !radioEnabled; if (!radioEnabled) cancelRadio(); updateRadioButton(); });
  window.speechSynthesis?.addEventListener('voiceschanged', updateRadioButton);
  $('restart-button').addEventListener('click', () => {
    openModal('restart', `${closeButton}<p class="modal-eyebrow">NEUSTART</p><h2 id="modal-title">Noch einmal von vorn?</h2><p class="modal-copy">Diese laufende Übung beginnt neu. Deine bereits abgeschlossenen Missionen und Bestwerte bleiben erhalten.</p><div class="modal-actions"><button class="button secondary" data-modal-action="close">Weiterüben</button><button class="button primary" data-modal-action="replay">Mission neu starten</button></div>`);
  });
  $('modal-content').addEventListener('click', e => {
    const m = e.target.closest('[data-mission]');
    if (m) { chooseMission(m.dataset.mission); return; }
    const b = e.target.closest('[data-modal-action]'); if (!b) return;
    switch (b.dataset.modalAction) {
      case 'start': startMission(); break;
      case 'close': closeModal(); break;
      case 'missions': showMissions(); break;
      case 'replay': chooseMission(s.missionId); break;
    }
  });
  $('modal').addEventListener('cancel', e => { e.preventDefault(); if (!['briefing', 'debrief'].includes(modalType)) closeModal(); });
  window.addEventListener('keydown', e => {
    if ($('modal').open || e.ctrlKey || e.metaKey || e.altKey || ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;
    if (e.key === 'Escape') { setZoom(null); return; }
    if (e.target.closest('button,a') && ['Enter', 'Space'].includes(e.code)) return;
    if (e.repeat && !e.key.startsWith('Arrow')) { if (['Space', 'KeyC'].includes(e.code)) e.preventDefault(); return; }
    const action = e.shiftKey && e.code === 'KeyS' ? ['weapon', '9M'] : e.shiftKey && e.code === 'KeyW' ? ['weapon', '7M'] : e.shiftKey && e.code === 'KeyD' ? ['weapon', 'AB'] : {
      KeyR: ['focus'], Enter: ['designate'], KeyU: ['undesignate'], Space: ['fire'], KeyC: ['uncageStart'], KeyP: ['pause'],
      ArrowLeft: ['slew', { x: -.025 }], ArrowRight: ['slew', { x: .025 }], ArrowUp: ['slew', { y: -.025 }], ArrowDown: ['slew', { y: .025 }]
    }[e.code];
    if (action) { e.preventDefault(); initAudio(); act(...action); }
  });
  window.addEventListener('keyup', e => { if (e.code === 'KeyC') act('uncageEnd'); });
  window.addEventListener('blur', () => act('uncageEnd'));
  document.addEventListener('visibilitychange', () => { if (document.hidden) act('uncageEnd'); });
  let lastTick = performance.now();
  setInterval(() => {
    const now = performance.now(), dt = Math.min((now - lastTick) / 1000, .3); lastTick = now;
    H.tick(s, dt);
    if (s.phase === 'running' || s.phase === 'complete') render();
  }, 33);
  if (!storageAvailable) document.querySelector('footer>span').textContent = 'FORTSCHRITT NUR FÜR DIESE SITZUNG VERFÜGBAR';
  updateRadioButton(); render(); showBriefing();
})();
