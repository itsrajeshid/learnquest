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

  const _poses = k => {
    const base = {
      stand: `assets/pets/${k}-stand.webp`,
      walk1: `assets/pets/${k}-walk1.webp`,
      walk2: `assets/pets/${k}-walk2.webp`,
      sit:   `assets/pets/${k}-sit.webp`,
      nap:   `assets/pets/${k}-nap.webp`,
      bow:   `assets/pets/${k}-bow.webp`
    };
    if (k === 'kitten' || k === 'puppy' || k === 'duck') {
      base.walk3 = `assets/pets/${k}-walk3.webp`;
      base.walk4 = `assets/pets/${k}-walk4.webp`;
    }
    if (k === 'kitten' || k === 'puppy' || k === 'bunny') {
      base.sit2 = `assets/pets/${k}-sit2.webp`;
    }
    return base;
  };

  const PET_DEFS = {
    puppy:  { k: 'puppy',  n: 'Puppy',  e: '🐕', img: 'assets/items/puppy.webp',  poses: _poses('puppy'),  treat: 'Crunchy Bones',  sound: 'Woof!',  verb: 'wags its tail',    messE: '🐾' },
    kitten: { k: 'kitten', n: 'Kitten', e: '🐈', img: 'assets/items/kitten.webp', poses: _poses('kitten'), treat: 'Salmon Treats',  sound: 'Meow!',  verb: 'purrs loudly',     messE: '🧶' },
    bunny:  { k: 'bunny',  n: 'Bunny',  e: '🐇', img: 'assets/items/bunny.webp',  poses: _poses('bunny'),  treat: 'Carrot Bites',   sound: 'Hop!',   verb: 'hops with joy',    messE: '🥕' },
    duck:   { k: 'duck',   n: 'Duck',   e: '🦆', img: 'assets/items/duck.webp',   poses: _poses('duck'),   treat: 'Berry Seeds',    sound: 'Quack!', verb: 'flaps its wings',  messE: '🌾' }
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
    u: 0.25,
    v: 0.72,
    tu: 0.65,
    tv: 0.48,
    wpU: null, // optional curved waypoint u
    wpV: null, // optional curved waypoint v
    x: 200,
    y: 416,
    tx: 480,
    ty: 376,
    scale: 1,
    facing: 1, // 1 = right, -1 = left
    pose: 'walk', // 'walk' | 'stand' | 'sit' | 'sniff' | 'nap' | 'playbow' | 'zoomies'
    mode: 'auto', // 'auto' | 'sit' | 'stand' | 'walk'
    stateUntil: 0,
    bubble: '',
    bubbleUntil: 0,
    hopUntil: 0,
    stepPhase: 0,
    strideFrame: 0,
    lastStrideAt: 0,
    lastFrameAt: 0,
    lookAt: 0,
    cycleCount: 0,
    zoomLeft: 0,
    lastDirAngle: 0,
    messPts: [
      { x: 245, y: 424 },
      { x: 472, y: 412 },
      { x: 356, y: 438 }
    ]
  };

  // Floor projection helper synced with universe.js RM3D trapezoid
  function floorToXY(u, v) {
    const cu = _clamp(u, 0.06, 0.94);
    const cv = _clamp(v, 0.05, 0.94);
    if (typeof rmP === 'function') {
      const pt = rmP(cu, 0, cv);
      return { x: pt[0], y: pt[1], u: cu, v: cv, s: 0.74 + 0.34 * cv };
    }
    const xL = 148 + (38 - 148) * cv;
    const xR = 612 + (722 - 612) * cv;
    return { x: xL + (xR - xL) * cu, y: 306 + (452 - 306) * cv, u: cu, v: cv, s: 0.74 + 0.34 * cv };
  }

  function xyToFloor(x, y) {
    if (typeof rmInvFloor === 'function') {
      const uv = rmInvFloor(x, y);
      return { u: _clamp(uv[0], 0.06, 0.94), v: _clamp(uv[1], 0.05, 0.94) };
    }
    const cv = _clamp((y - 306) / (452 - 306), 0.05, 0.94);
    const xL = 148 + (38 - 148) * cv;
    const xR = 612 + (722 - 612) * cv;
    return { u: _clamp((x - xL) / (xR - xL), 0.06, 0.94), v: cv };
  }

  // Keep actor SVG layers properly depth-sorted (whichever is closer to viewer renders on top)
  function syncActorDepthOrder() {
    const actors = document.getElementById('rm3d-actors');
    const avG = document.getElementById('rm3d-avatar');
    const ptG = document.getElementById('rm3d-pets');
    if (!actors || !avG || !ptG) return;
    const avY = (window._avGetState && window._avGetState()) ? window._avGetState().y : 0;
    const wantPetOnTop = PET_UI.y >= avY;
    if (wantPetOnTop && actors.lastElementChild !== ptG) {
      actors.appendChild(ptG);
    } else if (!wantPetOnTop && actors.lastElementChild !== avG) {
      actors.appendChild(avG);
    }
  }

  // Tail-wag arc offsets (in sprite-local coords where right is forward, feet at y=0)
  const TAIL_POS = {
    puppy:  { x: -30, y: -38, c: '#c9975a' },
    kitten: { x: -30, y: -44, c: '#c97e42' },
    bunny:  { x: -28, y: -24, c: '#bfa082' },
    duck:   { x: -27, y: -28, c: '#d8b648' }
  };

  const _preloaded = {};
  function preloadPoses(key) {
    const def = PET_DEFS[key];
    if (!def || !def.poses || _preloaded[key] || typeof Image === 'undefined') return;
    _preloaded[key] = true;
    Object.values(def.poses).forEach(src => { const i = new Image(); i.src = src; });
  }

  function petPoseSrc(key, pose) {
    const def = PET_DEFS[key];
    if (!def) return '';
    if (def.poses && def.poses[pose]) return def.poses[pose];
    return def.img;
  }

  function setTargetUV(u, v, pose, curved) {
    const cu = _clamp(u, 0.08, 0.92);
    const cv = _clamp(v, 0.08, 0.93);
    PET_UI.tu = cu;
    PET_UI.tv = cv;
    const dst = floorToXY(cu, cv);
    PET_UI.tx = dst.x;
    PET_UI.ty = dst.y;
    if (curved !== false) {
      // Add a gentle perpendicular curve waypoint so the pet weaves organically instead of marching straight!
      const du = cu - PET_UI.u, dv = cv - PET_UI.v;
      const len = Math.hypot(du, dv);
      if (len > 0.22) {
        const bend = (Math.random() < 0.5 ? -1 : 1) * (0.09 + Math.random() * 0.14);
        PET_UI.wpU = _clamp((PET_UI.u + cu) / 2 - (dv / len) * bend, 0.09, 0.91);
        PET_UI.wpV = _clamp((PET_UI.v + cv) / 2 + (du / len) * bend, 0.09, 0.92);
      } else {
        PET_UI.wpU = null;
        PET_UI.wpV = null;
      }
    } else {
      PET_UI.wpU = null;
      PET_UI.wpV = null;
    }
    PET_UI.pose = pose || 'walk';
    PET_UI.stateUntil = 0;
  }

  function pickNewTarget(preferVisitAvatar) {
    // 1) Sometimes trot over to visit the player's live avatar inside the room!
    const av = window._avGetState ? window._avGetState() : null;
    if (av && (preferVisitAvatar || Math.random() < 0.24)) {
      const side = av.u > 0.5 ? -1 : 1;
      const vu = _clamp(av.u + side * (0.11 + Math.random() * 0.07), 0.10, 0.90);
      const vv = _clamp(av.v + (Math.random() * 0.10 - 0.03), 0.12, 0.92);
      if (Math.hypot(vu - PET_UI.u, vv - PET_UI.v) > 0.14) {
        setTargetUV(vu, vv, 'walk', true);
        PET_UI.visitAv = true;
        return;
      }
    }
    PET_UI.visitAv = false;

    // 2) Pick a truly random 2D point across the ENTIRE perspective floor trapezoid
    //    (back-left, back-right, center, front-left, front-right, diagonal zig-zags!)
    let bestU = PET_UI.u, bestV = PET_UI.v, bestScore = -1;
    for (let i = 0; i < 8; i++) {
      const candU = 0.09 + Math.random() * 0.82;
      const candV = 0.09 + Math.random() * 0.83;
      const d = Math.hypot(candU - PET_UI.u, candV - PET_UI.v);
      if (d < 0.24) continue;
      // Encourage varied directions (front-to-back AND left-to-right!)
      const ang = Math.atan2(candV - PET_UI.v, candU - PET_UI.u);
      const angDiff = Math.abs(Math.sin((ang - PET_UI.lastDirAngle) / 2));
      const vertBonus = Math.abs(candV - PET_UI.v) * 0.65;
      const score = d * 0.5 + angDiff * 0.75 + vertBonus + Math.random() * 0.35;
      if (score > bestScore) { bestScore = score; bestU = candU; bestV = candV; }
    }
    if (bestScore < 0) {
      bestU = PET_UI.u < 0.5 ? 0.78 : 0.22;
      bestV = PET_UI.v < 0.5 ? 0.80 : 0.24;
    }
    PET_UI.lastDirAngle = Math.atan2(bestV - PET_UI.v, bestU - PET_UI.u);
    setTargetUV(bestU, bestV, 'walk', true);
  }

  function petCallTo(u, v, mood) {
    const ap = getActivePet();
    if (!ap || PET_UI.mode === 'sit' || PET_UI.mode === 'stand') return;
    PET_UI.pose = 'zoomies';
    PET_UI.zoomLeft = 0;
    setTargetUV(u, v, 'zoomies', false);
    if (mood) sayBubble(mood, 2000);
  }

  function petSitOnLap() {
    const ap = getActivePet();
    if (!ap) return;
    PET_UI.mode = 'lap_run';
    PET_UI.onLap = false;
    PET_UI.pose = 'zoomies';
    PET_UI.wpU = PET_UI.wpV = null;
    PET_UI.hopUntil = Date.now() + 340;
    if (typeof avatarPrepareLap === 'function') avatarPrepareLap();
    const av = window._avGetState ? window._avGetState() : null;
    if (av) {
      PET_UI.tu = av.u;
      PET_UI.tv = av.v;
    }
    ap.rec.happy = _clamp(ap.rec.happy + 10, 0, 100);
    ap.rec.lastTick = Date.now();
    sayBubble(`${ap.def.sound} Coming!`, 2200);
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    refreshPanel();
    renderPetLayer();
    if (typeof toast === 'function') toast(`${ap.rec.name || ap.def.n} is hopping onto your lap! 🥰`);
  }

  function petCommand(cmd) {
    const ap = getActivePet();
    if (!ap) return;
    if (cmd === 'lap') {
      petSitOnLap();
      return;
    }
    const wasLap = PET_UI.mode === 'lap' || PET_UI.mode === 'lap_run';
    PET_UI.onLap = false;
    if (wasLap && typeof window._avStopPetting === 'function') window._avStopPetting();
    if (cmd === 'sit') {
      PET_UI.mode = 'sit';
      PET_UI.pose = 'sit';
      PET_UI.wpU = PET_UI.wpV = null;
      PET_UI.tx = PET_UI.x;
      PET_UI.ty = PET_UI.y;
      sayBubble('Good sit! 🐾', 2200);
    } else if (cmd === 'stand') {
      PET_UI.mode = 'stand';
      PET_UI.pose = 'stand';
      PET_UI.wpU = PET_UI.wpV = null;
      PET_UI.tx = PET_UI.x;
      PET_UI.ty = PET_UI.y;
      sayBubble('Standing tall! ✨', 2200);
    } else {
      PET_UI.mode = 'auto';
      if (wasLap) PET_UI.hopUntil = Date.now() + 360;
      pickNewTarget(false);
      sayBubble(`${ap.def.sound} Explore!`, 2000);
    }
    refreshPanel();
    renderPetLayer();
  }

  function sayBubble(text, ms) {
    PET_UI.bubble = text;
    PET_UI.bubbleUntil = Date.now() + (ms || 2800);
    renderPetLayer();
  }

  function petMoodText(ap) {
    if (Date.now() < PET_UI.bubbleUntil && PET_UI.bubble) return PET_UI.bubble;
    if (!ap) return '';
    if (PET_UI.mode === 'lap' && PET_UI.onLap) return ap.key === 'kitten' ? 'Purrr… ❤️' : (ap.key === 'puppy' ? 'So cozy! ❤️' : 'Happy cuddles! ❤️');
    if (PET_UI.pose === 'nap') return 'Zzz… 💤';
    if (ap.rec.hunger < 38) return '🍽️ Hungry!';
    if ((ap.rec.messes || 0) > 0 || ap.rec.clean < 45) return '🧹 Clean up!';
    if (PET_UI.pose === 'zoomies') return 'Zoomies! ⚡';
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

  function tailWagSVG(key, pose, now) {
    // Only show subtle motion accents for bow/zoomies — sit & walk now use REAL painted wagging tails!
    if (pose !== 'playbow' && pose !== 'zoomies') return '';
    const tp = TAIL_POS[key] || TAIL_POS.puppy;
    const wag = Math.sin(now / 72);
    const op1 = wag > 0.15 ? 0.88 : 0.15;
    const op2 = wag < -0.15 ? 0.88 : 0.15;
    return `<g pointer-events="none" transform="translate(${tp.x},${tp.y - 6}) rotate(${(wag * 18).toFixed(1)})">
      <path d="M-2,-10 Q-11,-3 -5,6" fill="none" stroke="${tp.c}" stroke-width="2" stroke-linecap="round" opacity="${op1.toFixed(2)}"/>
      <path d="M-9,-13 Q-19,-3 -11,9" fill="none" stroke="${tp.c}" stroke-width="1.5" stroke-linecap="round" opacity="${op2.toFixed(2)}"/>
    </g>`;
  }

  function pickWalkFrame(def, strideIdx) {
    const seq = (def.poses && def.poses.walk3 && def.poses.walk4)
      ? ['walk1', 'walk2', 'walk3', 'walk4']
      : ['walk1', 'walk2'];
    return seq[strideIdx % seq.length];
  }

  function renderPetLayer() {
    const pg = document.getElementById('rm3d-pets');
    if (!pg) return;
    const ap = getActivePet();
    if (!ap) { pg.innerHTML = ''; return; }
    if (typeof UW !== 'undefined' && UW && UW.mode === 'visit') { pg.innerHTML = ''; return; }
    const now = Date.now();
    const onLap = PET_UI.mode === 'lap' && PET_UI.onLap;
    const lapAnchor = (onLap && window._avGetLapAnchor) ? window._avGetLapAnchor() : null;
    const sz = onLap ? 62 : 88;
    const px = lapAnchor ? lapAnchor.x : PET_UI.x;
    const py = lapAnchor ? lapAnchor.y : PET_UI.y;
    const dScale = lapAnchor ? (lapAnchor.scale || 1) : (PET_UI.scale || 1);
    const hopping = now < PET_UI.hopUntil;
    const isMoving = !onLap && (PET_UI.pose === 'walk' || PET_UI.pose === 'zoomies' || PET_UI.mode === 'lap_run') && (Math.hypot(PET_UI.tx - px, PET_UI.ty - py) > 3 || PET_UI.wpU != null);
    const isZoom = PET_UI.pose === 'zoomies' || PET_UI.mode === 'lap_run';

    // Select REAL hand-painted animation frame!
    let frame = 'stand';
    if (onLap) {
      // Alternate sit (bright eyes, tail low/left) ↔ sit2 (squinted happy purr grin, tail high/right)!
      frame = (ap.def.poses && ap.def.poses.sit2 && Math.floor(now / 460) % 2 === 1) ? 'sit2' : 'sit';
    } else if (hopping) {
      frame = (ap.def.poses && ap.def.poses.bow) ? 'bow' : 'walk1';
    } else if (isMoving) {
      frame = pickWalkFrame(ap.def, PET_UI.strideFrame);
    } else if (PET_UI.pose === 'nap') {
      frame = (ap.def.poses && ap.def.poses.nap) ? 'nap' : 'sit';
    } else if (PET_UI.pose === 'playbow') {
      frame = (ap.def.poses && ap.def.poses.bow) ? 'bow' : 'stand';
    } else if (PET_UI.pose === 'sit') {
      frame = (ap.def.poses && ap.def.poses.sit2 && Math.floor(now / 520) % 2 === 1) ? 'sit2' : 'sit';
    } else {
      frame = 'stand';
    }

    const src = petPoseSrc(ap.key, frame);
    let bob = 0, wiggleRot = 0, breathY = 1, sxMul = 1;
    if (onLap) {
      // Cozy gentle purring bounce while owner pets!
      bob = -Math.abs(Math.sin(now / 260)) * 2.4;
      breathY = 0.98 + Math.sin(now / 260) * 0.035;
      wiggleRot = Math.sin(now / 320) * 2.6;
    } else if (hopping) {
      bob = -Math.abs(Math.sin(now / 80)) * 22;
      wiggleRot = Math.sin(now / 68) * 7;
    } else if (isZoom) {
      bob = -Math.abs(Math.sin(PET_UI.stepPhase * 1.35)) * 8.5;
      wiggleRot = Math.sin(PET_UI.stepPhase * 1.2) * 4.5;
      breathY = 0.96 + Math.abs(Math.sin(PET_UI.stepPhase * 1.35)) * 0.06;
    } else if (isMoving) {
      // Realistic footstep cadence: gentle body dip on passing/contact stride + natural forward lean!
      bob = -Math.abs(Math.sin(PET_UI.stepPhase)) * 5.2;
      wiggleRot = Math.sin(PET_UI.stepPhase) * 2.6 + (PET_UI.facing >= 0 ? 1.5 : -1.5);
      breathY = 0.97 + Math.abs(Math.sin(PET_UI.stepPhase)) * 0.05;
    } else if (PET_UI.pose === 'sniff') {
      bob = Math.abs(Math.sin(now / 130)) * 2.4;
      wiggleRot = 7 + Math.sin(now / 110) * 3.5;
    } else if (PET_UI.pose === 'playbow') {
      bob = -Math.abs(Math.sin(now / 180)) * 4.5;
      wiggleRot = Math.sin(now / 150) * 3.5;
    } else if (PET_UI.pose === 'nap') {
      bob = 1.5;
      breathY = 0.95 + Math.sin(now / 740) * 0.045;
    } else if (PET_UI.pose === 'sit') {
      bob = -Math.abs(Math.sin(now / 360)) * 1.6;
      wiggleRot = Math.sin(now / 420) * 2.1;
      breathY = 1 + Math.sin(now / 360) * 0.025;
    } else {
      bob = -Math.abs(Math.sin(now / 480)) * 1.6;
      breathY = 1 + Math.sin(now / 380) * 0.025;
    }
    const sx = (onLap ? ((lapAnchor && lapAnchor.facing) || 1) : (PET_UI.facing >= 0 ? 1 : -1)) * sxMul;
    const mood = petMoodText(ap);
    const nameLbl = _esc(ap.rec.name || ap.def.n);

    // Extra cute live VFX: lap hearts + animated petting hand stroking the pet!
    let vfx = '';
    if (onLap) {
      const h1 = (now % 1300) / 1300;
      const h2 = ((now + 650) % 1300) / 1300;
      const hx = Math.sin(now / 240) * 10;
      const hy = -44 + Math.cos(now / 240) * 2.5;
      vfx = `<g pointer-events="none">
        <!-- Gentle animated hand stroking back & forth across the pet's head! -->
        <g transform="translate(${hx.toFixed(1)},${hy.toFixed(1)}) rotate(${(Math.sin(now / 240) * 14).toFixed(1)})">
          <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#f5d2b3" stroke="#8a5e3e" stroke-width="1.3"/>
          <path d="M-7,1 L-11,5 M-3,2 L-5,7 M2,2 L1,7" stroke="#8a5e3e" stroke-width="1.1" stroke-linecap="round"/>
        </g>
        <text x="${(-18 + Math.sin(now / 210) * 4).toFixed(1)}" y="${(-58 - h1 * 24).toFixed(1)}" font-size="13" opacity="${(1 - h1 * 0.85).toFixed(2)}">❤️</text>
        <text x="${(16 + Math.cos(now / 230) * 4).toFixed(1)}" y="${(-54 - h2 * 26).toFixed(1)}" font-size="12" opacity="${(1 - h2 * 0.85).toFixed(2)}">💖</text>
      </g>`;
    } else if (PET_UI.pose === 'sniff') {
      const sp = (now % 900) / 900;
      vfx = `<g pointer-events="none" opacity="${(1 - sp).toFixed(2)}" transform="translate(${(34 * (PET_UI.facing >= 0 ? 1 : -1))},${(-18 - sp * 10).toFixed(1)})">
        <circle cx="0" cy="0" r="${(2.5 + sp * 3).toFixed(1)}" fill="none" stroke="#8e7a64" stroke-width="1.2"/>
        <text x="${(PET_UI.facing >= 0 ? 6 : -14)}" y="-4" font-size="9.5" fill="#6f5e4c" font-weight="700">sniff</text>
      </g>`;
    } else if (PET_UI.pose === 'nap') {
      const zp = (now % 1800) / 1800;
      vfx = `<g pointer-events="none" font-weight="800" fill="#5e7fa0" opacity="${(1 - zp * 0.7).toFixed(2)}">
        <text x="18" y="${(-44 - zp * 22).toFixed(1)}" font-size="${(10 + zp * 4).toFixed(1)}">z</text>
        <text x="28" y="${(-56 - ((zp + 0.45) % 1) * 18).toFixed(1)}" font-size="13">Z</text>
      </g>`;
    } else if (isZoom) {
      const side = PET_UI.facing >= 0 ? -1 : 1;
      vfx = `<g pointer-events="none" opacity=".72">
        <circle cx="${(side * 34).toFixed(1)}" cy="${(-8 - Math.sin(now / 70) * 4).toFixed(1)}" r="4.5" fill="#f3ebd8"/>
        <circle cx="${(side * 46).toFixed(1)}" cy="${(-14 - Math.cos(now / 65) * 4).toFixed(1)}" r="3.2" fill="#e8dcc4"/>
      </g>`;
    }

    const avSt = (!onLap && window._avGetState) ? window._avGetState() : null;
    const bubOffX = (avSt && Math.abs(avSt.x - px) < 120) ? (px <= avSt.x ? -26 : 26) : 0;
    const bubbleHTML = mood
      ? `<g transform="translate(${bubOffX},${(-sz - (onLap ? 24 : 6) + bob).toFixed(1)})">
          <rect x="-48" y="-22" width="96" height="24" rx="12" fill="#fffdf8" stroke="#7d6a58" stroke-width="1.3"/>
          <polygon points="-5,2 5,2 0,8" fill="#fffdf8" stroke="#7d6a58" stroke-width="1.1"/>
          <line x1="-4" y1="2" x2="4" y2="2" stroke="#fffdf8" stroke-width="2"/>
          <text x="0" y="-6" text-anchor="middle" font-size="11.5" font-weight="700" fill="#2f2a24">${_esc(mood)}</text>
        </g>`
      : '';

    const groundShadow = onLap ? '' : `<ellipse cx="0" cy="-2" rx="${(PET_UI.pose === 'sit' || PET_UI.pose === 'nap') ? 26 : 31}" ry="7" fill="rgba(54,44,34,.18)"/>`;

    pg.innerHTML = `<g class="live-pet-grp" transform="translate(${px.toFixed(1)},${py.toFixed(1)}) scale(${dScale.toFixed(3)})" onclick="event.stopPropagation();petTap()" role="button" tabindex="0" aria-label="${nameLbl} (${onLap ? 'lap' : PET_UI.pose}), tap to pet" style="cursor:pointer">
      ${groundShadow}
      <g transform="translate(0,${bob.toFixed(1)}) scale(${sx.toFixed(3)},${breathY.toFixed(3)}) rotate(${wiggleRot.toFixed(1)})">
        ${tailWagSVG(ap.key, PET_UI.pose, now)}
        <image href="${_esc(src)}" x="${-sz / 2}" y="${-sz + 6}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMax meet"/>
      </g>
      ${vfx}
      ${onLap ? '' : `<g transform="translate(0,12)">
        <rect x="-36" y="-9" width="72" height="16" rx="8" fill="rgba(255,253,248,.92)" stroke="#b8a894" stroke-width="1"/>
        <text x="0" y="3" text-anchor="middle" font-size="9.5" font-weight="700" fill="#3a322a">${nameLbl}</text>
      </g>`}
      ${bubbleHTML}
    </g>`;
    // When on lap, ALWAYS render the pet in front of the avatar!
    if (onLap) {
      const actors = document.getElementById('rm3d-actors');
      if (actors && actors.lastElementChild !== pg) actors.appendChild(pg);
    } else {
      syncActorDepthOrder();
    }
  }

  function stepPetLoop() {
    if (!document.getElementById('rm3d-pets')) { petStopRoom(); return; }
    if (typeof UW !== 'undefined' && UW && (UW.mode === 'edit' || UW.mode === 'visit')) {
      petStopRoom();
      return;
    }
    const now = Date.now();
    const dt = PET_UI.lastFrameAt ? Math.min(0.08, Math.max(0.008, (now - PET_UI.lastFrameAt) / 1000)) : 0.016;
    PET_UI.lastFrameAt = now;

    // Special Lap Modes!
    if (PET_UI.mode === 'lap_run') {
      const av = window._avGetState ? window._avGetState() : null;
      if (av) {
        PET_UI.tu = av.u;
        PET_UI.tv = av.v;
      }
      const duL = PET_UI.tu - PET_UI.u, dvL = PET_UI.tv - PET_UI.v;
      const distL = Math.hypot(duL, dvL);
      const goalL = floorToXY(PET_UI.tu, PET_UI.tv);
      if (distL > 0.048) {
        const step = Math.min(distL, 0.42 * dt);
        PET_UI.u += (duL / distL) * step;
        PET_UI.v += (dvL / distL) * step;
        const cur = floorToXY(PET_UI.u, PET_UI.v);
        PET_UI.x = cur.x;
        PET_UI.y = cur.y;
        PET_UI.scale = cur.s;
        if (Math.abs(goalL.x - PET_UI.x) > 1.2) PET_UI.facing = goalL.x >= PET_UI.x ? 1 : -1;
        PET_UI.stepPhase += dt * 21;
        if (now - PET_UI.lastStrideAt > 88) {
          PET_UI.strideFrame = (PET_UI.strideFrame + 1) % 4;
          PET_UI.lastStrideAt = now;
        }
      } else {
        // Hop right onto the owner's lap — avatar begins petting!
        PET_UI.mode = 'lap';
        PET_UI.onLap = true;
        PET_UI.pose = 'lap';
        PET_UI.hopUntil = now + 260;
        if (typeof window._avStartPetting === 'function') window._avStartPetting();
        const ap = getActivePet();
        sayBubble(ap && ap.key === 'kitten' ? 'Purrr… ❤️' : 'So cozy! ❤️', 2800);
        refreshPanel();
      }
      renderPetLayer();
      PET_UI.timer = requestAnimationFrame(stepPetLoop);
      return;
    }

    if (PET_UI.mode === 'lap' && PET_UI.onLap) {
      const av = window._avGetState ? window._avGetState() : null;
      if (av) {
        PET_UI.u = av.u;
        PET_UI.v = av.v;
        PET_UI.x = av.x;
        PET_UI.y = av.y;
      }
      renderPetLayer();
      PET_UI.timer = requestAnimationFrame(stepPetLoop);
      return;
    }

    // Steer toward curved waypoint first if present, then final destination!
    const steerU = PET_UI.wpU != null ? PET_UI.wpU : PET_UI.tu;
    const steerV = PET_UI.wpV != null ? PET_UI.wpV : PET_UI.tv;
    const du = steerU - PET_UI.u, dv = steerV - PET_UI.v;
    const distUV = Math.hypot(du, dv);
    const goalXY = floorToXY(steerU, steerV);
    const dxScreen = goalXY.x - PET_UI.x;

    if (PET_UI.mode === 'sit') {
      PET_UI.pose = 'sit';
    } else if (PET_UI.mode === 'stand') {
      PET_UI.pose = 'stand';
      if (now >= PET_UI.lookAt) {
        PET_UI.facing = -PET_UI.facing;
        PET_UI.lookAt = now + 1800 + Math.random() * 1400;
      }
    } else if ((PET_UI.pose === 'walk' || PET_UI.pose === 'zoomies') && distUV > 0.018) {
      const isZoom = PET_UI.pose === 'zoomies';
      const spdUV = isZoom ? 0.44 : 0.25;
      const step = Math.min(distUV, spdUV * dt);
      PET_UI.u += (du / distUV) * step;
      PET_UI.v += (dv / distUV) * step;
      const cur = floorToXY(PET_UI.u, PET_UI.v);
      PET_UI.x = cur.x;
      PET_UI.y = cur.y;
      PET_UI.scale = cur.s;
      if (Math.abs(dxScreen) > 1.2) PET_UI.facing = dxScreen >= 0 ? 1 : -1;
      PET_UI.stepPhase += dt * (isZoom ? 22 : 16);
      if (now - PET_UI.lastStrideAt > (isZoom ? 82 : 128)) {
        PET_UI.strideFrame = (PET_UI.strideFrame + 1) % 4;
        PET_UI.lastStrideAt = now;
      }
      if (PET_UI.wpU != null && Math.hypot(PET_UI.wpU - PET_UI.u, PET_UI.wpV - PET_UI.v) < 0.035) {
        PET_UI.wpU = null;
        PET_UI.wpV = null;
      }
    } else if (PET_UI.pose === 'zoomies') {
      // Zoom across 2-3 random corners before taking a happy break!
      if (PET_UI.zoomLeft > 0) {
        PET_UI.zoomLeft--;
        const zu = 0.12 + Math.random() * 0.76;
        const zv = 0.12 + Math.random() * 0.78;
        setTargetUV(zu, zv, 'zoomies', true);
      } else {
        PET_UI.pose = 'playbow';
        PET_UI.stateUntil = now + 1100 + Math.random() * 500;
        PET_UI.hopUntil = now + 450;
      }
    } else if (PET_UI.pose === 'walk') {
      PET_UI.cycleCount = (PET_UI.cycleCount || 0) + 1;
      const r = Math.random();
      if (PET_UI.visitAv) {
        // Arrived beside the avatar — look at them, sit & wag happily!
        const av = window._avGetState ? window._avGetState() : null;
        if (av) PET_UI.facing = av.x >= PET_UI.x ? 1 : -1;
        PET_UI.pose = r < 0.55 ? 'sit' : 'playbow';
        PET_UI.stateUntil = now + 2200 + Math.random() * 1400;
        PET_UI.visitAv = false;
      } else if (r < 0.34) {
        PET_UI.pose = 'sniff';
        PET_UI.stateUntil = now + 1100 + Math.random() * 700;
        PET_UI.lookAt = now + 500;
      } else if (r < 0.62) {
        PET_UI.pose = 'sit';
        PET_UI.stateUntil = now + 1800 + Math.random() * 1200;
      } else if (r < 0.76) {
        PET_UI.pose = 'playbow';
        PET_UI.stateUntil = now + 1200 + Math.random() * 500;
      } else if (r < 0.88) {
        PET_UI.pose = 'nap';
        PET_UI.stateUntil = now + 3200 + Math.random() * 1800;
      } else {
        // Burst into zoomies!
        PET_UI.zoomLeft = 2;
        PET_UI.hopUntil = now + 380;
        const zu = 0.12 + Math.random() * 0.76;
        const zv = 0.12 + Math.random() * 0.78;
        setTargetUV(zu, zv, 'zoomies', true);
        sayBubble('Zoomies! ⚡', 1700);
      }
    } else if (PET_UI.pose === 'sniff' || PET_UI.pose === 'stand') {
      if (now >= PET_UI.lookAt) {
        PET_UI.facing = -PET_UI.facing;
        PET_UI.lookAt = now + 650 + Math.random() * 450;
      }
      if (now >= PET_UI.stateUntil) {
        if (Math.random() < 0.35) {
          PET_UI.pose = 'sit';
          PET_UI.stateUntil = now + 1800 + Math.random() * 1100;
        } else {
          PET_UI.hopUntil = now + 320;
          pickNewTarget(false);
        }
      }
    } else if ((PET_UI.pose === 'sit' || PET_UI.pose === 'nap' || PET_UI.pose === 'playbow') && now >= PET_UI.stateUntil) {
      PET_UI.hopUntil = now + 380;
      if (Math.random() < 0.22) {
        PET_UI.zoomLeft = 2;
        const zu = 0.12 + Math.random() * 0.76;
        const zv = 0.12 + Math.random() * 0.78;
        setTargetUV(zu, zv, 'zoomies', true);
        sayBubble('Zoomies! ⚡', 1500);
      } else {
        pickNewTarget(false);
      }
    }
    renderPetLayer();
    PET_UI.timer = requestAnimationFrame(stepPetLoop);
  }

  function petMountRoom(ri) {
    petStopRoom();
    const ap = getActivePet();
    if (!ap) return;
    if (typeof UW !== 'undefined' && UW && UW.mode === 'visit') return;
    preloadPoses(ap.key);
    PET_UI.ri = ri || 0;
    PET_UI.mode = 'auto';
    // Start inside the room doorway & immediately wander diagonally across the 2D floor!
    const startU = 0.14 + Math.random() * 0.12;
    const startV = 0.62 + Math.random() * 0.24;
    const startXY = floorToXY(startU, startV);
    PET_UI.u = startU;
    PET_UI.v = startV;
    PET_UI.x = startXY.x;
    PET_UI.y = startXY.y;
    PET_UI.scale = startXY.s;
    PET_UI.facing = 1;
    PET_UI.lastStrideAt = Date.now();
    PET_UI.lastFrameAt = Date.now();
    PET_UI.cycleCount = 0;
    PET_UI.zoomLeft = 0;
    PET_UI.visitAv = false;
    setTargetUV(0.55 + Math.random() * 0.30, 0.18 + Math.random() * 0.56, 'walk', true);
    sayBubble(`${ap.def.sound} Coming!`, 1800);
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
      <div class="pet-actions" style="margin-top:8px">
        <span style="font-size:.78rem;font-weight:800;color:#6c6256;text-transform:uppercase;letter-spacing:.05em;align-self:center;margin-right:2px">Tricks:</span>
        <button type="button" class="btn ${PET_UI.mode === 'auto' ? '' : 'ghost'}" onclick="petCommand('walk')">🚶 Explore</button>
        <button type="button" class="btn ${PET_UI.mode === 'stand' ? '' : 'ghost'}" onclick="petCommand('stand')">🐾 Stand</button>
        <button type="button" class="btn ${PET_UI.mode === 'sit' ? '' : 'ghost'}" onclick="petCommand('sit')">🪑 Sit</button>
        <button type="button" class="btn ${(PET_UI.mode === 'lap' || PET_UI.mode === 'lap_run') ? 'alt' : 'ghost'}" onclick="petSitOnLap()">🥰 Sit on Lap</button>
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
  window.petPoseSrc = petPoseSrc;
  window.petCommand = petCommand;
  window.petSitOnLap = petSitOnLap;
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
  window.petCallTo = petCallTo;
  window.petSayBubble = sayBubble;
  window._petNotifyAvatarAction = () => {
    if (PET_UI.mode === 'lap' || PET_UI.mode === 'lap_run') {
      PET_UI.mode = 'auto';
      PET_UI.onLap = false;
      PET_UI.hopUntil = Date.now() + 360;
      pickNewTarget(false);
      refreshPanel();
    }
  };
  window._petGetState = () => ({ u: PET_UI.u, v: PET_UI.v, x: PET_UI.x, y: PET_UI.y, pose: PET_UI.pose, mode: PET_UI.mode, onLap: !!PET_UI.onLap, active: !!getActivePet() });
  window._petsTest = { ensureStore, applyDecay, ymKey, PACK_MONTHLY, PACK_MINI, PET_UI };
})(window);
