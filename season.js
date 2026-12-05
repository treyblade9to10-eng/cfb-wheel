// Season Mode: generated or spun schedule, score entry, standings + conference standings
(function () {
  const $ = id => document.getElementById(id);
  const W = window.CFBW, KEY = 'cfbw_season';
  const TEAM = {}; // espnId -> { t, c }
  CONFS.forEach(c => c.teams.forEach(t => { TEAM[t[3]] = { t, c }; }));
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  let S = null; // saved season
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
  let tab = 'sched', confTab = null, find = '';
  let setup = { mode: 'gen', weeks: 12 };

  // ---------- schedule generator ----------
  function roundRobin(ids) {
    const L = shuffle(ids.slice()); if (L.length % 2) L.push(null);
    const m = L.length, rounds = [];
    for (let r = 0; r < m - 1; r++) {
      const pairs = [], bye = [];
      for (let i = 0; i < m / 2; i++) { const a = L[i], b = L[m - 1 - i]; if (a == null) bye.push(b); else if (b == null) bye.push(a); else pairs.push([a, b]); }
      rounds.push({ pairs, bye });
      L.splice(1, 0, L.pop());
    }
    return shuffle(rounds);
  }
  const pk = (a, b) => a < b ? a + '-' + b : b + '-' + a;
  // one week of games: keep the given conference pairs, pair everyone else with no rematches,
  // and if someone is left out, swap partners with an existing game (A-B + X-Y -> A-X + B-Y)
  function weekPairs(pool, base, played) {
    const ok = (x, y) => !played.has(pk(x, y));
    let best = null;
    for (let tries = 0; tries < 40; tries++) {
      const left = shuffle(pool.slice()), out = [], un = [];
      while (left.length) {
        const a = left.shift(), ca = TEAM[a].c.abbr;
        let j = left.findIndex(b => (TEAM[b].c.abbr !== ca || ca === 'IND') && ok(a, b));
        if (j < 0) j = left.findIndex(b => ok(a, b));
        if (j < 0) un.push(a); else out.push([a, left.splice(j, 1)[0]]);
      }
      if (!best || un.length < best.un.length) best = { out, un };
      if (un.length < 2) break;
    }
    // non-conference games are swapped first, conference games only if needed
    const pairs = best.out.concat(base.map(p => p.slice())), un = best.un;
    let guard = 400;
    while (un.length > 1 && guard-- > 0) {
      let fixed = false;
      for (let i = 0; i < un.length && !fixed; i++) for (let j = i + 1; j < un.length && !fixed; j++) {
        const A = un[i], B = un[j];
        if (ok(A, B)) { pairs.push([A, B]); un.splice(j, 1); un.splice(i, 1); fixed = true; break; }
        for (let k = 0; k < pairs.length; k++) {
          const [X, Y] = pairs[k];
          let n = null;
          if (ok(A, X) && ok(B, Y)) n = [[A, X], [B, Y]]; else if (ok(A, Y) && ok(B, X)) n = [[A, Y], [B, X]];
          if (n) { pairs.splice(k, 1, ...n); un.splice(j, 1); un.splice(i, 1); fixed = true; break; }
        }
      }
      if (!fixed) break; // nobody left who hasn't been played: those teams get a bye
    }
    return pairs;
  }
  // keep = games to leave alone (already scored / earlier weeks); new games start at week `from`
  function generate(confs, weeks, keep = [], from = 1) {
    const list = CONFS.filter(c => confs.includes(c.abbr));
    const nc = weeks <= 4 ? 1 : weeks <= 8 ? 2 : 3;
    const rr = {}; list.forEach(c => { if (c.abbr !== 'IND' && c.teams.length > 1) rr[c.abbr] = roundRobin(c.teams.map(t => t[3])); });
    const all = list.flatMap(c => c.teams.map(t => t[3]));
    const played = new Set(), homes = {}, games = keep.slice();
    keep.forEach(g => { played.add(pk(g.a, g.h)); homes[g.h] = (homes[g.h] || 0) + 1; });
    const add = (w, x, y) => {
      const hx = homes[x] || 0, hy = homes[y] || 0;
      const [a, h] = hx < hy ? [y, x] : hy < hx ? [x, y] : Math.random() < 0.5 ? [x, y] : [y, x];
      homes[h] = (homes[h] || 0) + 1; played.add(pk(a, h));
      games.push({ w, a, h, as: null, hs: null });
    };
    for (let w = from; w <= weeks; w++) {
      const busy = new Set(keep.filter(g => g.w === w).flatMap(g => [g.a, g.h]));
      const free = id => !busy.has(id);
      const base = [], pool = [];
      if (w <= nc || !Object.keys(rr).length) pool.push(...all.filter(free));
      else {
        const k = w - nc - 1;
        list.forEach(c => {
          const r = rr[c.abbr], ids = c.teams.map(t => t[3]).filter(free);
          if (!r) { pool.push(...ids); return; }
          const rd = r[k % r.length], inPair = new Set();
          rd.pairs.forEach(([x, y]) => { if (free(x) && free(y) && !played.has(pk(x, y))) { base.push([x, y]); inPair.add(x); inPair.add(y); } });
          pool.push(...ids.filter(id => !inPair.has(id)));
        });
      }
      weekPairs(pool, base, played).forEach(([x, y]) => add(w, x, y));
    }
    return games;
  }
  const hasRematch = games => { const seen = new Set(); return games.some(g => { const k = pk(g.a, g.h); if (seen.has(k)) return true; seen.add(k); return false; }); };
  // repair an older saved season: rebuild unplayed games from the first week with a repeat (never week 1)
  function repair() {
    if (!S || S.mode !== 'gen' || S.v >= 2) return;
    const seen = new Set(); let W0 = 0;
    [...S.games].sort((x, y) => x.w - y.w).forEach(g => { const k = pk(g.a, g.h); if (seen.has(k) && !W0) W0 = g.w; seen.add(k); });
    if (W0) {
      W0 = 2; // rebuild everything after week 1 (scored games stay)
      const keep = S.games.filter(g => g.w < W0 || played(g));
      S.games = generate(S.confs, S.weeks, keep, W0);
      S.fixedFrom = W0;
    }
    S.v = 2; save();
  }

  // ---------- sim a score (for games he doesn't want to type in) ----------
  const TIER = { SEC: 8, B1G: 8, IND: 6, B12: 5, ACC: 5, AAC: 0, SBC: 0, P12: 1, MWC: -1, MAC: -3, CUSA: -3 };
  const str = id => { const x = TEAM[id]; let h = 0; for (const ch of String(id)) h = (h * 31 + ch.charCodeAt(0)) % 997; return (TIER[x.c.abbr] || 0) + (h % 13) - 6; };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6;
  function sim(g) {
    const d = str(g.h) + 2.5 - str(g.a);
    let hs = Math.max(0, Math.round(25 + d / 2 + gauss() * 9)), as = Math.max(0, Math.round(25 - d / 2 + gauss() * 9));
    if (hs === as) { if (Math.random() < 0.5) hs += 7; else as += 7; }
    g.as = as; g.hs = hs;
  }

  // ---------- standings ----------
  const played = g => g.as != null && g.hs != null;
  function table() {
    const T = {};
    S.confs.forEach(a => CONFS.find(c => c.abbr === a).teams.forEach(t => { T[t[3]] = { id: t[3], w: 0, l: 0, cw: 0, cl: 0, pf: 0, pa: 0 }; }));
    S.games.filter(played).forEach(g => {
      const A = T[g.a], H = T[g.h]; if (!A || !H) return;
      const conf = TEAM[g.a].c === TEAM[g.h].c && TEAM[g.a].c.abbr !== 'IND';
      A.pf += g.as; A.pa += g.hs; H.pf += g.hs; H.pa += g.as;
      const [win, lose] = g.as > g.hs ? [A, H] : [H, A];
      win.w++; lose.l++; if (conf) { win.cw++; lose.cl++; }
    });
    return T;
  }
  const pct = (w, l) => w + l ? w / (w + l) : 0;
  const byOverall = (a, b) => pct(b.w, b.l) - pct(a.w, a.l) || b.w - a.w || (b.pf - b.pa) - (a.pf - a.pa) || a.l - b.l;
  const byConf = (a, b) => pct(b.cw, b.cl) - pct(a.cw, a.cl) || b.cw - a.cw || byOverall(a, b);
  const rec = r => `${r.w}-${r.l}`;
  const done = () => S.games.length && S.games.every(played) && (S.mode === 'gen' || S.week >= S.weeks);

  // ---------- rendering ----------
  const logoImg = id => `<span class="lg"><img src="${W.logoSrc(TEAM[id].t)}" alt="" loading="lazy"></span>`;
  function render() {
    if (!S) return;
    $('sWeekT').textContent = done() ? 'Season Complete' : `Week ${S.week} of ${S.weeks}`;
    $('sModeT').textContent = (S.mode === 'gen' ? 'Generated schedule' : 'Spin schedule') + ' - ' + S.confs.join(', ');
    document.querySelectorAll('.stab').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    ['sched', 'stand', 'conf'].forEach(t => $('p_' + t).style.display = t === tab ? '' : 'none');
    if (tab === 'sched') renderSched(); else if (tab === 'stand') renderStand(); else renderConf();
  }

  function renderSched() {
    const T = table(), wk = S.week;
    $('wkLab').textContent = `Week ${wk}`;
    $('wkPrev').disabled = wk <= 1; $('wkNext').disabled = wk >= S.weeks;
    let gs = S.games.map((g, i) => ({ g, i })).filter(x => x.g.w === wk);
    const total = gs.length, left = gs.filter(x => !played(x.g)).length;
    const q = find.trim().toLowerCase();
    if (q) gs = gs.filter(x => [x.g.a, x.g.h].some(id => (TEAM[id].t[0] + ' ' + TEAM[id].t[1]).toLowerCase().includes(q)));
    $('wkInfo').textContent = total ? `${total - left} of ${total} games final` : (S.mode === 'spin' ? 'No games yet - spin some' : 'No games this week');
    $('simWk').style.display = left ? '' : 'none';
    $('spinG').style.display = S.mode === 'spin' ? '' : 'none';
    $('spinG').disabled = freeTeams(wk).length < 2;
    $('games').innerHTML = gs.map(({ g, i }) => {
      const p = played(g), aw = p && g.as > g.hs, hw = p && g.hs > g.as;
      const side = (id, sc, win, hm) => `<div class="gt${hm ? ' hm' : ''}${p && !win ? ' lost' : ''}">${logoImg(id)}<span class="gn"><b>${esc(TEAM[id].t[0])}</b><small>${rec(T[id])}</small></span><span class="gs">${p ? sc : ''}</span></div>`;
      return `<div class="game${p ? ' final' : ''}" data-i="${i}">${side(g.a, g.as, aw)}<div class="gat">${p ? 'FINAL' : 'AT'}</div>${side(g.h, g.hs, hw, 1)}<div class="gtap">${p ? 'Edit' : 'Enter Score'}</div></div>`;
    }).join('') || `<div class="empty">${q ? 'No team matches that search this week.' : S.mode === 'spin' ? 'Tap SPIN A GAME to add matchups to this week.' : 'Bye week.'}</div>`;
  }

  function row(r, i, conf) {
    const t = TEAM[r.id].t;
    return `<tr><td class="rk">${i + 1}</td><td class="tm">${logoImg(r.id)}<span><b>${esc(t[0])}</b><small>${conf ? '' : TEAM[r.id].c.abbr}</small></span></td>
      <td>${rec(r)}</td><td>${r.cw}-${r.cl}</td><td class="${r.pf - r.pa >= 0 ? 'pos' : 'neg'}">${r.pf - r.pa > 0 ? '+' : ''}${r.pf - r.pa}</td></tr>`;
  }
  const thead = `<thead><tr><th></th><th class="tl">Team</th><th>W-L</th><th>Conf</th><th>Diff</th></tr></thead>`;
  function champBox(r, label) {
    if (!r) return '';
    const t = TEAM[r.id].t;
    return `<div class="champ" style="--c:${t[2]}">${logoImg(r.id)}<div><small>${label}</small><b>${esc(t[0] + ' ' + t[1])}</b><span>${rec(r)}</span></div></div>`;
  }
  function renderStand() {
    const rows = Object.values(table()).sort(byOverall);
    $('standT').innerHTML = (done() ? champBox(rows[0], 'Season Champion') : '') + `<table>${thead}<tbody>${rows.map((r, i) => row(r, i)).join('')}</tbody></table>`;
  }
  function renderConf() {
    if (!S.confs.includes(confTab)) confTab = S.confs[0];
    $('confChips').innerHTML = S.confs.map(a => `<button class="chip${a === confTab ? ' on' : ''}" data-c="${a}">${a}</button>`).join('');
    const c = CONFS.find(x => x.abbr === confTab), T = table();
    const rows = c.teams.map(t => T[t[3]]).sort(c.abbr === 'IND' ? byOverall : byConf);
    $('confT').innerHTML = `<div class="cname">${esc(c.name)}</div>` + (done() ? champBox(rows[0], c.abbr === 'IND' ? 'Best Independent' : 'Conference Champion') : '') +
      `<table>${thead}<tbody>${rows.map((r, i) => row(r, i, true)).join('')}</tbody></table>`;
  }

  // ---------- score sheet ----------
  let edit = null;
  function scoreSheet(i) {
    edit = i; const g = S.games[i];
    const side = (id, k) => `<div class="ss">${logoImg(id)}<b>${esc(TEAM[id].t[0])}</b><small>${k}</small><input id="sc_${k}" type="number" inputmode="numeric" min="0" max="199" value="${g[k === 'Away' ? 'as' : 'hs'] ?? ''}"></div>`;
    $('scBody').innerHTML = side(g.a, 'Away') + '<div class="ssat">AT</div>' + side(g.h, 'Home');
    $('scWeek').textContent = `Week ${g.w}`; $('scErr').textContent = '';
    $('scDel').style.display = S.mode === 'spin' ? '' : 'none';
    W.openSheet('scoreSheet');
  }
  function saveScore() {
    const g = S.games[edit], a = $('sc_Away').value.trim(), h = $('sc_Home').value.trim();
    if (a === '' || h === '') { $('scErr').textContent = 'Type a score for both teams'; return; }
    const as = parseInt(a, 10), hs = parseInt(h, 10);
    if (!(as >= 0 && hs >= 0 && as < 200 && hs < 200)) { $('scErr').textContent = 'Scores have to be 0 to 199'; return; }
    if (as === hs) { $('scErr').textContent = 'No ties in college football - enter the overtime final'; return; }
    g.as = as; g.hs = hs; save(); W.closeSheets(); render();
  }

  // ---------- spin a game ----------
  const freeTeams = wk => {
    const busy = new Set(S.games.filter(g => g.w === wk).flatMap(g => [g.a, g.h]));
    return S.confs.flatMap(a => CONFS.find(c => c.abbr === a).teams.map(t => t[3])).filter(id => !busy.has(id));
  };
  function spinGame() {
    const wk = S.week;
    const busy = new Set(S.games.filter(g => g.w === wk).flatMap(g => [g.a, g.h]));
    $('quitBtn').textContent = 'Season';
    W.start({
      week: wk, confs: new Set(S.confs), busy, met: (x, y) => S.games.some(g => pk(g.a, g.h) === pk(x, y)),
      onDone: (a, h) => { S.games.push({ w: wk, a: a[3], h: h[3], as: null, hs: null }); save(); openHub(); },
      onQuit: () => openHub()
    });
  }

  // ---------- screens ----------
  function openHub() { $('quitBtn').textContent = 'Home'; tab = tab || 'sched'; W.show('season'); render(); }
  function openSetup() {
    const on = W.onConfs();
    $('setConfs').innerHTML = on.length ? on.map(c => `<span class="tagc" style="--c:${c.color}">${c.abbr}</span>`).join('') : '<span class="warn">No conferences selected - pick some on the home screen</span>';
    const n = on.reduce((s, c) => s + c.teams.length, 0);
    $('setCount').textContent = `${on.length} conferences, ${n} teams`;
    document.querySelectorAll('.mcardsel').forEach(b => b.classList.toggle('on', b.dataset.m === setup.mode));
    document.querySelectorAll('#weeksChips .chip').forEach(b => b.classList.toggle('on', +b.dataset.w === setup.weeks));
    $('setGo').disabled = !on.length || (setup.mode === 'gen' && n < 2);
    W.show('setup');
  }
  function newSeason() {
    const confs = W.onConfs().map(c => c.abbr); if (!confs.length) return;
    S = { v: 2, mode: setup.mode, weeks: setup.weeks, confs, week: 1, games: setup.mode === 'gen' ? generate(confs, setup.weeks) : [] };
    save(); tab = 'sched'; find = ''; $('findT').value = ''; openHub();
  }

  $('seasonBtn').addEventListener('click', () => S ? openHub() : openSetup());
  document.querySelectorAll('.mcardsel').forEach(b => b.addEventListener('click', () => { setup.mode = b.dataset.m; openSetup(); }));
  document.querySelectorAll('#weeksChips .chip').forEach(b => b.addEventListener('click', () => { setup.weeks = +b.dataset.w; openSetup(); }));
  $('setGo').addEventListener('click', newSeason);
  $('setBack').addEventListener('click', () => W.show('home'));
  $('sHomeBtn').addEventListener('click', () => W.show('home'));
  $('sNew').addEventListener('click', () => { if (confirm('Start a new season? This season\'s schedule and scores will be erased.')) openSetup(); });
  document.querySelectorAll('.stab').forEach(b => b.addEventListener('click', () => { tab = b.dataset.t; render(); }));
  $('wkPrev').addEventListener('click', () => { if (S.week > 1) { S.week--; save(); render(); } });
  $('wkNext').addEventListener('click', () => { if (S.week < S.weeks) { S.week++; save(); render(); } });
  $('findT').addEventListener('input', e => { find = e.target.value; renderSched(); });
  $('games').addEventListener('click', e => { const g = e.target.closest('.game'); if (g) scoreSheet(+g.dataset.i); });
  $('simWk').addEventListener('click', () => { S.games.filter(g => g.w === S.week && !played(g)).forEach(sim); save(); render(); });
  $('spinG').addEventListener('click', spinGame);
  $('confChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) { confTab = b.dataset.c; renderConf(); } });
  $('scSave').addEventListener('click', saveScore);
  $('scSim').addEventListener('click', () => { sim(S.games[edit]); save(); W.closeSheets(); render(); });
  $('scClear').addEventListener('click', () => { const g = S.games[edit]; g.as = g.hs = null; save(); W.closeSheets(); render(); });
  $('scDel').addEventListener('click', () => { S.games.splice(edit, 1); save(); W.closeSheets(); render(); });

  repair();
  window.CFBS = { generate, hasRematch, repair, load: () => { S = JSON.parse(localStorage.getItem(KEY)); }, table, get: () => S, render };
})();
