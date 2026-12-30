/* ============================================================================
 * LearnQuest · My Bank (kid-friendly coin ledger, monthly chart & savings goal)
 * Decoupled standalone module — stores ledger inside S.bank (auto-synced to
 * Supabase profiles.progress JSONB with zero database schema changes).
 * ============================================================================ */
(function (window) {
  'use strict';

  const MAX_TX = 250;
  const CAT_META = {
    quiz:    { n: 'Quiz missions',     e: '🎯', dir: 'in',  c: '#3ea36a' },
    level:   { n: 'Level-up bonuses',  e: '⬆️', dir: 'in',  c: '#4d9be6' },
    lab:     { n: 'Science Lab',       e: '🔬', dir: 'in',  c: '#3f9d8f' },
    math:    { n: 'Math Lab',          e: '🧮', dir: 'in',  c: '#5c7cd6' },
    chess:   { n: 'Grand Chess',       e: '♟️', dir: 'in',  c: '#7f62c7' },
    lang:    { n: 'World Languages',   e: '🌍', dir: 'in',  c: '#3f9d8f' },
    quest:   { n: 'Daily quests',      e: '🏅', dir: 'in',  c: '#e0a236' },
    opening: { n: 'Opening balance',   e: '🪙', dir: 'in',  c: '#6e9c75' },
    shop:    { n: 'Room shop',         e: '🛍️', dir: 'out', c: '#d97757' },
    paint:   { n: 'Paint & finishes',  e: '🎨', dir: 'out', c: '#cf6f8d' },
    elev:    { n: 'House looks',       e: '🏡', dir: 'out', c: '#b8764f' },
    pets:    { n: 'Pet care & treats', e: '🐾', dir: 'out', c: '#b56d8c' },
    other:   { n: 'Other',             e: '✨', dir: 'both',c: '#8b8a84' }
  };

  let B_STATE = { month: null, filt: 'all' };

  const _esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const _fmt = n => (typeof fmt === 'function' ? fmt(Math.round(n || 0)) : Math.round(n || 0).toLocaleString());

  function ymKey(ts) {
    const d = ts ? new Date(ts) : new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }

  function ymLabel(ym, short) {
    const [y, m] = String(ym).split('-').map(Number);
    const d = new Date(y || new Date().getFullYear(), (m || 1) - 1, 1);
    return d.toLocaleString(undefined, short ? { month: 'short' } : { month: 'long', year: 'numeric' });
  }

  function ymShift(ym, delta) {
    const [y, m] = String(ym).split('-').map(Number);
    const d = new Date(y, (m - 1) + delta, 1);
    return ymKey(d.getTime());
  }

  function blankBank() {
    return { totIn: 0, totOut: 0, goal: 500, months: {}, tx: [], seeded: true };
  }

  function estimatePastSpend() {
    let spent = 0;
    const items = [];
    const h = (typeof S !== 'undefined' && S && S.home) ? S.home : null;
    if (!h) return { spent: 0, items: [] };
    if (h.owned && typeof IT !== 'undefined') {
      Object.entries(h.owned).forEach(([id, qty]) => {
        const it = IT[id];
        if (it && it.p > 0 && qty > 0) {
          const s = it.p * qty;
          spent += s;
          items.push({ cat: 'shop', amt: -s, desc: qty > 1 ? `${it.n} (×${qty})` : it.n });
        }
      });
    }
    if (h.paints && typeof PN !== 'undefined') {
      Object.keys(h.paints).forEach(id => {
        const o = PN[id];
        if (o && o.p > 0) {
          spent += o.p;
          items.push({ cat: 'paint', amt: -o.p, desc: `${o.n} paint` });
        }
      });
    }
    if (h.elevs && typeof ELEV !== 'undefined') {
      Object.keys(h.elevs).forEach(id => {
        const e = ELEV[id];
        if (e && e.p > 0) {
          spent += e.p;
          items.push({ cat: 'elev', amt: -e.p, desc: `${e.n} house look` });
        }
      });
    }
    return { spent, items };
  }

  function bankEnsure() {
    if (typeof S === 'undefined' || !S) return blankBank();
    if (!S.bank || typeof S.bank !== 'object' || !Array.isArray(S.bank.tx)) {
      const b = blankBank();
      const bal = Math.max(0, Math.round(S.coins || 0));
      const est = estimatePastSpend();
      const now = Date.now();
      const curYM = ymKey(now);
      const bucket = { in: 0, out: 0, byCat: {} };

      const earnedTotal = bal + est.spent;
      if (earnedTotal > 0) {
        b.totIn = earnedTotal;
        bucket.in += earnedTotal;
        bucket.byCat.opening = (bucket.byCat.opening || 0) + earnedTotal;
        b.tx.push({ t: now - 1000, amt: earnedTotal, cat: 'opening', desc: 'Coins earned so far' });
      }
      if (est.spent > 0) {
        b.totOut = est.spent;
        bucket.out += est.spent;
        est.items.slice(0, 40).forEach((it, idx) => {
          bucket.byCat[it.cat] = (bucket.byCat[it.cat] || 0) + Math.abs(it.amt);
          b.tx.push({ t: now - (idx + 2) * 1000, amt: it.amt, cat: it.cat, desc: it.desc });
        });
      }
      if (bucket.in || bucket.out) b.months[curYM] = bucket;
      b.tx.sort((a, c) => c.t - a.t);
      if (b.tx.length > MAX_TX) b.tx.length = MAX_TX;
      S.bank = b;
    }
    if (!S.bank.months || typeof S.bank.months !== 'object') S.bank.months = {};
    if (!S.bank.goal || S.bank.goal < 10) S.bank.goal = 500;
    return S.bank;
  }

  /** Record any coin earn (+amt) or spend (-amt). Safe to call even if coins === 0. */
  function bankLog(amt, cat, desc, ts) {
    const n = Math.round(Number(amt) || 0);
    if (!n || typeof S === 'undefined' || !S) return;
    const b = bankEnsure();
    const t = ts || Date.now();
    const key = ymKey(t);
    const bucket = b.months[key] || (b.months[key] = { in: 0, out: 0, byCat: {} });
    const c = CAT_META[cat] ? cat : 'other';
    if (n > 0) {
      b.totIn = (b.totIn || 0) + n;
      bucket.in = (bucket.in || 0) + n;
    } else {
      const a = Math.abs(n);
      b.totOut = (b.totOut || 0) + a;
      bucket.out = (bucket.out || 0) + a;
    }
    bucket.byCat = bucket.byCat || {};
    bucket.byCat[c] = (bucket.byCat[c] || 0) + Math.abs(n);
    b.tx.unshift({ t, amt: n, cat: c, desc: String(desc || CAT_META[c].n).slice(0, 64) });
    if (b.tx.length > MAX_TX) b.tx.length = MAX_TX;
  }

  function chartSVG(monthsObj, activeYM) {
    const keys = [];
    const nowYM = ymKey(Date.now());
    for (let i = 5; i >= 0; i--) keys.push(ymShift(nowYM, -i));
    const vals = keys.map(k => {
      const m = monthsObj[k] || { in: 0, out: 0 };
      return { k, label: ymLabel(k, true), earn: m.in || 0, spend: m.out || 0 };
    });
    const maxV = Math.max(20, ...vals.flatMap(v => [v.earn, v.spend]));
    const W = 540, H = 178, padL = 38, padR = 14, padT = 16, padB = 34;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const slotW = plotW / vals.length;
    const barW = Math.min(24, Math.floor((slotW - 18) / 2));

    let s = '';
    // Subtle horizontal gridlines
    for (let i = 0; i <= 2; i++) {
      const y = padT + (plotH * i) / 2;
      const v = Math.round(maxV * (1 - i / 2));
      s += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="rgba(120,115,105,.18)" stroke-dasharray="${i === 2 ? '' : '3 4'}"/>`;
      s += `<text x="${padL - 6}" y="${(y + 3.5).toFixed(1)}" font-size="9.5" text-anchor="end" fill="#7c7a72">${v}</text>`;
    }

    vals.forEach((v, i) => {
      const cx = padL + slotW * i + slotW / 2;
      const eh = Math.max(v.earn ? 3 : 0, (v.earn / maxV) * plotH);
      const sh = Math.max(v.spend ? 3 : 0, (v.spend / maxV) * plotH);
      const ey = padT + plotH - eh;
      const sy = padT + plotH - sh;
      const isAct = v.k === activeYM;
      if (isAct) {
        s += `<rect x="${(padL + slotW * i + 4).toFixed(1)}" y="${padT - 4}" width="${(slotW - 8).toFixed(1)}" height="${plotH + 8}" rx="8" fill="rgba(217,119,87,.09)"/>`;
      }
      s += `<g style="cursor:pointer" onclick="bankSetMonth('${v.k}')">`;
      s += `<title>${_esc(ymLabel(v.k))}: Earned +${v.earn}, Spent −${v.spend}</title>`;
      s += `<rect x="${(cx - barW - 2).toFixed(1)}" y="${ey.toFixed(1)}" width="${barW}" height="${eh.toFixed(1)}" rx="4" fill="#3ea36a"/>`;
      s += `<rect x="${(cx + 2).toFixed(1)}" y="${sy.toFixed(1)}" width="${barW}" height="${sh.toFixed(1)}" rx="4" fill="#d97757"/>`;
      s += `<text x="${cx.toFixed(1)}" y="${H - 12}" font-size="11" font-weight="${isAct ? '800' : '600'}" text-anchor="middle" fill="${isAct ? '#d97757' : '#6c6a64'}">${_esc(v.label)}</text>`;
      s += `</g>`;
    });

    return `<svg viewBox="0 0 ${W} ${H}" class="bk-chart" role="img" aria-label="Monthly coins earned vs spent chart">${s}</svg>`;
  }

  function breakdownHTML(byCat, dir, total) {
    const entries = Object.entries(byCat || {})
      .filter(([k, v]) => v > 0 && CAT_META[k] && CAT_META[k].dir === dir)
      .sort((a, b) => b[1] - a[1]);
    if (!entries.length) {
      return `<p class="bk-empty">${dir === 'in' ? 'No earnings recorded for this month yet.' : 'No spending recorded for this month yet.'}</p>`;
    }
    const denom = Math.max(1, total || entries.reduce((a, x) => a + x[1], 0));
    return entries.map(([k, v]) => {
      const m = CAT_META[k];
      const pct = Math.min(100, Math.round((v / denom) * 100));
      return `<div class="bk-cat-row">
        <div class="bk-cat-top"><span>${m.e} ${_esc(m.n)}</span><b>${dir === 'in' ? '+' : '−'}${_fmt(v)} <small>(${pct}%)</small></b></div>
        <div class="bk-cat-bar"><i style="width:${pct}%;background:${m.c}"></i></div>
      </div>`;
    }).join('');
  }

  function bankSetMonth(ym) { B_STATE.month = ym; myBank(); }
  function bankShiftMonth(d) { B_STATE.month = ymShift(B_STATE.month || ymKey(Date.now()), d); myBank(); }
  function bankSetFilt(f) { B_STATE.filt = f; myBank(); }
  function bankSetGoal(n) {
    const b = bankEnsure();
    const g = Math.max(10, Math.min(100000, Math.round(Number(n) || 500)));
    b.goal = g;
    if (typeof save === 'function') save();
    if (typeof cloudSync === 'function') cloudSync();
    if (typeof toast === 'function') toast(`🎯 Savings goal set to ${_fmt(g)} coins!`);
    myBank();
  }
  function bankCustomGoal() {
    const v = ($('bkGoalIn') || {}).value;
    if (!v || +v < 10) return typeof toast === 'function' && toast('Enter a goal of at least 10 coins.');
    bankSetGoal(+v);
  }

  function myBank() {
    const b = bankEnsure();
    const bal = Math.max(0, Math.round((typeof S !== 'undefined' && S.coins) || 0));
    const curYM = ymKey(Date.now());
    const ym = B_STATE.month || curYM;
    B_STATE.month = ym;
    const m = b.months[ym] || { in: 0, out: 0, byCat: {} };
    const net = (m.in || 0) - (m.out || 0);
    const savePct = (m.in || 0) > 0 ? Math.max(0, Math.round((net / m.in) * 100)) : 0;
    const goal = Math.max(10, b.goal || 500);
    const goalPct = Math.min(100, Math.round((bal / goal) * 100));
    const goalLeft = Math.max(0, goal - bal);
    const avHTML = (typeof avImgHTML === 'function' && typeof S !== 'undefined') ? avImgHTML(S.av, 'av-bank', 'port') : '🏦';
    const pname = (typeof S !== 'undefined' && S.name) ? _esc(S.name) : 'Player';

    const rows = (b.tx || []).filter(tx => {
      if (B_STATE.filt === 'in') return tx.amt > 0;
      if (B_STATE.filt === 'out') return tx.amt < 0;
      if (B_STATE.filt === 'month') return ymKey(tx.t) === ym;
      return true;
    }).slice(0, 60);

    const txHTML = rows.length
      ? `<div class="bk-tx-list">${rows.map(tx => {
          const cm = CAT_META[tx.cat] || CAT_META.other;
          const pos = tx.amt >= 0;
          const dt = new Date(tx.t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
          return `<div class="bk-tx">
            <span class="bk-tx-ic" aria-hidden="true">${cm.e}</span>
            <div class="bk-tx-meta"><b>${_esc(tx.desc)}</b><small>${_esc(cm.n)} · ${dt}</small></div>
            <span class="bk-tx-amt ${pos ? 'pos' : 'neg'}">${pos ? '+' : '−'}${_fmt(Math.abs(tx.amt))}</span>
          </div>`;
        }).join('')}</div>`
      : `<p class="bk-empty">No transactions match this filter yet. Play a quiz or visit the shop to see activity here!</p>`;

    app.innerHTML = `<div class="row between" style="margin-bottom:10px">
      <h2 style="margin:0">🏦 My Bank</h2>
      <div class="row" style="gap:6px">
        <button class="btn ghost" onclick="start('${S.placed ? 'practice' : 'place'}')">▶ Earn coins</button>
        <button class="btn alt" onclick="nav('ushop')">🛍️ Shop</button>
      </div>
    </div>

    <section class="card bk-hero" aria-label="Coin balance summary">
      <div class="bk-hero-top">
        <div class="bk-hero-id">
          ${avHTML}
          <div>
            <p class="eyebrow" style="margin:0">${pname}'s Coin Bank</p>
            <div class="bk-bal">🪙 ${_fmt(bal)} <small>coins</small></div>
          </div>
        </div>
        <span class="bk-save-chip">${net >= 0 ? '📈' : '📉'} ${net >= 0 ? '+' : '−'}${_fmt(Math.abs(net))} in ${_esc(ymLabel(ym, true))}</span>
      </div>
      <div class="bk-kpis">
        <div class="bk-kpi in"><b>+${_fmt(b.totIn || 0)}</b><small>Total earned</small></div>
        <div class="bk-kpi out"><b>−${_fmt(b.totOut || 0)}</b><small>Total spent</small></div>
        <div class="bk-kpi"><b>${_fmt(bal)}</b><small>Available balance</small></div>
      </div>
    </section>

    <div class="bk-grid">
      <section class="card">
        <div class="row between" style="margin-bottom:8px">
          <div>
            <h3 style="margin:0">Monthly activity</h3>
            <small style="color:var(--mute)">Tap any month bar to inspect it</small>
          </div>
          <div class="bk-mnav">
            <button type="button" class="iconbtn" onclick="bankShiftMonth(-1)" aria-label="Previous month">‹</button>
            <b>${_esc(ymLabel(ym))}</b>
            <button type="button" class="iconbtn" onclick="bankShiftMonth(1)" aria-label="Next month">›</button>
          </div>
        </div>
        <div class="bk-mstats">
          <div class="bk-ms in"><small>Earned</small><b>+${_fmt(m.in || 0)}</b></div>
          <div class="bk-ms out"><small>Spent</small><b>−${_fmt(m.out || 0)}</b></div>
          <div class="bk-ms"><small>Saved</small><b>${net >= 0 ? '+' : '−'}${_fmt(Math.abs(net))}</b></div>
          <div class="bk-ms"><small>Savings rate</small><b>${savePct}%</b></div>
        </div>
        ${chartSVG(b.months, ym)}
        <div class="bk-legend"><span><i style="background:#3ea36a"></i> Earned</span><span><i style="background:#d97757"></i> Spent</span></div>
      </section>

      <section class="card">
        <h3 style="margin:0 0 4px">🎯 Savings goal</h3>
        <p style="margin:0 0 10px"><small>${goalLeft === 0 ? `🎉 You reached your ${_fmt(goal)}-coin goal!` : `Save ${_fmt(goalLeft)} more coins to reach ${_fmt(goal)}.`}</small></p>
        <div class="bk-goal-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${goalPct}">
          <i style="width:${goalPct}%"></i>
        </div>
        <p class="row between" style="margin:6px 0 12px"><small><b>${_fmt(bal)}</b> saved</small><small><b>${goalPct}%</b> of ${_fmt(goal)}</small></p>
        <div class="row" style="gap:6px;margin-bottom:10px">
          ${[100, 250, 500, 1000].map(g => `<button type="button" class="ps-filt${goal === g ? ' on' : ''}" onclick="bankSetGoal(${g})">🪙 ${g}</button>`).join('')}
        </div>
        <div class="row" style="gap:6px">
          <input id="bkGoalIn" type="number" min="10" max="100000" placeholder="Custom goal" aria-label="Custom coin goal" style="flex:1;min-width:100px;padding:7px 10px">
          <button type="button" class="btn ghost" onclick="bankCustomGoal()">Set</button>
        </div>
      </section>
    </div>

    <div class="bk-grid">
      <section class="card">
        <h3 style="margin:0 0 8px">💚 Where coins came from (${_esc(ymLabel(ym, true))})</h3>
        ${breakdownHTML(m.byCat, 'in', m.in)}
      </section>
      <section class="card">
        <h3 style="margin:0 0 8px">🧡 Where coins went (${_esc(ymLabel(ym, true))})</h3>
        ${breakdownHTML(m.byCat, 'out', m.out)}
      </section>
    </div>

    <section class="card">
      <div class="row between" style="margin-bottom:10px;flex-wrap:wrap;gap:8px">
        <h3 style="margin:0">📒 Coin passbook</h3>
        <div class="row" style="gap:6px">
          ${[['all', 'All'], ['in', 'Earned'], ['out', 'Spent'], ['month', ymLabel(ym, true)]].map(([id, lab]) =>
            `<button type="button" class="ps-filt${B_STATE.filt === id ? ' on' : ''}" onclick="bankSetFilt('${id}')">${_esc(lab)}</button>`
          ).join('')}
        </div>
      </div>
      ${txHTML}
    </section>`;
  }

  window.bankEnsure = bankEnsure;
  window.bankLog = bankLog;
  window.myBank = myBank;
  window.bankSetMonth = bankSetMonth;
  window.bankShiftMonth = bankShiftMonth;
  window.bankSetFilt = bankSetFilt;
  window.bankSetGoal = bankSetGoal;
  window.bankCustomGoal = bankCustomGoal;
})(window);
