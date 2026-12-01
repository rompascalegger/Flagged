// Turm-Test: Namenloser (alle Fähigkeiten) und Klassen-Staffel, KI gegen KI
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.argv[2] || '.';
const GAMES = +(process.argv[3] || 4);
const ctx = { console, Math, Date, JSON, Promise, Set, Map, Array, Object, String, Number, Uint8Array, Float32Array, isNaN, performance: { now: () => Date.now() } };
ctx.window = ctx; ctx.setTimeout = (fn) => { setImmediate(fn); return 0; };
ctx.localStorage = { getItem: () => null, setItem: () => {} };
vm.createContext(ctx);
for (const f of ['icons.js', 'cards.js', 'engine.js', 'ai.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), ctx, { filename: f });
const { Game } = ctx.FX_ENGINE;
for (const k in ctx.FX_AI.LEVELS) ctx.FX_AI.LEVELS[k].delay = 0;
const stub = { log() {}, fx() {}, render() {}, animateMove: async () => {}, announce: async () => {}, cardPlayed: async () => {}, revealCard: async () => {},
  pick: async () => null, offerCounters: async () => null, showCards: async () => {}, coin: async () => {}, toast: async () => {}, turnBanner: async () => {},
  gameOver() {}, rotateBoardFx: async () => {}, drawFx() {}, snapFig() {} };
const heroes = ['assassin', 'knight', 'ranger', 'mage'];
(async () => {
  let errors = 0;
  for (let t = 0; t < GAMES; t++) {
    const relay = t % 2 === 1;
    const opts = relay
      ? { ui: stub, heroes: [heroes[t % 4], 'assassin'], level: 'medium', relay: ['assassin', 'knight', 'ranger', 'mage'], bonus: { start: 3, walls: 12, hand: 6 } }
      : { ui: stub, heroes: [heroes[t % 4], 'mystery'], level: 'hard', bonus: { start: 3, walls: 12, hand: 6, lives: 5, drawEvery: 2 } };
    const g = new Game(opts);
    g.players[0].isAI = true;
    g.level = relay ? 'boss' : 'medium'; // Spieler-KI stark, damit die Staffel weit kommt
    const errs = []; const oe = console.error; console.error = (...a) => errs.push(a.map(x => x && x.stack ? x.stack.split('\n').slice(0, 3).join(' | ') : String(x)).join(' '));
    const ost = g.startTurn.bind(g);
    g.startTurn = async (p) => { if (g.G > 220) { g.over = { winner: -1, reason: 'Zuglimit' }; return; } return ost(p); };
    let to; const timeout = new Promise(r => { to = setTimeout(() => r('TIMEOUT'), 90000); });
    const res = await Promise.race([g.run().then(() => 'ok'), timeout]); clearTimeout(to);
    console.error = oe;
    if (res === 'TIMEOUT') errs.push('TIMEOUT G' + g.G);
    errors += errs.length;
    console.log(`#${t} ${relay ? 'Staffel' : 'Namenloser'} ${opts.heroes[0]} -> ${g.over && g.over.reason} winner=${g.over && g.over.winner} G=${g.G} relayIdx=${g.relayIdx} opCls=${g.P(1).cls} caps=${g.players.map(p => p.captures)}`);
    for (const e of [...new Set(errs)].slice(0, 5)) console.log('   ERR', e);
  }
  console.log('Fehler gesamt:', errors);
  process.exit(0);
})();
