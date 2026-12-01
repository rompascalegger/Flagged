# Flagged – Webspiel

Browser-Umsetzung des Brett-/Kartenspiels „Flagged“ (1v1 gegen KI, 8×8). Reines HTML/CSS/JS ohne Build, klassische `<script>`-Tags (keine ES-Module, damit `file://` funktioniert). UI-Texte auf Deutsch.

## Start & Tests
- Lokal: `python -m http.server 8765` bzw. `.claude/launch.json` (Name `flagged`).
- Node gibt es nur über VS Code: `ELECTRON_RUN_AS_NODE=1 "C:/Users/Firemozzi/AppData/Local/Programs/Microsoft VS Code/Code.exe" tests/<datei>.js .`
  - `tests/puzzletest.js` – alle Rätsellösungen (normal & gespiegelt) müssen lösen.
  - `tests/sim.js . 16 mixed` – KI gegen KI, prüft Regelverstösse/Abstürze.
  - `tests/duel.js . medium hard 40` – Stärkevergleich der KI-Stufen (OVR='{"x":{...}}' testet Varianten).
  - `tests/vshuman.js . hard 120` – Stufe (mit Boni) gegen feste Medium-Referenz; Sollwerte ≈ Leicht 24 %, Medium 53 %, Stark 66 %, Endboss 78 %.
  - `tests/tower.js . 8` – Namenloser (alle Fähigkeiten) und Klassen-Staffel.
  - `tests/rules.js` – Regressionstests gemeldeter Regelfehler.
  - Node-Skripte immer mit `< /dev/null` bzw. `process.exit` beenden, sonst hängt der Aufruf.
- Nach JS/CSS-Änderungen die `?v=N`-Versionen in `index.html` hochzählen (Browser-Cache).

## Struktur (Ladereihenfolge wie in index.html)
| Datei | Inhalt |
|---|---|
| `js/icons.js` | SVG-Symbole für `{TOKEN}` in Kartentexten, `renderText` |
| `js/cards.js` | Kartendatenbank (Effekte als async `play`, Konter `counter.test`), Helden, Starterdecks |
| `js/engine.js` | `Game`: Zugablauf, Bewegung (BFS mit Pools), Wände/Wegregel, Schnappen, Flagge, Konter-Fenster, `pick*`-Abfragen |
| `js/ai.js` | KI: `evaluate`, `takeTurn`, `counterDecision`, `pick`, Stufen in `LEVELS` |
| `js/carddesc.js` | Klartext je Karte/Held (`FX_DESC`) – bei Effektänderungen mitpflegen |
| `js/collection.js` | Sammlung (Booster, Seltenheiten, Gold, Splitter) & Deckbau-Regeln/Editor (`FX_COLL`) |
| `js/ui.js` | Rendering, Interaktion, Vorschau, Effekte, Soundeffekte (`FX_SFX`) |
| `js/music.js`, `js/intro.js`, `js/smoke.js`, `js/boardart.js` | Soundtrack, Augen-Intro, Rauch, prozedurales Brett |
| `js/puzzles.js` | Tagesrätsel + Kalender |
| `js/tower.js` | Tower of Fear (5 Ligen × 8 Bosse, Medaillen, Schrein, Staffel-Endboss) + Deckwahl vor jedem Kampf (`FX_DECKPICK`) |
| `js/main.js` | Bildschirme, Heldenwahl, Spielstart |

## Wichtige Konventionen / Fallstricke
- Koordinaten: x 0–7 = A–H, y 0–7 = Reihe 1–8; Spieler 0 (Mensch) Heimreihe y=0. Wände: `h,x,y` zwischen (x,y)/(x,y+1), `v,x,y` zwischen (x,y)/(x+1,y).
- Nie live über `g.walls` iterieren, wenn darin gelöscht/gesetzt wird → `[...g.walls.keys()]` (sonst Endlosschleife).
- KI-Bewertung muss stetig bleiben (Restweg = Weg zur Flagge + 7 bzw. Heimweg), sonst nimmt die KI die Flagge nicht.
- CSS-Klassen nicht doppelt belegen (`.card` etc.); Chronik nutzt `le-*`.
- Ganze Spiele nie im Browser-Tab simulieren (blockiert den Tab) → Node-Tests verwenden.

## KI-Stufen & Boni
- Logik ab Stark: Wandpaare (`bestWallPair`) + Tempo-Bewertung (`lv.tempo`). Stärke kommt v. a. aus Boni (`LEVEL_BONUS` in engine.js: start, walls, hand, drawEvery, playEvery, sight, lives). Turmstufen übergeben eigene `bonus`.
- Engine-Optionen: `bonus`, `relay` (Klassen-Staffel, Gegner 1 Leben), `tower` (Label/Medaille). Held `mystery` = alle 4 Fähigkeiten (`hasAbil`).
- Bewegungen werden Schritt für Schritt neu geprüft (`stepLegal`), da Konter das Brett mitten im Weg ändern.

## Regel-Auslegungen (mit Nutzer abgestimmt bzw. festgelegt)
Sichtlinie gerade+diagonal; Antikonter = Gegner darf im Zug nicht kontern; Wolfmodus = +1 Wand verschieben/Zug + Schnappen Umkreis 1 durch Wände; Astralregen nur gerade Richtungen; Blockstellung = 2 Felder neben eigener Figur; Schleierflucht kostet 1 Karte; Doppelschuss = +2 spielen oder +2 ziehen; Fährtenwolf kann schnappen; Fernschuss/Toxinschuss nur gerade (nicht diagonal). Ultimates je 1× im Deck, max. 3 verschiedene; „Ersetzt X“ = nicht beides im Deck. Seltenheiten sind selbst festgelegt (`collection.js`).

## Git
Arbeit auf Feature-Branches committen; Nutzer merged/pusht auf Anfrage (`main` = GitHub Pages, CNAME game.flagged.ch).
