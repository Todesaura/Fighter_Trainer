(function (root) {
  'use strict';
  const U = typeof module !== 'undefined' && module.exports ? require('./hud.js') : root.HornetHUD;
  const A = typeof module !== 'undefined' && module.exports ? require('./advanced-missions.js') : root.HornetAdvanced;
  function current(s, H) {
    if (s.phase !== 'running') return null;
    const active = !s.paused, hud = U.current(s), advanced = A.current(s, H);
    if (hud) return { id: hud.id, prompt: hud.question, choices: hud.answers, action: 'hud-answer', guide: 'hudAnswer', enabled: active, wait: s.paused ? 'Übung pausiert.' : 'Lies die goldene Markierung im HUD. Antworte hier rechts.' };
    if (advanced) return {
      id: advanced.id, prompt: advanced.prompt,
      choices: advanced.id === 'adv-ew-stock' ? [`${s.ew.stock.chaff} Chaff / ${s.ew.stock.flare} Flares`, ...advanced.choices.slice(1)] : advanced.choices,
      action: 'advanced-answer', guide: 'advancedAnswer', enabled: active && A.canAnswer(s, advanced),
      wait: s.paused ? 'Übung pausiert.' : A.canAnswer(s, advanced) ? 'Antworte hier rechts. Alternativ Tastatur A/B/C.' : advanced.wait
    };
    if (s.nav?.kind === 'read' && !s.nav.met.navRead) return { id: 'navRead', prompt: 'Welche Angabe beschreibt Nord/Süd?', choices: ['LAT – geografische Breite', 'LON – geografische Länge'], values: ['LAT', 'LON'], action: 'nav-read', guide: 'navRead', enabled: active, wait: s.paused ? 'Übung pausiert.' : 'Wähle die Antwort hier. Die DDI bleiben bei den Navigationsdaten.' };
    return null;
  }
  function command(s, index, H) {
    const q = current(s, H);
    if (!q?.enabled || !Number.isInteger(index) || index < 0 || index >= q.choices.length) return null;
    return { action: q.action, value: q.values ? q.values[index] : index };
  }
  function notice(s) {
    if (s.phase !== 'running') return '';
    if (s.missionId === 'm15' && s.shots.some(p => p.status === 'flying' && p.age >= 8.5) && !s.advanced.met['adv-support-loss']) return 'Lernhalt: Jetzt UNDESIGNATE / U drücken und den geplanten Unterstützungsverlust beobachten.';
    if (s.missionId === 'm16' && s.shots.some(p => p.active && p.status === 'flying') && !s.advanced.met['adv-autonomy']) return 'Lernhalt bei PITBULL: Jetzt RADAR auf OFF stellen. Danach läuft der Flug bis zum Treffer weiter.';
    return '';
  }
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function renderAnswers(q) {
    return q ? q.choices.map((choice, i) => `<button type="button" class="question-answer" data-question-index="${i}" data-question-id="${escape(q.id)}" ${q.enabled ? '' : 'disabled'}><span class="answer-letter">${'ABC'[i]}</span><span>${escape(choice)}</span></button>`).join('') : '';
  }
  const api = { current, command, notice, renderAnswers };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HornetQuestions = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
