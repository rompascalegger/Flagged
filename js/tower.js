/* =========================================================
   FLAGGED – Tower of Fear (Endgame) & Deckwahl vor jedem Kampf
   5 Ligen (4 Klassen + ???) × 8 Bosse, je Boss eine Medaille,
   danach der letzte Endboss: alle vier Klassen in Folge, je 1 Leben.
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const { HEROES, CLASS_INFO } = window.FX_CARDS;
  const { SIGILS } = window.FX_ICONS;
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HERO_ORDER = ['assassin', 'knight', 'ranger', 'mage'];
  const KEY = 'flagged.tower.v1';

  /* ---------------- Medaillen ---------------- */
  const TIERS = [
    { id: 'bronze', name: 'Bronze', c: ['#ffd8ae', '#c47a3e', '#5b2c0e'], lvl: 'medium', bonus: {} },
    { id: 'silver', name: 'Silber', c: ['#ffffff', '#b9c0cc', '#474d57'], lvl: 'hard', bonus: { start: 3, walls: 12, drawEvery: 3 } },
    { id: 'gold', name: 'Gold', c: ['#fff4b8', '#e8b230', '#7a4c05'], lvl: 'hard', bonus: { start: 3, walls: 12, hand: 6, drawEvery: 3 } },
    { id: 'platinum', name: 'Platin', c: ['#f4fcff', '#a7dbe6', '#3b6874'], lvl: 'boss', bonus: { start: 3, walls: 12, hand: 6, drawEvery: 2, sight: true } },
    { id: 'diamond', name: 'Diamant', c: ['#effcff', '#59cfff', '#0f4f82'], lvl: 'boss', bonus: { start: 4, walls: 13, hand: 6, drawEvery: 2, playEvery: 3, sight: true } },
    { id: 'master', name: 'Meister', c: ['#ffb8ad', '#e0213a', '#4a050e'], lvl: 'boss', bonus: { start: 4, walls: 13, hand: 6, drawEvery: 2, playEvery: 3, sight: true, lives: 5 } },
    { id: 'grandmaster', name: 'Grossmeister', c: ['#f3d2ff', '#a63ee8', '#2f0654'], lvl: 'boss', bonus: { start: 4, walls: 14, hand: 7, drawEvery: 2, playEvery: 2, sight: true, lives: 4 } },
    { id: 'champion', name: 'Flaggenchampion', c: ['#d9d3ff', '#4b3ae0', '#0e0640'], lvl: 'boss', bonus: { start: 5, walls: 15, hand: 7, drawEvery: 1, playEvery: 2, sight: true, lives: 3 } }
  ];
  const FINAL = { lvl: 'boss', bonus: { start: 4, walls: 13, hand: 6, drawEvery: 2, playEvery: 3, sight: true }, relay: HERO_ORDER.slice() };

  const LINES = [
    { id: 'assassin', title: 'Liga der Schatten', names: ['Schattenläufer', 'Klingenflüsterer', 'Giftnebel', 'Die Lautlose', 'Nachtmahr-Klinge', 'Herrin der Masken', 'Der Gesichtslose', 'Die Schattenkaiserin'] },
    { id: 'knight', title: 'Liga des Eisens', names: ['Eisenwache', 'Der Rostige Schwur', 'Blutbanner', 'Kerkerritter', 'Der Gefallene Paladin', 'Eidbrecher', 'Der Schwarze Kastellan', 'König ohne Krone'] },
    { id: 'ranger', title: 'Liga der Wildnis', names: ['Fährtenleser', 'Dornenschütze', 'Wolfsmutter', 'Der Rabenjäger', 'Pfeil der Dämmerung', 'Hüter des Totwalds', 'Die Wilde Jagd', 'Herr der Wölfe'] },
    { id: 'mage', title: 'Liga des Äthers', names: ['Funkenadept', 'Runenwirker', 'Der Spiegelmagier', 'Hexer der Tiefe', 'Der Zeitweber', 'Astralfürst', 'Der Leerenseher', 'Erzmagier des Abgrunds'] },
    { id: 'mystery', title: '???', names: ['Das Echo', 'Splitterseele', 'Die Chimäre', 'Das Ungesehene', 'Der Vierfache', 'Hydra der Klassen', 'Der Turmgeist', 'Das Ende aller Klassen'] }
  ];
  const FIRST_GOLD = [80, 120, 160, 220, 300, 400, 520, 700];

  let uid = 0;
  function medalSVG(tier, o = {}) {
    const T = TIERS[tier]; const [c1, c2, c3] = T.c; const k = 'md' + (++uid);
    const leaves = (side) => Array.from({ length: 7 }, (_, i) => {
      const ph = (22 + i * 19) * Math.PI / 180; const r = 50;
      const x = 60 + side * r * Math.sin(ph), y = 62 + r * Math.cos(ph);
      const rot = side * (-(22 + i * 19) - 90);
      return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="8" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="url(#${k}r)" stroke="${c3}" stroke-width=".8"/>`;
    }).join('');
    const rays = tier >= 7 ? Array.from({ length: 16 }, (_, i) => `<path d="M60 60 L${60 + 58 * Math.cos(i * Math.PI / 8 - 0.07)} ${60 + 58 * Math.sin(i * Math.PI / 8 - 0.07)} L${60 + 58 * Math.cos(i * Math.PI / 8 + 0.07)} ${60 + 58 * Math.sin(i * Math.PI / 8 + 0.07)} Z" fill="url(#${k}ray)"/>`).join('') : '';
    const crown = tier >= 6 ? `<path d="M44 20 L48 8 L54 15 L60 4 L66 15 L72 8 L76 20 Z" fill="url(#${k}r)" stroke="${c3}" stroke-width="1.2"/><circle cx="60" cy="5" r="2.4" fill="${c1}"/>` : '';
    const gem = tier >= 4 ? `<path d="M60 18 L66 24 L60 31 L54 24 Z" fill="${c1}" stroke="${c3}" stroke-width="1"/><path d="M60 18 L60 31 M54 24 H66" stroke="${c2}" stroke-width=".6" opacity=".7"/>` : '';
    const stars = tier >= 5 ? `<g fill="${c1}" opacity=".9"><path d="M30 60 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z"/><path d="M90 60 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z"/></g>` : '';
    const iri = tier >= 7 ? `<circle cx="60" cy="62" r="36" fill="url(#${k}iri)" opacity=".55" style="mix-blend-mode:screen"/>` : '';
    return `<svg class="medal-svg" viewBox="0 0 120 120" aria-label="${T.name}-Medaille">
      <defs>
        <radialGradient id="${k}r" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${c1}"/><stop offset=".45" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
        <linearGradient id="${k}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset=".5" stop-color="${c2}"/><stop offset=".52" stop-color="${c3}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
        <radialGradient id="${k}ray"><stop offset="0" stop-color="${c1}" stop-opacity=".9"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>
        <linearGradient id="${k}iri" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5ad8"/><stop offset=".35" stop-color="#6a5cff"/><stop offset=".7" stop-color="#3ad0ff"/><stop offset="1" stop-color="#b35bff"/></linearGradient>
      </defs>
      ${rays ? `<g class="m-rays">${rays}</g>` : ''}
      ${tier >= 2 ? `<g class="m-laurel">${leaves(1)}${leaves(-1)}</g>` : ''}
      <circle cx="60" cy="62" r="44" fill="url(#${k}r)" stroke="${c3}" stroke-width="2"/>
      <circle cx="60" cy="62" r="36" fill="url(#${k}f)" stroke="${c1}" stroke-opacity=".7" stroke-width="1.4"/>
      <circle cx="60" cy="62" r="31" fill="none" stroke="${c3}" stroke-opacity=".55" stroke-width="1" stroke-dasharray="2 3"/>
      ${iri}
      <g transform="translate(60 63)">
        <path d="M-9 -19 V19" stroke="${c3}" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M-7 -18 C2 -23 8 -12 18 -16 L12 -8 L18 0 C8 -3 2 -12 -7 -6 Z" fill="${c3}" opacity=".85"/>
        <path d="M-7 -18 C2 -23 8 -12 18 -16 L12 -8 L18 0 C8 -3 2 -12 -7 -6 Z" fill="${c1}" opacity=".35" transform="translate(-.8 -.8)"/>
      </g>
      ${stars}${gem}${crown}
    </svg>`;
  }
  function medalHTML(tier, o = {}) {
    return `<div class="medal t-${TIERS[tier].id} ${o.cls || ''}" style="--md:${TIERS[tier].c[1]};--md1:${TIERS[tier].c[0]};--d:${(o.delay || 0).toFixed(2)}s">${medalSVG(tier)}</div>`;
  }
  function crownHTML(o = {}) {
    return `<div class="medal t-final ${o.cls || ''}"><svg class="medal-svg" viewBox="0 0 120 120"><defs><linearGradient id="fcr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c8"/><stop offset=".4" stop-color="#f0a83a"/><stop offset=".7" stop-color="#b0243f"/><stop offset="1" stop-color="#3a0a3e"/></linearGradient></defs>
      <path d="M18 88 L24 34 L44 58 L60 22 L76 58 L96 34 L102 88 Z" fill="url(#fcr)" stroke="#2a0614" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="18" y="88" width="84" height="12" rx="3" fill="url(#fcr)" stroke="#2a0614" stroke-width="2"/>
      ${['#2cae95', '#d0893a', '#8db33f', '#4f7fe6'].map((c, i) => `<circle cx="${33 + i * 18}" cy="94" r="4" fill="${c}" stroke="#14060a"/>`).join('')}
      <circle cx="60" cy="22" r="5" fill="#fff" stroke="#2a0614"/><circle cx="24" cy="34" r="4" fill="#ffd27a"/><circle cx="96" cy="34" r="4" fill="#ffd27a"/>
    </svg></div>`;
  }

  /* ---------------- Fortschritt ---------------- */
  let ST = null;
  function load() { try { ST = JSON.parse(localStorage.getItem(KEY)); } catch (e) { ST = null; } if (!ST || !ST.m) ST = { m: {}, final: 0, tries: 0 }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } }
  const has = (line, tier) => !!ST.m[`${line}:${tier}`];
  const allBronze = () => HERO_ORDER.every(h => has(h, 0));
  const count = () => Object.keys(ST.m).length;
  function unlocked(line, tier) {
    if (line === 'mystery' && !allBronze()) return false;
    return tier === 0 || has(line, tier - 1);
  }
  const finalUnlocked = () => count() >= 40;
  function bossInfo(line, tier) {
    const L = LINES.find(l => l.id === line);
    return { line, tier, name: L.names[tier], league: L.title, cls: line, T: TIERS[tier] };
  }
  function modsText(b, opts = {}) {
    const out = [];
    out.push(`KI-Stufe: <b>${{ medium: 'Medium', hard: 'Stark', boss: 'Endboss' }[opts.lvl]}</b>`);
    if (b.start) out.push(`${b.start} Startkarten`);
    if (b.walls) out.push(`${b.walls} Wände`);
    if (b.hand) out.push(`Handlimit ${b.hand}`);
    if (b.drawEvery) out.push(b.drawEvery === 1 ? 'zieht jeden Zug 1 Extrakarte' : `jeden ${b.drawEvery}. Zug 1 Extrakarte`);
    if (b.playEvery) out.push(`jeden ${b.playEvery}. Zug +1 Karte spielbar`);
    if (b.sight) out.push('durchschaut Schattenklone');
    if (b.lives) out.push(`<span class="bad">Du hast nur ${b.lives} Leben</span>`);
    return out;
  }

  /* ---------------- Deckwahl (wie vor jedem Kampf in Hearthstone) ---------------- */
  const DP = {
    sel: null,
    decksAll() {
      const C = window.FX_COLL; const out = [];
      for (const h of HERO_ORDER) {
        out.push({ hero: h, id: '', name: 'Starterdeck', cards: C.starterCards(h), ok: true, starter: true });
        for (const d of C.savedDecks(h)) out.push({ hero: h, id: d.id, name: d.name, cards: d.cards, ok: C.validate(h, d.cards).ok });
      }
      return out;
    },
    boxHTML(d, i) {
      const ci = CLASS_INFO[d.hero]; const st = window.FX_COLL.deckStats(d.cards);
      const on = this.sel && this.sel.hero === d.hero && this.sel.id === d.id;
      return `<button class="dbox ${on ? 'on' : ''} ${d.ok ? '' : 'bad'}" data-dpi="${i}" style="--cc:${ci.color};--cc2:${ci.color2}" ${d.ok ? '' : 'disabled'}>
        <span class="db-lid"></span>
        <span class="db-sig">${SIGILS[ci.sigil]}</span>
        <b class="db-name">${esc(d.name)}</b>
        <small class="db-hero">${HEROES[d.hero].name}</small>
        <span class="db-count">${d.ok ? `${st.total} Karten` : `unvollständig (${st.total}/40)`}</span>
      </button>`;
    },
    open(o) {
      // o: { title, sub, onPick(hero, list), preferHero }
      const C = window.FX_COLL;
      const all = this.decksAll();
      let last = null; try { last = JSON.parse(localStorage.getItem('flagged.lastdeck')); } catch (e) { }
      const pref = o.preferHero || (last && last.hero) || 'knight';
      const prefId = last && last.hero === pref ? last.id : C.activeId(pref);
      this.sel = all.find(d => d.hero === pref && d.id === prefId && d.ok) || all.find(d => d.hero === pref) || all[0];
      const draw = () => {
        const d = this.sel; const st = C.deckStats(d.cards);
        const m = window.FX_UI.modal(`<div class="dp">
          <h3>${esc(o.title || 'Wähle dein Deck')}</h3>${o.sub ? `<p class="sub">${o.sub}</p>` : ''}
          <div class="dp-main">
            <div class="dp-grid">${all.map((x, i) => this.boxHTML(x, i)).join('')}
              <button class="dbox new" data-dpnew><span class="db-sig">+</span><b class="db-name">Neues Deck</b><small class="db-hero">bauen</small></button></div>
            <div class="dp-side">
              <div class="dp-portrait" style="--cc:${CLASS_INFO[d.hero].color};--cc2:${CLASS_INFO[d.hero].color2}"><span>${SIGILS[CLASS_INFO[d.hero].sigil]}</span></div>
              <div class="dp-hname">${HEROES[d.hero].name} <small>· ${CLASS_INFO[d.hero].alt}</small></div>
              <div class="dp-htext">${window.FX_ICONS.renderText ? window.FX_ICONS.renderText(HEROES[d.hero].text) : esc(HEROES[d.hero].text)}</div>
              <div class="dp-dname">${esc(d.name)}</div>
              <div class="dp-stats"><span><b>${st.total}</b> Karten</span><span><b>${st.cls}</b> Klasse</span><span><b>${st.std}</b> Neutral</span><span><b>${st.konter}</b> Konter</span><span><b>${st.traps}</b> Fallen</span><span><b>${st.ult}</b> Ultimates</span></div>
            </div>
          </div>
          <div class="modal-btns"><button class="btn ghost" data-dpx>Zurück</button><button class="btn" data-dpedit>Decks bearbeiten</button><button class="btn gold big" data-dpgo>${esc(o.go || 'Kampf beginnen')}</button></div>
        </div>`, 'wide deckpick');
        m.onclick = (e) => {
          const b = e.target.closest('[data-dpi],[data-dpx],[data-dpgo],[data-dpedit],[data-dpnew]'); if (!b) return;
          window.FX_SFX.play('click');
          if (b.dataset.dpi !== undefined) { const x = all[+b.dataset.dpi]; if (x.ok) { this.sel = x; draw(); } return; }
          if (b.hasAttribute('data-dpx')) { window.FX_UI.closeModal(); o.onCancel && o.onCancel(); return; }
          if (b.hasAttribute('data-dpedit') || b.hasAttribute('data-dpnew')) { window.FX_UI.closeModal(); window.FX_COLL.open('decks', this.sel.hero); return; }
          if (b.hasAttribute('data-dpgo')) {
            const s = this.sel;
            C.setActive(s.hero, s.id);
            try { localStorage.setItem('flagged.lastdeck', JSON.stringify({ hero: s.hero, id: s.id })); } catch (e2) { }
            window.FX_UI.closeModal();
            o.onPick(s.hero, s.id ? C.activeDeckList(s.hero) : null);
          }
        };
      };
      draw();
    }
  };

  /* ---------------- Turm-Bildschirm ---------------- */
  const T = {
    TIERS, LINES, FINAL, medalHTML, crownHTML, current: null,
    init() {
      load();
      const sec = document.createElement('section');
      sec.id = 'screen-tower'; sec.className = 'screen';
      sec.innerHTML = `<div class="tw-bg"></div><canvas id="smoke-tower"></canvas><div class="tw-fog"></div>
        <div class="tw-wrap">
          <header class="sh"><button class="btn small ghost" data-nav="title">‹ Zurück</button><h2 class="tw-title">Tower of Fear</h2><button class="btn small tw-casebtn" data-tw="case"></button></header>
          <div class="tw-sub">Fünf Ligen · Vierzig Schrecken · Ein Herr des Turms</div>
          <div id="tw-tower" class="tw-tower"></div>
        </div>`;
      document.body.insertBefore(sec, document.querySelector('#screen-game'));
      sec.addEventListener('click', (e) => this.onClick(e));
      this.smoke = window.FX_SMOKE.create($('#smoke-tower'), { density: 0.55, embers: true, alpha: 0.55, rise: 0.8 });
    },
    open() {
      load();
      this.render();
      this.smoke.start();
      if (!this.greeted) { this.greeted = true; setTimeout(() => { window.FX_SFX.play('boss'); }, 120); }
    },
    close() { this.smoke && this.smoke.stop(); },
    render() {
      const el = $('#tw-tower'); if (!el) return;
      const n = count();
      $('.tw-casebtn').innerHTML = `${medalSVG(Math.min(7, Math.floor(n / 5)))}<span>Medaillen ${n}/40</span>`;
      const fin = finalUnlocked();
      const apex = `<button class="tw-apex ${fin ? 'open' : 'locked'} ${ST.final ? 'done' : ''}" data-twfinal>
        <div class="tw-apex-crown">${ST.final ? crownHTML({ cls: 'shine' }) : `<div class="socket big">${fin ? crownHTML({ cls: 'ghost' }) : '<span class="lock">✕</span>'}</div>`}</div>
        <div class="tw-apex-txt"><b>Die Vier Schrecken</b><small>${fin ? 'Letzter Endboss · alle vier Klassen in Folge, je 1 Leben' : `Versiegelt · ${n}/40 Medaillen`}</small></div>
      </button>`;
      const heads = LINES.map(L => {
        const ci = CLASS_INFO[L.id]; const lock = L.id === 'mystery' && !allBronze();
        return `<div class="tw-head ${lock ? 'locked' : ''}" style="--cc:${ci.color}"><span class="tw-hsig">${lock ? '?' : SIGILS[ci.sigil]}</span><b>${L.id === 'mystery' ? '???' : ci.alt}</b><small>${lock ? 'Besiege jede Klasse in Bronze' : L.title}</small></div>`;
      }).join('');
      let rows = '';
      for (let t = TIERS.length - 1; t >= 0; t--) {
        const cells = LINES.map(L => {
          const done = has(L.id, t), open = unlocked(L.id, t);
          const mys = L.id === 'mystery';
          const name = (mys && !open && !done) ? '???' : L.names[t];
          return `<button class="tw-node ${done ? 'done' : open ? 'open' : 'locked'}" data-twl="${L.id}" data-twt="${t}" style="--md:${TIERS[t].c[1]}" title="${esc(name)} · ${TIERS[t].name}">
            <div class="socket">${done ? medalHTML(t, { delay: (t * 0.37 + LINES.indexOf(L) * 0.21) % 3 }) : open ? `<span class="tw-glyph">${SIGILS[CLASS_INFO[L.id].sigil]}</span>` : '<span class="lock">✕</span>'}</div>
            <span class="tw-name">${esc(name)}</span>
          </button>`;
        }).join('');
        rows += `<div class="tw-row t-${TIERS[t].id}"><div class="tw-tier" style="--md:${TIERS[t].c[1]};--md1:${TIERS[t].c[0]}"><span>${TIERS[t].name}</span></div>${cells}</div>`;
      }
      el.innerHTML = `${apex}<div class="tw-floors">${rows}</div><div class="tw-heads"><div></div>${heads}</div>`;
    },
    onClick(e) {
      const c = e.target.closest('[data-tw="case"]'); if (c) { window.FX_SFX.play('click'); this.showCase(); return; }
      const f = e.target.closest('[data-twfinal]'); if (f) { window.FX_SFX.play('click'); this.showFinal(); return; }
      const n = e.target.closest('[data-twl]'); if (!n) return;
      window.FX_SFX.play('click');
      this.showBoss(n.dataset.twl, +n.dataset.twt);
    },
    showBoss(line, tier) {
      const B = bossInfo(line, tier); const ci = CLASS_INFO[line];
      const open = unlocked(line, tier), done = has(line, tier);
      if (!open && !done) {
        const why = line === 'mystery' && !allBronze() ? 'Besiege zuerst jede Klasse in Bronze, um das ??? zu entsiegeln.' : `Besiege zuerst ${LINES.find(l => l.id === line).names[tier - 1]} (${TIERS[tier - 1].name}).`;
        const m = window.FX_UI.modal(`<div class="tw-boss locked"><div class="socket big"><span class="lock">✕</span></div><h3>${line === 'mystery' ? '???' : esc(B.name)}</h3><p class="sub">${why}</p><div class="modal-btns"><button class="btn ghost" data-x>Zurück</button></div></div>`, 'tower-modal');
        m.onclick = (e) => { if (e.target.closest('[data-x]')) window.FX_UI.closeModal(); };
        return;
      }
      const mods = modsText(B.T.bonus, { lvl: B.T.lvl });
      const m = window.FX_UI.modal(`<div class="tw-boss" style="--cc:${ci.color};--md:${B.T.c[1]};--md1:${B.T.c[0]}">
        <div class="tw-boss-top"><div class="tw-portrait"><span>${SIGILS[ci.sigil]}</span></div>${medalHTML(tier, { cls: done ? '' : 'preview' })}</div>
        <div class="tw-league">${esc(B.league)} · Boss ${tier + 1} von 8</div>
        <h3>${esc(B.name)}</h3>
        <div class="tw-cls">${line === 'mystery' ? 'Der Namenlose – alle 4 Heldenfähigkeiten, alle Klassenkarten' : `${HEROES[line].name} (${ci.alt})`}</div>
        <ul class="tw-mods">${mods.map(x => `<li>${x}</li>`).join('')}</ul>
        <div class="tw-reward">${done ? `Bereits errungen · erneuter Sieg: +25 Gold` : `Belohnung: <b>${TIERS[tier].name}-Medaille</b> · +${FIRST_GOLD[tier]} Gold${tier >= 4 ? ' · 1 Gratis-Booster' : ''}`}</div>
        <div class="modal-btns"><button class="btn ghost" data-x>Zurück</button><button class="btn gold big" data-go>Herausfordern</button></div>
      </div>`, 'tower-modal');
      m.onclick = (e) => {
        if (e.target.closest('[data-x]')) { window.FX_UI.closeModal(); return; }
        if (e.target.closest('[data-go]')) this.challenge({ line, tier });
      };
    },
    showFinal() {
      const n = count(); const fin = finalUnlocked();
      const m = window.FX_UI.modal(`<div class="tw-boss final">
        <div class="tw-boss-top">${fin || ST.final ? crownHTML({ cls: 'shine' }) : '<div class="socket big"><span class="lock">✕</span></div>'}</div>
        <div class="tw-league">Die Spitze des Turms</div>
        <h3>Die Vier Schrecken</h3>
        <div class="tw-four">${HERO_ORDER.map((h, i) => `<div style="--cc:${CLASS_INFO[h].color}"><span>${SIGILS[CLASS_INFO[h].sigil]}</span><b>${i + 1}. ${CLASS_INFO[h].alt}</b></div>`).join('')}</div>
        <p class="sub">${fin ? 'Ein einziger Kampf. Jede Klasse erhebt sich sofort, wenn die vorige fällt – nur eine zugleich, jede mit nur einem Leben. Schnappe sie oder bringe die Flagge heim. Du behältst deine Leben über alle vier Schrecken.' : `Versiegelt. Erringe alle 40 Medaillen (${n}/40), um die Spitze zu betreten.`}</p>
        ${fin ? `<ul class="tw-mods">${modsText(FINAL.bonus, { lvl: FINAL.lvl }).map(x => `<li>${x}</li>`).join('')}</ul><div class="tw-reward">Belohnung: <b>Krone des Turms</b> · +1500 Gold · 3 Gratis-Booster</div>` : ''}
        <div class="modal-btns"><button class="btn ghost" data-x>Zurück</button>${fin ? '<button class="btn gold big" data-go>Den Turm bezwingen</button>' : ''}</div>
      </div>`, 'tower-modal');
      m.onclick = (e) => {
        if (e.target.closest('[data-x]')) { window.FX_UI.closeModal(); return; }
        if (e.target.closest('[data-go]')) this.challenge({ final: true });
      };
    },
    showCase() {
      const n = count();
      const rows = LINES.map(L => {
        const ci = CLASS_INFO[L.id]; const lock = L.id === 'mystery' && !allBronze();
        return `<div class="mc-row"><div class="mc-line" style="--cc:${ci.color}"><span>${lock ? '?' : SIGILS[ci.sigil]}</span><b>${L.id === 'mystery' ? '???' : ci.alt}</b></div>
          ${TIERS.map((T2, t) => `<div class="mc-slot" title="${esc(L.names[t])} · ${T2.name}"><div class="socket">${has(L.id, t) ? medalHTML(t, { delay: (t * 0.41 + LINES.indexOf(L) * 0.3) % 3 }) : `<span class="mc-empty" style="--md:${T2.c[1]}"></span>`}</div></div>`).join('')}</div>`;
      }).join('');
      const m = window.FX_UI.modal(`<div class="mcase">
        <h3>Medaillenschrein</h3><p class="sub">${n} von 40 Medaillen${ST.final ? ' · Krone des Turms errungen' : ''}</p>
        <div class="mc-velvet">
          <div class="mc-row mc-headrow"><div></div>${TIERS.map(T2 => `<div class="mc-th" style="--md:${T2.c[1]};--md1:${T2.c[0]}">${T2.name}</div>`).join('')}</div>
          ${rows}
          <div class="mc-crown"><div class="socket big">${ST.final ? crownHTML({ cls: 'shine' }) : '<span class="mc-empty crown"></span>'}</div><small>Krone des Turms</small></div>
        </div>
        <div class="modal-btns"><button class="btn gold" data-x>Schliessen</button></div>
      </div>`, 'wide medal-modal');
      m.onclick = (e) => { if (e.target.closest('[data-x]')) window.FX_UI.closeModal(); };
    },
    challenge(c) {
      const B = c.final ? null : bossInfo(c.line, c.tier);
      DP.open({
        title: 'Wähle dein Deck', go: 'In den Turm',
        sub: c.final ? 'Gegen <b>Die Vier Schrecken</b>' : `Gegen <b>${esc(B.name)}</b> · ${TIERS[c.tier].name}`,
        onCancel: () => (c.final ? this.showFinal() : this.showBoss(c.line, c.tier)),
        onPick: (hero, list) => this.start(c, hero, list)
      });
    },
    start(c, hero, list) {
      this.current = { ...c, hero, list };
      ST.tries++; save();
      const B = c.final ? null : bossInfo(c.line, c.tier);
      const T2 = c.final ? FINAL : TIERS[c.tier];
      window.FX_MAIN.startGame({
        hero, deckList: list, op: c.final ? FINAL.relay[0] : c.line, level: T2.lvl, bonus: { ...T2.bonus }, relay: c.final ? FINAL.relay.slice() : null,
        music: 'towerfight',
        tower: { label: c.final ? 'Die Vier Schrecken' : `${B.name} · ${T2.name}`, tier: c.final ? 8 : c.tier, line: c.line, final: !!c.final },
        intro: async (UI) => {
          window.FX_SFX.play('boss');
          await UI.announce(c.final ? 'Die Spitze des Turms' : B.league, 'blood');
          await UI.announce(c.final ? 'Die Vier Schrecken erwachen' : B.name, c.final ? 'blood' : 'silver');
        }
      });
    },
    // Ergebnis nach dem Kampf: liefert HTML für das Spielende-Fenster
    onGameOver(win, g) {
      const tw = g.opts.tower; if (!tw) return null;
      if (!win) return { html: `<div class="tw-result lose">Der Turm behält seine Opfer. Versuch es erneut.</div>`, gold: 0 };
      const C = window.FX_COLL;
      if (tw.final) {
        const first = !ST.final; ST.final = ST.final || Date.now(); save();
        const gold = first ? C.grant(1500, 3, 'Krone des Turms') : C.grant(100, 0, 'Turm erneut bezwungen');
        return { gold, html: `<div class="tw-result win">${crownHTML({ cls: 'shine award' })}<b>${first ? 'Krone des Turms errungen!' : 'Der Turm fällt erneut.'}</b><small>${first ? 'Du bist Herr des Turms. +1500 Gold · 3 Gratis-Booster' : '+100 Gold'}</small></div>` };
      }
      const k = `${tw.line}:${tw.tier}`; const first = !ST.m[k];
      if (first) ST.m[k] = Date.now();
      save();
      const unlockMys = first && tw.tier === 0 && allBronze() && tw.line !== 'mystery';
      const unlockFinal = first && finalUnlocked();
      const gold = first ? C.grant(FIRST_GOLD[tw.tier], tw.tier >= 4 ? 1 : 0, `${TIERS[tw.tier].name}-Medaille`) : C.grant(25, 0, 'Turmsieg');
      return { gold, html: `<div class="tw-result win">${medalHTML(tw.tier, { cls: 'award' })}<b>${first ? `${TIERS[tw.tier].name}-Medaille errungen!` : 'Sieg im Turm'}</b>
        <small>${first ? `+${FIRST_GOLD[tw.tier]} Gold${tw.tier >= 4 ? ' · 1 Gratis-Booster' : ''}` : '+25 Gold'}</small>
        ${unlockMys ? '<div class="tw-unlock">Das ??? ist entsiegelt – der Namenlose erwartet dich.</div>' : ''}
        ${unlockFinal ? '<div class="tw-unlock">Alle 40 Medaillen! Die Spitze des Turms öffnet sich.</div>' : ''}</div>` };
    },
    retry() { const c = this.current; if (!c) return window.FX_MAIN.nav('tower'); this.start({ line: c.line, tier: c.tier, final: c.final }, c.hero, c.list); },
    count, has
  };

  window.FX_TOWER = T;
  window.FX_DECKPICK = DP;
  window.FX_MEDAL = { medalHTML, medalSVG, crownHTML, TIERS };
  T.init();
})();
