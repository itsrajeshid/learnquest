/* ============================================================================
 * LearnQuest · Live Interactive Room Avatar (avatar.js)
 * Decoupled module — brings the player's transparent watercolor mascot into
 * every room of My Universe (just like Sunny Park!), behaving like a real
 * kid at home:
 *  - Walks freely across the full 2D perspective floor with depth scaling
 *  - Interacts naturally with EVERY item in the room (all 84 catalog items!):
 *    sit on sofa/chair, lie tucked under a blanket in bed with Zzzs, read
 *    animated books by the bookshelf, soak in a bubble bath, type at desk,
 *    watch TV, play guitar/drum/piano, water plants, warm by the campfire,
 *    dance under the disco ball, cuddle plushies, tea party with princesses,
 *    and much more!
 *  - Calls over and plays with the live pet from pets.js!
 * ============================================================================ */
(function (window) {
  'use strict';

  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const _clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  /* ---------- Complete 84-item realistic human action catalog ---------- */
  const ITEM_ACTIONS = {
    // Furniture
    sofa:     { pose: 'sit',       spot: 'seat',  chip: 'Sit',       verb: 'Lounging on the sofa!',       bubble: 'So comfy! 🛋️',          vfx: 'cozy',     dur: 6200 },
    bed:      { pose: 'lie',       spot: 'bed',   chip: 'Nap',       verb: 'Taking a cozy nap!',          bubble: 'Zzz… sweet dreams! 😴', vfx: 'blanket',  dur: 7600 },
    chair:    { pose: 'sit',       spot: 'seat',  chip: 'Sit',       verb: 'Sitting in the chair!',       bubble: 'Comfy seat! 🪑',        vfx: 'cozy',     dur: 5200 },
    desk:     { pose: 'type',      spot: 'front', chip: 'Study',     verb: 'Working at the desk!',        bubble: 'Learning time! 💻',     vfx: 'type',     dur: 6000 },
    tv:       { pose: 'watch',     spot: 'front', chip: 'Watch',     verb: 'Watching a fun show!',        bubble: 'Ooh, great show! 📺',   vfx: 'remote',   dur: 6200 },
    books:    { pose: 'read',      spot: 'beside',chip: 'Read',      verb: 'Reading a storybook!',        bubble: 'What a great book! 📖', vfx: 'book',     dur: 6800 },
    dresser:  { pose: 'peek',      spot: 'beside',chip: 'Dress up',  verb: 'Picking a cool outfit!',      bubble: 'Looking sharp! ✨',     vfx: 'sparkle',  dur: 4600 },
    mirror:   { pose: 'admire',    spot: 'front', chip: 'Pose',      verb: 'Admiring in the mirror!',     bubble: 'Sparkle pose! 🪞',      vfx: 'sparkle',  dur: 4600 },
    tub:      { pose: 'bath',      spot: 'tub',   chip: 'Bath',      verb: 'Splashing in a bubble bath!', bubble: 'So bubbly! 🛁',         vfx: 'bubbles',  dur: 6400 },
    plant:    { pose: 'water',     spot: 'beside',chip: 'Water',     verb: 'Watering the house plant!',   bubble: 'Grow tall, plant! 🌿',  vfx: 'water',    dur: 5000 },
    tent:     { pose: 'camp',      spot: 'front', chip: 'Camp',      verb: 'Camping in the play tent!',   bubble: 'Cozy hideout! ⛺',      vfx: 'lantern',  dur: 5800 },
    chest:    { pose: 'peek',      spot: 'beside',chip: 'Open',      verb: 'Searching the toy chest!',    bubble: 'Treasure hunt! 🎁',     vfx: 'sparkle',  dur: 4800 },
    rug:      { pose: 'rug_read',  spot: 'on',    chip: 'Read',      verb: 'Reading on the cozy rug!',    bubble: 'Story time! 📖',        vfx: 'book',     dur: 6200 },

    // Wall & decor
    pic:      { pose: 'admire',    spot: 'wall',  chip: 'Admire',    verb: 'Admiring the picture!',       bubble: 'Pretty frame! 🖼️',      vfx: 'sparkle',  dur: 4400 },
    window:   { pose: 'look',      spot: 'wall',  chip: 'Look out',  verb: 'Looking out the window!',     bubble: 'Nice day outside! 🪟',  vfx: 'sun',      dur: 5000 },
    clock:    { pose: 'admire',    spot: 'wall',  chip: 'Check',     verb: 'Checking the clock!',         bubble: 'Tick-tock! 🕰️',         vfx: 'clock',    dur: 4000 },
    paint:    { pose: 'paint',     spot: 'wall',  chip: 'Paint',     verb: 'Painting a masterpiece!',     bubble: 'Brush, brush! 🎨',      vfx: 'paint',    dur: 5600 },
    rainbow:  { pose: 'dance',     spot: 'wall',  chip: 'Cheer',     verb: 'Cheering by the rainbow!',    bubble: 'So colorful! 🌈',       vfx: 'confetti', dur: 4600 },
    lights:   { pose: 'stargaze',  spot: 'wall',  chip: 'Glow',      verb: 'Enjoying the fairy lights!',  bubble: 'So twinkly! ✨',        vfx: 'stars',    dur: 4800 },
    trophy:   { pose: 'cheer',     spot: 'wall',  chip: 'Celebrate', verb: 'Celebrating the trophy!',     bubble: 'I earned this! 🏆',     vfx: 'confetti', dur: 4800 },
    flag:     { pose: 'cheer',     spot: 'wall',  chip: 'Salute',    verb: 'Waving at the flag!',         bubble: 'Hooray! 🏁',            vfx: 'confetti', dur: 4200 },
    map:      { pose: 'admire',    spot: 'wall',  chip: 'Explore',   verb: 'Planning a world adventure!', bubble: 'Where to next? 🗺️',     vfx: 'map',      dur: 5400 },
    disco:    { pose: 'dance',     spot: 'wall',  chip: 'Dance',     verb: 'Dancing under the disco!',    bubble: 'Party time! 🪩',        vfx: 'disco',    dur: 5800 },
    butterfly:{ pose: 'play',      spot: 'wall',  chip: 'Chase',     verb: 'Chasing butterflies!',        bubble: 'Flutter, flutter! 🦋',  vfx: 'hearts',   dur: 4800 },
    moon:     { pose: 'stargaze',  spot: 'wall',  chip: 'Dream',     verb: 'Gazing at the moon lamp!',    bubble: 'Goodnight moon! 🌙',    vfx: 'stars',    dur: 5000 },
    heart:    { pose: 'cuddle',    spot: 'wall',  chip: 'Love',      verb: 'Sending happy hearts!',       bubble: 'So much love! ❤️',      vfx: 'hearts',   dur: 4400 },

    // More toys
    teddy:    { pose: 'cuddle',    spot: 'beside',chip: 'Hug',       verb: 'Hugging the teddy bear!',     bubble: 'Big teddy hug! 🧸',     vfx: 'hearts',   dur: 5000 },
    unicorn:  { pose: 'cuddle',    spot: 'beside',chip: 'Ride',      verb: 'Dreaming with Unicorn!',      bubble: 'Magical! 🦄',           vfx: 'sparkle',  dur: 5000 },
    robot:    { pose: 'play',      spot: 'beside',chip: 'Beep',      verb: 'Playing with the robot!',     bubble: 'Beep boop! 🤖',         vfx: 'type',     dur: 5000 },
    rocket:   { pose: 'cheer',     spot: 'beside',chip: 'Launch',    verb: 'Blasting off in a rocket!',   bubble: '3… 2… 1… Lift off! 🚀', vfx: 'stars',    dur: 5200 },
    dino:     { pose: 'play',      spot: 'beside',chip: 'Roar',      verb: 'Roaring with the dino!',      bubble: 'RAWR! 🦖',              vfx: 'confetti', dur: 4800 },
    castle:   { pose: 'play',      spot: 'beside',chip: 'Pretend',   verb: 'Playing royal castle!',       bubble: 'Once upon a time… 🏰',  vfx: 'sparkle',  dur: 5400 },
    train:    { pose: 'play',      spot: 'beside',chip: 'Choo-choo', verb: 'Driving the toy train!',      bubble: 'Choo-choo! 🚂',         vfx: 'music',    dur: 5000 },
    console:  { pose: 'type',      spot: 'front', chip: 'Game',      verb: 'Playing the game console!',   bubble: 'High score! 🎮',        vfx: 'type',     dur: 5600 },
    kite:     { pose: 'play',      spot: 'beside',chip: 'Fly',       verb: 'Flying the colorful kite!',   bubble: 'Up it goes! 🪁',        vfx: 'sun',      dur: 5000 },
    ball:     { pose: 'ball',      spot: 'beside',chip: 'Kick',      verb: 'Kicking the soccer ball!',    bubble: 'Goal! ⚽',              vfx: 'ball',     dur: 5200 },
    carousel: { pose: 'dance',     spot: 'beside',chip: 'Twirl',     verb: 'Spinning with the carousel!', bubble: 'Wheee! 🎠',             vfx: 'sparkle',  dur: 5200 },
    puzzle:   { pose: 'read',      spot: 'beside',chip: 'Solve',     verb: 'Solving the puzzle!',         bubble: 'Hmm… fits here! 🧩',    vfx: 'sparkle',  dur: 5400 },
    balloons: { pose: 'cheer',     spot: 'beside',chip: 'Bounce',    verb: 'Bouncing the balloons!',      bubble: 'Pop? No, bounce! 🎈',   vfx: 'confetti', dur: 4800 },
    skate:    { pose: 'skate',     spot: 'on',    chip: 'Skate',     verb: 'Gliding on the skateboard!',  bubble: 'Whoosh! 🛹',            vfx: 'confetti', dur: 5200 },
    guitar:   { pose: 'music',     spot: 'beside',chip: 'Strum',     verb: 'Strumming the guitar!',       bubble: 'Rock on! 🎸',           vfx: 'music',    dur: 5600 },
    drum:     { pose: 'music',     spot: 'beside',chip: 'Drum',      verb: 'Beating the drum!',           bubble: 'Boom-boom! 🥁',         vfx: 'music',    dur: 5200 },
    piano:    { pose: 'music',     spot: 'front', chip: 'Play song', verb: 'Playing a melody!',           bubble: 'Do-re-mi! 🎹',          vfx: 'music',    dur: 5800 },
    scope:    { pose: 'stargaze',  spot: 'beside',chip: 'Stargaze',  verb: 'Peeking through telescope!',  bubble: 'So many stars! 🔭',     vfx: 'stars',    dur: 5600 },
    yoyo:     { pose: 'play',      spot: 'beside',chip: 'Yo-yo',     verb: 'Spinning the yo-yo!',         bubble: 'Around the world! 🪀',  vfx: 'yoyo',     dur: 4800 },

    // Garden & pets
    tree:      { pose: 'rug_read', spot: 'beside',chip: 'Relax',     verb: 'Reading in the tree shade!',  bubble: 'Shady & cool! 🌳',      vfx: 'book',     dur: 6000 },
    pine:      { pose: 'admire',   spot: 'beside',chip: 'Breathe',   verb: 'Smelling the fresh pine!',    bubble: 'Fresh air! 🌲',         vfx: 'sparkle',  dur: 4800 },
    tulip:     { pose: 'water',    spot: 'beside',chip: 'Water',     verb: 'Watering the tulips!',        bubble: 'Pretty tulips! 🌷',     vfx: 'water',    dur: 4800 },
    sunflower: { pose: 'water',    spot: 'beside',chip: 'Water',     verb: 'Watering the sunflower!',     bubble: 'So sunny! 🌻',          vfx: 'water',    dur: 4800 },
    rose:      { pose: 'water',    spot: 'beside',chip: 'Water',     verb: 'Watering the roses!',         bubble: 'Smells sweet! 🌹',      vfx: 'water',    dur: 4800 },
    fountain:  { pose: 'play',     spot: 'beside',chip: 'Wish',      verb: 'Making a fountain wish!',     bubble: 'Make a wish! ⛲',       vfx: 'water',    dur: 5000 },
    slide:     { pose: 'dance',    spot: 'beside',chip: 'Slide',     verb: 'Playing on the slide!',       bubble: 'Wheee! 🛝',             vfx: 'confetti', dur: 5200 },
    puppy:     { pose: 'cuddle',   spot: 'beside',chip: 'Pet',       verb: 'Petting the puppy!',          bubble: 'Good puppy! 🐕',        vfx: 'hearts',   dur: 5000 },
    kitten:    { pose: 'cuddle',   spot: 'beside',chip: 'Pet',       verb: 'Petting the kitten!',         bubble: 'Soft purrs! 🐈',        vfx: 'hearts',   dur: 5000 },
    bunny:     { pose: 'cuddle',   spot: 'beside',chip: 'Pet',       verb: 'Cuddling the bunny!',         bubble: 'Fluffy ears! 🐇',       vfx: 'hearts',   dur: 5000 },
    nest:      { pose: 'look',     spot: 'beside',chip: 'Watch',     verb: 'Watching the bird nest!',     bubble: 'Tweet tweet! 🪺',       vfx: 'music',    dur: 4800 },
    duck:      { pose: 'cuddle',   spot: 'beside',chip: 'Pet',       verb: 'Feeding the duck!',           bubble: 'Quack quack! 🦆',       vfx: 'hearts',   dur: 4800 },
    cottage:   { pose: 'cheer',    spot: 'front', chip: 'Visit',     verb: 'Waving at the cottage!',      bubble: 'Knock knock! 🏡',       vfx: 'hearts',   dur: 4800 },
    bike:      { pose: 'skate',    spot: 'beside',chip: 'Ride',      verb: 'Riding the bike!',            bubble: 'Ring ring! 🚲',         vfx: 'confetti', dur: 5200 },
    umbrella:  { pose: 'sit',      spot: 'beside',chip: 'Shade',     verb: 'Chilling under umbrella!',    bubble: 'So sunny! ⛱️',          vfx: 'sun',      dur: 5400 },
    fire:      { pose: 'warm',     spot: 'beside',chip: 'Warm up',   verb: 'Warming by the campfire!',    bubble: 'Cozy warmth! 🔥',       vfx: 'fire',     dur: 5600 },
    circus:    { pose: 'dance',    spot: 'front', chip: 'Showtime',  verb: 'Putting on a circus show!',   bubble: 'Ta-da! 🎪',             vfx: 'confetti', dur: 5400 }
  };

  function actionForItem(it) {
    if (!it) return { pose: 'admire', spot: 'beside', chip: 'Visit', verb: 'Checking this out!', bubble: 'Neat! ✨', vfx: 'sparkle', dur: 4500 };
    if (ITEM_ACTIONS[it.id]) return ITEM_ACTIONS[it.id];
    if (it.c === 'fuzzy') return { pose: 'cuddle', spot: 'beside', chip: 'Cuddle', verb: `Cuddling ${it.n.replace(/\s*\(.*\)/, '')}!`, bubble: 'So fluffy! 🥰', vfx: 'hearts', dur: 5000 };
    if (it.c === 'pocket') return { pose: 'play', spot: 'beside', chip: 'Play', verb: `Playing with ${it.n.replace(/\s*\(.*\)/, '')}!`, bubble: 'Go pal! ⚡', vfx: 'sparkle', dur: 5000 };
    if (it.c === 'prin') return { pose: 'dance', spot: 'beside', chip: 'Tea party', verb: `Tea party with ${it.n}!`, bubble: 'So royal! 👑', vfx: 'sparkle', dur: 5400 };
    if (it.k === 'w') return { pose: 'admire', spot: 'wall', chip: 'Admire', verb: `Admiring ${it.n}!`, bubble: 'Looks awesome! ✨', vfx: 'sparkle', dur: 4600 };
    return { pose: 'play', spot: 'beside', chip: 'Play', verb: `Playing with ${it.n}!`, bubble: 'Fun! ✨', vfx: 'sparkle', dur: 4800 };
  }

  /* ---------- Floor projection synced with universe.js RM3D ---------- */
  function floorToXY(u, v) {
    const cu = _clamp(u, 0.06, 0.94);
    const cv = _clamp(v, 0.05, 0.94);
    if (typeof rmP === 'function') {
      const pt = rmP(cu, 0, cv);
      return { x: pt[0], y: pt[1], u: cu, v: cv, s: 0.72 + 0.34 * cv };
    }
    const xL = 148 + (38 - 148) * cv;
    const xR = 612 + (722 - 612) * cv;
    return { x: xL + (xR - xL) * cu, y: 306 + (452 - 306) * cv, u: cu, v: cv, s: 0.72 + 0.34 * cv };
  }

  function xyToFloor(x, y) {
    if (typeof rmInvFloor === 'function') {
      const uv = rmInvFloor(x, y);
      return { u: _clamp(uv[0], 0.07, 0.93), v: _clamp(uv[1], 0.06, 0.93) };
    }
    const cv = _clamp((y - 306) / (452 - 306), 0.06, 0.93);
    const xL = 148 + (38 - 148) * cv;
    const xR = 612 + (722 - 612) * cv;
    return { u: _clamp((x - xL) / (xR - xL), 0.07, 0.93), v: cv };
  }

  function avatarInfo() {
    const isVisit = typeof UW !== 'undefined' && UW && UW.mode === 'visit';
    const av = isVisit
      ? ((typeof S !== 'undefined' && S && S.av) || UW.avatar || '🦊')
      : ((typeof S !== 'undefined' && S && S.av) || '🦊');
    const nm = (typeof S !== 'undefined' && S && S.name) || 'You';
    if (typeof avMeta === 'function') {
      const m = avMeta(av);
      return { src: `assets/street/${m.wave || m.port || 'shopkeeper-fox.webp'}`, name: nm };
    }
    return { src: 'assets/street/shopkeeper-fox.webp', name: nm };
  }

  /* ---------- Live Room Avatar State ---------- */
  const AV_UI = {
    raf: null,
    ri: 0,
    u: 0.50,
    v: 0.68,
    tu: 0.50,
    tv: 0.68,
    x: 380,
    y: 405,
    tx: 380,
    ty: 405,
    scale: 0.95,
    facing: 1,
    mode: 'auto',      // 'auto' | 'manual'
    state: 'idle',     // 'walk' | 'act' | 'idle'
    pose: 'stand',
    vfx: '',
    targetItemId: null,
    targetAnchor: null, // exact screen override for sofa/bed/tub/chair seating!
    targetItemName: '',
    status: 'Looking around…',
    bubble: '',
    bubbleUntil: 0,
    hopUntil: 0,
    stateUntil: 0,
    stepPhase: 0,
    lastFrameAt: 0,
    lastItemId: null,
    petVisit: false
  };

  function say(text, ms) {
    AV_UI.bubble = text;
    AV_UI.bubbleUntil = Date.now() + (ms || 2400);
  }

  function updateStatusPill() {
    const el = document.getElementById('av-status-txt');
    if (el) el.textContent = AV_UI.status;
    document.querySelectorAll('.av-act-chip').forEach(btn => {
      btn.classList.toggle('on', !!btn.dataset.pid && btn.dataset.pid === AV_UI.targetItemId && (AV_UI.state === 'act' || AV_UI.state === 'walk'));
    });
  }

  // Compute exact floor walk point + optional furniture seat/bed/tub overlay point for a placed item
  function computeItemTarget(p) {
    if (typeof UW === 'undefined' || !UW || !UW.h || typeof rm3dItemMetrics !== 'function' || typeof isoGeom !== 'function') {
      return { u: 0.5, v: 0.55, anchor: null, facing: 1 };
    }
    const it = (typeof IT !== 'undefined' && IT[p.k]) ? IT[p.k] : null;
    const act = actionForItem(it);
    const g = isoGeom(p, UW.h);
    const m = rm3dItemMetrics(p, g, UW.h);
    const b = m.box;
    const cx = (b.x0 + b.x1) / 2;
    const bw = Math.max(20, b.x1 - b.x0);
    const bh = Math.max(20, b.y1 - b.y0);

    // Default walk spot near the item on the floor
    let fx = cx, fy = b.y1 + 6, facing = 1, anchor = null;

    if (act.spot === 'seat') {
      // Sit right on the sofa/chair cushion!
      fx = cx;
      fy = b.y1;
      const uv = xyToFloor(fx, fy);
      anchor = { x: cx, y: b.y1 - bh * 0.16, scale: 0.78 + 0.28 * uv.v };
      facing = p.f ? -1 : 1;
    } else if (act.spot === 'bed') {
      // Lie tucked right across the mattress under a watercolor blanket!
      fx = cx;
      fy = b.y1;
      const uv = xyToFloor(fx, fy);
      anchor = { x: cx, y: b.y0 + bh * 0.56, scale: 0.76 + 0.28 * uv.v, bedW: bw, bedH: bh };
      facing = p.f ? -1 : 1;
    } else if (act.spot === 'tub') {
      // Soak inside the bathtub surrounded by bubbles!
      fx = cx;
      fy = b.y1;
      const uv = xyToFloor(fx, fy);
      anchor = { x: cx, y: b.y0 + bh * 0.60, scale: 0.72 + 0.26 * uv.v, tubW: bw };
      facing = 1;
    } else if (act.spot === 'on') {
      // Stand/sit/skate right on the rug or skateboard!
      fx = cx;
      fy = Math.max(326, Math.min(440, (b.y0 + b.y1) / 2 + 8));
      facing = 1;
    } else if (act.spot === 'wall') {
      // Stand on the floor directly beneath the wall item looking up at it
      fx = cx;
      fy = 326 + Math.random() * 14;
      facing = cx > 380 ? 1 : -1;
    } else if (act.spot === 'front') {
      // Stand slightly in front of desk/TV/tent/cottage
      fx = cx;
      fy = Math.min(440, b.y1 + 16);
      facing = cx > 380 ? -1 : 1;
    } else {
      // 'beside' — stand on the side facing toward the room center so both avatar and item show clearly!
      const goRight = cx < 380;
      fx = goRight ? Math.min(700, b.x1 + 26) : Math.max(60, b.x0 - 26);
      fy = Math.max(324, Math.min(442, b.y1 + 2));
      facing = goRight ? -1 : 1;
    }

    const uv = xyToFloor(fx, fy);
    return { u: uv.u, v: uv.v, anchor, facing, act, it };
  }

  function avatarGoItem(pid, fromAuto) {
    if (typeof UW === 'undefined' || !UW || !UW.h) return;
    const p = UW.h.placed.find(q => q.i === pid && q.r === UW.ri);
    if (!p) return;
    // Skip duplicate static pet when live pet is roaming
    const livePet = (UW.mode !== 'visit' && typeof petActive === 'function') ? petActive() : null;
    if (livePet && p.k === livePet.key) {
      avatarPlayWithPet();
      return;
    }
    const tgt = computeItemTarget(p);
    AV_UI.tu = tgt.u;
    AV_UI.tv = tgt.v;
    const dxy = floorToXY(tgt.u, tgt.v);
    AV_UI.tx = dxy.x;
    AV_UI.ty = dxy.y;
    AV_UI.targetItemId = p.i;
    AV_UI.targetItemName = tgt.it ? tgt.it.n : 'item';
    AV_UI.targetAnchor = tgt.anchor;
    AV_UI.pendingAct = tgt.act;
    AV_UI.pendingFacing = tgt.facing;
    AV_UI.petVisit = false;
    AV_UI.state = 'walk';
    AV_UI.pose = 'walk';
    AV_UI.vfx = '';
    AV_UI.status = `Walking to ${AV_UI.targetItemName}…`;
    if (!fromAuto) {
      AV_UI.mode = 'auto';
      AV_UI.petting = false;
      AV_UI.lapWait = false;
      if (typeof window._petNotifyAvatarAction === 'function') window._petNotifyAvatarAction();
      say(`Heading to ${tgt.act.chip.toLowerCase()}!`, 1400);
    }
    updateStatusPill();
  }

  function avatarWalkTo(u, v, label) {
    AV_UI.petting = false;
    AV_UI.lapWait = false;
    if (typeof window._petNotifyAvatarAction === 'function') window._petNotifyAvatarAction();
    const cu = _clamp(u, 0.08, 0.92);
    const cv = _clamp(v, 0.08, 0.93);
    AV_UI.tu = cu;
    AV_UI.tv = cv;
    const dxy = floorToXY(cu, cv);
    AV_UI.tx = dxy.x;
    AV_UI.ty = dxy.y;
    AV_UI.targetItemId = null;
    AV_UI.targetItemName = '';
    AV_UI.targetAnchor = null;
    AV_UI.pendingAct = null;
    AV_UI.petVisit = false;
    AV_UI.state = 'walk';
    AV_UI.pose = 'walk';
    AV_UI.vfx = '';
    AV_UI.status = label || 'Strolling around the room…';
    updateStatusPill();
  }

  function avatarWalkToSVG(sx, sy) {
    const uv = xyToFloor(sx, sy);
    avatarWalkTo(uv.u, uv.v, 'Walking over there!');
    say('On my way! 🚶', 1300);
  }

  function avatarWave() {
    if (AV_UI.petting) {
      say('Good buddy! *pet pet* 🥰', 2200);
      AV_UI.hopUntil = Date.now() + 300;
      return;
    }
    AV_UI.state = 'act';
    AV_UI.pose = 'cheer';
    AV_UI.vfx = 'sparkle';
    AV_UI.hopUntil = Date.now() + 620;
    AV_UI.stateUntil = Date.now() + 2600;
    AV_UI.status = 'Waving hello!';
    say('Hi there! 👋', 2400);
    updateStatusPill();
  }

  function avatarPrepareLap() {
    AV_UI.mode = 'lap';
    AV_UI.lapWait = true;
    AV_UI.petting = false;
    // Stay cozy if already seated on sofa/chair, otherwise head straight to a sofa/chair if present!
    if (AV_UI.state === 'act' && (AV_UI.pose === 'sit' || AV_UI.pose === 'rug_read')) {
      AV_UI.status = 'Calling your pet onto your lap…';
      say('Come sit on my lap! 🥰', 2600);
      updateStatusPill();
      return;
    }
    if (typeof UW !== 'undefined' && UW && UW.h) {
      const seat = UW.h.placed.find(q => q.r === UW.ri && (q.k === 'sofa' || q.k === 'chair'));
      if (seat) {
        const tgt = computeItemTarget(seat);
        AV_UI.tu = tgt.u;
        AV_UI.tv = tgt.v;
        const dxy = floorToXY(tgt.u, tgt.v);
        AV_UI.tx = dxy.x;
        AV_UI.ty = dxy.y;
        AV_UI.targetItemId = seat.i;
        AV_UI.targetItemName = tgt.it ? tgt.it.n : 'seat';
        AV_UI.targetAnchor = tgt.anchor;
        AV_UI.pendingAct = { pose: 'sit', verb: 'Calling your pet onto your lap…', bubble: 'Come sit on my lap! 🥰', vfx: 'cozy', dur: 99999 };
        AV_UI.pendingFacing = tgt.facing;
        AV_UI.state = 'walk';
        AV_UI.pose = 'walk';
        AV_UI.vfx = '';
        AV_UI.status = `Sitting on ${AV_UI.targetItemName} for cuddles!`;
        say('Come sit on my lap! 🥰', 2600);
        updateStatusPill();
        return;
      }
    }
    // No sofa/chair in this room — sit down right where you are!
    AV_UI.state = 'act';
    AV_UI.pose = 'sit';
    AV_UI.vfx = 'cozy';
    AV_UI.targetAnchor = null;
    AV_UI.status = 'Calling your pet onto your lap…';
    say('Come sit on my lap! 🥰', 2600);
    updateStatusPill();
  }

  function startPetting() {
    const ap = (typeof petActive === 'function') ? petActive() : null;
    AV_UI.mode = 'lap';
    AV_UI.lapWait = false;
    AV_UI.petting = true;
    AV_UI.state = 'act';
    AV_UI.pose = 'petting';
    AV_UI.vfx = 'hearts';
    AV_UI.stateUntil = Date.now() + 999999;
    const nm = ap ? (ap.rec.name || ap.def.n) : 'your pet';
    const petWord = ap && ap.key === 'kitten' ? 'Good kitty!' : (ap && ap.key === 'puppy' ? 'Good puppy!' : 'Sweet buddy!');
    AV_UI.status = `Petting ${nm} on your lap! 🥰`;
    say(`${petWord} *pet pet*`, 3200);
    updateStatusPill();
  }

  function stopPetting() {
    AV_UI.petting = false;
    AV_UI.lapWait = false;
    if (AV_UI.mode === 'lap') {
      AV_UI.mode = 'auto';
      AV_UI.stateUntil = Date.now() + 1800;
      if (AV_UI.pose === 'petting') AV_UI.pose = 'sit';
    }
    updateStatusPill();
  }

  function getLapAnchor() {
    const px = (AV_UI.state === 'act' && AV_UI.targetAnchor) ? AV_UI.targetAnchor.x : AV_UI.x;
    const py = (AV_UI.state === 'act' && AV_UI.targetAnchor) ? AV_UI.targetAnchor.y : AV_UI.y;
    const sc = (AV_UI.state === 'act' && AV_UI.targetAnchor && AV_UI.targetAnchor.scale) ? AV_UI.targetAnchor.scale : (AV_UI.scale || 1);
    const f = AV_UI.facing >= 0 ? 1 : -1;
    // Nestled right on the owner's lap, slightly forward so pet & petting hand shine clearly!
    return { x: px + f * 6 * sc, y: py - 6 * sc, scale: sc * 0.94, facing: f };
  }

  function avatarPlayWithPet() {
    const ps = window._petGetState ? window._petGetState() : null;
    if (!ps || !ps.active) {
      avatarWave();
      return;
    }
    AV_UI.petting = false;
    AV_UI.lapWait = false;
    if (typeof window._petNotifyAvatarAction === 'function') window._petNotifyAvatarAction();
    // Meet partway & call the pet over with excitement!
    const meetU = _clamp(0.32 + Math.random() * 0.36, 0.20, 0.80);
    const meetV = _clamp(0.45 + Math.random() * 0.34, 0.35, 0.82);
    AV_UI.tu = meetU;
    AV_UI.tv = meetV;
    const dxy = floorToXY(meetU, meetV);
    AV_UI.tx = dxy.x;
    AV_UI.ty = dxy.y;
    AV_UI.targetItemId = null;
    AV_UI.targetAnchor = null;
    AV_UI.pendingAct = { pose: 'cuddle', verb: 'Playing with your pet!', bubble: 'Who’s a good buddy? ❤️', vfx: 'hearts', dur: 4600 };
    AV_UI.pendingFacing = 1;
    AV_UI.petVisit = true;
    AV_UI.state = 'walk';
    AV_UI.pose = 'walk';
    AV_UI.vfx = '';
    AV_UI.status = 'Calling your pet to play!';
    say('Come here, buddy! 🐾', 2000);
    if (typeof petCallTo === 'function') {
      petCallTo(_clamp(meetU + (meetU > 0.5 ? -0.14 : 0.14), 0.12, 0.88), _clamp(meetV + 0.03, 0.15, 0.88), 'Coming! 🐾');
    }
    updateStatusPill();
  }

  function pickNextAutoAction() {
    if (typeof UW === 'undefined' || !UW || !UW.h) return;
    const livePet = (UW.mode !== 'visit' && typeof petActive === 'function') ? petActive() : null;
    const roomItems = UW.h.placed.filter(p => p.r === UW.ri && !(livePet && p.k === livePet.key));
    const r = Math.random();

    if (livePet && r < 0.18) {
      avatarPlayWithPet();
      return;
    }
    if (roomItems.length && r < 0.84) {
      // Avoid doing the exact same item twice in a row if there's more than one
      const pool = roomItems.length > 1 ? roomItems.filter(p => p.i !== AV_UI.lastItemId) : roomItems;
      const pick = pool[Math.floor(Math.random() * pool.length)];
      AV_UI.lastItemId = pick.i;
      avatarGoItem(pick.i, true);
      return;
    }
    // Otherwise stroll to a random spot on the 2D floor!
    const ru = 0.14 + Math.random() * 0.72;
    const rv = 0.20 + Math.random() * 0.66;
    avatarWalkTo(ru, rv, 'Exploring the room…');
  }

  function syncActorDepthOrder() {
    const actors = document.getElementById('rm3d-actors');
    const avG = document.getElementById('rm3d-avatar');
    const ptG = document.getElementById('rm3d-pets');
    if (!actors || !avG || !ptG) return;
    const ptY = (window._petGetState && window._petGetState()) ? window._petGetState().y : 0;
    const wantAvOnTop = AV_UI.y >= ptY;
    if (wantAvOnTop && actors.lastElementChild !== avG) {
      actors.appendChild(avG);
    } else if (!wantAvOnTop && actors.lastElementChild !== ptG) {
      actors.appendChild(ptG);
    }
  }

  /* ---------- Expressive Animated Prop & VFX SVG Renderer ---------- */
  function vfxSVG(kind, now, facing, anchor) {
    const f = facing >= 0 ? 1 : -1;
    if (kind === 'book') {
      const flip = Math.sin(now / 420);
      return `<g pointer-events="none" transform="translate(${(f * 18).toFixed(1)},-36) rotate(${(flip * 4).toFixed(1)})">
        <path d="M-16,-4 Q-8,-8 0,-3 L0,11 Q-8,7 -16,10 Z" fill="#fffaf0" stroke="#6f5338" stroke-width="1.3"/>
        <path d="M16,-4 Q8,-8 0,-3 L0,11 Q8,7 16,10 Z" fill="#f7eed9" stroke="#6f5338" stroke-width="1.3"/>
        <line x1="-12" y1="0" x2="-4" y2="1" stroke="#b59d82" stroke-width="1"/>
        <line x1="-12" y1="4" x2="-4" y2="5" stroke="#b59d82" stroke-width="1"/>
        <line x1="4" y1="1" x2="12" y2="0" stroke="#b59d82" stroke-width="1"/>
        <line x1="4" y1="5" x2="12" y2="4" stroke="#b59d82" stroke-width="1"/>
        <path d="M0,-3 Q${(flip * 6).toFixed(1)},-12 ${(flip * 11).toFixed(1)},-4" fill="rgba(255,252,244,.88)" stroke="#9e8264" stroke-width=".9"/>
      </g>`;
    }
    if (kind === 'blanket') {
      const zp = (now % 1800) / 1800;
      const bw = Math.min(72, Math.max(44, ((anchor && anchor.bedW) || 88) * 0.62));
      return `<g pointer-events="none">
        <!-- Cozy tucked watercolor quilt blanket over avatar legs/torso -->
        <rect x="${(-bw / 2).toFixed(1)}" y="-20" width="${bw.toFixed(1)}" height="28" rx="9" fill="#89a578" stroke="#4d6141" stroke-width="1.4"/>
        <rect x="${(-bw / 2 + 2).toFixed(1)}" y="-20" width="${(bw - 4).toFixed(1)}" height="9" rx="5" fill="#d97f62" stroke="#854430" stroke-width="1"/>
        <line x1="${(-bw / 2 + 8).toFixed(1)}" y1="-3" x2="${(bw / 2 - 8).toFixed(1)}" y2="-3" stroke="rgba(255,255,255,.35)" stroke-width="1.5" stroke-dasharray="4 4"/>
        <!-- Floating Zzz -->
        <g font-weight="800" fill="#4f749c" opacity="${(1 - zp * 0.65).toFixed(2)}">
          <text x="18" y="${(-56 - zp * 22).toFixed(1)}" font-size="${(12 + zp * 4).toFixed(1)}">z</text>
          <text x="30" y="${(-70 - ((zp + 0.45) % 1) * 18).toFixed(1)}" font-size="16">Z</text>
        </g>
      </g>`;
    }
    if (kind === 'bubbles') {
      const b1 = (now % 1500) / 1500;
      const b2 = ((now + 500) % 1500) / 1500;
      const b3 = ((now + 1000) % 1500) / 1500;
      return `<g pointer-events="none">
        <circle cx="-22" cy="-14" r="11" fill="rgba(255,255,255,.92)" stroke="#b4d6e8" stroke-width="1.1"/>
        <circle cx="-6" cy="-18" r="12" fill="rgba(255,255,255,.94)" stroke="#b4d6e8" stroke-width="1.1"/>
        <circle cx="11" cy="-16" r="11" fill="rgba(255,255,255,.92)" stroke="#b4d6e8" stroke-width="1.1"/>
        <circle cx="24" cy="-13" r="10" fill="rgba(255,255,255,.9)" stroke="#b4d6e8" stroke-width="1.1"/>
        <circle cx="-18" cy="${(-28 - b1 * 32).toFixed(1)}" r="4.5" fill="rgba(220,244,255,.78)" stroke="#7cb8d8" stroke-width="1" opacity="${(1 - b1).toFixed(2)}"/>
        <circle cx="4" cy="${(-34 - b2 * 38).toFixed(1)}" r="5.5" fill="rgba(220,244,255,.78)" stroke="#7cb8d8" stroke-width="1" opacity="${(1 - b2).toFixed(2)}"/>
        <circle cx="20" cy="${(-26 - b3 * 30).toFixed(1)}" r="4" fill="rgba(220,244,255,.78)" stroke="#7cb8d8" stroke-width="1" opacity="${(1 - b3).toFixed(2)}"/>
      </g>`;
    }
    if (kind === 'music') {
      const m1 = (now % 1400) / 1400;
      const m2 = ((now + 700) % 1400) / 1400;
      return `<g pointer-events="none" font-size="16" font-weight="800">
        <text x="${(f * 26 + Math.sin(now / 180) * 6).toFixed(1)}" y="${(-52 - m1 * 32).toFixed(1)}" fill="#d96b4d" opacity="${(1 - m1 * 0.8).toFixed(2)}">♪</text>
        <text x="${(-f * 22 + Math.cos(now / 210) * 5).toFixed(1)}" y="${(-58 - m2 * 30).toFixed(1)}" fill="#5c86bd" opacity="${(1 - m2 * 0.8).toFixed(2)}">♫</text>
      </g>`;
    }
    if (kind === 'hearts') {
      const h1 = (now % 1300) / 1300;
      const h2 = ((now + 650) % 1300) / 1300;
      return `<g pointer-events="none" font-size="14">
        <text x="${(-16 + Math.sin(now / 200) * 5).toFixed(1)}" y="${(-60 - h1 * 28).toFixed(1)}" opacity="${(1 - h1 * 0.85).toFixed(2)}">❤️</text>
        <text x="${(14 + Math.cos(now / 220) * 5).toFixed(1)}" y="${(-54 - h2 * 30).toFixed(1)}" opacity="${(1 - h2 * 0.85).toFixed(2)}">💖</text>
      </g>`;
    }
    if (kind === 'water') {
      const w1 = (now % 700) / 700;
      return `<g pointer-events="none" transform="translate(${(f * 22).toFixed(1)},-42) rotate(${(f * (18 + Math.sin(now / 160) * 8)).toFixed(1)})">
        <rect x="-8" y="-6" width="16" height="12" rx="3" fill="#6ea7c9" stroke="#3c6782" stroke-width="1.2"/>
        <path d="M${f * 8},-1 L${f * 18},-5 L${f * 18},0 L${f * 8},3 Z" fill="#82badb" stroke="#3c6782" stroke-width="1"/>
        <circle cx="${f * (21 + w1 * 6)}" cy="${(4 + w1 * 22).toFixed(1)}" r="2.2" fill="#5bb3e6" opacity="${(1 - w1).toFixed(2)}"/>
        <circle cx="${f * (24 + ((w1 + 0.5) % 1) * 5)}" cy="${(6 + ((w1 + 0.5) % 1) * 24).toFixed(1)}" r="1.9" fill="#7ec9f2" opacity="${(1 - ((w1 + 0.5) % 1)).toFixed(2)}"/>
      </g>`;
    }
    if (kind === 'stars') {
      const sp = Math.abs(Math.sin(now / 260));
      return `<g pointer-events="none" font-size="14">
        <text x="-28" y="${(-68 - sp * 6).toFixed(1)}" opacity="${(0.5 + sp * 0.5).toFixed(2)}">⭐</text>
        <text x="20" y="${(-76 + sp * 5).toFixed(1)}" opacity="${(1 - sp * 0.4).toFixed(2)}">✨</text>
      </g>`;
    }
    if (kind === 'disco') {
      const hues = ['#ff7aa2', '#ffd166', '#6ec6ff', '#a8e6cf'];
      const col = hues[Math.floor(now / 220) % hues.length];
      return `<g pointer-events="none">
        <ellipse cx="0" cy="-2" rx="44" ry="12" fill="${col}" opacity=".32"/>
        <text x="-28" y="${(-66 - Math.abs(Math.sin(now / 140)) * 10).toFixed(1)}" font-size="14">✨</text>
        <text x="22" y="${(-68 - Math.abs(Math.cos(now / 150)) * 10).toFixed(1)}" font-size="14">🎵</text>
      </g>`;
    }
    if (kind === 'fire') {
      const fp = (now % 900) / 900;
      return `<g pointer-events="none">
        <circle cx="${(-6 + Math.sin(now / 120) * 8).toFixed(1)}" cy="${(-40 - fp * 32).toFixed(1)}" r="2.6" fill="#ff9e4a" opacity="${(1 - fp).toFixed(2)}"/>
        <circle cx="${(8 + Math.cos(now / 150) * 8).toFixed(1)}" cy="${(-44 - ((fp + 0.4) % 1) * 30).toFixed(1)}" r="2.2" fill="#ffd166" opacity="${(1 - ((fp + 0.4) % 1)).toFixed(2)}"/>
      </g>`;
    }
    if (kind === 'ball') {
      const bx = f * 28 + Math.sin(now / 220) * 10;
      const by = -10 - Math.abs(Math.sin(now / 180)) * 24;
      return `<text pointer-events="none" x="${bx.toFixed(1)}" y="${by.toFixed(1)}" font-size="18" text-anchor="middle">⚽</text>`;
    }
    if (kind === 'yoyo') {
      const ylen = 16 + Math.abs(Math.sin(now / 220)) * 22;
      return `<g pointer-events="none" transform="translate(${(f * 26).toFixed(1)},-36)">
        <line x1="0" y1="0" x2="0" y2="${ylen.toFixed(1)}" stroke="#5c4c3c" stroke-width="1.2"/>
        <circle cx="0" cy="${ylen.toFixed(1)}" r="5" fill="#e06d53" stroke="#7d3221" stroke-width="1.1"/>
      </g>`;
    }
    if (kind === 'remote') {
      return `<g pointer-events="none" transform="translate(${(f * 20).toFixed(1)},-32)">
        <rect x="-4" y="-8" width="8" height="16" rx="2.5" fill="#3a3d45" stroke="#1e2026" stroke-width="1"/>
        <circle cx="0" cy="-4" r="1.4" fill="#ff7366"/>
        <circle cx="0" cy="1" r="1.2" fill="#9cd3ff"/>
      </g>`;
    }
    if (kind === 'type') {
      const p = (now % 1100) / 1100;
      return `<g pointer-events="none" font-size="12" font-weight="800" fill="#4f7fa8" opacity="${(1 - p * 0.7).toFixed(2)}">
        <text x="${(f * 18).toFixed(1)}" y="${(-52 - p * 24).toFixed(1)}">✨</text>
        <text x="${(-f * 16).toFixed(1)}" y="${(-58 - ((p + 0.5) % 1) * 20).toFixed(1)}">•</text>
      </g>`;
    }
    if (kind === 'paint') {
      return `<g pointer-events="none" transform="translate(${(f * 20).toFixed(1)},-38) rotate(${(Math.sin(now / 150) * 18).toFixed(1)})">
        <line x1="0" y1="10" x2="0" y2="-10" stroke="#8a5e3c" stroke-width="3" stroke-linecap="round"/>
        <circle cx="0" cy="-12" r="4" fill="#e86f51"/>
      </g>`;
    }
    if (kind === 'confetti') {
      const cp = (now % 1100) / 1100;
      return `<g pointer-events="none">
        <circle cx="${(-20 - cp * 8).toFixed(1)}" cy="${(-66 + cp * 18).toFixed(1)}" r="3" fill="#f4b942" opacity="${(1 - cp).toFixed(2)}"/>
        <circle cx="${(22 + cp * 8).toFixed(1)}" cy="${(-68 + cp * 18).toFixed(1)}" r="3" fill="#e06f8b" opacity="${(1 - cp).toFixed(2)}"/>
        <circle cx="0" cy="${(-80 - cp * 10).toFixed(1)}" r="3" fill="#63b3b8" opacity="${(1 - cp).toFixed(2)}"/>
      </g>`;
    }
    if (kind === 'sparkle') {
      const sp = Math.abs(Math.sin(now / 260));
      return `<g pointer-events="none" font-size="14" opacity="${(0.45 + sp * 0.55).toFixed(2)}">
        <text x="-26" y="${(-62 - sp * 6).toFixed(1)}">✨</text>
        <text x="18" y="${(-68 + sp * 4).toFixed(1)}">✨</text>
      </g>`;
    }
    return '';
  }

  /* ---------- Render Transparent Watercolor Avatar Layer ---------- */
  function renderAvatarLayer() {
    const ag = document.getElementById('rm3d-avatar');
    if (!ag) return;
    const info = avatarInfo();
    const now = Date.now();
    const sz = 98;
    const isMoving = AV_UI.state === 'walk';
    const isBed = AV_UI.state === 'act' && AV_UI.pose === 'lie' && AV_UI.targetAnchor;
    const isSeat = AV_UI.state === 'act' && (AV_UI.pose === 'sit' || AV_UI.pose === 'bath') && AV_UI.targetAnchor;

    const px = (AV_UI.state === 'act' && AV_UI.targetAnchor) ? AV_UI.targetAnchor.x : AV_UI.x;
    const py = (AV_UI.state === 'act' && AV_UI.targetAnchor) ? AV_UI.targetAnchor.y : AV_UI.y;
    const sc = (AV_UI.state === 'act' && AV_UI.targetAnchor && AV_UI.targetAnchor.scale) ? AV_UI.targetAnchor.scale : (AV_UI.scale || 1);
    const hopping = now < AV_UI.hopUntil;

    let bob = 0, rot = 0, sy = 1, sxMul = 1;
    if (hopping) {
      bob = -Math.abs(Math.sin(now / 85)) * 22;
      rot = Math.sin(now / 70) * 8;
    } else if (isMoving) {
      bob = -Math.abs(Math.sin(AV_UI.stepPhase)) * 8.5;
      rot = Math.sin(AV_UI.stepPhase) * 7.2 + (AV_UI.facing >= 0 ? 2 : -2);
      sy = 0.94 + Math.abs(Math.sin(AV_UI.stepPhase)) * 0.08;
    } else if (AV_UI.pose === 'lie') {
      rot = -78 * (AV_UI.facing >= 0 ? 1 : -1); // lying down on pillow!
      bob = Math.sin(now / 720) * 1.8;
    } else if (AV_UI.pose === 'petting') {
      // Gentle loving nod/lean while stroking the pet on lap!
      bob = -Math.abs(Math.sin(now / 260)) * 2.5;
      rot = (AV_UI.facing >= 0 ? 4.5 : -4.5) + Math.sin(now / 240) * 3.5;
      sy = 0.89;
    } else if (AV_UI.pose === 'sit' || AV_UI.pose === 'rug_read') {
      bob = Math.sin(now / 520) * 1.6;
      rot = Math.sin(now / 780) * 2.2;
      sy = 0.88; // tucked cozy seated height
    } else if (AV_UI.pose === 'bath') {
      bob = Math.sin(now / 420) * 2.5;
      rot = Math.sin(now / 360) * 4;
      sy = 0.84;
    } else if (AV_UI.pose === 'dance') {
      bob = -Math.abs(Math.sin(now / 135)) * 12;
      rot = Math.sin(now / 135) * 11;
    } else if (AV_UI.pose === 'music') {
      bob = -Math.abs(Math.sin(now / 170)) * 5.5;
      rot = Math.sin(now / 170) * 6;
    } else if (AV_UI.pose === 'skate') {
      bob = Math.sin(now / 160) * 3.5;
      rot = Math.sin(now / 260) * 7;
    } else if (AV_UI.pose === 'read' || AV_UI.pose === 'type') {
      bob = Math.sin(now / 460) * 1.5;
      rot = (AV_UI.facing >= 0 ? 4 : -4) + Math.sin(now / 520) * 1.8;
    } else if (AV_UI.pose === 'cuddle') {
      bob = -Math.abs(Math.sin(now / 220)) * 4;
      rot = Math.sin(now / 220) * 5;
      sy = 0.91;
    } else {
      bob = Math.sin(now / 520) * 1.5;
      rot = Math.sin(now / 900) * 2;
    }

    const sx = (AV_UI.facing >= 0 ? 1 : -1) * sxMul;
    const showBubble = Date.now() < AV_UI.bubbleUntil && AV_UI.bubble;
    const bubbleY = isBed ? -68 : (isSeat || AV_UI.pose === 'petting' ? -96 : -sz - 4);
    const bubbleW = Math.max(88, Math.min(176, (AV_UI.bubble || '').length * 7.2 + 24));

    const bubbleHTML = showBubble
      ? `<g pointer-events="none" transform="translate(0,${(bubbleY + bob).toFixed(1)})">
          <rect x="${(-bubbleW / 2).toFixed(1)}" y="-24" width="${bubbleW.toFixed(1)}" height="24" rx="12" fill="#fffdf8" stroke="#6f8978" stroke-width="1.35"/>
          <polygon points="-5,0 5,0 0,6" fill="#fffdf8" stroke="#6f8978" stroke-width="1.1"/>
          <line x1="-4" y1="0" x2="4" y2="0" stroke="#fffdf8" stroke-width="2"/>
          <text x="0" y="-8" text-anchor="middle" font-size="11.2" font-weight="700" fill="#2c332d">${_esc(AV_UI.bubble)}</text>
        </g>`
      : '';

    const walkDust = isMoving
      ? `<g pointer-events="none" opacity=".62">
          <circle cx="${((AV_UI.facing >= 0 ? -1 : 1) * 22).toFixed(1)}" cy="${(-5 - Math.abs(Math.sin(AV_UI.stepPhase)) * 5).toFixed(1)}" r="4" fill="#efe6d3"/>
          <circle cx="${((AV_UI.facing >= 0 ? -1 : 1) * 32).toFixed(1)}" cy="${(-10 - Math.abs(Math.cos(AV_UI.stepPhase)) * 5).toFixed(1)}" r="2.8" fill="#e5d9c1"/>
        </g>`
      : '';

    const shadow = (!isBed && !isSeat)
      ? `<ellipse cx="0" cy="-2" rx="${isMoving ? (19 + Math.abs(Math.sin(AV_UI.stepPhase)) * 4).toFixed(1) : 22}" ry="6" fill="rgba(54,44,34,.16)"/>`
      : '';

    const imgPivotY = isBed ? -28 : 0;
    const imgY = isBed ? -sz + 24 : -sz + 8;

    ag.innerHTML = `<g class="live-av-grp" transform="translate(${px.toFixed(1)},${py.toFixed(1)}) scale(${sc.toFixed(3)})" onclick="event.stopPropagation();avatarWave()" role="button" tabindex="0" aria-label="${_esc(info.name)} (${_esc(AV_UI.status)}), tap to wave" style="cursor:pointer">
      ${shadow}
      ${walkDust}
      <g transform="translate(0,${(bob + imgPivotY).toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${sx.toFixed(3)},${sy.toFixed(3)}) translate(0,${(-imgPivotY).toFixed(1)})">
        <image href="${_esc(info.src)}" x="${-sz / 2}" y="${imgY}" width="${sz}" height="${sz}" preserveAspectRatio="xMidYMax meet"/>
      </g>
      ${AV_UI.state === 'act' ? vfxSVG(AV_UI.vfx, now, AV_UI.facing, AV_UI.targetAnchor) : ''}
      ${isBed ? '' : `<g transform="translate(0,12)">
        <rect x="-32" y="-9" width="64" height="16" rx="8" fill="rgba(255,253,248,.92)" stroke="#8fa698" stroke-width="1"/>
        <text x="0" y="3" text-anchor="middle" font-size="9.5" font-weight="700" fill="#2c3d32">${_esc(info.name.slice(0, 10))}</text>
      </g>`}
      ${bubbleHTML}
    </g>`;
    if (AV_UI.pose !== 'petting') syncActorDepthOrder();
  }

  /* ---------- Animation Loop ---------- */
  function stepAvatarLoop() {
    if (!document.getElementById('rm3d-avatar')) { avatarStopRoom(); return; }
    if (typeof UW !== 'undefined' && UW && UW.mode === 'edit') { avatarStopRoom(); return; }
    const now = Date.now();
    const dt = AV_UI.lastFrameAt ? Math.min(0.08, Math.max(0.008, (now - AV_UI.lastFrameAt) / 1000)) : 0.016;
    AV_UI.lastFrameAt = now;

    if (AV_UI.state === 'walk') {
      const du = AV_UI.tu - AV_UI.u, dv = AV_UI.tv - AV_UI.v;
      const dist = Math.hypot(du, dv);
      const goal = floorToXY(AV_UI.tu, AV_UI.tv);
      if (dist > 0.016) {
        const spdUV = 0.27;
        const step = Math.min(dist, spdUV * dt);
        AV_UI.u += (du / dist) * step;
        AV_UI.v += (dv / dist) * step;
        const cur = floorToXY(AV_UI.u, AV_UI.v);
        AV_UI.x = cur.x;
        AV_UI.y = cur.y;
        AV_UI.scale = cur.s;
        if (Math.abs(goal.x - AV_UI.x) > 1) AV_UI.facing = goal.x >= AV_UI.x ? 1 : -1;
        AV_UI.stepPhase += dt * 15;
      } else {
        // Arrived! Start the realistic room activity or idle stroll pause!
        AV_UI.u = AV_UI.tu;
        AV_UI.v = AV_UI.tv;
        const cur = floorToXY(AV_UI.u, AV_UI.v);
        AV_UI.x = cur.x;
        AV_UI.y = cur.y;
        AV_UI.scale = cur.s;
        if (AV_UI.pendingAct) {
          const act = AV_UI.pendingAct;
          AV_UI.pendingAct = null;
          AV_UI.state = 'act';
          AV_UI.pose = act.pose;
          AV_UI.vfx = act.vfx;
          AV_UI.facing = AV_UI.pendingFacing || AV_UI.facing;
          AV_UI.status = act.verb;
          AV_UI.stateUntil = now + (act.dur || 5200);
          say(act.bubble, Math.min(3400, (act.dur || 5200) - 600));
          updateStatusPill();
        } else {
          AV_UI.state = 'idle';
          AV_UI.pose = 'stand';
          AV_UI.vfx = '';
          AV_UI.status = 'Relaxing…';
          AV_UI.stateUntil = now + 2200 + Math.random() * 1400;
          updateStatusPill();
        }
      }
    } else if (AV_UI.state === 'act' || AV_UI.state === 'idle') {
      if (AV_UI.mode === 'auto' && now >= AV_UI.stateUntil) {
        AV_UI.targetAnchor = null;
        pickNextAutoAction();
      }
    }
    renderAvatarLayer();
    AV_UI.raf = requestAnimationFrame(stepAvatarLoop);
  }

  function avatarMountRoom(ri) {
    avatarStopRoom();
    if (typeof UW !== 'undefined' && UW && UW.mode === 'edit') return;
    AV_UI.ri = ri || 0;
    AV_UI.mode = 'auto';
    AV_UI.petting = false;
    AV_UI.lapWait = false;
    AV_UI.u = 0.50;
    AV_UI.v = 0.72;
    const p = floorToXY(AV_UI.u, AV_UI.v);
    AV_UI.x = p.x;
    AV_UI.y = p.y;
    AV_UI.scale = p.s;
    AV_UI.facing = 1;
    AV_UI.state = 'idle';
    AV_UI.pose = 'stand';
    AV_UI.vfx = '';
    AV_UI.targetItemId = null;
    AV_UI.targetAnchor = null;
    AV_UI.pendingAct = null;
    AV_UI.lastFrameAt = Date.now();
    AV_UI.stateUntil = Date.now() + 900; // quickly heads off to use something in the room!
    AV_UI.status = `In the ${(typeof ROOMS !== 'undefined' && ROOMS[ri]) ? ROOMS[ri].n : 'room'}!`;
    say('Home sweet home! 🏠', 1800);
    updateStatusPill();
    renderAvatarLayer();
    AV_UI.raf = requestAnimationFrame(stepAvatarLoop);
  }

  function avatarStopRoom() {
    if (AV_UI.raf) { cancelAnimationFrame(AV_UI.raf); AV_UI.raf = null; }
  }

  const ITEM_ICONS = {
    sofa:'🛋️', bed:'🛏️', chair:'🪑', desk:'💻', tv:'📺', books:'📚', dresser:'👗', mirror:'🪞',
    tub:'🛁', plant:'🌿', tent:'⛺', chest:'🎁', rug:'🧶', pic:'🖼️', window:'🪟', clock:'🕰️',
    paint:'🎨', rainbow:'🌈', lights:'✨', trophy:'🏆', flag:'🏁', map:'🗺️', disco:'🪩',
    butterfly:'🦋', moon:'🌙', heart:'❤️', teddy:'🧸', unicorn:'🦄', robot:'🤖', rocket:'🚀',
    dino:'🦖', castle:'🏰', train:'🚂', console:'🎮', kite:'🪁', ball:'⚽', carousel:'🎠',
    puzzle:'🧩', balloons:'🎈', skate:'🛹', guitar:'🎸', drum:'🥁', piano:'🎹', scope:'🔭',
    yoyo:'🪀', tree:'🌳', pine:'🌲', tulip:'🌷', sunflower:'🌻', rose:'🌹', fountain:'⛲',
    slide:'🛝', puppy:'🐕', kitten:'🐈', bunny:'🐇', nest:'🪺', duck:'🦆', cottage:'🏡',
    bike:'🚲', umbrella:'⛱️', fire:'🔥', circus:'🎪'
  };

  /* ---------- Compact Room Avatar Activity Dock ---------- */
  function avatarBarHTML() {
    if (typeof UW === 'undefined' || !UW || !UW.h) return '';
    const livePet = (UW.mode !== 'visit' && typeof petActive === 'function') ? petActive() : null;
    const roomItems = UW.h.placed.filter(p => p.r === UW.ri && !(livePet && p.k === livePet.key));
    const chips = roomItems.slice(0, 12).map(p => {
      const it = (typeof IT !== 'undefined' && IT[p.k]) ? IT[p.k] : null;
      if (!it) return '';
      const act = actionForItem(it);
      const ic = ITEM_ICONS[it.id] || it.e || (it.c === 'fuzzy' ? '🧶' : it.c === 'pocket' ? '🔮' : it.c === 'prin' ? '👑' : '✨');
      const shortN = it.n.replace(/\s*\(.*\)/, '');
      return `<button type="button" class="av-act-chip" data-pid="${_esc(p.i)}" onclick="avatarGoItem('${_esc(p.i)}')">${_esc(ic)} ${_esc(act.chip)} · ${_esc(shortN)}</button>`;
    }).join('');

    return `<section class="av-dock" aria-label="Avatar activities in this room">
      <div class="av-dock-head">
        <span class="av-status-dot"></span>
        <span id="av-status-txt">${_esc(AV_UI.status)}</span>
        <div class="av-dock-btns">
          ${livePet ? `<button type="button" class="av-act-chip av-lap-btn" onclick="petSitOnLap()">🥰 Sit on Lap</button>` : ''}
          ${livePet ? `<button type="button" class="av-act-chip" onclick="avatarPlayWithPet()">🐾 Play w/ Pet</button>` : ''}
          <button type="button" class="av-act-chip" onclick="avatarWave()">👋 Wave</button>
          <button type="button" class="av-act-chip" onclick="avatarStroll()">🚶 Stroll</button>
        </div>
      </div>
      ${chips ? `<div class="av-dock-chips">${chips}</div>` : ''}
    </section>`;
  }

  function avatarStroll() {
    AV_UI.mode = 'auto';
    avatarWalkTo(0.14 + Math.random() * 0.72, 0.22 + Math.random() * 0.64, 'Strolling around the room…');
    say('Taking a little walk! 🚶', 1400);
  }

  window.AV_ITEM_ACTIONS = ITEM_ACTIONS;
  window.avatarActionForItem = actionForItem;
  window.avatarMountRoom = avatarMountRoom;
  window.avatarStopRoom = avatarStopRoom;
  window.avatarGoItem = avatarGoItem;
  window.avatarWalkTo = avatarWalkTo;
  window.avatarWalkToSVG = avatarWalkToSVG;
  window.avatarWave = avatarWave;
  window.avatarStroll = avatarStroll;
  window.avatarPlayWithPet = avatarPlayWithPet;
  window.avatarPrepareLap = avatarPrepareLap;
  window.avatarBarHTML = avatarBarHTML;
  window._avStartPetting = startPetting;
  window._avStopPetting = stopPetting;
  window._avGetLapAnchor = getLapAnchor;
  window._avGetState = () => ({ u: AV_UI.u, v: AV_UI.v, x: AV_UI.x, y: AV_UI.y, pose: AV_UI.pose, state: AV_UI.state });
  window._avTest = { AV_UI, actionForItem, computeItemTarget, pickNextAutoAction, stepAvatarLoop };
})(window);
