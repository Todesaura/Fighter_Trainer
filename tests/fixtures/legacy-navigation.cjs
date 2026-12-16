// Historical lessons exercise retained navigation utilities, never the live course.
const H = require('../../src/engine.js');
for (const m of require('./legacy-nav-missions.cjs')) H.MISSIONS[H.MISSIONS.findIndex(x => x.id === m.id)] = m;
module.exports = H;
