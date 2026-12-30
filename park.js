/* ============================================================================
 * LearnQuest · Sunny Park (park.js)
 * Nearby neighborhood playground viewed from a wide, distant camera so the
 * player can watch their own avatar walk to each structure and play!
 *
 * Structures:
 *  - Grand Wooden Tower & Big Slide (walk -> climb ladder -> wave -> slide down!)
 *  - Double Swing Set (dynamic pendulum swing arc with moving ropes!)
 *  - Seesaw (rides opposite a friendly neighborhood buddy!)
 *  - Merry-Go-Round Carousel (smooth 3D orbital spin!)
 *  - Free Meadow Stroll (click anywhere on the grass to walk there!)
 *
 * Your active live pet (from pets.js) tags along right beside you!
 * ============================================================================ */
(function (window) {
  'use strict';

  const W = 1120, H = 560;
  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

  const PK = {
    raf: null,
    t: 0,
    cam: 'far',          // 'far' | 'wide' | 'close'
    act: 'idle',         // 'idle' | 'slide' | 'swing' | 'seesaw' | 'carousel'
    phase: 'walk',       // sub-phase for multi-step animations
    phaseT: 0,
    ax: 560, ay: 430,    // avatar world position (feet)
    tx: 560, ty: 430,    // avatar target position
    facing: 1,
    px: 500, py: 440,    // companion pet position
    pfacing: 1,
    cheer: '',
    cheerUntil: 0,
    played: {}           // track first play XP per station this session
  };

  const STATIONS = {
    carousel: { x: 195, y: 408, label: 'Carousel', e: '🎠' },
    slide:    { x: 344, y: 402, label: 'Big Slide', e: '🛝' },
    swing:    { x: 745, y: 402, label: 'Swings', e: '⛓️' },
    seesaw:   { x: 928, y: 422, label: 'Seesaw', e: '⚖️' }
  };

  function avatarInfo() {
    const av = (typeof S !== 'undefined' && S && S.av) ? S.av : 'fox';
    if (typeof avMeta === 'function') {
      const m = avMeta(av);
      return { src: `assets/street/${m.port || m.wave || 'char-fox.webp'}`, name: (typeof S !== 'undefined' && S && S.name) || m.n || 'You' };
    }
    return { src: 'assets/street/char-fox.webp', name: (typeof S !== 'undefined' && S && S.name) || 'You' };
  }

  function buddyInfo() {
    const av = (typeof S !== 'undefined' && S && S.av) ? S.av : 'fox';
    const pick = av === 'bunny' ? 'char-corgi.webp' : 'char-bunny.webp';
    return { src: `assets/street/${pick}`, name: av === 'bunny' ? 'Corgi' : 'Bunny' };
  }

  function companionPet() {
    if (typeof petActive === 'function') {
      const ap = petActive();
      if (ap) return { key: ap.key, src: ap.def.img, name: ap.rec.name || ap.def.n, sound: ap.def.sound };
    }
    return null;
  }

  function seasonAndPhase() {
    const season = (typeof stGetSeason === 'function') ? stGetSeason() : { id: 'spring', n: 'Spring', e: '🌸' };
    const phase = (typeof stGetPhase === 'function') ? stGetPhase() : { id: 'afternoon', n: 'Afternoon', e: '☀️', skyGrad: 'linear-gradient(180deg,#8ac5ea 0%,#cbe6f6 55%,#fcf4e0 100%)', isNight: false, showSun: true, sunX: 78, sunY: 16 };
    return { season, phase };
  }

  function cheer(text, ms) {
    PK.cheer = text;
    PK.cheerUntil = Date.now() + (ms || 2500);
  }

  function grantPlayXp(station) {
    if (PK.played[station]) return;
    PK.played[station] = true;
    if (typeof S !== 'undefined' && S) {
      S.xp = (S.xp || 0) + 2;
      if (typeof save === 'function') save();
      if (typeof cloudSync === 'function') cloudSync();
    }
  }

  function setCamera(mode) {
    PK.cam = mode === 'close' ? 'close' : (mode === 'wide' ? 'wide' : 'far');
    document.querySelectorAll('.pk-cam-btn').forEach(b => {
      b.classList.toggle('on', b.dataset.cam === PK.cam);
    });
    updateDynamic();
  }

  function parkGo(action) {
    PK.act = action || 'idle';
    PK.phase = 'walk';
    PK.phaseT = 0;
    if (action === 'slide') {
      PK.tx = 342; PK.ty = 398;
      cheer('Heading to the Big Slide! 🛝', 2000);
    } else if (action === 'swing') {
      PK.tx = 738; PK.ty = 392;
      cheer('Time for the Swings! ⛓️', 2000);
    } else if (action === 'seesaw') {
      PK.tx = 876; PK.ty = 418;
      cheer('Let’s ride the Seesaw! ⚖️', 2000);
    } else if (action === 'carousel') {
      PK.tx = 196; PK.ty = 408;
      cheer('Wheee! Carousel time! 🎠', 2000);
    } else {
      PK.act = 'idle';
      PK.tx = 500 + Math.random() * 140;
      PK.ty = 418 + Math.random() * 54;
      cheer('Strolling in Sunny Park! 🌳', 1800);
    }
    document.querySelectorAll('.pk-act-btn').forEach(b => {
      b.classList.toggle('on', b.dataset.act === PK.act);
    });
  }

  function parkTapLawn(e) {
    const svg = document.getElementById('pk-svg');
    if (!svg) return;
    const r = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const wx = vb.x + ((e.clientX - r.left) / r.width) * vb.width;
    const wy = vb.y + ((e.clientY - r.top) / r.height) * vb.height;
    // Clicking right on a structure starts playing on it!
    if (wx > 290 && wx < 580 && wy > 140 && wy < 405) return parkGo('slide');
    if (wx > 650 && wx < 835 && wy > 215 && wy < 405) return parkGo('swing');
    if (wx > 840 && wx < 1035 && wy > 330 && wy < 445) return parkGo('seesaw');
    if (wx > 105 && wx < 285 && wy > 280 && wy < 430) return parkGo('carousel');
    PK.act = 'idle';
    PK.tx = Math.max(85, Math.min(W - 85, wx));
    PK.ty = Math.max(352, Math.min(516, wy));
    document.querySelectorAll('.pk-act-btn').forEach(b => b.classList.toggle('on', b.dataset.act === 'idle'));
  }

  function staticParkSVG(season, phase) {
    const leafC = season.id === 'autumn' ? '#d4824b' : (season.id === 'winter' ? '#b7c9d4' : (season.id === 'summer' ? '#6aa85b' : '#85ba74'));
    const leafC2 = season.id === 'autumn' ? '#e5b05c' : (season.id === 'winter' ? '#d7e3ea' : (season.id === 'summer' ? '#529047' : '#a2cb84'));
    const hill1 = season.id === 'winter' ? '#dce6ec' : (season.id === 'autumn' ? '#b5bc87' : '#9cc986');
    const hill2 = season.id === 'winter' ? '#eef4f7' : (season.id === 'autumn' ? '#c2c58e' : '#b1d893');
    const lawn = season.id === 'winter' ? '#e8f0f4' : '#9fd082';
    const lawnD = season.id === 'winter' ? '#cfdbe2' : '#88be6c';
    const tint = phase.isNight ? `<rect x="0" y="0" width="${W}" height="${H}" fill="rgba(22,30,58,0.34)" pointer-events="none"/>` : '';
    const sun = phase.showSun ? `<circle cx="${Math.round(W * (phase.sunX || 78) / 100)}" cy="${Math.round(160 * (phase.sunY || 18) / 35 + 48)}" r="34" fill="#ffe799" opacity=".92"/><circle cx="${Math.round(W * (phase.sunX || 78) / 100)}" cy="${Math.round(160 * (phase.sunY || 18) / 35 + 48)}" r="54" fill="#fff3c4" opacity=".32"/>` : '';

    const tree = (cx, cy, sc) => `<g transform="translate(${cx},${cy}) scale(${sc})">
      <ellipse cx="0" cy="4" rx="34" ry="9" fill="rgba(42,60,34,.14)"/>
      <rect x="-8" y="-58" width="16" height="62" rx="6" fill="#8b6240" stroke="#533a27" stroke-width="1.4"/>
      <circle cx="-20" cy="-76" r="30" fill="${leafC2}" stroke="#4e6342" stroke-width="1.2"/>
      <circle cx="22" cy="-72" r="28" fill="${leafC}" stroke="#4e6342" stroke-width="1.2"/>
      <circle cx="0" cy="-96" r="34" fill="${leafC}" stroke="#4e6342" stroke-width="1.2"/>
    </g>`;

    const flower = (x, y, c) => `<g transform="translate(${x},${y})"><line x1="0" y1="0" x2="0" y2="-9" stroke="#4f8242" stroke-width="1.6"/><circle cx="0" cy="-10" r="4" fill="${c}"/><circle cx="0" cy="-10" r="1.5" fill="#fff3b0"/></g>`;

    return `<defs>
      <linearGradient id="pk-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${phase.isNight ? '#24345c' : '#8bc6ea'}"/>
        <stop offset="56%" stop-color="${phase.isNight ? '#3c527a' : '#d2ebf8'}"/>
        <stop offset="100%" stop-color="${phase.isNight ? '#606d88' : '#fcf3dc'}"/>
      </linearGradient>
      <linearGradient id="pk-lawn" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${lawn}"/>
        <stop offset="100%" stop-color="${lawnD}"/>
      </linearGradient>
      <linearGradient id="pk-slide" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f7ce65"/>
        <stop offset="100%" stop-color="#e39d45"/>
      </linearGradient>
    </defs>

    <!-- Distant sky & clouds -->
    <rect x="-80" y="-40" width="${W + 160}" height="360" fill="url(#pk-sky)"/>
    ${sun}
    <g fill="#fffdf7" opacity=".82">
      <ellipse cx="180" cy="84" rx="46" ry="18"/><ellipse cx="212" cy="76" rx="34" ry="18"/><ellipse cx="150" cy="88" rx="28" ry="14"/>
      <ellipse cx="520" cy="64" rx="52" ry="19"/><ellipse cx="556" cy="56" rx="34" ry="17"/>
      <ellipse cx="905" cy="92" rx="42" ry="16"/><ellipse cx="934" cy="85" rx="28" ry="14"/>
    </g>

    <!-- Distant rolling hills & tiny neighborhood rooftops across the street -->
    <path d="M-80,262 Q200,185 430,240 T860,222 T1200,252 L1200,340 L-80,340 Z" fill="${hill1}"/>
    <g opacity=".78">
      <rect x="115" y="216" width="38" height="28" fill="#f3dfc9" stroke="#785c48" stroke-width="1"/><polygon points="109,216 134,196 159,216" fill="#c9745a" stroke="#785c48" stroke-width="1"/>
      <rect x="165" y="220" width="34" height="24" fill="#dfece9" stroke="#647870" stroke-width="1"/><polygon points="160,220 182,202 204,220" fill="#5e8a80" stroke="#647870" stroke-width="1"/>
      <rect x="640" y="206" width="40" height="28" fill="#f5e9dc" stroke="#785c48" stroke-width="1"/><polygon points="635,206 660,185 685,206" fill="#5d7b9b" stroke="#53667a" stroke-width="1"/>
      <rect x="970" y="214" width="36" height="26" fill="#efe2ef" stroke="#705970" stroke-width="1"/><polygon points="965,214 988,195 1011,214" fill="#9b6a9c" stroke="#705970" stroke-width="1"/>
    </g>
    <path d="M-80,300 Q280,250 560,285 T1200,278 L1200,355 L-80,355 Z" fill="${hill2}"/>

    <!-- Park fence along horizon -->
    <g stroke="#967454" stroke-width="2" fill="#e7d9c4">
      <rect x="-80" y="294" width="${W + 160}" height="6" stroke="none" fill="#d9c6ab"/>
      <rect x="-80" y="308" width="${W + 160}" height="5" stroke="none" fill="#cbb598"/>
      ${Array.from({ length: 28 }, (_, i) => `<rect x="${-64 + i * 48}" y="286" width="8" height="36" rx="2"/>`).join('')}
    </g>

    <!-- Park lawn & winding stone path -->
    <rect x="-80" y="318" width="${W + 160}" height="${H - 250}" fill="url(#pk-lawn)"/>
    <path d="M-80,474 Q260,445 480,455 T960,445 Q1080,440 1200,452 L1200,496 Q960,482 760,488 T320,495 Q120,502 -80,508 Z" fill="#e8ddc6" stroke="#c3b497" stroke-width="1.5"/>

    <!-- Shade trees framing the park -->
    ${tree(74, 344, 1.05)}
    ${tree(1042, 348, 1.1)}
    ${tree(618, 332, 0.85)}

    <!-- Cozy little duck pond -->
    <g transform="translate(590,486)">
      <ellipse cx="0" cy="0" rx="68" ry="20" fill="#88c5dc" stroke="#62909f" stroke-width="2"/>
      <ellipse cx="-16" cy="-4" rx="26" ry="7" fill="#b7e2f0" opacity=".65"/>
      <circle cx="34" cy="4" r="6" fill="#6b9f5c"/><circle cx="34" cy="4" r="2.2" fill="#f4b6c2"/>
    </g>

    <!-- Park Bench -->
    <g transform="translate(590,342)">
      <rect x="-34" y="6" width="68" height="8" rx="3" fill="#a87950" stroke="#5d422d" stroke-width="1.2"/>
      <rect x="-34" y="-8" width="68" height="10" rx="3" fill="#b8895e" stroke="#5d422d" stroke-width="1.2"/>
      <rect x="-26" y="10" width="6" height="16" fill="#5b4534"/><rect x="20" y="10" width="6" height="16" fill="#5b4534"/>
    </g>

    <!-- Wildflowers -->
    ${flower(110, 442, '#f59ab0')}${flower(132, 456, '#ffd966')}${flower(278, 434, '#c4a6e8')}
    ${flower(485, 424, '#ffd966')}${flower(682, 442, '#f59ab0')}${flower(846, 466, '#f7b279')}${flower(1024, 428, '#ffd966')}

    <!-- 1) MERRY-GO-ROUND CAROUSEL (x=195, y=396) -->
    <g id="pk-carousel-base">
      <ellipse cx="195" cy="410" rx="76" ry="22" fill="rgba(42,60,34,.18)"/>
      <ellipse cx="195" cy="400" rx="72" ry="20" fill="#d97757" stroke="#6d3a2a" stroke-width="2"/>
      <ellipse cx="195" cy="395" rx="68" ry="17" fill="#fdf1da" stroke="#9e6d4b" stroke-width="1.5"/>
      <rect x="189" y="294" width="12" height="102" rx="4" fill="#d4a34c" stroke="#6b4e23" stroke-width="1.5"/>
      <g id="pk-carousel-spokes"></g>
      <path d="M126,302 Q195,250 264,302 Z" fill="#e58d73" stroke="#6d3a2a" stroke-width="2"/>
      <path d="M150,302 Q195,254 240,302" fill="#f7e2a8" stroke="#9e6d4b" stroke-width="1.2"/>
      <circle cx="195" cy="260" r="7" fill="#ffd966" stroke="#7c5b22" stroke-width="1.4"/>
    </g>

    <!-- 2) GRAND WOODEN PLAY TOWER & BIG SLIDE (x=340..560) -->
    <g id="pk-tower">
      <ellipse cx="425" cy="404" rx="135" ry="20" fill="rgba(42,60,34,.18)"/>
      <!-- Wooden posts -->
      <rect x="364" y="210" width="14" height="190" fill="#9a6b44" stroke="#533824" stroke-width="1.5"/>
      <rect x="444" y="210" width="14" height="190" fill="#9a6b44" stroke="#533824" stroke-width="1.5"/>
      <!-- Stair ladder on the left -->
      <line x1="336" y1="396" x2="372" y2="238" stroke="#6e4b30" stroke-width="5" stroke-linecap="round"/>
      <line x1="358" y1="396" x2="394" y2="238" stroke="#6e4b30" stroke-width="5" stroke-linecap="round"/>
      ${[0,1,2,3,4,5].map(k => {
        const yy = 374 - k * 25, lx = 341 + k * 5.8;
        return `<line x1="${lx}" y1="${yy}" x2="${lx + 22}" y2="${yy}" stroke="#c9986b" stroke-width="5" stroke-linecap="round"/>`;
      }).join('')}
      <!-- High wooden deck & safety railing -->
      <rect x="356" y="226" width="110" height="16" rx="4" fill="#c79564" stroke="#5c3e26" stroke-width="1.5"/>
      <rect x="360" y="196" width="102" height="6" rx="2" fill="#b48050" stroke="#5c3e26" stroke-width="1.2"/>
      ${[366,386,406,426,446].map(rx => `<rect x="${rx}" y="198" width="6" height="30" fill="#d4a77b" stroke="#5c3e26" stroke-width="1"/>`).join('')}
      <!-- Cute pitched roof & pennant -->
      <polygon points="344,174 411,126 478,174" fill="#6b8f68" stroke="#3c5439" stroke-width="2"/>
      <line x1="411" y1="126" x2="411" y2="104" stroke="#5c3e26" stroke-width="2.5"/>
      <polygon points="411,105 436,112 411,120" fill="#e07a5f" stroke="#7d3b2b" stroke-width="1"/>
      <!-- Curving golden slide chute -->
      <path d="M454,238 C496,244 504,352 558,386 L558,402 C494,376 476,266 446,252 Z" fill="#c48135" stroke="#6b451a" stroke-width="1.5"/>
      <path d="M456,232 C498,238 510,348 564,382 L554,392 C498,358 486,254 446,244 Z" fill="url(#pk-slide)" stroke="#7a511e" stroke-width="1.8"/>
      <!-- Landing cushion -->
      <ellipse cx="566" cy="400" rx="28" ry="8" fill="#d6c5a3" stroke="#9b8a6b" stroke-width="1"/>
    </g>

    <!-- 3) DOUBLE A-FRAME SWING SET (x=680..815) -->
    <g id="pk-swings">
      <ellipse cx="748" cy="402" rx="76" ry="13" fill="rgba(42,60,34,.16)"/>
      <line x1="680" y1="242" x2="816" y2="242" stroke="#5c7d96" stroke-width="8" stroke-linecap="round"/>
      <line x1="684" y1="242" x2="656" y2="398" stroke="#5c7d96" stroke-width="7" stroke-linecap="round"/>
      <line x1="684" y1="242" x2="710" y2="398" stroke="#48667c" stroke-width="7" stroke-linecap="round"/>
      <line x1="812" y1="242" x2="786" y2="398" stroke="#48667c" stroke-width="7" stroke-linecap="round"/>
      <line x1="812" y1="242" x2="840" y2="398" stroke="#5c7d96" stroke-width="7" stroke-linecap="round"/>
      <!-- Second idle swing -->
      <line x1="782" y1="246" x2="782" y2="352" stroke="#4a4a45" stroke-width="1.8"/>
      <line x1="798" y1="246" x2="798" y2="352" stroke="#4a4a45" stroke-width="1.8"/>
      <rect x="776" y="350" width="28" height="6" rx="3" fill="#c47d4e" stroke="#633a20" stroke-width="1"/>
    </g>

    <!-- 4) SEESAW BASE (x=930, y=418) -->
    <g id="pk-seesaw-base">
      <ellipse cx="930" cy="422" rx="74" ry="11" fill="rgba(42,60,34,.15)"/>
      <polygon points="914,422 930,388 946,422" fill="#d97757" stroke="#6d3a2a" stroke-width="1.6"/>
    </g>

    <!-- Dynamic layers -->
    <g id="pk-dyn-back"></g>
    <g id="pk-dyn-front"></g>
    <g id="pk-cheer"></g>
    ${tint}`;
  }

  function avatarNode(x, y, sz, imgSrc, flip, bob, tilt, label, isRound) {
    const sx = flip ? -1 : 1;
    const b = bob || 0, tl = tilt || 0;
    const r = sz / 2;
    const clipId = isRound ? `pkc-${Math.round(x * 10)}-${Math.round(y * 10)}-${Math.round(sz)}` : '';
    const imgMarkup = isRound
      ? `<defs><clipPath id="${clipId}"><circle cx="0" cy="${-r + 2}" r="${r - 3}"/></clipPath></defs>
         <circle cx="0" cy="${-r + 2}" r="${r - 1.5}" fill="#fffdf8" stroke="#6f5a44" stroke-width="2.2"/>
         <image href="${_esc(imgSrc)}" x="${-r}" y="${-sz + 2}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})"/>`
      : `<image href="${_esc(imgSrc)}" x="${-r}" y="${-sz + 6}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMax meet"/>`;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">
      <ellipse cx="0" cy="-2" rx="${(sz * 0.34).toFixed(1)}" ry="6" fill="rgba(40,46,32,.2)"/>
      <g transform="translate(0,${b.toFixed(1)}) rotate(${tl.toFixed(1)}) scale(${sx},1)">
        ${imgMarkup}
      </g>
      ${label ? `<g transform="translate(0,11)"><rect x="-32" y="-8" width="64" height="15" rx="7.5" fill="rgba(255,253,248,.92)" stroke="#a99c88" stroke-width="1"/><text x="0" y="3" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2f2a24">${_esc(label)}</text></g>` : ''}
    </g>`;
  }

  function updateDynamic() {
    const svg = document.getElementById('pk-svg');
    const backG = document.getElementById('pk-dyn-back');
    const frontG = document.getElementById('pk-dyn-front');
    const spokeG = document.getElementById('pk-carousel-spokes');
    const chG = document.getElementById('pk-cheer');
    if (!svg || !backG || !frontG) return;

    const av = avatarInfo();
    const bd = buddyInfo();
    const pet = companionPet();
    const now = PK.t;

    let backHTML = '', frontHTML = '';

    // Carousel spinning spokes (always gently turning when occupied, slow idle otherwise)
    const carAngle = PK.act === 'carousel' && PK.phase === 'play' ? now * 2.1 : now * 0.35;
    if (spokeG) {
      let sp = '';
      for (let i = 0; i < 4; i++) {
        const a = carAngle + (i * Math.PI / 2);
        const px = 195 + Math.cos(a) * 52;
        const py = 395 + Math.sin(a) * 12;
        sp += `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${px.toFixed(1)}" y2="${(py - 95).toFixed(1)}" stroke="#8d6240" stroke-width="3" opacity=".82"/>`;
      }
      spokeG.innerHTML = sp;
    }

    // Default active swing hanging straight unless player is swinging
    let swAngle = 0;
    let avatarOnSwing = false, avatarOnSeesaw = false, avatarOnCarousel = false, avatarSliding = false;
    let avX = PK.ax, avY = PK.ay, avBob = 0, avTilt = 0;

    if (PK.phase === 'walk') {
      const moving = Math.hypot(PK.tx - PK.ax, PK.ty - PK.ay) > 4;
      avBob = moving ? -Math.abs(Math.sin(now * 10)) * 7 : Math.sin(now * 2.4) * 1.4;
    } else if (PK.act === 'slide') {
      avatarSliding = true;
      if (PK.phase === 'climb') {
        const p = Math.min(1, PK.phaseT / 1.5);
        avX = 342 + p * 34;
        avY = 396 - p * 166;
        avBob = -Math.abs(Math.sin(p * Math.PI * 6)) * 5;
      } else if (PK.phase === 'top') {
        avX = 414; avY = 230;
        avBob = -Math.abs(Math.sin(PK.phaseT * 8)) * 7;
      } else if (PK.phase === 'down') {
        const p = Math.min(1, PK.phaseT / 1.35);
        const e = p * p * (3 - 2 * p);
        avX = 450 + e * 114;
        avY = 238 + Math.pow(p, 0.85) * 160;
        avTilt = 18 * (1 - p * 0.4);
      } else {
        avX = 568; avY = 402;
        avBob = -Math.abs(Math.sin(PK.phaseT * 11)) * 12;
      }
    } else if (PK.act === 'swing') {
      avatarOnSwing = true;
      swAngle = Math.sin(PK.phaseT * 2.5) * 34; // degrees
    } else if (PK.act === 'seesaw') {
      avatarOnSeesaw = true;
    } else if (PK.act === 'carousel') {
      avatarOnCarousel = true;
    }

    // Swing rope & seat (and player avatar if riding!)
    const pivX = 735, pivY = 246, ropeLen = 104;
    const rad = swAngle * Math.PI / 180;
    const sx = pivX + Math.sin(rad) * ropeLen;
    const sy = pivY + Math.cos(rad) * ropeLen;
    frontHTML += `<g>
      <line x1="${pivX - 8}" y1="${pivY}" x2="${(sx - 8).toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#4a4a45" stroke-width="2"/>
      <line x1="${pivX + 8}" y1="${pivY}" x2="${(sx + 8).toFixed(1)}" y2="${sy.toFixed(1)}" stroke="#4a4a45" stroke-width="2"/>
      <rect x="${(sx - 16).toFixed(1)}" y="${(sy - 2).toFixed(1)}" width="32" height="7" rx="3" fill="#d97757" stroke="#6d3a2a" stroke-width="1.1"/>
      ${avatarOnSwing ? `<g transform="translate(${sx.toFixed(1)},${(sy + 4).toFixed(1)}) rotate(${(-swAngle * 0.7).toFixed(1)})">${avatarNode(0, 0, 52, av.src, false, 0, 0, '', true)}</g>` : ''}
    </g>`;

    // Seesaw plank & buddy (plus player avatar if riding!)
    const ssTilt = avatarOnSeesaw ? Math.sin(PK.phaseT * 2.4) * 16 : -6;
    const ssRad = ssTilt * Math.PI / 180;
    const seatL = { x: 930 - Math.cos(ssRad) * 62, y: 388 - Math.sin(ssRad) * 62 };
    const seatR = { x: 930 + Math.cos(ssRad) * 62, y: 388 + Math.sin(ssRad) * 62 };
    frontHTML += `<g>
      <line x1="${seatL.x.toFixed(1)}" y1="${seatL.y.toFixed(1)}" x2="${seatR.x.toFixed(1)}" y2="${seatR.y.toFixed(1)}" stroke="#6e4b30" stroke-width="10" stroke-linecap="round"/>
      <line x1="${seatL.x.toFixed(1)}" y1="${seatL.y.toFixed(1)}" x2="${seatR.x.toFixed(1)}" y2="${seatR.y.toFixed(1)}" stroke="#f0c85c" stroke-width="5" stroke-linecap="round"/>
      ${avatarOnSeesaw ? avatarNode(seatL.x, seatL.y + 4, 52, av.src, false, 0, 0, av.name, true) : ''}
      ${avatarNode(seatR.x, seatR.y + 4, 48, bd.src, true, 0, 0, '', true)}
    </g>`;

    // Carousel avatar orbiting around the pole (passes behind or in front!)
    if (avatarOnCarousel) {
      const ca = carAngle;
      const cx = 195 + Math.cos(ca) * 48;
      const cy = 398 + Math.sin(ca) * 12;
      const node = avatarNode(cx, cy, 52, av.src, Math.sin(ca) < 0, -Math.abs(Math.sin(now * 5)) * 3, 0, av.name, true);
      if (Math.sin(ca) < 0) backHTML += node; else frontHTML += node;
    }

    // Companion live pet walks with real legs, stands alert, or sits watching you play!
    if (pet) {
      const petDist = Math.hypot(
        (PK.act === 'slide' ? 500 : (PK.act === 'swing' ? 660 : (PK.act === 'seesaw' ? 812 : (PK.act === 'carousel' ? 276 : PK.ax - 54 * PK.facing)))) - PK.px,
        (PK.act === 'idle' ? PK.ay + 8 : 426) - PK.py
      );
      let petPose = 'stand';
      if (petDist > 6) petPose = (Math.floor(now * 4.5) % 2 === 0) ? 'walk1' : 'walk2';
      else if (PK.act !== 'idle') petPose = 'sit';
      const petSrc = (typeof petPoseSrc === 'function' && pet.key) ? petPoseSrc(pet.key, petPose) : pet.src;
      const petBob = petDist > 6 ? -Math.abs(Math.sin(now * 10)) * 3.5 : 0;
      frontHTML += avatarNode(PK.px, PK.py, 52, petSrc, PK.pfacing < 0, petBob, 0, pet.name, false);
    }

    // Free-roaming or sliding avatar
    if (!avatarOnSwing && !avatarOnSeesaw && !avatarOnCarousel) {
      frontHTML += avatarNode(avX, avY, 56, av.src, PK.facing < 0, avBob, avTilt, av.name, true);
    }

    backG.innerHTML = backHTML;
    frontG.innerHTML = frontHTML;

    // Speech cheer bubble above avatar when playing
    if (chG) {
      if (Date.now() < PK.cheerUntil && PK.cheer) {
        const bx = avatarOnSwing ? sx : (avatarOnSeesaw ? seatL.x : (avatarOnCarousel ? 195 : avX));
        const by = (avatarOnSwing ? sy - 74 : (avatarOnSeesaw ? seatL.y - 72 : (avatarOnCarousel ? 248 : avY - 78)));
        const cx = Math.max(105, Math.min(W - 105, bx));
        chG.innerHTML = `<g transform="translate(${cx.toFixed(1)},${by.toFixed(1)})">
          <rect x="-86" y="-22" width="172" height="26" rx="13" fill="#fffdf8" stroke="#6a5c4c" stroke-width="1.3"/>
          <text x="0" y="-5" text-anchor="middle" font-size="12" font-weight="700" fill="#2f2a24">${_esc(PK.cheer)}</text>
        </g>`;
      } else {
        chG.innerHTML = '';
      }
    }

    // Smooth distant camera viewBox control!
    // 'far' shows the entire panoramic park with wide margin (distant camera!)
    // 'wide' fills the full park nicely
    // 'close' follows the player gently while keeping the play structure visible!
    let targetVB = { x: -40, y: -12, w: W + 80, h: H + 28 };
    if (PK.cam === 'wide') {
      targetVB = { x: 0, y: 0, w: W, h: H };
    } else if (PK.cam === 'close') {
      const focusX = avatarOnSwing ? 740 : (avatarOnSeesaw ? 920 : (avatarOnCarousel ? 210 : (avatarSliding ? 450 : avX)));
      const cw = 760, ch = 380;
      const vx = Math.max(0, Math.min(W - cw, focusX - cw / 2));
      const vy = 115;
      targetVB = { x: vx, y: vy, w: cw, h: ch };
    }
    svg.setAttribute('viewBox', `${targetVB.x.toFixed(0)} ${targetVB.y.toFixed(0)} ${targetVB.w.toFixed(0)} ${targetVB.h.toFixed(0)}`);
  }

  function step() {
    if (!document.getElementById('pk-svg')) { parkStop(); return; }
    const dt = 0.016;
    PK.t += dt;
    PK.phaseT += dt;

    if (PK.phase === 'walk') {
      const dx = PK.tx - PK.ax, dy = PK.ty - PK.ay;
      const d = Math.hypot(dx, dy);
      if (d > 4) {
        const spd = 3.2;
        PK.ax += (dx / d) * Math.min(spd, d);
        PK.ay += (dy / d) * Math.min(spd, d);
        if (Math.abs(dx) > 1.5) PK.facing = dx >= 0 ? 1 : -1;
      } else if (PK.act !== 'idle') {
        PK.phase = PK.act === 'slide' ? 'climb' : 'play';
        PK.phaseT = 0;
        grantPlayXp(PK.act);
        if (PK.act === 'slide') cheer('Climbing up the ladder! 🪜', 1800);
        if (PK.act === 'swing') cheer('Higher and higher! ⛓️', 2600);
        if (PK.act === 'seesaw') cheer('Up and down! ⚖️', 2600);
        if (PK.act === 'carousel') cheer('Round and round! 🎠', 2600);
      }
    } else if (PK.act === 'slide') {
      if (PK.phase === 'climb' && PK.phaseT > 1.5) {
        PK.phase = 'top'; PK.phaseT = 0; PK.facing = 1;
        cheer('Ready… set… go! 🙌', 950);
      } else if (PK.phase === 'top' && PK.phaseT > 0.9) {
        PK.phase = 'down'; PK.phaseT = 0;
        cheer('WHEEEEE! 🎉', 1500);
      } else if (PK.phase === 'down' && PK.phaseT > 1.35) {
        PK.phase = 'land'; PK.phaseT = 0;
        cheer('Awesome slide! +2 XP', 1800);
      } else if (PK.phase === 'land' && PK.phaseT > 1.4) {
        PK.phase = 'walk'; PK.phaseT = 0;
        PK.ax = 568; PK.ay = 402;
        PK.tx = 342; PK.ty = 398; // loops gently until player picks another activity!
      }
    }

    // Companion pet trots softly beside the player (waits by base of slide/swing)
    const pGoalX = PK.act === 'slide' ? 500 : (PK.act === 'swing' ? 660 : (PK.act === 'seesaw' ? 812 : (PK.act === 'carousel' ? 276 : PK.ax - 54 * PK.facing)));
    const pGoalY = PK.act === 'idle' ? PK.ay + 8 : 426;
    const pdx = pGoalX - PK.px, pdy = pGoalY - PK.py, pd = Math.hypot(pdx, pdy);
    if (pd > 4) {
      PK.px += (pdx / pd) * Math.min(2.7, pd);
      PK.py += (pdy / pd) * Math.min(2.7, pd);
      if (Math.abs(pdx) > 1.5) PK.pfacing = pdx >= 0 ? 1 : -1;
    }

    updateDynamic();
    PK.raf = requestAnimationFrame(step);
  }

  function parkStop() {
    if (PK.raf) { cancelAnimationFrame(PK.raf); PK.raf = null; }
  }

  function sunnyPark() {
    if (typeof uStop === 'function') uStop();
    parkStop();
    const appEl = document.getElementById('app');
    if (!appEl) return;
    const { season, phase } = seasonAndPhase();
    const pet = companionPet();

    appEl.innerHTML = `<div class="row between" style="flex-wrap:wrap;gap:8px">
      <div>
        <h2 style="margin:0">🛝 Sunny Park</h2>
        <p class="cms-sub">Watch your avatar play from a distance · ${season.e} ${season.n} · ${phase.e} ${phase.n}${pet ? ` · ${_esc(pet.name)} came along! 🐾` : ''}</p>
      </div>
      <div class="row" style="gap:8px">
        <button type="button" class="btn ghost" onclick="parkStop();nav('universe')">← Main Street</button>
        <button type="button" class="btn alt" onclick="parkStop();nav('uwalk')">🏠 My House</button>
      </div>
    </div>

    <div class="pk-stage card">
      <svg id="pk-svg" viewBox="-40 -12 ${W + 80} ${H + 28}" class="pk-svg" onclick="parkTapLawn(event)" role="img" aria-label="Sunny Park distant playground view with play structure, slide, swings, seesaw, and carousel">
        ${staticParkSVG(season, phase)}
      </svg>
    </div>

    <div class="card pk-bar">
      <div class="pk-group">
        <span class="pk-lbl">Go play:</span>
        <button type="button" class="btn alt pk-act-btn" data-act="slide" onclick="parkGo('slide')">🛝 Big Slide</button>
        <button type="button" class="btn ghost pk-act-btn" data-act="swing" onclick="parkGo('swing')">⛓️ Swings</button>
        <button type="button" class="btn ghost pk-act-btn" data-act="seesaw" onclick="parkGo('seesaw')">⚖️ Seesaw</button>
        <button type="button" class="btn ghost pk-act-btn" data-act="carousel" onclick="parkGo('carousel')">🎠 Carousel</button>
        <button type="button" class="btn ghost pk-act-btn on" data-act="idle" onclick="parkGo('idle')">🚶 Stroll</button>
      </div>
      <div class="pk-group">
        <span class="pk-lbl">Camera:</span>
        <button type="button" class="btn ghost pk-cam-btn${PK.cam === 'far' ? ' on' : ''}" data-cam="far" onclick="setCamera('far')">🔭 Far</button>
        <button type="button" class="btn ghost pk-cam-btn${PK.cam === 'wide' ? ' on' : ''}" data-cam="wide" onclick="setCamera('wide')">🌳 Wide</button>
        <button type="button" class="btn ghost pk-cam-btn${PK.cam === 'close' ? ' on' : ''}" data-cam="close" onclick="setCamera('close')">📷 Closer</button>
      </div>
    </div>
    <p class="center"><small>Tip: Tap the <b>Big Slide</b>, <b>Swings</b>, <b>Seesaw</b>, or <b>Carousel</b> — or tap anywhere on the park lawn to walk there!</small></p>`;

    PK.phase = 'walk';
    PK.phaseT = 0;
    updateDynamic();
    PK.raf = requestAnimationFrame(step);
  }

  window.sunnyPark = sunnyPark;
  window.parkGo = parkGo;
  window.parkStop = parkStop;
  window.parkTapLawn = parkTapLawn;
  window.setCamera = setCamera;
  window._parkTest = { STATIONS, W, H, staticParkSVG };
})(window);
