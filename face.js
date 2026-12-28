/* ============================================================
   LearnQuest Face Login + Mandatory 4-Digit PIN (face.js)
   100% on-device face matching & Web Crypto PBKDF2+AES-GCM vault.
   No photos are uploaded to the cloud. No plaintext passwords or
   raw PINs are ever stored.
   ============================================================ */
(function (root) {
  'use strict';

  const VAULT_KEY = 'lq_face_vault';
  const PBKDF2_ITERS = 120000;
  const MATCH_THRESHOLD = 0.84;
  const MATCH_MARGIN = 0.035;
  const MAX_PIN_TRIES = 5;
  const LOCKOUT_MS = 30000;

  let CAM_STREAM = null;
  let FL = {
    step: 'scan',      // 'scan' | 'pin' | 'nocam' | 'empty'
    matched: null,
    score: 0,
    pin: '',
    err: '',
    msg: '',
    busy: false,
    tries: 0,
    lockedUntil: 0,
    keyHandler: null,
    lockTimer: null
  };
  let EN = {
    open: false,
    step: 'pw',        // 'pw' | 'cam' | 'pin' | 'done'
    pw: '',
    descs: [],
    pin1: '',
    pin2: '',
    msg: '',
    err: '',
    busy: false
  };

  /* ---------- pure helpers (exported on FACE_CORE for testing) ---------- */
  function validatePin(pin) {
    return /^\d{4}$/.test(String(pin || ''));
  }

  function getCrypto() {
    if (typeof crypto !== 'undefined' && crypto.subtle) return crypto;
    if (typeof globalThis !== 'undefined' && globalThis.crypto && globalThis.crypto.subtle) return globalThis.crypto;
    return null;
  }

  function bufToB64(buf) {
    const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    if (typeof btoa === 'function') {
      let s = '';
      for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
      return btoa(s);
    }
    return Buffer.from(bytes).toString('base64');
  }

  function b64ToBuf(b64) {
    if (typeof atob === 'function') {
      const s = atob(b64);
      const out = new Uint8Array(s.length);
      for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }

  async function derivePinKey(pin, saltBytes) {
    const c = getCrypto();
    if (!c) throw new Error('Secure browser crypto (HTTPS or localhost) is required for Face Login.');
    const enc = new TextEncoder();
    const baseKey = await c.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveKey']);
    return c.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations: PBKDF2_ITERS, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function encryptVaultCreds(payloadObj, pin) {
    if (!validatePin(pin)) throw new Error('PIN must be exactly 4 digits.');
    const c = getCrypto();
    if (!c) throw new Error('Secure browser crypto (HTTPS or localhost) is required for Face Login.');
    const salt = c.getRandomValues(new Uint8Array(16));
    const iv = c.getRandomValues(new Uint8Array(12));
    const key = await derivePinKey(pin, salt);
    const pt = new TextEncoder().encode(JSON.stringify(payloadObj));
    const ct = await c.subtle.encrypt({ name: 'AES-GCM', iv }, key, pt);
    return { salt: bufToB64(salt), iv: bufToB64(iv), ct: bufToB64(ct) };
  }

  async function decryptVaultCreds(blob, pin) {
    if (!validatePin(pin)) throw new Error('PIN must be exactly 4 digits.');
    const c = getCrypto();
    if (!c) throw new Error('Secure browser crypto (HTTPS or localhost) is required for Face Login.');
    const salt = b64ToBuf(blob.salt);
    const iv = b64ToBuf(blob.iv);
    const ct = b64ToBuf(blob.ct);
    const key = await derivePinKey(pin, salt);
    const pt = await c.subtle.decrypt({ name: 'AES-GCM', iv }, key, ct);
    return JSON.parse(new TextDecoder().decode(pt));
  }

  function l2norm(vec) {
    let s = 0;
    for (let i = 0; i < vec.length; i++) s += vec[i] * vec[i];
    const n = Math.sqrt(s) || 1;
    return vec.map(v => v / n);
  }

  /**
   * Extract a 128-dim illumination-normalized face descriptor from a 16x16 RGBA pixel buffer.
   * Returns { ok:true, desc:number[] } or { ok:false, reason:string }.
   */
  function extractFromPixels(rgba, w, h) {
    if (!rgba || w < 4 || h < 4) return { ok: false, reason: 'Camera frame is not ready yet.' };
    const N = 16;
    const lum = new Float32Array(N * N);
    const cr = new Float32Array(N * N); // R - G
    const cb = new Float32Array(N * N); // B - G

    // Downsample into 16x16 grid with elliptical weight mask
    let sum = 0, sq = 0;
    for (let gy = 0; gy < N; gy++) {
      for (let gx = 0; gx < N; gx++) {
        const sx = Math.min(w - 1, Math.floor(((gx + 0.5) / N) * w));
        const sy = Math.min(h - 1, Math.floor(((gy + 0.5) / N) * h));
        const idx = (sy * w + sx) * 4;
        const r = rgba[idx], g = rgba[idx + 1], b = rgba[idx + 2];
        const l = 0.299 * r + 0.587 * g + 0.114 * b;
        lum[gy * N + gx] = l;
        cr[gy * N + gx] = r - g;
        cb[gy * N + gx] = b - g;
        sum += l;
        sq += l * l;
      }
    }
    const cnt = N * N;
    const mean = sum / cnt;
    const variance = Math.max(0, sq / cnt - mean * mean);
    const std = Math.sqrt(variance);
    if (mean < 25) return { ok: false, reason: 'Too dark! Move closer to a light and try again.' };
    if (mean > 240) return { ok: false, reason: 'Too bright! Turn away from direct light and try again.' };
    if (std < 14) return { ok: false, reason: 'No clear face seen yet. Center your face inside the oval.' };

    // 1) 8x8 normalized luminance grid (64 dims)
    const fLum = [];
    for (let by = 0; by < 8; by++) {
      for (let bx = 0; bx < 8; bx++) {
        let s = 0;
        for (let dy = 0; dy < 2; dy++) {
          for (let dx = 0; dx < 2; dx++) {
            s += lum[(by * 2 + dy) * N + (bx * 2 + dx)];
          }
        }
        const v = (s / 4 - mean) / (std || 1);
        fLum.push(v);
      }
    }
    // 2) 4x4 horizontal & vertical gradient magnitudes (32 dims)
    const fGrad = [];
    for (let by = 0; by < 4; by++) {
      for (let bx = 0; bx < 4; bx++) {
        let gxSum = 0, gySum = 0;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 4; dx++) {
            const x = bx * 4 + dx, y = by * 4 + dy;
            const xm = Math.max(0, x - 1), xp = Math.min(N - 1, x + 1);
            const ym = Math.max(0, y - 1), yp = Math.min(N - 1, y + 1);
            gxSum += (lum[y * N + xp] - lum[y * N + xm]) / (std || 1);
            gySum += (lum[yp * N + x] - lum[ym * N + x]) / (std || 1);
          }
        }
        fGrad.push(gxSum / 16, gySum / 16);
      }
    }
    // 3) 4x4 normalized chroma ratios (32 dims)
    const fChr = [];
    for (let by = 0; by < 4; by++) {
      for (let bx = 0; bx < 4; bx++) {
        let sr = 0, sb = 0;
        for (let dy = 0; dy < 4; dy++) {
          for (let dx = 0; dx < 4; dx++) {
            const p = (by * 4 + dy) * N + (bx * 4 + dx);
            sr += cr[p]; sb += cb[p];
          }
        }
        fChr.push(sr / 16 / 64, sb / 16 / 64);
      }
    }

    const n1 = l2norm(fLum).map(v => v * 0.55);
    const n2 = l2norm(fGrad).map(v => v * 0.30);
    const n3 = l2norm(fChr).map(v => v * 0.15);
    const desc = l2norm(n1.concat(n2, n3)).map(v => Math.round(v * 10000) / 10000);
    return { ok: true, desc };
  }

  function cosine(a, b) {
    if (!a || !b || a.length !== b.length) return -1;
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    return denom ? dot / denom : 0;
  }

  function match(desc, entries, opts) {
    opts = opts || {};
    const threshold = opts.threshold != null ? opts.threshold : MATCH_THRESHOLD;
    const margin = opts.margin != null ? opts.margin : MATCH_MARGIN;
    if (!desc || !Array.isArray(entries) || !entries.length) {
      return { match: null, score: 0, runnerUp: 0 };
    }
    const scored = entries.map(ent => {
      const ds = Array.isArray(ent.descs) ? ent.descs : [];
      const sims = ds.map(d => cosine(desc, d)).sort((a, b) => b - a);
      const top = sims.slice(0, 2);
      const score = top.length ? top.reduce((s, x) => s + x, 0) / top.length : -1;
      return { entry: ent, score };
    }).sort((a, b) => b.score - a.score);

    const best = scored[0];
    const runner = scored[1] ? scored[1].score : -1;
    const clearMargin = scored.length < 2 || (best.score - runner) >= margin;
    if (best && best.score >= threshold && clearMargin) {
      return { match: best.entry, score: best.score, runnerUp: runner };
    }
    return { match: null, score: best ? best.score : 0, runnerUp: runner };
  }

  /* ---------- vault storage ---------- */
  function readVault() {
    try {
      const raw = localStorage.getItem(VAULT_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function writeVault(arr) {
    try { localStorage.setItem(VAULT_KEY, JSON.stringify(arr)); } catch (e) {}
  }

  function currentVaultId() {
    if (typeof USER !== 'undefined' && USER && USER.id) return 'cloud:' + USER.id;
    if (typeof P !== 'undefined' && P && P.cur) return 'local:' + P.cur;
    return null;
  }

  function findSelfVault() {
    const id = currentVaultId();
    if (!id) return null;
    return readVault().find(x => x.id === id) || null;
  }

  /* ---------- webcam lifecycle ---------- */
  function faceStopCam() {
    if (CAM_STREAM) {
      try { CAM_STREAM.getTracks().forEach(t => t.stop()); } catch (e) {}
      CAM_STREAM = null;
    }
    if (FL.keyHandler) {
      try { window.removeEventListener('keydown', FL.keyHandler); } catch (e) {}
      FL.keyHandler = null;
    }
    if (FL.lockTimer) {
      clearInterval(FL.lockTimer);
      FL.lockTimer = null;
    }
  }

  async function attachStream(videoId) {
    faceStopCam();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Camera is not available on this browser or device.');
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
      audio: false
    });
    CAM_STREAM = stream;
    const vid = document.getElementById(videoId);
    if (vid) {
      vid.srcObject = stream;
      try { await vid.play(); } catch (e) {}
    }
    return stream;
  }

  async function captureFrameDescriptor(videoEl) {
    if (!videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) {
      return { ok: false, reason: 'Camera is still warming up. Hold still for a second!' };
    }
    const vw = videoEl.videoWidth, vh = videoEl.videoHeight;
    let sx = Math.floor(vw * 0.2), sy = Math.floor(vh * 0.12);
    let sw = Math.floor(vw * 0.6), sh = Math.floor(vh * 0.76);

    // Optional native FaceDetector API with centered oval fallback
    if (typeof window !== 'undefined' && 'FaceDetector' in window) {
      try {
        const det = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
        const faces = await det.detect(videoEl);
        if (faces && faces.length && faces[0].boundingBox) {
          const bb = faces[0].boundingBox;
          sx = Math.max(0, Math.floor(bb.x));
          sy = Math.max(0, Math.floor(bb.y));
          sw = Math.min(vw - sx, Math.floor(bb.width));
          sh = Math.min(vh - sy, Math.floor(bb.height));
        }
      } catch (e) { /* fallback to centered oval */ }
    }

    const cv = document.createElement('canvas');
    cv.width = 48; cv.height = 48;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(videoEl, sx, sy, sw, sh, 0, 0, 48, 48);
    const img = ctx.getImageData(0, 0, 48, 48);
    return extractFromPixels(img.data, 48, 48);
  }

  /* ---------- login page: Face Login UI ---------- */
  function faceLoginHTML() {
    const entries = readVault();
    if (!entries.length) {
      return `<div class="fl-box fl-empty">
        <div class="fl-ico" aria-hidden="true">📸</div>
        <h3>No faces set up yet</h3>
        <p>Log in with <b>Email &amp; Password</b> once on this device, then turn on Face Login with a 4-digit PIN.</p>
        <button type="button" class="btn full" onclick="authScreen('in')">✉️ Use Email &amp; Password</button>
      </div>`;
    }
    if (FL.step === 'pin' && FL.matched) {
      const m = FL.matched;
      const locked = Date.now() < FL.lockedUntil;
      const secs = Math.max(0, Math.ceil((FL.lockedUntil - Date.now()) / 1000));
      const dots = [0, 1, 2, 3].map(i => `<span class="fl-dot${i < FL.pin.length ? ' on' : ''}"></span>`).join('');
      return `<div class="fl-box">
        <div class="fl-greet">
          <span class="fl-av" aria-hidden="true">${typeof avImgHTML === 'function' ? avImgHTML(m.av || '🐘', 'av-fl', 'port') : (m.av || '🐘')}</span>
          <div>
            <p class="fl-tag">✓ Face recognized</p>
            <h3>Hi, ${String(m.name || 'Friend').replace(/[<>&"'`]/g, '')}!</h3>
          </div>
        </div>
        <p class="fl-sub">Enter your <b>4-digit PIN</b> to log in:</p>
        <div class="fl-dots${FL.err ? ' shake' : ''}" role="status" aria-label="${FL.pin.length} of 4 digits entered">${dots}</div>
        <p id="flErr" class="err" role="alert">${locked ? `Too many tries. Wait ${secs}s.` : (FL.err || '')}</p>
        <div class="fl-pad" role="group" aria-label="4-digit PIN keypad">
          ${[1,2,3,4,5,6,7,8,9].map(d => `<button type="button" class="fl-key" onclick="facePinKey('${d}')" ${FL.busy||locked?'disabled':''}>${d}</button>`).join('')}
          <button type="button" class="fl-key ghost" onclick="facePinKey('C')" ${FL.busy||locked?'disabled':''} aria-label="Clear PIN">Clear</button>
          <button type="button" class="fl-key" onclick="facePinKey('0')" ${FL.busy||locked?'disabled':''}>0</button>
          <button type="button" class="fl-key ghost" onclick="facePinKey('B')" ${FL.busy||locked?'disabled':''} aria-label="Backspace">⌫</button>
        </div>
        <p class="center" style="margin-top:12px"><button type="button" class="btn ghost" onclick="faceRescan()">Not you? Scan again</button></p>
      </div>`;
    }

    return `<div class="fl-box">
      <div class="fl-cam-wrap${FL.busy ? ' scanning' : ''}">
        <video id="flVid" class="fl-vid" autoplay playsinline muted></video>
        <div class="fl-oval" aria-hidden="true"></div>
      </div>
      <p class="fl-status" id="flStatus" role="status">${FL.msg || 'Center your face in the oval, then tap Scan My Face.'}</p>
      ${FL.err ? `<p class="err" role="alert">${FL.err}</p>` : ''}
      <button type="button" class="btn full" id="flScanBtn" onclick="faceScan()" ${FL.busy || FL.step === 'nocam' ? 'disabled' : ''}>📸 Scan My Face</button>
      <p class="fl-enrolled"><small>Saved on this device: ${entries.map(e => `${typeof avImgHTML === 'function' ? avImgHTML(e.av || '🦊', 'av-chip', 'port') : (e.av || '🦊')} ${String(e.name || '').replace(/[<>&"'`]/g, '')}`).join(' · ')}</small></p>
      <p class="fl-privacy"><small>🔒 Your face stays on this device — photos are never uploaded.</small></p>
    </div>`;
  }

  async function faceMountLogin() {
    FL = { step: 'scan', matched: null, score: 0, pin: '', err: '', msg: 'Starting camera…', busy: false, tries: 0, lockedUntil: 0, keyHandler: null, lockTimer: null };
    const entries = readVault();
    if (!entries.length) { FL.step = 'empty'; refreshLoginBox(); return; }
    refreshLoginBox();
    try {
      await attachStream('flVid');
      FL.msg = 'Center your face in the oval, then tap Scan My Face.';
      const st = document.getElementById('flStatus');
      if (st) st.textContent = FL.msg;
      const b = document.getElementById('flScanBtn');
      if (b) b.disabled = false;
    } catch (e) {
      FL.step = 'nocam';
      FL.err = 'Could not open the camera. Please allow camera access or log in with Email & Password.';
      FL.msg = '';
      refreshLoginBox();
    }
  }

  function refreshLoginBox() {
    const host = document.getElementById('flMount');
    if (host) host.innerHTML = faceLoginHTML();
  }

  function attachPinKeyboard() {
    if (FL.keyHandler) window.removeEventListener('keydown', FL.keyHandler);
    FL.keyHandler = (ev) => {
      if (FL.step !== 'pin') return;
      if (ev.key >= '0' && ev.key <= '9') { ev.preventDefault(); facePinKey(ev.key); }
      else if (ev.key === 'Backspace') { ev.preventDefault(); facePinKey('B'); }
      else if (ev.key === 'Escape') { ev.preventDefault(); faceRescan(); }
    };
    window.addEventListener('keydown', FL.keyHandler);
  }

  async function faceScan() {
    if (FL.busy) return;
    const vid = document.getElementById('flVid');
    if (!vid) return;
    FL.busy = true; FL.err = ''; FL.msg = 'Scanning your face…';
    refreshLoginBox();
    const res = await captureFrameDescriptor(vid);
    FL.busy = false;
    if (!res.ok) {
      FL.err = res.reason;
      FL.msg = 'Adjust your position and try again.';
      refreshLoginBox();
      if (CAM_STREAM && document.getElementById('flVid')) document.getElementById('flVid').srcObject = CAM_STREAM;
      return;
    }
    const m = match(res.desc, readVault());
    if (!m.match) {
      FL.err = 'We could not match your face yet. Move closer to good light and try again, or use Email & Password.';
      FL.msg = 'Center your face in the oval, then try again.';
      refreshLoginBox();
      if (CAM_STREAM && document.getElementById('flVid')) document.getElementById('flVid').srcObject = CAM_STREAM;
      return;
    }
    faceStopCam();
    FL.matched = m.match;
    FL.score = m.score;
    FL.step = 'pin';
    FL.pin = '';
    FL.err = '';
    FL.tries = 0;
    refreshLoginBox();
    attachPinKeyboard();
  }

  function faceRescan() {
    faceStopCam();
    faceMountLogin();
  }

  async function facePinKey(k) {
    if (FL.step !== 'pin' || !FL.matched || FL.busy) return;
    if (Date.now() < FL.lockedUntil) return;
    FL.err = '';
    if (k === 'C') FL.pin = '';
    else if (k === 'B') FL.pin = FL.pin.slice(0, -1);
    else if (/^\d$/.test(k) && FL.pin.length < 4) FL.pin += k;
    refreshLoginBox();
    if (FL.pin.length === 4) {
      await verifyFacePin();
    }
  }

  async function verifyFacePin() {
    FL.busy = true;
    const pin = FL.pin;
    const ent = FL.matched;
    let creds = null;
    try {
      creds = await decryptVaultCreds({ salt: ent.salt, iv: ent.iv, ct: ent.ct }, pin);
    } catch (e) {
      FL.busy = false;
      FL.pin = '';
      FL.tries++;
      if (FL.tries >= MAX_PIN_TRIES) {
        FL.lockedUntil = Date.now() + LOCKOUT_MS;
        FL.err = 'Too many wrong PINs. Wait 30 seconds.';
        if (FL.lockTimer) clearInterval(FL.lockTimer);
        FL.lockTimer = setInterval(() => {
          if (Date.now() >= FL.lockedUntil) { clearInterval(FL.lockTimer); FL.lockTimer = null; FL.tries = 0; FL.err = ''; }
          refreshLoginBox();
        }, 1000);
      } else {
        FL.err = `That 4-digit PIN is not right. (${MAX_PIN_TRIES - FL.tries} tries left)`;
      }
      refreshLoginBox();
      return;
    }

    // Decryption succeeded -> sign in!
    if (ent.mode === 'cloud' && typeof SB !== 'undefined' && SB) {
      try {
        const r = await SB.auth.signInWithPassword({ email: creds.email, password: creds.password });
        if (r.error || !r.data || !r.data.session) {
          FL.busy = false;
          FL.pin = '';
          FL.err = 'Your saved password may have changed. Please log in with Email & Password to update Face Login.';
          refreshLoginBox();
          return;
        }
        faceStopCam();
        USER = r.data.session.user;
        if (typeof quizGateReset === 'function') quizGateReset();
        await loadRemote();
        history.replaceState({ n: 'home', a: [], d: 0 }, '', '#home');
        CUR = 'home';
        home();
        if (typeof toast === 'function') toast(`Welcome back, ${S.name}!`);
      } catch (e) {
        FL.busy = false;
        FL.pin = '';
        FL.err = 'No internet connection. Please try again.';
        refreshLoginBox();
      }
    } else if (creds.localId && typeof P !== 'undefined' && P.list && P.list[creds.localId]) {
      faceStopCam();
      FL.busy = false;
      pickP(creds.localId);
    } else {
      FL.busy = false;
      FL.pin = '';
      FL.err = 'Could not find that player on this device. Please log in normally.';
      refreshLoginBox();
    }
  }

  /* ---------- profile card & enrollment modal ---------- */
  function faceProfileCardHTML() {
    const self = findSelfVault();
    return `<div class="card fl-prof">
      <h3>📸 Face Login</h3>
      <p>${self
        ? `<b>✅ Set up on this device</b> for ${typeof avImgHTML === 'function' ? avImgHTML(self.av || '🙂', 'av-inline', 'port') : (self.av || '🙂')} ${String(self.name || '').replace(/[<>&"'`]/g, '')} with a 4-digit PIN.`
        : 'Log in quickly with your face and a secret 4-digit PIN.'}</p>
      <p><small>🔒 Your face stays privately on this device. Nothing is uploaded, and your password is encrypted with your 4-digit PIN.</small></p>
      <div class="row" style="margin-top:12px">
        <button type="button" class="btn${self ? ' ghost' : ' teal'}" onclick="faceOpenEnroll()">${self ? 'Update Face or PIN' : 'Set up Face Login'}</button>
        ${self ? `<button type="button" class="btn ghost" onclick="faceRemoveSelf()">Remove</button>` : ''}
      </div>
    </div>`;
  }

  function faceRemoveSelf() {
    const id = currentVaultId();
    if (!id) return;
    writeVault(readVault().filter(x => x.id !== id));
    if (typeof toast === 'function') toast('Face Login removed from this device.');
    if (typeof me === 'function' && CUR === 'me') me();
  }

  function closeEnrollModal() {
    faceStopCam();
    EN.open = false;
    EN.pw = '';
    const m = document.getElementById('flModal');
    if (m) m.remove();
  }

  function faceOpenEnroll(prefillPw) {
    if (!getCrypto()) {
      if (typeof toast === 'function') toast('Face Login requires HTTPS or localhost.');
      return;
    }
    const isCloud = typeof USER !== 'undefined' && !!USER;
    EN = {
      open: true,
      step: (isCloud && !prefillPw) ? 'pw' : 'cam',
      pw: prefillPw || '',
      descs: [],
      pin1: '',
      pin2: '',
      msg: 'We will take 3 quick snaps so we can recognize you clearly.',
      err: '',
      busy: false
    };
    renderEnrollModal();
    if (EN.step === 'cam') startEnrollCam();
  }

  function renderEnrollModal() {
    let m = document.getElementById('flModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'flModal';
      m.className = 'fl-modal-bg';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.setAttribute('aria-label', 'Set up Face Login');
      document.body.appendChild(m);
    }
    let inner = '';
    if (EN.step === 'pw') {
      inner = `<h3>Confirm your password</h3>
        <p><small>We encrypt your login using your new 4-digit PIN right on this device.</small></p>
        <label for="enPw">Current password</label>
        <input id="enPw" type="password" autocomplete="current-password" placeholder="Enter your password">
        ${EN.err ? `<p class="err">${EN.err}</p>` : ''}
        <div class="row" style="margin-top:14px">
          <button type="button" class="btn" onclick="faceEnrollNextPw()">Continue</button>
          <button type="button" class="btn ghost" onclick="faceCloseEnroll()">Cancel</button>
        </div>`;
    } else if (EN.step === 'cam') {
      const snaps = [0, 1, 2].map(i => `<span class="fl-snap${i < EN.descs.length ? ' on' : ''}">${i < EN.descs.length ? '✓' : (i + 1)}</span>`).join('');
      inner = `<h3>📸 Capture your face</h3>
        <div class="fl-cam-wrap${EN.busy ? ' scanning' : ''}">
          <video id="enVid" class="fl-vid" autoplay playsinline muted></video>
          <div class="fl-oval" aria-hidden="true"></div>
        </div>
        <div class="fl-snaps">${snaps}</div>
        <p class="fl-status">${EN.msg}</p>
        ${EN.err ? `<p class="err">${EN.err}</p>` : ''}
        <div class="row center" style="margin-top:10px">
          <button type="button" class="btn" onclick="faceEnrollCapture()" ${EN.busy ? 'disabled' : ''}>Capture Face (3 snaps)</button>
          <button type="button" class="btn ghost" onclick="faceCloseEnroll()">Cancel</button>
        </div>`;
    } else if (EN.step === 'pin') {
      inner = `<h3>🔢 Choose your 4-digit PIN</h3>
        <p><small>You will enter this 4-digit PIN every time you log in with your face.</small></p>
        <label for="enPin1">New 4-digit PIN</label>
        <input id="enPin1" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" value="${EN.pin1}" placeholder="e.g. 4829">
        <label for="enPin2">Type it again</label>
        <input id="enPin2" type="password" inputmode="numeric" maxlength="4" pattern="\\d{4}" autocomplete="off" value="${EN.pin2}" placeholder="Repeat 4-digit PIN">
        ${EN.err ? `<p class="err">${EN.err}</p>` : ''}
        <div class="row" style="margin-top:14px">
          <button type="button" class="btn" onclick="faceEnrollSave()" ${EN.busy ? 'disabled' : ''}>Save Face Login</button>
          <button type="button" class="btn ghost" onclick="faceCloseEnroll()">Cancel</button>
        </div>`;
    } else {
      inner = `<div class="center">
        <div style="font-size:3rem">✅</div>
        <h3>Face Login ready!</h3>
        <p>Next time you visit LearnQuest on this device, tap <b>Face Login</b>, scan your face, and enter your 4-digit PIN.</p>
        <button type="button" class="btn" onclick="faceCloseEnroll()">Done</button>
      </div>`;
    }
    m.innerHTML = `<div class="fl-modal card">${inner}</div>`;
  }

  function faceEnrollNextPw() {
    const inp = document.getElementById('enPw');
    const pw = inp ? inp.value : '';
    if (pw.length < 6) {
      EN.err = 'Please enter your account password (at least 6 characters).';
      renderEnrollModal();
      return;
    }
    EN.pw = pw;
    EN.err = '';
    EN.step = 'cam';
    renderEnrollModal();
    startEnrollCam();
  }

  async function startEnrollCam() {
    try {
      await attachStream('enVid');
    } catch (e) {
      EN.err = 'Could not open the camera. Please allow camera access and try again.';
      renderEnrollModal();
    }
  }

  async function faceEnrollCapture() {
    if (EN.busy) return;
    const vid = document.getElementById('enVid');
    if (!vid) return;
    EN.busy = true; EN.err = ''; EN.descs = [];
    for (let i = 0; i < 3; i++) {
      EN.msg = `Hold still… snap ${i + 1} of 3`;
      renderEnrollModal();
      if (CAM_STREAM && document.getElementById('enVid')) document.getElementById('enVid').srcObject = CAM_STREAM;
      const r = await captureFrameDescriptor(document.getElementById('enVid') || vid);
      if (!r.ok) {
        EN.busy = false;
        EN.err = r.reason;
        EN.msg = 'Try again in bright, even light.';
        renderEnrollModal();
        if (CAM_STREAM && document.getElementById('enVid')) document.getElementById('enVid').srcObject = CAM_STREAM;
        return;
      }
      EN.descs.push(r.desc);
      if (i < 2) await new Promise(res => setTimeout(res, 350));
    }
    faceStopCam();
    EN.busy = false;
    EN.step = 'pin';
    EN.err = '';
    renderEnrollModal();
    setTimeout(() => { const p = document.getElementById('enPin1'); if (p) p.focus(); }, 0);
  }

  async function faceEnrollSave() {
    if (EN.busy) return;
    const p1 = (document.getElementById('enPin1') || {}).value || '';
    const p2 = (document.getElementById('enPin2') || {}).value || '';
    EN.pin1 = p1; EN.pin2 = p2;
    if (!validatePin(p1)) {
      EN.err = 'Your PIN must be exactly 4 numbers (0–9).';
      renderEnrollModal();
      return;
    }
    if (p1 !== p2) {
      EN.err = 'The two PINs do not match. Try typing them again.';
      renderEnrollModal();
      return;
    }
    EN.busy = true; EN.err = '';
    renderEnrollModal();
    try {
      const isCloud = typeof USER !== 'undefined' && !!USER;
      const payload = isCloud
        ? { mode: 'cloud', email: USER.email, password: EN.pw }
        : { mode: 'local', localId: P.cur };
      const enc = await encryptVaultCreds(payload, p1);
      const id = currentVaultId();
      const entry = {
        id,
        name: (typeof S !== 'undefined' && S.name) || 'Explorer',
        av: (typeof S !== 'undefined' && S.av) || '🐘',
        grade: typeof S !== 'undefined' ? S.grade : 0,
        mode: isCloud ? 'cloud' : 'local',
        descs: EN.descs,
        salt: enc.salt,
        iv: enc.iv,
        ct: enc.ct,
        createdAt: Date.now()
      };
      const rest = readVault().filter(x => x.id !== id);
      rest.push(entry);
      writeVault(rest);
      EN.pw = '';
      EN.busy = false;
      EN.step = 'done';
      renderEnrollModal();
      if (typeof me === 'function' && CUR === 'me') me();
    } catch (e) {
      EN.busy = false;
      EN.err = e.message || 'Could not save Face Login.';
      renderEnrollModal();
    }
  }

  /* ---------- exports ---------- */
  const CORE = {
    validatePin, encryptVaultCreds, decryptVaultCreds,
    extractFromPixels, cosine, match, readVault, writeVault,
    VAULT_KEY, MATCH_THRESHOLD
  };

  root.FACE_CORE = CORE;
  root.faceLoginHTML = faceLoginHTML;
  root.faceMountLogin = faceMountLogin;
  root.faceStopCam = faceStopCam;
  root.faceScan = faceScan;
  root.faceRescan = faceRescan;
  root.facePinKey = facePinKey;
  root.faceProfileCardHTML = faceProfileCardHTML;
  root.faceOpenEnroll = faceOpenEnroll;
  root.faceCloseEnroll = closeEnrollModal;
  root.faceRemoveSelf = faceRemoveSelf;
  root.faceEnrollNextPw = faceEnrollNextPw;
  root.faceEnrollCapture = faceEnrollCapture;
  root.faceEnrollSave = faceEnrollSave;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = CORE;
  }
})(typeof window !== 'undefined' ? window : globalThis);
