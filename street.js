/* ============================================================
   LearnQuest My Universe — Cozy Main Street (street.js)
   Shared neighborhood street using the hand-painted Nano Banana 3
   WebP asset pack in assets/street/. Every player is a friend on
   the same street, season follows the real date, sky lighting
   follows the real time of day, houses show each player's name,
   and clicking any house opens its doorstep (no rocket launch).
   ============================================================ */
(function (root) {
  'use strict';

  const ASSET_BASE = 'assets/street/';
  const SOCIAL_KEY = 'lq_street_social_v1';

  /* ---------- Exact anchors from assets/street/manifest.json ---------- */
  const ANCHORS = {
    canvasW: 560,
    canvasH: 740,
    baselineY: 724,
    sign: { x: 117, y: 402, w: 326, h: 46 },
    windowCameo: { cx: 220, cy: 598, r: 44 },
    plaque: { x: 368, y: 523, w: 64, h: 22 },
    waving: { x: 400, y: 530, w: 164, h: 218 },
    props: {
      christmas_tree: { file: 'prop-tree.webp', x: 20, y: 512, w: 148, h: 218 },
      menorah:        { file: 'prop-menorah.webp', x: 236, y: 604, w: 84, h: 84 },
      wreath:         { file: 'prop-wreath.webp', x: 368, y: 564, w: 60, h: 60 }
    },
    accFiles: {
      santa_hat: 'acc-santa-hat.webp',
      hanukkah_scarf: 'acc-hanukkah-scarf.webp',
      reindeer_antlers: 'acc-antlers.webp'
    },
    accSpace: { waving: { w: 300, h: 400 }, portrait: { w: 256, h: 256 } },
    acc: {
      owl: {
        waving:   { santa_hat:{x:117,y:-2,w:122,h:89},  hanukkah_scarf:{x:94,y:130,w:148,h:134}, reindeer_antlers:{x:107,y:-18,w:118,h:86} },
        portrait: { santa_hat:{x:74,y:20,w:136,h:99},   hanukkah_scarf:{x:48,y:154,w:164,h:128}, reindeer_antlers:{x:64,y:6,w:128,h:93} }
      },
      corgi: {
        waving:   { santa_hat:{x:122,y:11,w:114,h:83},  hanukkah_scarf:{x:94,y:156,w:128,h:114}, reindeer_antlers:{x:107,y:-4,w:118,h:86} },
        portrait: { santa_hat:{x:76,y:22,w:132,h:96},   hanukkah_scarf:{x:48,y:160,w:164,h:128}, reindeer_antlers:{x:64,y:10,w:128,h:93} }
      },
      tabby: {
        waving:   { santa_hat:{x:116,y:12,w:114,h:83},  hanukkah_scarf:{x:92,y:134,w:156,h:140}, reindeer_antlers:{x:101,y:-4,w:118,h:86} },
        portrait: { santa_hat:{x:74,y:24,w:134,h:97},   hanukkah_scarf:{x:48,y:156,w:164,h:128}, reindeer_antlers:{x:62,y:14,w:128,h:93} }
      },
      fox: {
        waving:   { santa_hat:{x:111,y:16,w:110,h:80},  hanukkah_scarf:{x:84,y:138,w:140,h:128}, reindeer_antlers:{x:96,y:2,w:116,h:84} },
        portrait: { santa_hat:{x:74,y:21,w:138,h:100},  hanukkah_scarf:{x:50,y:160,w:162,h:126}, reindeer_antlers:{x:64,y:6,w:128,h:93} }
      },
      panda: {
        waving:   { santa_hat:{x:113,y:10,w:116,h:84},  hanukkah_scarf:{x:76,y:134,w:158,h:138}, reindeer_antlers:{x:99,y:-10,w:118,h:86} },
        portrait: { santa_hat:{x:74,y:18,w:136,h:99},   hanukkah_scarf:{x:52,y:158,w:154,h:120}, reindeer_antlers:{x:64,y:8,w:128,h:93} }
      },
      bunny: {
        waving:   { santa_hat:{x:120,y:4,w:114,h:83},   hanukkah_scarf:{x:88,y:130,w:142,h:124}, reindeer_antlers:{x:108,y:-16,w:116,h:84} },
        portrait: { santa_hat:{x:79,y:32,w:126,h:92},   hanukkah_scarf:{x:50,y:162,w:158,h:122}, reindeer_antlers:{x:66,y:18,w:124,h:90} }
      }
    }
  };

  /* ---------- 8 Cozy House Styles (using attached building WebPs) ---------- */
  const STYLES = [
    { id: 'bookshop', n: 'Storybook Cottage', file: 'shop-bookshop.webp', d: 'Sage timber & ivy cottage' },
    { id: 'bakery',   n: 'Hearthside Gables', file: 'shop-bakery.webp',   d: 'Warm red-brick cozy home' },
    { id: 'cafe',     n: 'Sunny Timber House', file: 'shop-cafe.webp',    d: 'Cream & terracotta roof' },
    { id: 'catcafe',  n: 'Cozy Arch Home',    file: 'shop-catcafe.webp',  d: 'Arched roof with sleepy cats' },
    { id: 'florist',  n: 'Greenhouse Manor',  file: 'shop-florist.webp',  d: 'Lavender glass conservatory' },
    { id: 'records',  n: 'Bluebrick Townhouse', file: 'shop-records.webp', d: 'Slate-blue brick classic' },
    { id: 'ramen',    n: 'Lantern Villa',     file: 'shop-ramen.webp',    d: 'Coral roof with warm lanterns' },
    { id: 'toymaker', n: 'Clocktower Cottage', file: 'shop-toymaker.webp', d: 'Teal whimsical gable home' }
  ];
  const STYLE_MAP = {};
  STYLES.forEach(s => { STYLE_MAP[s.id] = s; });

  /* ---------- 6 Illustrated Animal Hosts ---------- */
  const HOSTS = [
    { id: 'fox',   n: 'Red Fox',   wave: 'shopkeeper-fox.webp',   port: 'char-fox.webp' },
    { id: 'panda', n: 'Red Panda', wave: 'shopkeeper-panda.webp', port: 'char-panda.webp' },
    { id: 'bunny', n: 'Bunny',     wave: 'shopkeeper-bunny.webp', port: 'char-bunny.webp' },
    { id: 'corgi', n: 'Corgi',     wave: 'shopkeeper-corgi.webp', port: 'char-corgi.webp' },
    { id: 'tabby', n: 'Tabby Cat', wave: 'shopkeeper-tabby.webp', port: 'char-tabby.webp' },
    { id: 'owl',   n: 'Snow Owl',  wave: 'shopkeeper-owl.webp',   port: 'char-owl.webp' }
  ];
  const HOST_MAP = {};
  HOSTS.forEach(h => { HOST_MAP[h.id] = h; });

  const DECOR_OPTS = [
    { id: 'auto', n: 'Seasonal Auto', e: '✨' },
    { id: 'wreath', n: 'Evergreen Wreath', e: '🌿' },
    { id: 'christmas_tree', n: 'Holiday Tree', e: '🎄' },
    { id: 'menorah', n: 'Menorah', e: '🕎' },
    { id: 'none', n: 'None', e: '—' }
  ];

  const ACC_OPTS = [
    { id: 'none', n: 'None', e: '—' },
    { id: 'santa_hat', n: 'Santa Hat', e: '🎅' },
    { id: 'hanukkah_scarf', n: 'Cozy Scarf', e: '🧣' },
    { id: 'reindeer_antlers', n: 'Antlers', e: '🦌' }
  ];

  const TREATS = [
    { id: 'cocoa', n: 'Hot Cocoa', e: '☕' },
    { id: 'roll',  n: 'Cinnamon Roll', e: '🥐' },
    { id: 'tart',  n: 'Berry Tart', e: '🥧' },
    { id: 'tea',   n: 'Honey Tea', e: '🍵' },
    { id: 'cookie', n: 'Warm Cookie', e: '🍪' },
    { id: 'muffin', n: 'Star Muffin', e: '🧁' }
  ];

  const SEASONS = {
    winter: { id: 'winter', n: 'Winter', e: '❄️', bg: 'bg-holiday.webp', particle: 'snow' },
    spring: { id: 'spring', n: 'Spring', e: '🌸', bg: 'bg-spring.webp',  particle: 'petal' },
    summer: { id: 'summer', n: 'Summer', e: '☀️', bg: 'bg-spring.webp',  particle: 'sunbeam' },
    autumn: { id: 'autumn', n: 'Autumn', e: '🍂', bg: 'bg-autumn.webp',  particle: 'leaf' },
    rainy:  { id: 'rainy',  n: 'Rainy',  e: '🌧️', bg: 'bg-rainy.webp',   particle: 'rain' }
  };

  /* ---------- Deterministic helpers ---------- */
  function strHash(s) {
    let h = 2166136261;
    const str = String(s || 'neighbor');
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function avatarToHost(av) {
    if (av === '🦊') return 'fox';
    if (av === '🐼') return 'panda';
    if (av === '🦄' || av === '🚀' || av === '🦉') return 'owl';
    if (av === '🐸' || av === '🐘' || av === '🐶') return 'corgi';
    if (av === '🐙' || av === '🐱' || av === '🐲') return 'tabby';
    return 'bunny';
  }

  function pickHouseStyle(seed) {
    return STYLES[strHash(seed) % STYLES.length].id;
  }

  function houseStreetDefaults(seed, av, custom) {
    const c = custom && typeof custom === 'object' ? custom : {};
    return {
      style: STYLE_MAP[c.style] ? c.style : pickHouseStyle(seed),
      host: HOST_MAP[c.host] ? c.host : avatarToHost(av),
      pose: c.pose === 'inside' ? 'inside' : 'outside',
      decor: ['auto', 'wreath', 'christmas_tree', 'menorah', 'none'].includes(c.decor) ? c.decor : 'auto',
      acc: ['none', 'santa_hat', 'hanukkah_scarf', 'reindeer_antlers'].includes(c.acc) ? c.acc : 'none'
    };
  }

  /* ---------- Current real season & time-of-day sky lighting ---------- */
  function detectSeason(date) {
    const d = date instanceof Date ? date : new Date();
    const m = d.getMonth(); // 0 = Jan .. 11 = Dec
    if (m === 11 || m === 0 || m === 1) return 'winter';
    if (m >= 2 && m <= 4) return 'spring';
    if (m >= 5 && m <= 7) return 'summer';
    return 'autumn';
  }

  function detectDayPhase(date) {
    const d = date instanceof Date ? date : new Date();
    const hr = d.getHours() + d.getMinutes() / 60;
    if (hr >= 5 && hr < 7.5) {
      return { id: 'dawn', n: 'Dawn', e: '🌅', lampGlow: 0.48, dark: 0.14, showSun: true, sunY: 56, sunX: 22, showClouds: true, isNight: false, skyAlpha: 0.72,
        skyGrad: 'linear-gradient(180deg, rgba(64,86,138,.78) 0%, rgba(168,128,162,.68) 42%, rgba(250,188,142,.62) 82%, rgba(255,216,170,0) 100%)',
        houseFilter: 'brightness(.96) saturate(1.03)',
        bgFilter: 'brightness(1.04) saturate(1.05)' };
    }
    if (hr >= 7.5 && hr < 11.5) {
      return { id: 'morning', n: 'Morning', e: '🌤️', lampGlow: 0, dark: 0, showSun: true, sunY: 28, sunX: 28, showClouds: true, isNight: false, skyAlpha: 0.94,
        skyGrad: 'linear-gradient(180deg, rgba(96,170,226,.94) 0%, rgba(154,209,242,.90) 48%, rgba(226,242,248,.62) 82%, rgba(255,248,225,0) 100%)',
        houseFilter: 'brightness(1.10) saturate(1.06) contrast(1.01)',
        bgFilter: 'brightness(1.22) saturate(1.10)' };
    }
    if (hr >= 11.5 && hr < 16.5) {
      return { id: 'afternoon', n: 'Afternoon', e: '☀️', lampGlow: 0, dark: 0, showSun: true, sunY: 16, sunX: 54, showClouds: true, isNight: false, skyAlpha: 0.96,
        skyGrad: 'linear-gradient(180deg, rgba(72,158,228,.96) 0%, rgba(138,204,244,.92) 46%, rgba(224,244,252,.60) 80%, rgba(255,250,232,0) 100%)',
        houseFilter: 'brightness(1.13) saturate(1.08) contrast(1.02)',
        bgFilter: 'brightness(1.26) saturate(1.12)' };
    }
    if (hr >= 16.5 && hr < 19) {
      return { id: 'sunset', n: 'Golden Hour', e: '🌇', lampGlow: 0.35, dark: 0.08, showSun: true, sunY: 50, sunX: 74, showClouds: true, isNight: false, skyAlpha: 0.80,
        skyGrad: 'linear-gradient(180deg, rgba(96,86,144,.76) 0%, rgba(214,122,102,.70) 46%, rgba(250,192,118,.68) 80%, rgba(255,214,150,0) 100%)',
        houseFilter: 'brightness(1.00) saturate(1.10) sepia(.08)',
        bgFilter: 'brightness(1.06) saturate(1.12)' };
    }
    if (hr >= 19 && hr < 21) {
      return { id: 'dusk', n: 'Dusk', e: '🌆', lampGlow: 0.82, dark: 0.16, showSun: false, sunY: 0, sunX: 0, showClouds: false, isNight: true, skyAlpha: 0.35,
        skyGrad: 'linear-gradient(180deg, rgba(36,44,82,.35) 0%, rgba(72,62,110,.22) 55%, rgba(160,120,140,0) 100%)',
        houseFilter: 'brightness(.96) saturate(1.05)',
        bgFilter: 'brightness(.96) saturate(1.04)' };
    }
    return { id: 'night', n: 'Night', e: '🌙', lampGlow: 1.0, dark: 0.24, showSun: false, sunY: 0, sunX: 0, showClouds: false, isNight: true, skyAlpha: 0.30,
      skyGrad: 'linear-gradient(180deg, rgba(16,22,48,.34) 0%, rgba(28,36,68,.18) 55%, rgba(40,48,80,0) 100%)',
      houseFilter: 'brightness(.92) saturate(1.04)',
      bgFilter: 'brightness(.88) saturate(1.02)' };
  }

  function formatClock(date) {
    const d = date instanceof Date ? date : new Date();
    try { return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
    catch (e) { return d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'); }
  }

  /* ---------- Local social counters (bells & doorstep treats) ---------- */
  function readSocial() {
    try { return JSON.parse(localStorage.getItem(SOCIAL_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function writeSocial(obj) {
    try { localStorage.setItem(SOCIAL_KEY, JSON.stringify(obj)); } catch (e) {}
  }
  function houseSocial(id) {
    const all = readSocial();
    return all[id] || { bells: 0, treats: {} };
  }

  /* ---------- Street UI state ---------- */
  let ST_STATE = {
    seasonOverride: 'auto', // 'auto' | 'winter' | 'spring' | 'summer' | 'autumn' | 'rainy'
    phaseOverride: 'auto',  // 'auto' | 'dawn' | 'morning' | 'afternoon' | 'sunset' | 'dusk' | 'night'
    neighbors: [],
    loading: false,
    modalId: null,
    editOpen: false,
    rafId: null,
    particles: [],
    msg: ''
  };

  function effectiveSeason() {
    return ST_STATE.seasonOverride === 'auto' ? detectSeason(new Date()) : ST_STATE.seasonOverride;
  }

  function effectivePhase() {
    if (ST_STATE.phaseOverride === 'auto') return detectDayPhase(new Date());
    const sampleHour = { dawn: 6, morning: 9.5, afternoon: 14, sunset: 17.5, dusk: 20, night: 23 }[ST_STATE.phaseOverride] ?? 14;
    const d = new Date();
    d.setHours(Math.floor(sampleHour), Math.round((sampleHour % 1) * 60), 0, 0);
    return detectDayPhase(d);
  }

  /* ---------- Safe escaping ---------- */
  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Accessory & Host rendering (exact manifest percentages) ---------- */
  function accHTML(hostId, poseKey, accId) {
    if (!accId || accId === 'none' || !ANCHORS.accFiles[accId]) return '';
    const map = ANCHORS.acc[hostId] && ANCHORS.acc[hostId][poseKey] && ANCHORS.acc[hostId][poseKey][accId];
    const space = ANCHORS.accSpace[poseKey];
    if (!map || !space) return '';
    const left = (map.x / space.w * 100).toFixed(2);
    const top = (map.y / space.h * 100).toFixed(2);
    const width = (map.w / space.w * 100).toFixed(2);
    const height = (map.h / space.h * 100).toFixed(2);
    return `<img class="cms-acc" src="${ASSET_BASE}${ANCHORS.accFiles[accId]}" alt="" aria-hidden="true" style="left:${left}%;top:${top}%;width:${width}%;height:${height}%">`;
  }

  function pctBox(b) {
    return `left:${(b.x / ANCHORS.canvasW * 100).toFixed(2)}%;top:${(b.y / ANCHORS.canvasH * 100).toFixed(2)}%;width:${(b.w / ANCHORS.canvasW * 100).toFixed(2)}%;height:${(b.h / ANCHORS.canvasH * 100).toFixed(2)}%`;
  }

  function signFontSize(name) {
    const len = String(name || '').length;
    if (len <= 7) return 'clamp(13px, 1.45vw, 18px)';
    if (len <= 11) return 'clamp(11px, 1.2vw, 15px)';
    if (len <= 16) return 'clamp(9.5px, 1.0vw, 12.5px)';
    return 'clamp(8.5px, .85vw, 11px)';
  }

  function houseLotHTML(nb, idx, seasonId) {
    const stDef = STYLE_MAP[nb.street.style] || STYLES[0];
    const host = HOST_MAP[nb.street.host] || HOSTS[0];
    const numStr = 'No. ' + String(idx + 1).padStart(2, '0') + (nb.isMe ? ' ★' : '');
    const displayName = String(nb.nickname || 'Friend').slice(0, 20);
    const showWinterDecor = nb.street.decor === 'auto' ? seasonId === 'winter' : nb.street.decor !== 'none';
    const propKey = nb.street.decor === 'auto' ? 'wreath' : nb.street.decor;
    const propDef = showWinterDecor && ANCHORS.props[propKey] ? ANCHORS.props[propKey] : null;
    const propHTML = propDef
      ? `<img class="cms-prop" src="${ASSET_BASE}${propDef.file}" alt="" aria-hidden="true" style="${pctBox(propDef)}">`
      : '';
    const extraWreath = (nb.street.decor === 'christmas_tree' || nb.street.decor === 'menorah')
      ? `<img class="cms-prop" src="${ASSET_BASE}${ANCHORS.props.wreath.file}" alt="" aria-hidden="true" style="${pctBox(ANCHORS.props.wreath)}">`
      : '';

    const cameo = ANCHORS.windowCameo;
    const hostHTML = nb.street.pose === 'inside'
      ? `<div class="cms-cameo" style="left:${((cameo.cx - cameo.r) / ANCHORS.canvasW * 100).toFixed(2)}%;top:${((cameo.cy - cameo.r) / ANCHORS.canvasH * 100).toFixed(2)}%;width:${(cameo.r * 2 / ANCHORS.canvasW * 100).toFixed(2)}%;height:${(cameo.r * 2 / ANCHORS.canvasH * 100).toFixed(2)}%">
           <div class="cms-sprite">
             <img class="cms-port-img" src="${ASSET_BASE}${host.port}" alt="${_esc(host.n)}">
             ${accHTML(host.id, 'portrait', nb.street.acc)}
           </div>
         </div>`
      : `<div class="cms-host" style="${pctBox(ANCHORS.waving)}">
           <div class="cms-sprite">
             <img class="cms-wave-img" src="${ASSET_BASE}${host.wave}" alt="${_esc(host.n)} waving">
             ${accHTML(host.id, 'waving', nb.street.acc)}
           </div>
         </div>`;

    const soc = houseSocial(nb.id);
    const totalTreats = Object.values(soc.treats || {}).reduce((a, b) => a + b, 0);

    return `<button type="button" class="cms-lot${nb.isMe ? ' is-me' : ''}" id="cms-lot-${_esc(nb.id)}" onclick="stOpenHouse('${_esc(nb.id)}')" aria-label="Visit ${_esc(nb.nickname)}'s house (${_esc(stDef.n)})">
      <div class="cms-house-frame">
        <img class="cms-bldg" src="${ASSET_BASE}${stDef.file}" alt="${_esc(stDef.n)}" loading="lazy">
        <div class="cms-sign" style="${pctBox(ANCHORS.sign)}">
          <span class="cms-sign-text" style="font-size:${signFontSize(displayName)}">${_esc(displayName)}</span>
        </div>
        <div class="cms-plaque" style="${pctBox(ANCHORS.plaque)}">${numStr}</div>
        ${propHTML}${extraWreath}
        ${hostHTML}
      </div>
      <div class="cms-lot-cap">
        <span class="cms-lot-av" aria-hidden="true">${_esc(nb.avatar || '🙂')}</span>
        <span class="cms-lot-nm">${_esc(displayName)}${nb.isMe ? ' <em>(You)</em>' : ''}</span>
        ${totalTreats || soc.bells ? `<span class="cms-lot-stat" title="Bells and treats">${soc.bells ? '🔔' + soc.bells : ''}${totalTreats ? ' 🍪' + totalTreats : ''}</span>` : ''}
      </div>
    </button>`;
  }

  function lampHTML(isNight, glow) {
    const op = glow.toFixed(2);
    return `<div class="cms-lamp" aria-hidden="true">
      <div class="cms-lamp-glow" style="opacity:${op}"></div>
      <svg viewBox="0 0 40 160" class="cms-lamp-svg">
        <rect x="17" y="42" width="6" height="112" rx="2" fill="#2c2926"/>
        <ellipse cx="20" cy="154" rx="12" ry="4.5" fill="#2c2926"/>
        <rect x="14" y="128" width="12" height="12" rx="2" fill="#3a3531"/>
        <path d="M12 42h16l-2-16H14z" fill="${glow > 0.2 ? '#ffe49c' : '#cbd7dc'}" stroke="#2c2926" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M9 26h22l-3-7H12z" fill="#2c2926"/>
        <circle cx="20" cy="16" r="3" fill="#c9a252"/>
      </svg>
    </div>`;
  }

  /* ---------- Weather particle canvas ---------- */
  function stopWeather() {
    if (ST_STATE.rafId) {
      cancelAnimationFrame(ST_STATE.rafId);
      ST_STATE.rafId = null;
    }
  }

  function startWeather(seasonId, isNight) {
    stopWeather();
    const reduce = (typeof ST !== 'undefined' && ST.rm) ||
      (typeof window !== 'undefined' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduce) return;
    const cv = document.getElementById('cms-fx');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;

    const kind = (SEASONS[seasonId] || SEASONS.winter).particle;
    const resize = () => {
      const r = cv.parentElement ? cv.parentElement.getBoundingClientRect() : { width: 900, height: 460 };
      cv.width = Math.max(300, Math.round(r.width));
      cv.height = Math.max(240, Math.round(r.height));
    };
    resize();

    const count = kind === 'rain' ? 75 : kind === 'snow' ? 54 : kind === 'sunbeam' ? 24 : 26;
    const parts = Array.from({ length: count }, () => ({
      x: Math.random() * cv.width,
      y: Math.random() * cv.height,
      r: kind === 'rain' ? 12 + Math.random() * 10 : kind === 'snow' ? 2 + Math.random() * 3.4 : 3.5 + Math.random() * 4.5,
      vx: kind === 'rain' ? -2.2 : (Math.random() - 0.5) * 0.9,
      vy: kind === 'rain' ? 8 + Math.random() * 5 : kind === 'snow' ? 0.8 + Math.random() * 1.1 : kind === 'sunbeam' ? -0.25 - Math.random() * 0.35 : 0.7 + Math.random() * 0.8,
      ang: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      col: kind === 'leaf'
        ? ['#d97757', '#e5a24a', '#b94e36', '#d8b64d'][Math.floor(Math.random() * 4)]
        : kind === 'petal'
          ? ['#ffd6e2', '#ffb8cf', '#ffe8f0'][Math.floor(Math.random() * 3)]
          : isNight ? '#ffe98a' : '#fff7c4'
    }));

    const tick = () => {
      if (!document.body.contains(cv)) { stopWeather(); return; }
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        p.phase += 0.02;
        p.ang += p.spin;
        p.x += p.vx + (kind !== 'rain' ? Math.sin(p.phase) * 0.4 : 0);
        p.y += p.vy;
        if (p.y > cv.height + 16) { p.y = -12; p.x = Math.random() * cv.width; }
        if (p.y < -16 && p.vy < 0) { p.y = cv.height + 12; p.x = Math.random() * cv.width; }
        if (p.x > cv.width + 16) p.x = -12;
        if (p.x < -16) p.x = cv.width + 12;

        ctx.save();
        ctx.translate(p.x, p.y);
        if (kind === 'snow') {
          ctx.fillStyle = 'rgba(255,255,255,.86)';
          ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
        } else if (kind === 'rain') {
          ctx.strokeStyle = 'rgba(215,235,255,.46)';
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-3.5, p.r); ctx.stroke();
        } else if (kind === 'petal' || kind === 'leaf') {
          ctx.rotate(p.ang);
          ctx.fillStyle = p.col;
          ctx.globalAlpha = 0.86;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 1.15, p.r * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Summer sunlit pollen / evening fireflies
          const glow = 0.35 + 0.55 * Math.abs(Math.sin(p.phase * 1.4));
          ctx.globalAlpha = glow;
          ctx.fillStyle = p.col;
          ctx.beginPath(); ctx.arc(0, 0, isNight ? p.r * 0.85 : p.r * 0.55, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      ST_STATE.rafId = requestAnimationFrame(tick);
    };
    ST_STATE.rafId = requestAnimationFrame(tick);
  }

  /* ---------- Doorbell chime (Web Audio) ---------- */
  function playDoorbell() {
    if (typeof ST !== 'undefined' && !ST.snd) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const notes = [659.25, 523.25]; // classic Ding-Dong E5 -> C5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const t = ctx.currentTime + i * 0.24;
        g.gain.setValueAtTime(0.001, t);
        g.gain.exponentialRampToValueAtTime(0.11, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.6);
      });
    } catch (e) {}
  }

  /* ---------- Load ALL players onto the same street ---------- */
  function buildMyNeighbor() {
    const h = typeof HM === 'function' ? HM() : { name: '', placed: [], street: {} };
    const id = (typeof USER !== 'undefined' && USER && USER.id) || (typeof P !== 'undefined' && P.cur) || 'me';
    const nick = (typeof S !== 'undefined' && S.name) || 'Me';
    const av = (typeof S !== 'undefined' && S.av) || '🦊';
    const grade = typeof S !== 'undefined' ? S.grade : null;
    const xp = (typeof S !== 'undefined' && S.xp) || 0;
    return {
      id,
      nickname: nick,
      avatar: av,
      grade,
      xp,
      title: h.name || (nick + '’s house'),
      items: (h.placed || []).length,
      street: houseStreetDefaults(id, av, h.street),
      isMe: true,
      source: 'me'
    };
  }

  function starterNeighbors() {
    if (typeof npcHomes !== 'function') return [];
    return npcHomes().map(n => ({
      id: n.id,
      nickname: n.nickname,
      avatar: n.avatar || '🦄',
      grade: n.grade,
      xp: n.id === 'npc-luna' ? 420 : 380,
      title: (n.home && n.home.name) || (n.nickname + '’s house'),
      items: (n.home && n.home.placed && n.home.placed.length) || 0,
      street: houseStreetDefaults(n.id, n.avatar, n.id === 'npc-luna'
        ? { style: 'florist', host: 'bunny', pose: 'outside', decor: 'auto', acc: 'hanukkah_scarf' }
        : { style: 'toymaker', host: 'owl', pose: 'outside', decor: 'auto', acc: 'reindeer_antlers' }),
      isMe: false,
      source: 'starter'
    }));
  }

  async function loadStreetNeighbors() {
    const me = buildMyNeighbor();
    const list = [me];
    const seen = new Set([me.id]);

    // 1. All cloud friends (every visible player in Supabase!)
    if (typeof SB !== 'undefined' && SB && typeof USER !== 'undefined' && USER) {
      try {
        const r = await SB.rpc('list_homes');
        if (!r.error && Array.isArray(r.data)) {
          r.data.forEach(row => {
            if (!row || !row.id || seen.has(row.id)) return;
            seen.add(row.id);
            list.push({
              id: row.id,
              nickname: String(row.nickname || 'Friend').replace(/[<>&"'`]/g, ''),
              avatar: row.avatar || '🙂',
              grade: row.grade,
              xp: row.xp || 0,
              title: String(row.title || '').replace(/[<>&"'`]/g, ''),
              items: row.items || 0,
              street: houseStreetDefaults(row.id, row.avatar, row.street),
              isMe: !!row.is_me || row.id === USER.id,
              source: 'cloud'
            });
          });
        }
      } catch (e) { /* offline or legacy RPC fallback */ }
    } else if (typeof P !== 'undefined' && P && P.list) {
      // 2. Offline/local multi-player mode: every player saved on this device shares the street!
      Object.keys(P.list).forEach(pid => {
        if (seen.has(pid)) return;
        const pl = P.list[pid];
        if (!pl || !pl.name) return;
        seen.add(pid);
        list.push({
          id: pid,
          nickname: String(pl.name).replace(/[<>&"'`]/g, ''),
          avatar: pl.av || '🙂',
          grade: pl.grade,
          xp: pl.xp || 0,
          title: (pl.home && pl.home.name) || '',
          items: (pl.home && Array.isArray(pl.home.placed) ? pl.home.placed.length : 0),
          street: houseStreetDefaults(pid, pl.av, pl.home && pl.home.street),
          isMe: false,
          source: 'local'
        });
      });
    }

    // 3. Always include friendly starter neighbors if fewer than 4 real players are on the street
    if (list.length < 4) {
      starterNeighbors().forEach(n => {
        if (!seen.has(n.id)) {
          seen.add(n.id);
          list.push(n);
        }
      });
    }

    ST_STATE.neighbors = list;
    return list;
  }

  /* ---------- Render Cozy Main Street ---------- */
  async function renderStreet(skipFetch) {
    if (typeof uStop === 'function') uStop();
    stopWeather();
    const appEl = document.getElementById('app');
    if (!appEl) return;

    if (!skipFetch || !ST_STATE.neighbors.length) {
      ST_STATE.loading = true;
      ST_STATE.neighbors = [buildMyNeighbor()];
      paintStreetDOM(appEl);
      await loadStreetNeighbors();
      ST_STATE.loading = false;
      if (typeof CUR !== 'undefined' && CUR !== 'universe' && CUR !== 'uvisit') return;
    } else {
      // Keep own house fresh after edits
      const meIdx = ST_STATE.neighbors.findIndex(x => x.isMe);
      if (meIdx >= 0) ST_STATE.neighbors[meIdx] = buildMyNeighbor();
    }
    paintStreetDOM(appEl);
  }

  function paintStreetDOM(appEl) {
    const h = typeof HM === 'function' ? HM() : { owned: {}, placed: [], street: {} };
    const own = typeof ITEMS !== 'undefined' ? ITEMS.filter(i => uOwned(h, i.id) > 0).length : 0;
    const col = typeof ITEMS !== 'undefined' ? ITEMS.filter(i => i.u) : [];
    const got = col.filter(i => uOwned(h, i.id) > 0).length;

    const seasonId = effectiveSeason();
    const season = SEASONS[seasonId] || SEASONS.winter;
    const phase = effectivePhase();
    const nowStr = formatClock(new Date());
    const nbs = ST_STATE.neighbors;

    // Interleave wrought-iron lamps between houses
    const rowItems = [];
    rowItems.push(lampHTML(phase.isNight, phase.lampGlow));
    nbs.forEach((nb, i) => {
      rowItems.push(houseLotHTML(nb, i, seasonId));
      if (i % 2 === 1 || i === nbs.length - 1) {
        rowItems.push(lampHTML(phase.isNight, phase.lampGlow));
      }
    });

    const summerTint = seasonId === 'summer' ? 'saturate(1.18) hue-rotate(-6deg)' : '';
    const bgFilter = `${phase.bgFilter} ${summerTint}`.trim();
    const sunHTML = phase.showSun
      ? `<div class="cms-sun" style="left:${phase.sunX}%;top:${phase.sunY}%" aria-hidden="true"></div>`
      : '';
    const cloudsHTML = phase.showClouds
      ? `<div class="cms-clouds" aria-hidden="true"><span class="cms-cloud c1"></span><span class="cms-cloud c2"></span><span class="cms-cloud c3"></span></div>`
      : '';

    const neighborChips = nbs.map(nb =>
      `<button type="button" class="cms-chip${nb.isMe ? ' me' : ''}" onclick="stJumpTo('${_esc(nb.id)}')" aria-label="Jump to ${_esc(nb.nickname)}'s house">${_esc(nb.avatar || '🙂')} ${_esc(nb.nickname)}</button>`
    ).join('');

    appEl.innerHTML = `<div class="cms-head">
      <div>
        <h2 style="margin:0">🏡 Cozy Main Street</h2>
        <p class="cms-sub">All friends share this street · ${season.e} ${season.n} · ${phase.e} ${phase.n}${ST_STATE.phaseOverride === 'auto' ? ` (${nowStr})` : ''}</p>
      </div>
      <div class="cms-head-right">
        <span class="pill coin">🪙 ${typeof fmt === 'function' ? fmt((S && S.coins) || 0) : (S && S.coins) || 0}</span>
        <button type="button" class="btn alt" onclick="stOpenCustomize()">🎨 My house look</button>
      </div>
    </div>

    <section class="cms-scene season-${seasonId} phase-${phase.id}" aria-label="Cozy Main Street neighborhood">
      <div class="cms-sky-dome" style="background:${phase.skyGrad}" aria-hidden="true"></div>
      ${sunHTML}
      ${cloudsHTML}
      <div class="cms-bg-layer" style="background-image:url('${ASSET_BASE}${season.bg}');filter:${bgFilter}" aria-hidden="true"></div>
      <div class="cms-tint-layer" style="background:${phase.isNight ? `rgba(14,20,44,${phase.dark})` : 'transparent'}" aria-hidden="true"></div>
      <canvas id="cms-fx" class="cms-fx" aria-hidden="true"></canvas>

      <button type="button" class="cms-scroll-btn prev" onclick="stScroll(-1)" aria-label="Scroll street left">‹</button>
      <button type="button" class="cms-scroll-btn next" onclick="stScroll(1)" aria-label="Scroll street right">›</button>

      <div class="cms-viewport" id="cms-viewport">
        <div class="cms-row" style="--cms-house-filter:${phase.houseFilter}">
          ${rowItems.join('')}
        </div>
      </div>

      <div class="cms-badge" aria-live="polite">
        <span>${season.e} ${season.n}</span>
        <span aria-hidden="true">·</span>
        <span>${phase.e} ${phase.n}</span>
        <span aria-hidden="true">·</span>
        <span>${nbs.length} neighbor${nbs.length === 1 ? '' : 's'}</span>
      </div>
    </section>

    <div class="cms-toolbar card">
      <div class="cms-tb-row">
        <div class="cms-tb-actions">
          <button type="button" class="btn" onclick="stEnterMyHouse()">🚪 Enter my house</button>
          <button type="button" class="btn alt" onclick="nav('uedit')">✏️ Decorate rooms</button>
          <button type="button" class="btn ghost" onclick="nav('ushop')">🛍️ Shop</button>
          <button type="button" class="btn ghost" onclick="stOpenCustomize()">🎨 Street style</button>
        </div>
        <div class="cms-tb-mood">
          <label class="sr" for="cmsSeasonSel">Season preview</label>
          <select id="cmsSeasonSel" class="cms-sel" onchange="stSetSeason(this.value)" aria-label="Season">
            <option value="auto"${ST_STATE.seasonOverride==='auto'?' selected':''}>Auto season (${detectSeason(new Date())})</option>
            ${Object.values(SEASONS).map(s => `<option value="${s.id}"${ST_STATE.seasonOverride===s.id?' selected':''}>${s.e} ${s.n}</option>`).join('')}
          </select>
          <label class="sr" for="cmsPhaseSel">Time of day preview</label>
          <select id="cmsPhaseSel" class="cms-sel" onchange="stSetPhase(this.value)" aria-label="Time of day">
            <option value="auto"${ST_STATE.phaseOverride==='auto'?' selected':''}>Live time (${detectDayPhase(new Date()).n})</option>
            <option value="dawn"${ST_STATE.phaseOverride==='dawn'?' selected':''}>🌅 Dawn</option>
            <option value="morning"${ST_STATE.phaseOverride==='morning'?' selected':''}>🌤️ Morning</option>
            <option value="afternoon"${ST_STATE.phaseOverride==='afternoon'?' selected':''}>☀️ Afternoon</option>
            <option value="sunset"${ST_STATE.phaseOverride==='sunset'?' selected':''}>🌇 Golden Hour</option>
            <option value="dusk"${ST_STATE.phaseOverride==='dusk'?' selected':''}>🌆 Dusk</option>
            <option value="night"${ST_STATE.phaseOverride==='night'?' selected':''}>🌙 Night</option>
          </select>
        </div>
      </div>
      <div class="cms-neighbors">
        <small class="cms-nb-lbl">Neighbors:</small>
        <div class="cms-chips">${neighborChips}</div>
      </div>
      ${ST_STATE.loading ? '<p class="cms-loading"><small>Loading friends’ houses on the street…</small></p>' : ''}
    </div>

    <section class="card cms-summary">
      <div class="row between">
        <div>
          <h3 style="margin:0">⭐ My house stats &amp; collection</h3>
          <p style="margin:4px 0 0"><small>${own} items owned · ${(h.placed || []).length} placed · worth 🪙 ${typeof fmt === 'function' ? fmt(hVal(h)) : 0}</small></p>
        </div>
        <span class="pill">${got} of ${col.length} collectibles</span>
      </div>
      <div class="colgrid" style="margin-top:10px">
        ${col.map(i => `<button type="button" class="colit${uOwned(h, i.id) ? ' got' : ''}" onclick="nav('ushop','${i.c}')" aria-label="${_esc(i.n)}, ${uOwned(h, i.id) ? 'owned' : i.p + ' coins'}"><span class="svg">${FIG[i.a]()}</span><small>${uOwned(h, i.id) ? '✓ ' + _esc(i.n.split(' (')[0]) : '🪙 ' + i.p}</small></button>`).join('')}
      </div>
    </section>

    <div id="cms-modal-root"></div>`;

    if (ST_STATE.modalId) renderHouseModal(ST_STATE.modalId);
    else if (ST_STATE.editOpen) renderCustomizeModal();

    setTimeout(() => startWeather(seasonId, phase.isNight), 40);
  }

  /* ---------- Interactive controls ---------- */
  function stScroll(dir) {
    const vp = document.getElementById('cms-viewport');
    if (vp) vp.scrollBy({ left: dir * 320, behavior: 'smooth' });
  }

  function stJumpTo(id) {
    const el = document.getElementById('cms-lot-' + id);
    if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    stOpenHouse(id);
  }

  function stSetSeason(val) {
    ST_STATE.seasonOverride = val || 'auto';
    renderStreet(true);
  }

  function stSetPhase(val) {
    ST_STATE.phaseOverride = val || 'auto';
    renderStreet(true);
  }

  function stEnterMyHouse() {
    stCloseModal();
    stopWeather();
    if (typeof nav === 'function') {
      nav('uwalk');
      if (typeof uEnter === 'function') uEnter();
    }
  }

  function stEnterFriendHouse(id) {
    stCloseModal();
    stopWeather();
    if (typeof nav === 'function') {
      nav('uview', id);
      setTimeout(() => { if (typeof UW !== 'undefined' && UW && UW.mode !== 'edit' && typeof uEnter === 'function') uEnter(); }, 60);
    }
  }

  function stOpenHouse(id) {
    ST_STATE.editOpen = false;
    ST_STATE.modalId = id;
    renderHouseModal(id);
  }

  function stCloseModal() {
    ST_STATE.modalId = null;
    ST_STATE.editOpen = false;
    const rootEl = document.getElementById('cms-modal-root');
    if (rootEl) rootEl.innerHTML = '';
  }

  function stRingBell(id) {
    playDoorbell();
    const all = readSocial();
    all[id] = all[id] || { bells: 0, treats: {} };
    all[id].bells = (all[id].bells || 0) + 1;
    writeSocial(all);
    ST_STATE.msg = 'Ding-dong! Your friend heard the doorbell!';
    renderHouseModal(id);
    const nb = ST_STATE.neighbors.find(x => x.id === id);
    if (nb && typeof toast === 'function') toast(`🔔 Ding-dong at ${nb.nickname}’s house!`);
  }

  function stLeaveTreat(id, treatId) {
    const tr = TREATS.find(t => t.id === treatId);
    if (!tr) return;
    if (typeof sfx === 'function') try { sfx('catch'); } catch (e) {}
    const all = readSocial();
    all[id] = all[id] || { bells: 0, treats: {} };
    all[id].treats = all[id].treats || {};
    all[id].treats[treatId] = (all[id].treats[treatId] || 0) + 1;
    writeSocial(all);
    ST_STATE.msg = `You left ${tr.e} ${tr.n} on the doorstep!`;
    renderHouseModal(id);
  }

  function renderHouseModal(id) {
    const rootEl = document.getElementById('cms-modal-root');
    if (!rootEl) return;
    const nb = ST_STATE.neighbors.find(x => x.id === id);
    if (!nb) { stCloseModal(); return; }
    const stDef = STYLE_MAP[nb.street.style] || STYLES[0];
    const host = HOST_MAP[nb.street.host] || HOSTS[0];
    const soc = houseSocial(id);
    const totalTreats = Object.values(soc.treats || {}).reduce((a, b) => a + b, 0);

    rootEl.innerHTML = `<div class="cms-modal-bg" role="dialog" aria-modal="true" aria-label="${_esc(nb.nickname)}'s house" onclick="if(event.target===this)stCloseModal()">
      <div class="cms-modal card">
        <button type="button" class="cms-modal-x" onclick="stCloseModal()" aria-label="Close">✕</button>
        <div class="cms-m-hero">
          <div class="cms-m-port-wrap">
            <img class="cms-m-port" src="${ASSET_BASE}${host.port}" alt="${_esc(host.n)}">
            ${accHTML(host.id, 'portrait', nb.street.acc)}
          </div>
          <div>
            <p class="eyebrow" style="margin:0">${nb.isMe ? 'Your House' : 'Neighbor House'} · ${_esc(stDef.n)}</p>
            <h3 style="margin:2px 0 4px">${_esc(nb.avatar || '🙂')} ${_esc(nb.nickname)}${nb.isMe ? ' (You)' : ''}</h3>
            <p style="margin:0"><small>${nb.grade == null ? '' : (typeof gname === 'function' ? gname(nb.grade) : 'Grade ' + nb.grade) + ' · '}⭐ ${nb.xp || 0} XP · 🧸 ${nb.items || 0} items</small></p>
            <div class="cms-m-stats">
              <span class="tag">🔔 ${soc.bells || 0} bells</span>
              <span class="tag">🍪 ${totalTreats} treats</span>
            </div>
          </div>
        </div>

        ${ST_STATE.msg ? `<p class="cms-m-msg" role="status">${_esc(ST_STATE.msg)}</p>` : ''}

        <div class="row" style="margin:12px 0">
          ${nb.isMe
            ? `<button type="button" class="btn" onclick="stEnterMyHouse()">🚪 Enter my house</button>
               <button type="button" class="btn alt" onclick="stCloseModal();nav('uedit')">✏️ Decorate rooms</button>
               <button type="button" class="btn ghost" onclick="stOpenCustomize()">🎨 Street style</button>`
            : `<button type="button" class="btn" onclick="stEnterFriendHouse('${_esc(nb.id)}')">🚪 Knock &amp; Enter House</button>`}
          <button type="button" class="btn teal" onclick="stRingBell('${_esc(nb.id)}')">🔔 Ring Doorbell</button>
        </div>

        <div class="cms-treats-box">
          <small><b>Leave a doorstep treat</b></small>
          <div class="cms-treats">
            ${TREATS.map(t => {
              const cnt = (soc.treats && soc.treats[t.id]) || 0;
              return `<button type="button" class="cms-treat" onclick="stLeaveTreat('${_esc(nb.id)}','${t.id}')"><span>${t.e}</span><small>${t.n}${cnt ? ` (${cnt})` : ''}</small></button>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Customize My House on Cozy Main Street ---------- */
  function stOpenCustomize() {
    ST_STATE.modalId = null;
    ST_STATE.editOpen = true;
    renderCustomizeModal();
  }

  function stSetStreetPref(key, val) {
    if (typeof HM !== 'function') return;
    const h = HM();
    h.street = houseStreetDefaults(buildMyNeighbor().id, S && S.av, h.street);
    h.street[key] = val;
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    const meIdx = ST_STATE.neighbors.findIndex(x => x.isMe);
    if (meIdx >= 0) ST_STATE.neighbors[meIdx] = buildMyNeighbor();
    renderStreet(true);
    renderCustomizeModal();
  }

  function stTogglePub(checked) {
    if (typeof uPub === 'function') uPub(checked);
  }

  function renderCustomizeModal() {
    const rootEl = document.getElementById('cms-modal-root');
    if (!rootEl || typeof HM !== 'function') return;
    const h = HM();
    const cur = houseStreetDefaults(buildMyNeighbor().id, S && S.av, h.street);

    rootEl.innerHTML = `<div class="cms-modal-bg" role="dialog" aria-modal="true" aria-label="Customize my house on the street" onclick="if(event.target===this)stCloseModal()">
      <div class="cms-modal cms-cust card">
        <button type="button" class="cms-modal-x" onclick="stCloseModal()" aria-label="Close">✕</button>
        <h3 style="margin:0 0 4px">🎨 Customize My House on the Street</h3>
        <p style="margin:0 0 12px"><small>Your friends see your house style, waving buddy, and name right on Cozy Main Street!</small></p>

        <label for="cmsNameInp">House nickname (optional)</label>
        <input id="cmsNameInp" maxlength="22" value="${_esc(h.name || '')}" placeholder="${_esc((S && S.name) || 'My')}’s house" onchange="if(typeof uName==='function')uName(this.value)">

        <h4 class="cms-ch">House Style</h4>
        <div class="cms-style-grid">
          ${STYLES.map(s => `<button type="button" class="cms-pick${cur.style === s.id ? ' on' : ''}" onclick="stSetStreetPref('style','${s.id}')" aria-pressed="${cur.style === s.id}">
            <img src="${ASSET_BASE}${s.file}" alt="">
            <span>${s.n}</span>
          </button>`).join('')}
        </div>

        <h4 class="cms-ch">Doorstep Buddy</h4>
        <div class="cms-host-grid">
          ${HOSTS.map(a => `<button type="button" class="cms-pick host${cur.host === a.id ? ' on' : ''}" onclick="stSetStreetPref('host','${a.id}')" aria-pressed="${cur.host === a.id}">
            <img src="${ASSET_BASE}${a.port}" alt="">
            <span>${a.n}</span>
          </button>`).join('')}
        </div>

        <div class="cms-cust-row">
          <div>
            <h4 class="cms-ch">Buddy Pose</h4>
            <div class="vseg">
              <button type="button" aria-pressed="${cur.pose === 'outside'}" onclick="stSetStreetPref('pose','outside')">👋 Outside</button>
              <button type="button" aria-pressed="${cur.pose === 'inside'}" onclick="stSetStreetPref('pose','inside')">🪟 Window</button>
            </div>
          </div>
          <div>
            <h4 class="cms-ch">Seasonal Decor</h4>
            <div class="cms-opt-row">
              ${DECOR_OPTS.map(d => `<button type="button" class="cms-pill-btn${cur.decor === d.id ? ' on' : ''}" onclick="stSetStreetPref('decor','${d.id}')">${d.e} ${d.n}</button>`).join('')}
            </div>
          </div>
        </div>

        <h4 class="cms-ch">Buddy Accessory</h4>
        <div class="cms-opt-row">
          ${ACC_OPTS.map(a => `<button type="button" class="cms-pill-btn${cur.acc === a.id ? ' on' : ''}" onclick="stSetStreetPref('acc','${a.id}')">${a.e} ${a.n}</button>`).join('')}
        </div>

        <label class="sw" style="margin-top:12px"><input type="checkbox" role="switch" ${h.pub ? 'checked' : ''} onchange="stTogglePub(this.checked)"> Let friends visit my house on the street</label>

        <div class="row center" style="margin-top:14px">
          <button type="button" class="btn" onclick="stCloseModal()">Done</button>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Exports ---------- */
  const CORE = {
    ANCHORS, STYLES, HOSTS, DECOR_OPTS, ACC_OPTS, SEASONS,
    detectSeason, detectDayPhase, avatarToHost, pickHouseStyle, houseStreetDefaults
  };

  root.STREET_CORE = CORE;
  root.stRenderStreet = renderStreet;
  root.stStopWeather = stopWeather;
  root.stScroll = stScroll;
  root.stJumpTo = stJumpTo;
  root.stSetSeason = stSetSeason;
  root.stSetPhase = stSetPhase;
  root.stEnterMyHouse = stEnterMyHouse;
  root.stEnterFriendHouse = stEnterFriendHouse;
  root.stOpenHouse = stOpenHouse;
  root.stCloseModal = stCloseModal;
  root.stRingBell = stRingBell;
  root.stLeaveTreat = stLeaveTreat;
  root.stOpenCustomize = stOpenCustomize;
  root.stSetStreetPref = stSetStreetPref;
  root.stTogglePub = stTogglePub;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CORE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
