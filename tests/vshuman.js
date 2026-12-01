// Stufentest aus Sicht des Menschen: Spieler 0 = feste Referenz-KI (Medium, ohne Boni), Spieler 1 = Stufe mit Boni
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.argv[2] || '.'; const LV = process.argv[3] || 'hard'; const N = +(process.argv[4] || 60); const REF = process.argv[5] || 'medium';
const ctx = { console, Math, Date, JSON, Promise, Set, Map, Array, Object, String, Number, Uint8Array, Float32Array, isNaN, performance: { now: () => Date.now() } };
ctx.window = ctx; ctx.setTimeout = (fn) => { setImmediate(fn); return 0; }; ctx.localStorage = { getItem: () => null, setItem: () => {} };
vm.createContext(ctx);
for (const f of ['icons.js', 'cards.js', 'engine.js', 'ai.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), ctx, { filename: f });
for (const k in ctx.FX_AI.LEVELS) ctx.FX_AI.LEVELS[k].delay = 0;
const stub = { log() {}, fx() {}, render() {}, animateMove: async () => {}, announce: async () => {}, cardPlayed: async () => {}, revealCard: async () => {}, pick: async () => null, offerCounters: async () => null, showCards: async () => {}, coin: async () => {}, toast: async () => {}, turnBanner: async () => {}, gameOver() {}, rotateBoardFx: async () => {}, drawFx() {}, snapFig() {} };
const heroes = ['assassin', 'knight', 'ranger', 'mage'];
(async () => {
  let w = 0, l = 0, d = 0;
  for (let t = 0; t < N; t++) {
    const g = new ctx.FX_ENGINE.Game({ ui: stub, heroes: [heroes[t % 4], heroes[(t * 3 + 1) % 4]], level: LV });
    g.players[0].isAI = true;
    const ost = g.startTurn.bind(g);
    g.startTurn = async (p) => { g.level = p === 0 ? REF : LV; if (g.G > 160) { g.over = { winner: -1 }; return; } return ost(p); };
    await g.run();
    const win = g.over ? g.over.winner : -1;
    if (win === 1) w++; else if (win === 0) l++; else d++;
  }
  console.log(`Stufe ${LV} gegen Referenz ${REF}: KI gewinnt ${w}, Referenz ${l}, offen ${d} → ${Math.round(100 * w / Math.max(1, w + l))} %`);
  process.exit(0);
})();
