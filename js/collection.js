/* =========================================================
   FLAGGED – Sammlung (Booster, Seltenheiten, Splitter) & Deckbau
   ========================================================= */
(function () {
  const { CARDS, HEROES, CLASS_INFO, DECKS } = window.FX_CARDS;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HERO_ORDER = ['assassin', 'knight', 'ranger', 'mage'];
  const DECK_SIZE = 40;

  /* ---------------- Seltenheiten (Regelbuch S. 2) ---------------- */
  const RARITIES = ['common', 'epic', 'heroic', 'legendary', 'ascendant'];
  const RAR = {
    common:    { name: 'Common',    color: '#c3c8d2', shard: 5,   craft: 40 },
    epic:      { name: 'Epic',      color: '#5aa9ff', shard: 15,  craft: 100 },
    heroic:    { name: 'Heroic',    color: '#b77bff', shard: 30,  craft: 200 },
    legendary: { name: 'Legendary', color: '#ffb02e', shard: 80,  craft: 400 },
    ascendant: { name: 'Ascendant', color: '#ff4d6d', shard: 160, craft: 800 }
  };
  const ASCENDANT = new Set([9, 20, 39, 55, 63, 89, 99, 102]);
  const HEROIC_EXTRA = new Set([8, 25, 35, 90, 92, 93, 103]);
  const EPIC_STD = new Set([42, 43, 44, 48, 50, 51, 52, 62, 64]);
  function rarityOf(id) {
    const d = CARDS[id]; if (!d) return 'common';
    if (d.types.includes('ultimate')) return ASCENDANT.has(id) ? 'ascendant' : 'legendary';
    if (d.types.includes('konter') || d.types.includes('trap') || HEROIC_EXTRA.has(id)) return 'heroic';
    if (d.types.includes('klasse') || EPIC_STD.has(id)) return 'epic';
    return 'common';
  }
  const collectible = () => Object.values(CARDS).filter(d => d.cls !== 'team').map(d => d.id);
  const cardLimit = (id) => { const d = CARDS[id]; return d.types.includes('ultimate') ? 1 : (d.max || 3); };

  /* ---------------- Speicher ---------------- */
  const KEY = 'flagged.collection.v1', DKEY = 'flagged.decks.v1';
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function starterOwned() {
    const owned = {};
    for (const h of HERO_ORDER) for (const [id, n] of DECKS[h]) owned[id] = Math.max(owned[id] || 0, n);
    return owned;
  }
  let S = null;
  function load() {
    try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
    if (!S || !S.owned) S = { owned: starterOwned(), relic: {}, gold: 250, shards: 0, freePacks: 2, packsOpened: 0, pity: 0, lastDaily: '', puzzleRewards: {}, seen: {} };
    S.relic = S.relic || {}; S.puzzleRewards = S.puzzleRewards || {}; S.seen = S.seen || {};
    for (const [id, n] of Object.entries(starterOwned())) S.owned[id] = Math.max(S.owned[id] || 0, n);
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  let DK = null;
  function loadDecks() { try { DK = JSON.parse(localStorage.getItem(DKEY)); } catch (e) { DK = null; } if (!DK || !Array.isArray(DK.decks)) DK = { decks: [], active: {} }; }
  function saveDecks() { try { localStorage.setItem(DKEY, JSON.stringify(DK)); } catch (e) { } }
  const owned = (id) => (S.owned[id] || 0);

  /* ---------------- Belohnungen ---------------- */
  const GAME_GOLD = { easy: 40, medium: 70, hard: 110, boss: 200 };
  function addGold(n, why) {
    if (!n) return 0;
    S.gold += n; save();
    window.FX_SFX && window.FX_SFX.play('gold');
    toast(`+${n} Gold${why ? ' · ' + why : ''}`);
    return n;
  }
  function grant(gold, packs, why) {
    S.gold += gold || 0; S.freePacks += packs || 0; save();
    window.FX_SFX && window.FX_SFX.play('gold');
    toast(`+${gold} Gold${packs ? ` · +${packs} Gratis-Booster` : ''}${why ? ' · ' + why : ''}`);
    return gold || 0;
  }
  function rewardGame(win, level) { return win ? addGold(GAME_GOLD[level] || 50, 'Sieg') : addGold(15, 'Tapfer gekämpft'); }
  function rewardPuzzle(dateKey) {
    if (S.puzzleRewards[dateKey]) return 0;
    S.puzzleRewards[dateKey] = 1;
    return addGold(50, 'Rätsel gelöst');
  }
  function dailyAvailable() { return S.lastDaily !== today(); }
  function claimDaily() {
    if (!dailyAvailable()) return false;
    S.lastDaily = today(); S.freePacks += 1; S.gold += 60; save();
    toast('Tagesbonus: +60 Gold und 1 Gratis-Booster');
    return true;
  }
  function toast(msg) {
    if (window.FX_UI && window.FX_UI.toast) window.FX_UI.toast(msg);
  }

  /* ---------------- Booster ---------------- */
  const PACKS = [
    { id: 'all', name: 'Schattenbooster', cost: 100, desc: '5 Karten aller Klassen und Standardkarten.', sigil: 'eye', color: '#9aa3b8' },
    ...HERO_ORDER.map(h => ({ id: h, cls: h, name: `${CLASS_INFO[h].name}-Booster`, cost: 140, desc: `5 Karten, davon mindestens 2 ${CLASS_INFO[h].name}-Karten.`, sigil: CLASS_INFO[h].sigil, color: CLASS_INFO[h].color }))
  ];
  const SLOT_W = [
    { common: 70, epic: 22, heroic: 7, legendary: 1 },
    { common: 70, epic: 22, heroic: 7, legendary: 1 },
    { common: 70, epic: 22, heroic: 7, legendary: 1 },
    { epic: 70, heroic: 25, legendary: 5 },
    { heroic: 75, legendary: 20, ascendant: 5 }
  ];
  function roll(w) { const tot = Object.values(w).reduce((a, b) => a + b, 0); let r = Math.random() * tot; for (const k in w) { r -= w[k]; if (r <= 0) return k; } return Object.keys(w)[0]; }
  function pickCard(pool, rar) {
    let idx = RARITIES.indexOf(rar);
    while (idx >= 0) {
      const c = pool.filter(id => rarityOf(id) === RARITIES[idx]);
      if (c.length) {
        // leichte Bevorzugung von Karten, die noch fehlen
        const w = c.map(id => owned(id) < cardLimit(id) ? 2 : 1);
        let r = Math.random() * w.reduce((a, b) => a + b, 0);
        for (let i = 0; i < c.length; i++) { r -= w[i]; if (r <= 0) return c[i]; }
        return c[c.length - 1];
      }
      idx--;
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function generatePack(pack) {
    const all = collectible();
    const classPool = pack.cls ? all.filter(id => CARDS[id].cls === pack.cls) : null;
    const pool = pack.cls ? all.filter(id => CARDS[id].cls === pack.cls || CARDS[id].cls === 'neutral') : all;
    const out = [];
    SLOT_W.forEach((w, i) => {
      let rar = roll(w);
      if (i === 4 && S.pity >= 9) rar = Math.random() < 0.15 ? 'ascendant' : 'legendary';
      const p = (classPool && (i === 3 || i === 4)) ? classPool : pool;
      out.push(pickCard(p, rar));
    });
    const best = Math.max(...out.map(id => RARITIES.indexOf(rarityOf(id))));
    S.pity = best >= 3 ? 0 : S.pity + 1;
    return out.map(id => ({ id, rarity: rarityOf(id), relic: Math.random() < 0.015 }));
  }
  function addToCollection(res) {
    for (const r of res) {
      const before = owned(r.id);
      r.isNew = before === 0;
      if (before < cardLimit(r.id)) { S.owned[r.id] = before + 1; r.shards = 0; }
      else { r.shards = RAR[r.rarity].shard; S.shards += r.shards; }
      if (r.relic) { r.relicNew = !S.relic[r.id]; S.relic[r.id] = true; }
    }
    S.packsOpened++;
    save();
  }
  function buyPack(packId, free) {
    const pack = PACKS.find(p => p.id === packId);
    if (free) { if (S.freePacks <= 0) return null; S.freePacks--; }
    else { if (S.gold < pack.cost) return null; S.gold -= pack.cost; }
    const res = generatePack(pack);
    addToCollection(res);
    return { pack, res };
  }
  function craft(id) {
    const cost = RAR[rarityOf(id)].craft;
    if (owned(id) >= cardLimit(id)) return 'Du besitzt bereits die maximale Anzahl.';
    if (S.shards < cost) return `Du brauchst ${cost} Splitter.`;
    S.shards -= cost; S.owned[id] = owned(id) + 1; save();
    return null;
  }

  /* ---------------- Deckbau-Regeln ---------------- */
  function deckStats(cards) {
    let total = 0, ult = 0, traps = 0, wolf = 0, cls = 0, std = 0, konter = 0;
    for (const [k, n] of Object.entries(cards)) {
      if (!n) continue;
      const d = CARDS[k]; total += n;
      if (d.types.includes('ultimate')) ult++;
      if (d.types.includes('trap')) traps += n;
      if (+k === 66) wolf += n;
      if (d.types.includes('konter')) konter += n;
      if (d.cls === 'neutral') std += n; else cls += n;
    }
    return { total, ult, traps, wolf, cls, std, konter };
  }
  function eligible(hero, id) {
    const d = CARDS[id];
    if (!d || d.cls === 'team') return 'Teamkarten gibt es nur im Team-Modus.';
    if (d.cls !== 'neutral' && d.cls !== hero) return `Nur für ${CLASS_INFO[d.cls].name}-Decks.`;
    return null;
  }
  function replacedBy(cards, id) {
    for (const [k, n] of Object.entries(cards)) if (n && CARDS[k].replaces === +id) return CARDS[k];
    return null;
  }
  function addReason(hero, cards, id, ignoreOwned) {
    const e = eligible(hero, id); if (e) return e;
    const d = CARDS[id]; const n = cards[id] || 0; const st = deckStats(cards);
    if (n >= cardLimit(id)) return d.types.includes('ultimate') ? 'Ultimate-Karten nur 1× pro Deck.' : `Höchstens ${cardLimit(id)}× pro Deck.`;
    if (!ignoreOwned && n >= owned(id)) return owned(id) ? `Du besitzt nur ${owned(id)} Exemplar${owned(id) > 1 ? 'e' : ''}.` : 'Noch nicht in deiner Sammlung.';
    if (st.total >= DECK_SIZE) return `Das Deck ist voll (${DECK_SIZE} Karten).`;
    if (d.types.includes('ultimate') && n === 0 && st.ult >= 3) return 'Höchstens 3 verschiedene Ultimate-Karten.';
    if (d.types.includes('trap') && st.traps >= 5) return 'Höchstens 5 Fallen pro Deck.';
    if (+id === 66 && st.wolf >= 1) return 'Höchstens 1 Begleiter pro Deck.';
    if (d.replaces && cards[d.replaces]) return `Ersetzt ${CARDS[d.replaces].name} – entferne diese zuerst.`;
    const r = replacedBy(cards, id); if (r) return `Wird durch ${r.name} ersetzt.`;
    return null;
  }
  function validate(hero, cards, ignoreOwned) {
    const errs = []; const st = deckStats(cards);
    if (st.total !== DECK_SIZE) errs.push(`Das Deck braucht genau ${DECK_SIZE} Karten (aktuell ${st.total}).`);
    if (st.ult > 3) errs.push('Höchstens 3 verschiedene Ultimate-Karten.');
    if (st.traps > 5) errs.push('Höchstens 5 Fallen.');
    if (st.wolf > 1) errs.push('Höchstens 1 Begleiter.');
    for (const [k, n] of Object.entries(cards)) {
      if (!n) continue; const d = CARDS[k];
      const e = eligible(hero, +k); if (e) errs.push(`${d.name}: ${e}`);
      if (n > cardLimit(+k)) errs.push(`${d.name}: höchstens ${cardLimit(+k)}×.`);
      if (!ignoreOwned && n > owned(+k)) errs.push(`${d.name}: nur ${owned(+k)} in deiner Sammlung.`);
      if (d.replaces && cards[d.replaces]) errs.push(`${d.name} ersetzt ${CARDS[d.replaces].name} – nicht beides zusammen.`);
    }
    return { ok: errs.length === 0, errs, stats: st };
  }
  function starterCards(hero) { const c = {}; for (const [id, n] of DECKS[hero]) c[id] = n; return c; }
  function autoFill(hero, cards) {
    const c = { ...cards };
    const tryAdd = (id) => { if (!addReason(hero, c, id)) { c[id] = (c[id] || 0) + 1; return true; } return false; };
    // 1. Vorlage: Starterdeck, 2. weitere Klassenkarten, 3. Standardkarten nach Seltenheit
    for (const [id, n] of DECKS[hero]) for (let i = 0; i < n; i++) tryAdd(id);
    const rest = collectible().filter(id => !eligible(hero, id))
      .sort((a, b) => (CARDS[b].cls === hero) - (CARDS[a].cls === hero) || RARITIES.indexOf(rarityOf(b)) - RARITIES.indexOf(rarityOf(a)) || a - b);
    let guard = 0;
    while (deckStats(c).total < DECK_SIZE && guard++ < 200) { let added = false; for (const id of rest) { if (deckStats(c).total >= DECK_SIZE) break; if (tryAdd(id)) added = true; } if (!added) break; }
    return c;
  }
  // Für das Spiel: Deckliste [[id, n], ...] des aktiven Decks dieses Helden (oder null = Starterdeck)
  function activeDeckList(hero) {
    const id = DK.active[hero]; const d = DK.decks.find(x => x.id === id && x.hero === hero);
    if (!d || !validate(hero, d.cards).ok) return null;
    return Object.entries(d.cards).filter(([, n]) => n > 0).map(([k, n]) => [+k, n]);
  }

  /* ---------------- Darstellung ---------------- */
  const R = () => window.FX_RENDER;
  const ICONS = () => window.FX_ICONS;
  function rarityBadge(id) { const r = rarityOf(id); return `<span class="rar-badge r-${r}" style="--rc:${RAR[r].color}">${RAR[r].name}</span>`; }
  function wallet() {
    return `<span class="wal" data-tip="Gold – für Booster">${ICONS().SIGILS.coin}<b>${S.gold}</b></span>
      <span class="wal" data-tip="Splitter – zum Herstellen einzelner Karten">${ICONS().SIGILS.crystal}<b>${S.shards}</b></span>
      <span class="wal" data-tip="Gratis-Booster">${ICONS().SIGILS.deck}<b>${S.freePacks}</b></span>`;
  }

  const C = {
    tab: 'packs', filter: { cls: 'all', rar: 'all', missing: false, q: '' }, edit: null, poolFilter: { type: 'all', q: '' },
    init() {
      if (this.bound) return; this.bound = true;
      const root = $('#screen-collection');
      root.addEventListener('click', (e) => { window.FX_UI.hidePreview(); this.onClick(e); });
      root.addEventListener('input', (e) => this.onInput(e));
      root.addEventListener('contextmenu', (e) => { const b = e.target.closest('[data-pool]'); if (b && this.edit) { e.preventDefault(); this.removeCard(+b.dataset.pool); } });
      root.addEventListener('mouseover', (e) => {
        const c = e.target.closest('[data-pool],[data-card]');
        if (!c) { window.FX_UI.hidePreview(); return; }
        if (c === this.hovered) return;
        this.hovered = c;
        window.FX_UI.previewAt(c, CARDS[+(c.dataset.pool || c.dataset.card)], 'side');
      });
      root.addEventListener('mouseleave', () => { this.hovered = null; window.FX_UI.hidePreview(); });
    },
    open(tab, hero) {
      this.init();
      this.hovered = null;
      if (tab) this.tab = tab;
      if (hero && tab === 'decks') this.openEditorFor(hero);
      window.FX_MAIN.show('collection');
      this.render();
    },
    render() {
      $('#coll-wallet').innerHTML = wallet();
      $$('.coll-tabs [data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === this.tab));
      const B = $('#coll-body');
      if (this.tab === 'packs') B.innerHTML = this.packsHTML();
      else if (this.tab === 'cards') B.innerHTML = this.cardsHTML();
      else B.innerHTML = this.edit ? this.editorHTML() : this.decksHTML();
    },

    /* ----- Booster ----- */
    packsHTML() {
      const total = collectible().reduce((a, id) => a + cardLimit(id), 0);
      const have = collectible().reduce((a, id) => a + Math.min(owned(id), cardLimit(id)), 0);
      const daily = dailyAvailable();
      return `<div class="packs-top">
          <div class="pk-progress"><b>${Math.round(have / total * 100)}%</b> deiner Sammlung · ${have}/${total} Exemplare · ${S.packsOpened} Booster geöffnet</div>
          ${daily ? `<button class="btn gold" data-daily>✦ Tagesbonus abholen (+60 Gold, 1 Booster)</button>` : `<span class="pk-done">Tagesbonus abgeholt – morgen wieder</span>`}
        </div>
        <div class="pack-grid">${PACKS.map(p => `
          <div class="pack-card" style="--pc:${p.color}">
            <div class="pack-art"><div class="pack-foil"></div><div class="pack-sig">${ICONS().SIGILS[p.sigil]}</div><div class="pack-name">${esc(p.name)}</div><div class="pack-brand">FLAGGED</div></div>
            <p>${esc(p.desc)}</p>
            <div class="pack-btns">
              <button class="btn gold" data-buy="${p.id}" ${S.gold >= p.cost ? '' : 'disabled'}>${p.cost} Gold</button>
              ${S.freePacks > 0 ? `<button class="btn" data-free="${p.id}">Gratis öffnen</button>` : ''}
            </div>
          </div>`).join('')}
        </div>
        <div class="pk-rates"><h4>Chancen pro Booster</h4>
          <p>3 Karten: meist ${rarityBadgeName('common')}, oft ${rarityBadgeName('epic')} · 1 Karte: mindestens ${rarityBadgeName('epic')} · 1 Karte: mindestens ${rarityBadgeName('heroic')}, 20 % ${rarityBadgeName('legendary')}, 5 % ${rarityBadgeName('ascendant')}</p>
          <p>Spätestens jeder 10. Booster enthält eine ${rarityBadgeName('legendary')}-Karte. Jede Karte kann als <span class="relic-txt">Relikt</span> (Schimmer-Variante) erscheinen. Karten über der Höchstzahl werden zu Splittern.</p>
          <p>Gold gibt es für Siege (${GAME_GOLD.easy}–${GAME_GOLD.boss}), gelöste Tagesrätsel (50) und den Tagesbonus.</p></div>`;
    },
    async openPack(packId, free) {
      const r = buyPack(packId, free);
      if (!r) { toast(free ? 'Kein Gratis-Booster mehr.' : 'Nicht genug Gold.'); return; }
      this.render();
      await this.packStage(r.pack, r.res);
      this.render();
    },
    packStage(pack, res) {
      return new Promise((resolve) => {
        const st = $('#pack-stage');
        const SFX = window.FX_SFX;
        const snd = (k) => SFX && SFX.play(k);
        const rankOf = (r) => RARITIES.indexOf(r.rarity);
        const best = res.reduce((m, r) => Math.max(m, rankOf(r)), 0);
        const bestColor = RAR[RARITIES[best]].color;
        st.innerHTML = `<div class="ps-inner" style="--best:${bestColor}">
          <div class="ps-rays"></div>
          <div class="ps-pack" style="--pc:${pack.color}"><div class="pack-art big"><div class="pack-foil"></div><div class="pack-sig">${ICONS().SIGILS[pack.sigil]}</div><div class="pack-name">${esc(pack.name)}</div><div class="pack-brand">FLAGGED</div></div></div>
          <div class="ps-hint">Klicke auf den Booster, um ihn aufzureissen</div>
          <div class="ps-cards">${res.map((r, i) => `<div class="ps-slot r-${r.rarity}${r.relic ? ' relic' : ''}${rankOf(r) >= 2 || r.relic ? ' tease' : ''}" data-i="${i}" style="--rc:${RAR[r.rarity].color};--d:${i}">
              <div class="ps-flip"><div class="ps-back">${R().cardBackHTML()}</div><div class="ps-front">${R().cardHTML({ id: r.id }, { cls: r.relic ? 'relic' : '' })}</div></div>
              <div class="ps-label">${rarityBadge(r.id)}${r.isNew ? '<span class="ps-new">Neu!</span>' : ''}${r.relic ? '<span class="ps-relic">Relikt</span>' : ''}${r.shards ? `<span class="ps-shard">+${r.shards} Splitter</span>` : ''}</div>
            </div>`).join('')}</div>
          <div class="ps-btns"><button class="btn" data-ps="all">Alle aufdecken</button><button class="btn gold" data-ps="done" disabled>Weiter</button></div>
        </div>`;
        st.classList.add('open');
        const later = (fn, ms) => setTimeout(fn, ms);
        const drop = (el, ms) => later(() => el.parentNode && el.parentNode.removeChild(el), ms);
        // Funkenregen in Seltenheitsfarbe
        const burst = (x, y, color, n, power = 1) => {
          for (let i = 0; i < n; i++) {
            const sp = document.createElement('i'); sp.className = 'ps-spark';
            const ang = Math.random() * Math.PI * 2, dist = (60 + Math.random() * 220) * power;
            sp.style.cssText = `left:${x}px;top:${y}px;--dx:${Math.cos(ang) * dist}px;--dy:${Math.sin(ang) * dist - 40 * power}px;--s:${0.5 + Math.random() * 1.2};--c:${color};--t:${0.7 + Math.random() * 0.7}s`;
            st.appendChild(sp); drop(sp, 1500);
          }
        };
        const flash = (cls) => { const f = document.createElement('div'); f.className = 'screenflash ' + cls; document.body.appendChild(f); drop(f, 900); };
        const shake = (big) => { st.classList.remove('shake', 'shake-big'); void st.offsetWidth; st.classList.add(big ? 'shake-big' : 'shake'); };
        const center = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
        const callout = (slot, name) => {
          const c = document.createElement('div'); c.className = 'ps-callout'; c.textContent = name + '!';
          slot.appendChild(c); drop(c, 1900);
        };
        let opened = false, flipped = 0, busy = false;
        const dealSounds = () => res.forEach((_, i) => later(() => snd('deal'), 90 * i));
        const open = (fast) => {
          if (opened) return; opened = true;
          const p = $('.ps-pack', st);
          if (fast) { st.classList.add('torn', 'dealt'); snd('packTear'); dealSounds(); return; }
          busy = true; st.classList.add('charging'); snd('packCharge');
          later(() => {
            st.classList.remove('charging'); st.classList.add('torn');
            snd('packTear'); flash(best >= 3 ? 'gold' : 'time'); shake(best >= 3);
            const [x, y] = center(p); burst(x, y, bestColor, 26 + best * 10, 1.4); burst(x, y, '#fff6d8', 14, 0.9);
            later(() => { st.classList.add('dealt'); dealSounds(); busy = false; }, 600);
          }, 1050);
        };
        const flip = (slot) => {
          if (!slot || slot.classList.contains('flipped') || slot.classList.contains('revealing')) return;
          const r = res[+slot.dataset.i]; const rank = rankOf(r);
          const go = () => {
            slot.classList.remove('revealing');
            slot.classList.add('flipped'); flipped++;
            snd('r-' + r.rarity);
            const [x, y] = center(slot);
            burst(x, y, RAR[r.rarity].color, [6, 14, 24, 42, 64][rank], [0.5, 0.7, 0.9, 1.3, 1.7][rank]);
            if (rank >= 3) { flash(rank >= 4 ? 'time' : 'gold'); shake(rank >= 4); callout(slot, RAR[r.rarity].name); }
            else if (rank === 2) flash('arcane');
            if (r.relic) later(() => { snd('relic'); burst(x, y, '#ffffff', 30, 1.2); }, 350);
            if (r.isNew) later(() => snd('newCard'), rank >= 3 ? 700 : 380);
            if (flipped >= res.length) later(() => { snd('packDone'); const b = $('[data-ps="done"]', st); if (b) { b.disabled = false; b.classList.add('ready'); } }, 600);
          };
          // Ascendant: Zeitlupe – die Karte lädt sich erst auf
          if (rank >= 4) { slot.classList.add('revealing'); SFX && SFX.riser(0.75, 0.6); later(go, 800); return; }
          go();
        };
        let lastHover = null;
        st.onmouseover = (e) => {
          const t = e.target.closest('.ps-pack, .ps-slot.tease:not(.flipped)');
          if (t && t !== lastHover) { lastHover = t; snd(t.classList.contains('ps-pack') ? 'packHover' : 'tease'); }
          if (!t) lastHover = null;
        };
        st.onclick = (e) => {
          if (busy) return;
          if (!opened && e.target.closest('.ps-pack')) { open(false); return; }
          const s2 = e.target.closest('.ps-slot'); if (s2 && opened) { flip(s2); return; }
          const b = e.target.closest('[data-ps]'); if (!b) return;
          if (b.dataset.ps === 'all') {
            const wasOpen = opened; open(true);
            let t = wasOpen ? 0 : 500;
            $$('.ps-slot', st).forEach((s3) => { later(() => flip(s3), t); t += rankOf(res[+s3.dataset.i]) >= 3 ? 1300 : 330; });
          }
          if (b.dataset.ps === 'done' && !b.disabled) { st.classList.remove('open', 'torn', 'dealt', 'charging', 'shake', 'shake-big'); st.innerHTML = ''; st.onmouseover = null; resolve(); }
        };
      });
    },

    /* ----- Sammlung ----- */
    cardsHTML() {
      const f = this.filter;
      const list = collectible().filter(id => {
        const d = CARDS[id];
        if (f.cls !== 'all' && d.cls !== f.cls) return false;
        if (f.rar !== 'all' && rarityOf(id) !== f.rar) return false;
        if (f.missing && owned(id) >= cardLimit(id)) return false;
        if (f.q && !(d.name + ' ' + d.text).toLowerCase().includes(f.q.toLowerCase())) return false;
        return true;
      });
      const prog = (cls) => { const ids = collectible().filter(id => CARDS[id].cls === cls); const t = ids.reduce((a, id) => a + cardLimit(id), 0); const h = ids.reduce((a, id) => a + Math.min(owned(id), cardLimit(id)), 0); return Math.round(h / t * 100); };
      return `<div class="coll-filters">
          <div class="chips">${['all', ...HERO_ORDER, 'neutral'].map(c => `<button class="btn small ${f.cls === c ? 'on' : ''}" data-fcls="${c}">${c === 'all' ? 'Alle' : CLASS_INFO[c].name}${c !== 'all' ? ` <small>${prog(c)}%</small>` : ''}</button>`).join('')}</div>
          <div class="chips">${['all', ...RARITIES].map(r => `<button class="btn small ${f.rar === r ? 'on' : ''}" data-frar="${r}">${r === 'all' ? 'Alle Seltenheiten' : RAR[r].name}</button>`).join('')}
            <label class="chk"><input type="checkbox" data-fmiss ${f.missing ? 'checked' : ''}> nur fehlende</label>
            <input class="search" data-fq placeholder="Suchen …" value="${esc(f.q)}"></div>
        </div>
        <div class="coll-grid">${list.map(id => {
          const n = owned(id), lim = cardLimit(id);
          return `<div class="cc ${n ? '' : 'locked'}" data-card="${id}">
            ${R().cardHTML({ id }, { cls: S.relic[id] ? 'relic' : '' })}
            <div class="cc-meta">${rarityBadge(id)}<span class="cc-count ${n >= lim ? 'full' : ''}">${n}/${lim}</span></div>
          </div>`;
        }).join('') || '<p class="sub">Keine Karten gefunden.</p>'}</div>`;
    },
    zoomCard(id) {
      const d = CARDS[id]; const r = rarityOf(id); const n = owned(id); const lim = cardLimit(id);
      const cost = RAR[r].craft;
      const can = n < lim && S.shards >= cost;
      window.FX_UI.zoom(R().cardHTML({ id }, { cls: 'big' + (S.relic[id] ? ' relic' : '') }),
        `${rarityBadge(id)}<p>Besitz: <b>${n} / ${lim}</b>${S.relic[id] ? ' · <span class="relic-txt">Relikt</span>' : ''}</p>
         ${window.FX_UI.cardInfoHTML(d)}
         <div class="zoom-actions">${n < lim ? `<button class="btn ${can ? 'gold' : ''}" data-craft="${id}" ${can ? '' : 'disabled'}>Herstellen · ${cost} Splitter</button>` : '<p class="zoom-why">Maximale Anzahl erreicht.</p>'}</div>`);
      $('#zoom .zoom-side').onclick = (e) => {
        const b = e.target.closest('[data-craft]'); if (!b || b.disabled) return;
        const err = craft(+b.dataset.craft);
        if (err) toast(err); else { window.FX_SFX.play('flag'); toast(`${d.name} hergestellt!`); window.FX_UI.closeZoom(); this.render(); }
      };
    },

    /* ----- Decks ----- */
    decksHTML() {
      return `<div class="deck-intro">Ein Deck besteht aus <b>40 Karten + 1 Heldenkarte</b>. Erlaubt sind Karten deiner Klasse und Standardkarten, höchstens 3 Kopien je Karte, höchstens 3 verschiedene Ultimates (je 1×), höchstens 5 Fallen und 1 Begleiter.</div>
        <div class="deck-heroes">${HERO_ORDER.map(h => {
          const decks = DK.decks.filter(d => d.hero === h);
          return `<div class="dh" style="--cc:${CLASS_INFO[h].color}">
            <div class="dh-head"><span class="dh-sig">${ICONS().SIGILS[CLASS_INFO[h].sigil]}</span><b>${HEROES[h].name}</b><small>${CLASS_INFO[h].alt}</small></div>
            <div class="dh-list">
              <div class="dl ${!DK.active[h] ? 'active' : ''}"><span>Starterdeck</span><small>40 Karten</small><button class="btn small" data-use="${h}|">${!DK.active[h] ? 'Aktiv' : 'Benutzen'}</button></div>
              ${decks.map(d => { const v = validate(h, d.cards); return `<div class="dl ${DK.active[h] === d.id ? 'active' : ''} ${v.ok ? '' : 'invalid'}">
                <span>${esc(d.name)}</span><small>${v.stats.total}/40${v.ok ? '' : ' · unvollständig'}</small>
                <button class="btn small" data-editdeck="${d.id}">Bearbeiten</button>
                <button class="btn small" data-use="${h}|${d.id}" ${v.ok ? '' : 'disabled'}>${DK.active[h] === d.id ? 'Aktiv' : 'Benutzen'}</button></div>`; }).join('')}
            </div>
            <div class="dh-new"><button class="btn small gold" data-newdeck="${h}|starter">+ Neues Deck (aus Starterdeck)</button><button class="btn small" data-newdeck="${h}|empty">+ Leeres Deck</button></div>
          </div>`;
        }).join('')}</div>`;
    },
    openEditorFor(hero) {
      const id = DK.active[hero]; const d = DK.decks.find(x => x.id === id);
      if (d) this.edit = { id: d.id, hero, name: d.name, cards: { ...d.cards }, dirty: false };
      else this.newDeck(hero, 'starter', true);
    },
    newDeck(hero, mode, silent) {
      const n = DK.decks.filter(d => d.hero === hero).length + 1;
      this.edit = { id: null, hero, name: `${HERO_ORDER.includes(hero) ? HEROES[hero].name : ''}-Deck ${n}`, cards: mode === 'starter' ? starterCards(hero) : {}, dirty: true };
      if (!silent) this.render();
    },
    editorHTML() {
      const E = this.edit; const h = E.hero; const v = validate(h, E.cards); const st = v.stats; const pf = this.poolFilter;
      const types = [['all', 'Alle'], ['klasse', 'Klasse'], ['standard', 'Standard'], ['ultimate', 'Ultimate'], ['konter', 'Konter'], ['trap', 'Fallen'], ['owned', 'Im Besitz']];
      const pool = collectible().filter(id => !eligible(h, id)).filter(id => {
        const d = CARDS[id];
        if (pf.type === 'owned') { if (!owned(id)) return false; }
        else if (pf.type !== 'all' && !d.types.includes(pf.type)) return false;
        if (pf.q && !(d.name + ' ' + d.text + ' ' + (window.FX_DESC ? window.FX_DESC.CARD[id] || '' : '')).toLowerCase().includes(pf.q.toLowerCase())) return false;
        return true;
      }).sort((a, b) => (CARDS[b].cls === h) - (CARDS[a].cls === h) || a - b);
      const rows = Object.entries(E.cards).filter(([, n]) => n > 0).map(([k]) => +k)
        .sort((a, b) => (CARDS[b].cls === h) - (CARDS[a].cls === h) || RARITIES.indexOf(rarityOf(a)) - RARITIES.indexOf(rarityOf(b)) || CARDS[a].name.localeCompare(CARDS[b].name));
      const bar = (n, max, label, warn) => `<div class="ds-bar ${warn ? 'warn' : ''}"><span>${label}</span><i style="--p:${Math.min(1, n / max)}"></i><b>${n}/${max}</b></div>`;
      return `<div class="editor" style="--cc:${CLASS_INFO[h].color}">
        <div class="ed-top">
          <button class="btn small ghost" data-edback>‹ Alle Decks</button>
          <span class="ed-hero">${ICONS().SIGILS[CLASS_INFO[h].sigil]} ${HEROES[h].name}</span>
          <input class="ed-name" data-edname value="${esc(E.name)}" maxlength="40">
          <button class="btn small" data-edstarter>Starterdeck laden</button>
          <button class="btn small" data-edfill ${st.total >= DECK_SIZE ? 'disabled' : ''}>Automatisch auffüllen</button>
          <button class="btn small" data-edclear>Leeren</button>
          ${E.id ? '<button class="btn small" data-eddel>Löschen</button>' : ''}
          <button class="btn small gold" data-edsave>${v.ok ? 'Speichern & benutzen' : 'Speichern'}</button>
        </div>
        <div class="ed-main">
          <div class="ed-pool">
            <div class="ed-filters">${types.map(([k, l]) => `<button class="btn small ${pf.type === k ? 'on' : ''}" data-ptype="${k}">${l}</button>`).join('')}<input class="search" data-pq placeholder="Name oder Wirkung suchen …" value="${esc(pf.q)}"></div>
            <div class="ed-hint">Klick = hinzufügen · Rechtsklick = entfernen · Überfahren zeigt, was die Karte bewirkt</div>
            <div class="ed-grid">${pool.map(id => {
              const n = E.cards[id] || 0; const reason = addReason(h, E.cards, id);
              return `<div class="pc ${owned(id) ? '' : 'locked'} ${reason ? 'blocked' : ''} ${n ? 'indeck' : ''}" data-pool="${id}" data-tip="${esc(reason || 'Hinzufügen')}">
                ${R().cardHTML({ id }, { cls: S.relic[id] ? 'relic' : '' })}
                <div class="pc-meta">${rarityBadge(id)}<span class="pc-n">${n ? `${n}× im Deck` : ''}</span><span class="pc-own">${owned(id)}/${cardLimit(id)}</span></div>
              </div>`;
            }).join('')}</div>
          </div>
          <aside class="ed-deck">
            <div class="ds-count ${st.total === DECK_SIZE ? 'ok' : ''}"><b>${st.total}</b> / ${DECK_SIZE} Karten</div>
            ${bar(st.ult, 3, 'Ultimates', st.ult > 3)}${bar(st.traps, 5, 'Fallen', st.traps > 5)}
            <div class="ds-mix"><span>Klasse ${st.cls}</span><span>Standard ${st.std}</span><span>Konter ${st.konter}</span></div>
            <div class="ds-list">${rows.map(id => `<div class="dr r-${rarityOf(id)}" style="--rc:${RAR[rarityOf(id)].color}" data-row="${id}">
                <span class="dr-n">${E.cards[id]}×</span><span class="dr-name">${esc(CARDS[id].name)}</span>
                <span class="dr-t">${CARDS[id].types.includes('ultimate') ? 'U' : ''}${CARDS[id].types.includes('konter') ? '⚡' : ''}${CARDS[id].types.includes('trap') ? 'F' : ''}</span>
                <button class="dr-b" data-minus="${id}" title="Entfernen">−</button><button class="dr-b" data-plus="${id}" title="Hinzufügen" ${addReason(h, E.cards, id) ? 'disabled' : ''}>+</button>
              </div>`).join('') || '<p class="sub">Noch leer – klicke links auf Karten oder nutze „Automatisch auffüllen“.</p>'}</div>
            <div class="ds-val ${v.ok ? 'ok' : ''}">${v.ok ? '✓ Regelkonform – bereit für die Schlacht' : v.errs.slice(0, 4).map(e => `<div>• ${esc(e)}</div>`).join('')}</div>
          </aside>
        </div>
      </div>`;
    },
    addCard(id) {
      const E = this.edit; const reason = addReason(E.hero, E.cards, id);
      if (reason) { toast(reason); return; }
      E.cards[id] = (E.cards[id] || 0) + 1; E.dirty = true; window.FX_SFX.play('click'); this.renderEditorKeepScroll();
    },
    removeCard(id) {
      const E = this.edit; if (!E.cards[id]) return;
      E.cards[id]--; if (!E.cards[id]) delete E.cards[id]; E.dirty = true; this.renderEditorKeepScroll();
    },
    renderEditorKeepScroll() {
      const g = $('.ed-grid'), l = $('.ds-list');
      const a = g ? g.scrollTop : 0, b = l ? l.scrollTop : 0;
      this.render();
      if ($('.ed-grid')) $('.ed-grid').scrollTop = a;
      if ($('.ds-list')) $('.ds-list').scrollTop = b;
    },
    saveDeck() {
      const E = this.edit; const v = validate(E.hero, E.cards);
      if (!E.id) { E.id = 'd' + Date.now().toString(36); DK.decks.push({ id: E.id, hero: E.hero, name: E.name, cards: {} }); }
      const d = DK.decks.find(x => x.id === E.id);
      d.name = E.name.trim() || 'Deck'; d.cards = { ...E.cards };
      if (v.ok) DK.active[E.hero] = E.id;
      saveDecks(); E.dirty = false;
      toast(v.ok ? `„${d.name}“ gespeichert und für ${HEROES[E.hero].name} aktiviert.` : `„${d.name}“ gespeichert (noch nicht spielbereit).`);
      window.FX_SFX.play('flag');
      this.render();
    },

    /* ----- Ereignisse ----- */
    onClick(e) {
      const t = (s) => e.target.closest(s);
      let b;
      if ((b = t('[data-tab]'))) { this.tab = b.dataset.tab; if (this.tab !== 'decks') this.edit = this.edit; window.FX_SFX.play('click'); this.render(); return; }
      if (t('[data-daily]')) { claimDaily(); window.FX_SFX.play('flag'); this.render(); return; }
      if ((b = t('[data-buy]'))) { this.openPack(b.dataset.buy, false); return; }
      if ((b = t('[data-free]'))) { this.openPack(b.dataset.free, true); return; }
      if ((b = t('[data-fcls]'))) { this.filter.cls = b.dataset.fcls; this.render(); return; }
      if ((b = t('[data-frar]'))) { this.filter.rar = b.dataset.frar; this.render(); return; }
      if ((b = t('[data-fmiss]'))) { this.filter.missing = b.checked; this.render(); return; }
      if ((b = t('.coll-grid [data-card]'))) { this.zoomCard(+b.dataset.card); return; }
      if ((b = t('[data-use]'))) { const [h, id] = b.dataset.use.split('|'); if (id) DK.active[h] = id; else delete DK.active[h]; saveDecks(); toast(id ? 'Deck aktiviert.' : 'Starterdeck aktiviert.'); this.render(); return; }
      if ((b = t('[data-editdeck]'))) { const d = DK.decks.find(x => x.id === b.dataset.editdeck); this.edit = { id: d.id, hero: d.hero, name: d.name, cards: { ...d.cards }, dirty: false }; this.render(); return; }
      if ((b = t('[data-newdeck]'))) { const [h, m] = b.dataset.newdeck.split('|'); this.newDeck(h, m); return; }
      if (!this.edit) return;
      if (t('[data-edback]')) { if (this.edit.dirty && !confirm('Ungespeicherte Änderungen verwerfen?')) return; this.edit = null; this.render(); return; }
      if (t('[data-edstarter]')) { this.edit.cards = starterCards(this.edit.hero); const v = validate(this.edit.hero, this.edit.cards); if (!v.ok) this.edit.cards = autoFill(this.edit.hero, Object.fromEntries(Object.entries(this.edit.cards).map(([k, n]) => [k, Math.min(n, owned(+k))]))); this.edit.dirty = true; this.render(); return; }
      if (t('[data-edfill]')) { const before = deckStats(this.edit.cards).total; this.edit.cards = autoFill(this.edit.hero, this.edit.cards); this.edit.dirty = true; toast(`${deckStats(this.edit.cards).total - before} Karten ergänzt.`); this.render(); return; }
      if (t('[data-edclear]')) { this.edit.cards = {}; this.edit.dirty = true; this.render(); return; }
      if (t('[data-eddel]')) { if (!confirm('Dieses Deck löschen?')) return; DK.decks = DK.decks.filter(d => d.id !== this.edit.id); if (DK.active[this.edit.hero] === this.edit.id) delete DK.active[this.edit.hero]; saveDecks(); this.edit = null; this.render(); return; }
      if (t('[data-edsave]')) { this.saveDeck(); return; }
      if ((b = t('[data-ptype]'))) { this.poolFilter.type = b.dataset.ptype; this.render(); return; }
      if ((b = t('[data-minus]'))) { this.removeCard(+b.dataset.minus); return; }
      if ((b = t('[data-plus]'))) { this.addCard(+b.dataset.plus); return; }
      if ((b = t('[data-pool]'))) { this.addCard(+b.dataset.pool); return; }
    },
    onInput(e) {
      const el = e.target;
      if (el.matches('[data-fq]')) { this.filter.q = el.value; this.rerenderKeepFocus('[data-fq]'); }
      if (el.matches('[data-pq]')) { this.poolFilter.q = el.value; this.rerenderKeepFocus('[data-pq]'); }
      if (el.matches('[data-edname]')) { this.edit.name = el.value; this.edit.dirty = true; }
    },
    rerenderKeepFocus(sel) {
      const el = $(sel); const pos = el ? el.selectionStart : 0;
      this.render();
      const n = $(sel); if (n) { n.focus(); n.setSelectionRange(pos, pos); }
    }
  };
  function rarityBadgeName(r) { return `<span class="rar-badge r-${r}" style="--rc:${RAR[r].color}">${RAR[r].name}</span>`; }

  load(); loadDecks();
  window.FX_COLL = Object.assign(C, {
    RAR, RARITIES, rarityOf, cardLimit, addReason, validate, autoFill, starterCards, deckStats, activeDeckList,
    rewardGame, rewardPuzzle, grant, claimDaily, dailyAvailable, generatePack, buyPack, craft,
    state: () => S, decks: () => DK, reload: () => { load(); loadDecks(); }, savedDecks: (h) => DK.decks.filter(d => d.hero === h), setActive: (h, id) => { if (id) DK.active[h] = id; else delete DK.active[h]; saveDecks(); }, activeId: (h) => DK.active[h] || ''
  });
})();
