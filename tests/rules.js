// Regeltests für gemeldete Fehler: Wand mitten im Weg (Schildkonter) und gerade Schüsse
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = process.argv[2] || '.';
const ctx = { console, Math, Date, JSON, Promise, Set, Map, Array, Object, String, Number, Uint8Array, Float32Array, isNaN };
ctx.window = ctx; ctx.setTimeout = (fn) => { setImmediate(fn); return 0; }; vm.createContext(ctx);
for (const f of ['icons.js', 'cards.js', 'engine.js', 'ai.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', f), 'utf8'), ctx);
const stub = { log() {}, fx() {}, render() {}, animateMove: async () => {}, announce: async () => {} };
let fail = 0;
const check = (ok, msg) => { console.log((ok ? 'ok   ' : 'FAIL ') + msg); if (!ok) fail++; };
(async () => {
  // 1. Konter versetzt eine Wand mitten in den vorberechneten Weg → Bewegung endet davor
  const g = new ctx.FX_ENGINE.Game({ ui: stub, heroes: ['knight', 'mage'], level: 'medium' });
  g.cur = 1; g.turn = g.newTurn(1);
  const f = g.newFig(1, 'hero', 2, 4);
  g.emitEnter = async () => { g.walls.set(g.edgeKey(1, 4, 1, 3), { owner: 0 }); };
  await g.walkPath(f, [{ x: 1, y: 4, pool: 'straight' }, { x: 1, y: 3, pool: 'straight' }]);
  check(f.x === 1 && f.y === 4, `Wand mitten im Weg wird respektiert (Figur auf ${g.sq(f.x, f.y)})`);

  // 2. Fernschuss / Toxinschuss nur gerade, nicht diagonal
  const g2 = new ctx.FX_ENGINE.Game({ ui: stub, heroes: ['ranger', 'mage'], level: 'medium' });
  g2.newFig(0, 'hero', 0, 0);
  const diag = g2.newFig(1, 'hero', 3, 3), straight = g2.newFig(1, 'clone', 0, 3);
  g2.cur = 1; g2.turn = g2.newTurn(1);
  for (const id of [77, 83]) {
    const t = ctx.FX_CARDS.CARDS[id].counter.test(g2, 0, { type: 'enter', isMove: true, fig: diag });
    const tg = t ? t.targets : [];
    check(tg.includes(straight) && !tg.includes(diag), `${ctx.FX_CARDS.CARDS[id].name}: Ziel gerade ja, diagonal nein`);
  }
  console.log(fail ? `${fail} Fehler` : 'Alle Regeltests bestanden');
  process.exit(fail ? 1 : 0);
})();
