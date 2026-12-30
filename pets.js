/* ============================================================================
 * LearnQuest · Live Pets & Monthly Care (pets.js)
 * Decoupled module — persists inside S.pets (auto-synced to Supabase
 * profiles.progress JSONB with zero DB schema changes).
 *
 * Features:
 *  - Every owned pet (Puppy, Kitten, Bunny, Duck) becomes a live companion
 *    that walks into whichever room the player visits (Living, Bedroom,
 *    Playroom, Garden) and tags along at Sunny Park.
 *  - Gentle real-time hunger & cleanliness decay (never harsh/punishing).
 *  - Interactive care: Feed treat, Clean up messes (clickable on floor too!),
 *    Pet for hearts, and optional nickname.
 *  - Monthly Pet Treats system: players earn coins from quizzes/games and buy
 *    a Monthly Treat Pack (15 treats, 25 coins) each calendar month (YYYY-MM),
 *    or Mini Snack Packs (5 treats, 10 coins) anytime — logged in My Bank!
 * ============================================================================ */
(function (window) {
  'use strict';

  const PET_DEFS = {
    puppy:  { k: 'puppy',  n: 'Puppy',  e: '🐕', img: 'assets/items/puppy.webp',  treat: 'Crunchy Bones',  sound: 'Woof!',  verb: 'wags its tail',    messE: '🐾' },
    kitten: { k: 'kitten', n: 'Kitten', e: '🐈', img: 'assets/items/kitten.webp', treat: 'Salmon Treats',  sound: 'Meow!',  verb: 'purrs loudly',     messE: '🧶' },
    bunny:  { k: 'bunny',  n: 'Bunny',  e: '🐇', img: 'assets/items/bunny.webp',  treat: 'Carrot Bites',   sound: 'Hop!',   verb: 'hops with joy',    messE: '🥕' },
    duck:   { k: 'duck',   n: 'Duck',   e: '🦆', img: 'assets/items/duck.webp',   treat: 'Berry Seeds',    sound: 'Quack!', verb: 'flaps its wings',  messE: '🌾' }
  };

  const PET_KEYS = Object.keys(PET_DEFS);
  const PACK_MONTHLY = { id: 'monthly', n: 'Monthly Treat Pack', qty: 15, price: 25 };
  const PACK_MINI    = { id: 'mini',    n: 'Mini Snack Pack',    qty: 5,  price: 10 };

  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const _clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function ymKey(ts) {
    const d = ts ? new Date(ts) : new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  function ymPretty(ym) {
    const [y, m] = String(ym || ymKey()).split('-').map(Number);
    return new Date(y || 2026, (m || 1) - 1, 1).toLocaleString(undefined, { month: 'long', year: 'numeric' });
  }
  function dayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function ownedPetKeys(home) {
    const h = home || ((typeof HM === 'function') ? HM() : (typeof S !== 'undefined' && S && S.home) || {});
    const set = new Set();
    if (h && h.owned) {
      PET_KEYS.forEach(k => { if ((h.owned[k] || 0) > 0) set.add(k); });
    }
    if (h && Array.isArray(h.placed)) {
      h.placed.forEach(p => { if (p && PET_DEFS[p.k]) set.add(p.k); });
    }
    return [...set];
  }

  function ensureStore() {
    if (typeof S === 'undefined' || !S) return null;
    const ps = S.pets = (S.pets && typeof S.pets === 'object') ? S.pets : {};
    ps.active = ps.active && PET_DEFS[ps.active] ? ps.active : null;
    ps.treats = Number.isFinite(Number(ps.treats)) ? Math.max(0, Math.round(Number(ps.treats))) : 0;
    ps.monthlyMonths = (ps.monthlyMonths && typeof ps.monthlyMonths === 'object') ? ps.monthlyMonths : {};
    ps.byPet = (ps.byPet && typeof ps.byPet === 'object') ? ps.byPet : {};
    ps.careDay = ps.careDay || null;
    ps.careXpCount = Number(ps.careXpCount) || 0;
    ps.lastFeedDay = ps.lastFeedDay || null;
    ps.totFed = Number(ps.totFed) || 0;
    ps.totCleaned = Number(ps.totCleaned) || 0;

    const owned = ownedPetKeys();
    owned.forEach(k => {
      if (!ps.byPet[k] || typeof ps.byPet[k] !== 'object') {
        ps.byPet[k] = {
          name: PET_DEFS[k].n,
          hunger: 72,
          clean: 82,
          happy: 80,
          messes: 0,
          lastTick: Date.now()
        };
      }
      // Give a tiny welcome snack if this is a brand-new pet owner with zero treats ever bought
      if (!ps._welcomed && !Object.keys(ps.monthlyMonths).length && ps.treats === 0) {
        ps.treats = 3;
        ps._welcomed = true;
      }
    });
    if (owned.length && (!ps.active || !owned.includes(ps.active))) {
      ps.active = owned[0];
    }
    return ps;
  }

  function applyDecay(rec) {
    if (!rec) return;
    const now = Date.now();
    const last = Number(rec.lastTick) || now;
    const hrs = Math.max(0, (now - last) / 36e5);
    if (hrs < 0.08) return; // update every ~5 min of elapsed real time
    const capHrs = Math.min(hrs, 72);
    rec.hunger = _clamp(Math.round(rec.hunger - capHrs * 2.2), 12, 100);
    rec.clean  = _clamp(Math.round(rec.clean  - capHrs * 1.4), 15, 100);
    const targetHappy = Math.round((rec.hunger + rec.clean) / 2);
    if (rec.happy > targetHappy) rec.happy = _clamp(Math.round(rec.happy - capHrs * 0.8), 20, 100);
    // Gentle floor messes when cleanliness dips low
    if (rec.clean < 65 && (rec.messes || 0) < 1) rec.messes = 1;
    if (rec.clean < 42 && (rec.messes || 0) < 2) rec.messes = 2;
    if (rec.clean < 25 && (rec.messes || 0) < 3) rec.messes = 3;
    rec.lastTick = now;
  }

  function getActivePet() {
    const owned = ownedPetKeys();
    if (!owned.length) return null;
    const ps = ensureStore();
    const k = owned.includes(ps.active) ? ps.active : owned[0];
    ps.active = k;
    const rec = ps.byPet[k];
    applyDecay(rec);
    return { key: k, def: PET_DEFS[k], rec, store: ps, owned };
  }

  function isMonthlyPaid(ym) {
    const ps = ensureStore();
    if (!ps) return false;
    return !!ps.monthlyMonths[ym || ymKey()];
  }

  function awardCareXp() {
    const ps = ensureStore();
    const td = dayKey();
    if (ps.careDay !== td) { ps.careDay = td; ps.careXpCount = 0; }
    if (ps.careXpCount < 3) {
      ps.careXpCount++;
      if (typeof S !== 'undefined' && S) S.xp = (S.xp || 0) + 5;
      return 5;
    }
    return 0;
  }

  /* ---------- Live Room Animation State ---------- */
  const PET_UI = {
    timer: null,
    ri: 0,
    x: 200,
    y: 416,
    tx: 380,
    ty: 416,
    facing: 1, // 1 = right, -1 = left
    bubble: '',
    bubbleUntil: 0,
    hopUntil: 0,
    stepPhase: 0,
    messPts: [
      { x: 245, y: 424 },
      { x: 472, y: 412 },
      { x: 356, y: 438 }
    ]
  };

  function sayBubble(text, ms) {
    PET_UI.bubble = text;
    PET_UI.bubbleUntil = Date.now() + (ms || 2800);
    renderPetLayer();
  }

  function petMoodText(ap) {
    if (Date.now() < PET_UI.bubbleUntil && PET_UI.bubble) return PET_UI.bubble;
    if (!ap) return '';
    if (ap.rec.hunger < 38) return '🍽️ Hungry!';
    if ((ap.rec.messes || 0) > 0 || ap.rec.clean < 45) return '🧹 Clean up!';
    if (ap.rec.happy >= 85) return '❤️';
    return '';
  }

  function renderMessLayer() {
    const mg = document.getElementById('rm3d-mess');
    if (!mg) return;
    const ap = getActivePet();
    if (!ap || (typeof UW !== 'undefined' && UW && UW.mode === 'visit')) { mg.innerHTML = ''; return; }
    const n = Math.min(3, Math.max(0, ap.rec.messes || 0));
    let html = '';
    for (let i = 0; i < n; i++) {
      const pt = PET_UI.messPts[i] || { x: 320 + i * 70, y: 422 };
      html += `<g class="pet-mess" onclick="event.stopPropagation();petClean(1)" role="button" tabindex="0" aria-label="Clean up pet mess" style="cursor:pointer" transform="translate(${pt.x},${pt.y})">
        <ellipse cx="0" cy="4" rx="18" ry="8" fill="#cbb69d" stroke="#785c42" stroke-width="1" opacity=".88"/>
        <circle cx="-7" cy="0" r="3.5" fill="#9a7b5a"/><circle cx="6" cy="-1" r="4" fill="#8b6b4a"/><circle cx="0" cy="3" r="3" fill="#a88766"/>
        <text x="0" y="-10" text-anchor="middle" font-size="13">${ap.def.messE}</text>
      </g>`;
    }
    mg.innerHTML = html;
  }

  function renderPetLayer() {
    const pg = document.getElementById('rm3d-pets');
    if (!pg) return;
    const ap = getActivePet();
    if (!ap) { pg.innerHTML = ''; return; }
    if (typeof UW !== 'undefined' && UW && UW.mode === 'visit') { pg.innerHTML = ''; return; }
    const sz = 78;
    const px = PET_UI.x, py = PET_UI.y;
    const isMoving = Math.hypot(PET_UI.tx - px, PET_UI.ty - py) > 4;
    const hopping = Date.now() < PET_UI.hopUntil;
    const bob = hopping
      ? -Math.abs(Math.sin(Date.now() / 85)) * 18
      : (isMoving ? -Math.abs(Math.sin(PET_UI.stepPhase)) * 7 : Math.sin(Date.now() / 620) * 1.4);
    const tilt = isMoving ? Math.sin(PET_UI.stepPhase) * 3.5 : 0;
    const sx = PET_UI.facing >= 0 ? 1 : -1;
    const mood = petMoodText(ap);
    const nameLbl = _esc(ap.rec.name || ap.def.n);

    const bubbleHTML = mood
      ? `<g transform="translate(0,${(-sz - 12 + bob).toFixed(1)})">
          <rect x="-46" y="-22" width="92" height="24" rx="12" fill="#fffdf8" stroke="#7d6a58" stroke-width="1.3"/>
          <polygon points="-5,2 5,2 0,8" fill="#fffdf8" stroke="#7d6a58" stroke-width="1.1"/>
          <line x1="-4" y1="2" x2="4" y2="2" stroke="#fffdf8" stroke-width="2"/>
          <text x="0" y="-6" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2f2a24">${_esc(mood)}</text>
        </g>`
      : '';

    pg.innerHTML = `<g class="live-pet-grp" transform="translate(${px.toFixed(1)},${py.toFixed(1)})" onclick="event.stopPropagation();petTap()" role="button" tabindex="0" aria-label="${nameLbl}, tap to pet" style="cursor:pointer">
      <ellipse cx="0" cy="-2" rx="26" ry="7" fill="rgba(54,44,34,.18)"/>
      <g transform="translate(0,${bob.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${sx},1)">
        <image href="${_esc(ap.def.img)}" x="${-sz / 2}" y="${-sz + 6}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMax meet"/>
      </g>
      <g transform="translate(0,12)">
        <rect x="-34" y="-9" width="68" height="16" rx="8" fill="rgba(255,253,248,.92)" stroke="#b8a894" stroke-width="1"/>
        <text x="0" y="3" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3a322a">${nameLbl}</text>
      </g>
      ${bubbleHTML}
    </g>`;
  }

  function stepPetLoop() {
    if (!document.getElementById('rm3d-pets')) { petStopRoom(); return; }
    if (typeof UW !== 'undefined' && UW && (UW.mode === 'edit' || UW.mode === 'visit')) {
      petStopRoom();
      return;
    }
    const dx = PET_UI.tx - PET_UI.x, dy = PET_UI.ty - PET_UI.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 3) {
      const spd = 2.6;
      PET_UI.x += (dx / dist) * Math.min(spd, dist);
      PET_UI.y += (dy / dist) * Math.min(spd, dist);
      if (Math.abs(dx) > 1.5) PET_UI.facing = dx >= 0 ? 1 : -1;
      PET_UI.stepPhase += 0.34;
    } else if (Math.random() < 0.018) {
      // Pick a gentle new spot on the room floor so the pet feels alive
      PET_UI.tx = 165 + Math.random() * 430;
      PET_UI.ty = 368 + Math.random() * 72;
    }
    renderPetLayer();
    PET_UI.timer = requestAnimationFrame(stepPetLoop);
  }

  function petMountRoom(ri) {
    petStopRoom();
    const ap = getActivePet();
    if (!ap) return;
    if (typeof UW !== 'undefined' && UW && UW.mode === 'visit') return;
    // Pet trots in from the left doorway edge into the new room!
    PET_UI.ri = ri || 0;
    PET_UI.x = 128;
    PET_UI.y = 424;
    PET_UI.tx = 320 + Math.random() * 140;
    PET_UI.ty = 408 + Math.random() * 28;
    PET_UI.facing = 1;
    sayBubble(`${ap.def.sound} Coming!`, 2000);
    renderMessLayer();
    renderPetLayer();
    PET_UI.timer = requestAnimationFrame(stepPetLoop);
  }

  function petStopRoom() {
    if (PET_UI.timer) { cancelAnimationFrame(PET_UI.timer); PET_UI.timer = null; }
  }

  /* ---------- Actions ---------- */
  function petTap() {
    const ap = getActivePet();
    if (!ap) return;
    ap.rec.happy = _clamp(ap.rec.happy + 14, 0, 100);
    ap.rec.lastTick = Date.now();
    PET_UI.hopUntil = Date.now() + 620;
    sayBubble(`${ap.def.sound} ❤️`, 2200);
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    refreshPanel();
    if (typeof toast === 'function') toast(`${ap.rec.name || ap.def.n} ${ap.def.verb}!`);
  }

  function petSelect(key) {
    const ps = ensureStore();
    if (!ps || !ownedPetKeys().includes(key)) return;
    ps.active = key;
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    petMountRoom(PET_UI.ri);
    refreshPanel();
  }

  function petFeed() {
    const ap = getActivePet();
    if (!ap) return;
    if (ap.store.treats <= 0) {
      sayBubble('Need treats! 🪙', 2600);
      if (typeof toast === 'function') toast(`No ${ap.def.treat.toLowerCase()} left! Buy a treat pack below.`);
      return;
    }
    ap.store.treats--;
    ap.store.totFed = (ap.store.totFed || 0) + 1;
    ap.store.lastFeedDay = dayKey();
    ap.rec.hunger = _clamp(ap.rec.hunger + 32, 0, 100);
    ap.rec.happy = _clamp(ap.rec.happy + 16, 0, 100);
    // Eating leaves a tiny crumb mess occasionally so kids practice cleaning up!
    if ((ap.rec.messes || 0) < 3 && (ap.store.totFed % 2 === 1)) {
      ap.rec.messes = (ap.rec.messes || 0) + 1;
      ap.rec.clean = _clamp(ap.rec.clean - 12, 10, 100);
    }
    ap.rec.lastTick = Date.now();
    const xp = awardCareXp();
    PET_UI.hopUntil = Date.now() + 720;
    sayBubble(`Yum! ${ap.def.sound} 😋`, 2600);
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    renderMessLayer();
    refreshPanel();
    if (typeof toast === 'function') toast(`Fed ${ap.rec.name || ap.def.n} a treat!${xp ? ` +${xp} XP` : ''}`);
  }

  function petClean(single) {
    const ap = getActivePet();
    if (!ap) return;
    const hadMess = (ap.rec.messes || 0) > 0;
    if (!hadMess && ap.rec.clean >= 95) {
      sayBubble('Already sparkly! ✨', 2000);
      return;
    }
    if (single && hadMess) {
      ap.rec.messes = Math.max(0, ap.rec.messes - 1);
      ap.rec.clean = _clamp(ap.rec.clean + 24, 0, 100);
    } else {
      ap.rec.messes = 0;
      ap.rec.clean = _clamp(ap.rec.clean + 38, 0, 100);
    }
    ap.rec.happy = _clamp(ap.rec.happy + 12, 0, 100);
    ap.rec.lastTick = Date.now();
    ap.store.totCleaned = (ap.store.totCleaned || 0) + 1;
    const xp = awardCareXp();
    PET_UI.hopUntil = Date.now() + 560;
    sayBubble('So clean! ✨', 2400);
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    renderMessLayer();
    refreshPanel();
    if (typeof toast === 'function') toast(`Cleaned up after ${ap.rec.name || ap.def.n}!${xp ? ` +${xp} XP` : ''}`);
  }

  async function petBuyTreats(packId) {
    const pack = packId === 'mini' ? PACK_MINI : PACK_MONTHLY;
    const coins = (typeof S !== 'undefined' && S && S.coins) || 0;
    if (coins < pack.price) {
      if (typeof toast === 'function') toast(`You need ${pack.price - coins} more coins! Play a quiz or game to earn coins.`);
      return;
    }
    const ym = ymKey();
    const ap = getActivePet();
    const label = ap ? ap.def.treat : 'Pet Treats';
    if (typeof ask === 'function') {
      const msg = pack.id === 'monthly'
        ? `${pack.qty} ${label} for ${ymPretty(ym)} cost 🪙 ${pack.price}. You will have 🪙 ${coins - pack.price} left.`
        : `${pack.qty} ${label} cost 🪙 ${pack.price}. You will have 🪙 ${coins - pack.price} left.`;
      if (await ask(`Buy ${pack.n}?`, msg, [['Buy treats'], ['Not now', 'ghost']]) !== 0) return;
    }
    S.coins -= pack.price;
    const ps = ensureStore();
    ps.treats = (ps.treats || 0) + pack.qty;
    if (pack.id === 'monthly') ps.monthlyMonths[ym] = { boughtAt: Date.now(), qty: pack.qty, price: pack.price };
    if (typeof bankLog === 'function') bankLog(-pack.price, 'pets', `${pack.n} (${label})`);
    if (typeof uSyncCoins === 'function') uSyncCoins();
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    sayBubble('Treats!! 🎉', 2600);
    refreshPanel();
    if (typeof toast === 'function') toast(`🎉 Bought ${pack.qty} ${label}!`);
  }

  async function petRename() {
    const ap = getActivePet();
    if (!ap) return;
    const next = typeof window.prompt === 'function' ? window.prompt(`Choose a nickname for your ${ap.def.n}:`, ap.rec.name || ap.def.n) : null;
    if (!next) return;
    const clean = next.trim().slice(0, 14);
    if (!clean) return;
    ap.rec.name = clean;
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    renderPetLayer();
    refreshPanel();
  }

  function meterHTML(label, val, color) {
    return `<div class="pet-meter"><div class="pet-mlbl"><span>${label}</span><b>${Math.round(val)}%</b></div><div class="pet-mbar"><span style="width:${_clamp(val, 0, 100)}%;background:${color}"></span></div></div>`;
  }

  function petsBarHTML() {
    const ap = getActivePet();
    if (!ap) {
      return `<section class="card pet-panel pet-empty" id="petpanel">
        <div class="row between" style="flex-wrap:wrap;gap:10px">
          <div>
            <h3 style="margin:0">🐾 Bring a Live Pet Home!</h3>
            <p style="margin:4px 0 0"><small>Adopt a Puppy, Kitten, Bunny, or Duck in the Shop. Your pet walks with you to every room, joins you at Sunny Park, and needs feeding &amp; monthly treats!</small></p>
          </div>
          <button class="btn alt" onclick="nav('ushop','garden')">🛍️ Adopt a Pet</button>
        </div>
      </section>`;
    }
    const ym = ymKey(), paid = isMonthlyPaid(ym);
    const coins = (typeof S !== 'undefined' && S && S.coins) || 0;
    const switchers = ap.owned.length > 1
      ? `<div class="pet-switch">${ap.owned.map(k => `<button type="button" class="pet-sw${k === ap.key ? ' on' : ''}" onclick="petSelect('${k}')">${PET_DEFS[k].e} ${_esc(ap.store.byPet[k]?.name || PET_DEFS[k].n)}</button>`).join('')}</div>`
      : '';
    const messBadge = (ap.rec.messes || 0) > 0
      ? `<span class="pet-pill warn">🧹 ${ap.rec.messes} mess${ap.rec.messes === 1 ? '' : 'es'} to clean</span>`
      : `<span class="pet-pill ok">✨ Floor clean</span>`;
    const monthlyBadge = paid
      ? `<span class="pet-pill ok">✓ ${ymPretty(ym)} Treats Paid</span>`
      : `<span class="pet-pill warn">📅 Monthly Treats Due (🪙 ${PACK_MONTHLY.price})</span>`;

    return `<section class="card pet-panel" id="petpanel">
      <div class="pet-head">
        <div class="pet-id">
          <img class="pet-av" src="${_esc(ap.def.img)}" alt="${_esc(ap.def.n)}">
          <div>
            <h3 style="margin:0">${_esc(ap.rec.name || ap.def.n)} <button class="pet-ren" onclick="petRename()" title="Rename pet">✏️</button></h3>
            <small>Following you in ${typeof ROOMS !== 'undefined' && typeof UW !== 'undefined' && UW ? ROOMS[UW.ri].n : 'your house'} · <b>${ap.store.treats}</b> ${ap.def.treat.toLowerCase()} left</small>
          </div>
        </div>
        <div class="pet-badges">${messBadge}${monthlyBadge}</div>
      </div>
      ${switchers}
      <div class="pet-meters">
        ${meterHTML('🍖 Hunger', ap.rec.hunger, ap.rec.hunger < 40 ? '#d9644a' : '#e29e3b')}
        ${meterHTML('🧼 Clean', ap.rec.clean, ap.rec.clean < 45 ? '#cf6f8d' : '#4fa8b8')}
        ${meterHTML('❤️ Happy', ap.rec.happy, '#55a368')}
      </div>
      <div class="pet-actions">
        <button type="button" class="btn alt" onclick="petFeed()">🍖 Feed Treat (${ap.store.treats})</button>
        <button type="button" class="btn teal" onclick="petClean()">🧹 Clean Up${ap.rec.messes ? ` (${ap.rec.messes})` : ''}</button>
        <button type="button" class="btn ghost" onclick="petTap()">🤚 Pet</button>
        <button type="button" class="btn ${paid ? 'ghost' : ''}" onclick="petBuyTreats('monthly')">📅 Monthly Treats (🪙 ${PACK_MONTHLY.price})</button>
        <button type="button" class="btn ghost" onclick="petBuyTreats('mini')">🍪 5 Snacks (🪙 ${PACK_MINI.price})</button>
      </div>
      <p class="pet-note"><small>Earn coins from quizzes, chess, sudoku &amp; languages to buy <b>${_esc(ap.def.treat)}</b> every month (🪙 ${coins} available). Tap messes on the floor to clean up too!</small></p>
    </section>`;
  }

  function refreshPanel() {
    const el = document.getElementById('petpanel');
    if (el) el.outerHTML = petsBarHTML();
  }

  window.PET_DEFS = PET_DEFS;
  window.petOwned = ownedPetKeys;
  window.petActive = getActivePet;
  window.petMountRoom = petMountRoom;
  window.petStopRoom = petStopRoom;
  window.petTap = petTap;
  window.petSelect = petSelect;
  window.petFeed = petFeed;
  window.petClean = petClean;
  window.petBuyTreats = petBuyTreats;
  window.petRename = petRename;
  window.petsBarHTML = petsBarHTML;
  window.petIsMonthlyPaid = isMonthlyPaid;
  window._petsTest = { ensureStore, applyDecay, ymKey, PACK_MONTHLY, PACK_MINI };
})(window);
