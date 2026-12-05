(function () {
  const cv = document.getElementById('wheel'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const TAU = Math.PI * 2, POINTER = -Math.PI / 2;
  let side = 'away', phase = 'conf'; // phase: conf | team
  let slices = [], rot = 0, spinning = false, waiting = false; // waiting = result shown, need button
  let pick = {};
  let SEASON = null; // season spin: { confs:Set, busy:Set(espnId), onDone(away, home), onQuit() }

  // logos (self-hosted copies of ESPN team logos)
  const LOGO = {};
  const logoSrc = t => `logos/${t[3]}.png`;
  function logo(t) {
    if (!LOGO[t[3]]) { const im = new Image(); im.onload = () => draw(); im.src = logoSrc(t); LOGO[t[3]] = im; }
    const im = LOGO[t[3]]; return im.complete && im.naturalWidth ? im : null;
  }

  function hexRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function lum(h) { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function shade(h, f) { const c = hexRgb(h).map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return `rgb(${c})`; }
  const fullTeam = t => t[0] + ' ' + t[1];
  const confLabel = c => `${c.name} (${c.abbr})`;

  // which conferences are on the wheel (saved on this device)
  let ON;
  try { ON = new Set(JSON.parse(localStorage.getItem('cfbw_on')) || CONFS.map(c => c.abbr)); } catch (e) { ON = new Set(CONFS.map(c => c.abbr)); }
  const saveOn = () => { try { localStorage.setItem('cfbw_on', JSON.stringify([...ON])); } catch (e) {} };
  const onConfs = () => CONFS.filter(c => ON.has(c.abbr));

  function show(id) { document.querySelectorAll('.screen').forEach(s => s.classList.toggle('show', s.id === id)); window.scrollTo(0, 0); }
  function avail(c) {
    const taken = side === 'home' ? pick.away.team : null;
    return c.teams.filter(t => t !== taken && !(SEASON && (SEASON.busy.has(t[3]) || (taken && SEASON.met(taken[3], t[3])))));
  }
  const wheelConfs = () => (SEASON ? CONFS.filter(c => SEASON.confs.has(c.abbr)) : onConfs()).filter(c => avail(c).length);

  function setSlices() {
    if (phase === 'conf') {
      slices = wheelConfs().map(c => ({ main: c.abbr, sub: c.name, color: c.color, ref: c }));
    } else {
      slices = avail(pick[side].conf).map(t => ({ main: t[0], sub: t[1], color: t[2], ref: t }));
      slices.forEach(s => logo(s.ref));
    }
    draw();
  }

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), w = cv.clientWidth; if (!w) return;
    cv.width = cv.height = Math.round(w * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function fitFont(text, weight, max, min, width) {
    let s = max;
    for (; s > min; s -= 0.5) { ctx.font = `${weight} ${s}px BC, 'Barlow Condensed', 'Arial Narrow', sans-serif`; if (ctx.measureText(text).width <= width) break; }
    return s;
  }

  // fit the abbreviation + FULL conference name inside the slice (name may wrap to 2 lines)
  function splitName(t) {
    const w = t.split(' '); if (w.length < 2) return [[t]];
    let best = null;
    for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), d = Math.abs(a.length - b.length); if (!best || d < best.d) best = { d, l: [a, b] }; }
    return [[t], best.l];
  }
  const FONT = (wt, px) => `${wt} ${px}px BC, 'Barlow Condensed', 'Arial Narrow', sans-serif`;
  function confLabel2(s, dir, R, step) {
    const rOut = R - 14, rIn = R * 0.17 + 8, L = rOut - rIn, half = Math.tan(Math.min(step, 1.4) / 2) * 0.9;
    let pick = null;
    for (const lines of splitName(s.sub)) {
      for (let N = 16; N >= 6; N -= 0.5) {
        const A = Math.min(30, N * 1.75);
        ctx.font = FONT('600', N); const wn = Math.max(...lines.map(l => ctx.measureText(l).width));
        ctx.font = FONT('italic 900', A); const wa = ctx.measureText(s.main).width;
        const w = Math.max(wa, wn), H = A + lines.length * N * 1.12;
        if (w <= L && H <= 2 * (rOut - w) * half) { if (!pick || N > pick.N) pick = { N, A, lines, H }; break; }
      }
    }
    if (!pick) pick = { N: 6, A: 10.5, lines: splitName(s.sub).pop(), H: 10.5 + 13.4 };
    const X = dir * rOut; let y = -pick.H / 2 + pick.A / 2;
    ctx.font = FONT('italic 900', pick.A); ctx.fillText(s.main, X, y);
    y += pick.A / 2 + pick.N * 0.62;
    ctx.font = FONT('600', pick.N); ctx.globalAlpha = 0.92;
    for (const l of pick.lines) { ctx.fillText(l, X, y); y += pick.N * 1.12; }
    ctx.globalAlpha = 1;
  }

  function draw() {
    const W = cv.clientWidth; if (!W || !slices.length) return;
    const cx = W / 2, cy = W / 2, R = W / 2 - 6, n = slices.length, step = TAU / n;
    ctx.clearRect(0, 0, W, W);
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, TAU); ctx.fillStyle = '#f6c31c'; ctx.fill();
    for (let i = 0; i < n; i++) {
      const s = slices[i], a0 = rot + i * step, a1 = a0 + step;
      const g = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R);
      g.addColorStop(0, shade(s.color, -0.35)); g.addColorStop(1, n > 1 && i % 2 ? shade(s.color, 0.06) : s.color);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#0c1016'; ctx.lineWidth = 2; ctx.stroke();
      // label along the radius; left half is flipped so nothing reads upside down
      const mid = (((a0 + step / 2) % TAU) + TAU) % TAU, flip = mid > Math.PI / 2 && mid < Math.PI * 1.5;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a0 + step / 2 + (flip ? Math.PI : 0));
      const dir = flip ? -1 : 1;
      ctx.textAlign = flip ? 'left' : 'right'; ctx.textBaseline = 'middle';
      const txt = lum(s.color) > 0.62 ? '#0c1016' : '#ffffff';
      ctx.fillStyle = txt; ctx.shadowColor = txt === '#ffffff' ? '#000a' : 'transparent'; ctx.shadowBlur = 3;
      const arcH = Math.min(R * 0.6 * step, 80);
      if (phase === 'conf') {
        confLabel2(s, dir, R, step);
      } else {
        // logo badge at the rim, name inward
        const ls = Math.max(16, Math.min(46, (R - 12) * step * 0.78)), lr = R - 10 - ls / 2;
        ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(dir * lr, 0, ls / 2 + 2, 0, TAU); ctx.fillStyle = '#ffffff'; ctx.fill();
        const im = logo(s.ref);
        if (im) { ctx.save(); ctx.translate(dir * lr, 0); ctx.rotate(Math.PI / 2 * dir); ctx.drawImage(im, -ls * 0.42, -ls * 0.42, ls * 0.84, ls * 0.84); ctx.restore(); }
        ctx.fillStyle = txt; ctx.shadowBlur = 3;
        const X = dir * (R - 18 - ls), len = R * 0.8 - 18 - ls, label = s.main.toUpperCase(), two = n <= 10;
        const fs = fitFont(label, 'italic 900', Math.min(22, arcH * (two ? 0.4 : 0.62)), 7, len);
        ctx.fillText(label, X, two ? -fs * 0.3 : 0);
        if (two) { const fs2 = fitFont(s.sub, '600', Math.min(13, arcH * 0.24), 6, len); ctx.globalAlpha = 0.9; ctx.fillText(s.sub, X, fs2 * 0.95); ctx.globalAlpha = 1; }
      }
      ctx.restore();
    }
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.17, 0, TAU); ctx.fillStyle = '#0c1016'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#f6c31c'; ctx.stroke();
    ctx.fillStyle = spinning || waiting ? '#5b6676' : '#f6c31c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic 900 ${Math.round(R * 0.09)}px BC, sans-serif`; ctx.fillText('SPIN', cx, cy + 1);
    // pointer flicks as slice edges pass under it
    const local = (((POINTER - rot) % TAU) + TAU) % TAU, frac = (local % step) / step;
    const tilt = frac < 0.12 ? -22 * (1 - frac / 0.12) : 0;
    $('pointer').style.transform = `rotate(${tilt}deg)`;
  }

  function winnerIndex() { const n = slices.length, local = (((POINTER - rot) % TAU) + TAU) % TAU; return Math.floor(local / (TAU / n)) % n; }

  function spin() {
    if (spinning || waiting || !slices.length) return;
    const n = slices.length, step = TAU / n, idx = Math.floor(Math.random() * n);
    let target = POINTER - (idx + 0.15 + Math.random() * 0.7) * step;
    const minEnd = rot + TAU * (5 + Math.random() * 2);
    target += Math.ceil((minEnd - target) / TAU) * TAU;
    const start = rot, dist = target - start, dur = 4200 + Math.random() * 1200, t0 = performance.now();
    spinning = true; $('prompt').innerHTML = 'Spinning...';
    (function frame(now) {
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 4);
      rot = start + dist * e; draw();
      if (t < 1) requestAnimationFrame(frame);
      else { rot = ((rot % TAU) + TAU) % TAU; spinning = false; landed(slices[winnerIndex()]); }
    })(t0);
  }

  function landed(s) {
    waiting = true; draw();
    const S = side;
    if (phase === 'conf') {
      pick[S].conf = s.ref;
      showResult('You have selected', confLabel(s.ref), `Now spin for the ${S} team`, 'Spin Team Wheel', s.ref.color, null);
    } else {
      pick[S].team = s.ref;
      showResult('You have selected', fullTeam(s.ref), `as the ${S} team`, S === 'away' ? 'Spin Again For Home' : SEASON ? `Add To Week ${SEASON.week}` : 'See The Matchup', s.ref[2], s.ref);
    }
    updateSteps();
  }

  function showResult(k, big, small, btn, color, team) {
    $('rK').textContent = k; $('rBig').textContent = big; $('rSmall').textContent = small; $('rBtn').textContent = btn;
    const lg = $('rLogo'); lg.style.display = team ? '' : 'none'; if (team) lg.src = logoSrc(team);
    const r = $('result'); r.style.borderTopColor = color;
    r.classList.remove('show'); void r.offsetWidth; r.classList.add('show');
    $('prompt').innerHTML = '';
    setTimeout(() => r.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  }

  function next() {
    $('result').classList.remove('show'); waiting = false;
    if (phase === 'conf') phase = 'team';
    else if (side === 'away') { side = 'home'; phase = 'conf'; }
    else if (SEASON) { SEASON.onDone(pick.away.team, pick.home.team); return; }
    else { showMatch(); return; }
    rot = Math.random() * TAU; setSlices(); setPrompt(); updateSteps();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setPrompt() {
    const S = side.toUpperCase();
    $('prompt').innerHTML = phase === 'conf' ? `<b>${S} team</b>: tap the wheel to spin a conference`
      : `<b>${S} team</b>: spin the ${pick[side].conf.abbr} team wheel`;
  }

  function updateSteps() {
    for (const S of ['away', 'home']) {
      const p = pick[S], el = $(S === 'away' ? 'vAway' : 'vHome');
      el.textContent = p.team ? fullTeam(p.team) : p.conf ? p.conf.abbr + ' / Team: ?' : 'Conference: ?';
      el.classList.toggle('set', !!p.conf);
      $(S === 'away' ? 'sAway' : 'sHome').classList.toggle('on', side === S);
    }
  }

  function card(el, S) {
    const t = pick[S].team, c = pick[S].conf, light = lum(t[2]) > 0.62;
    el.style.background = `linear-gradient(160deg, ${t[2]} 0%, ${shade(t[2], -0.55)} 100%)`;
    el.style.color = light ? '#0c1016' : '#fff';
    el.innerHTML = `<div class="tag"></div><div class="badge"><img alt=""></div><div class="sch"></div><div class="mas"></div><div class="cf"></div>`;
    el.querySelector('.tag').textContent = S.toUpperCase();
    el.querySelector('img').src = logoSrc(t);
    el.querySelector('.sch').textContent = t[0];
    el.querySelector('.mas').textContent = t[1];
    el.querySelector('.cf').textContent = confLabel(c);
  }

  function showMatch() {
    card($('mAway'), 'away'); card($('mHome'), 'home');
    $('mLine').textContent = `${fullTeam(pick.away.team)} at ${fullTeam(pick.home.team)}`;
    show('match');
  }

  function start(season) {
    SEASON = season || null;
    if (!SEASON && !ON.size) { renderGrid(); return; }
    side = 'away'; phase = 'conf'; waiting = false; spinning = false;
    pick = { away: { conf: null, team: null }, home: { conf: null, team: null } };
    $('result').classList.remove('show');
    show('play'); size();
    rot = Math.random() * TAU; setSlices(); setPrompt(); updateSteps();
  }

  // home screen conference grid: tap a box -> Select/Deselect or View Teams
  let sheetConf = null;
  function renderGrid() {
    $('grid').innerHTML = CONFS.map((c, i) => `<div class="cbox${ON.has(c.abbr) ? '' : ' off'}" data-i="${i}" style="--c:${c.color}"><i></i><b>${c.abbr}</b><span>${c.name}</span></div>`).join('');
    const n = ON.size; $('cnt').textContent = `${n} of ${CONFS.length} selected - tap one to change it`;
    $('allBtn').textContent = n === CONFS.length ? 'Deselect All' : 'Select All';
    $('warn').textContent = n ? '' : 'Select at least one conference to start';
  }
  const openSheet = id => $(id).classList.add('show');
  const closeSheets = () => document.querySelectorAll('.veil').forEach(v => v.classList.remove('show'));
  function confSheet(c) {
    sheetConf = c;
    $('csAbbr').textContent = c.abbr; $('csName').textContent = `${c.name} - ${c.teams.length} teams`;
    $('csToggle').textContent = ON.has(c.abbr) ? 'Deselect' : 'Select';
    openSheet('confSheet');
  }
  function teamSheet(c) {
    $('tsAbbr').textContent = c.abbr; $('tsName').textContent = `${c.name} - ${c.teams.length} teams`;
    $('tsList').innerHTML = [...c.teams].sort((a, b) => a[0].localeCompare(b[0])).map(t =>
      `<div class="trow" style="--c:${t[2]}"><div class="lg"><img src="${logoSrc(t)}" alt="" loading="lazy"></div><div><b></b><span></span></div></div>`).join('');
    [...c.teams].sort((a, b) => a[0].localeCompare(b[0])).forEach((t, i) => { const r = $('tsList').children[i]; r.querySelector('b').textContent = t[0]; r.querySelector('span').textContent = t[1]; });
    $('tsList').scrollTop = 0;
    closeSheets(); openSheet('teamSheet');
  }
  $('grid').addEventListener('click', e => { const b = e.target.closest('.cbox'); if (b) confSheet(CONFS[+b.dataset.i]); });
  $('csToggle').addEventListener('click', () => { const a = sheetConf.abbr; ON.has(a) ? ON.delete(a) : ON.add(a); saveOn(); renderGrid(); closeSheets(); });
  $('csView').addEventListener('click', () => teamSheet(sheetConf));
  $('allBtn').addEventListener('click', () => { ON = ON.size === CONFS.length ? new Set() : new Set(CONFS.map(c => c.abbr)); saveOn(); renderGrid(); });
  document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', closeSheets));
  document.querySelectorAll('.veil').forEach(v => v.addEventListener('click', e => { if (e.target === v) closeSheets(); }));
  renderGrid();

  cv.addEventListener('click', spin);
  $('rBtn').addEventListener('click', next);
  $('startBtn').addEventListener('click', () => start());
  $('homeBtn').addEventListener('click', () => show('home'));
  $('quitBtn').addEventListener('click', () => { if (spinning) return; if (SEASON) SEASON.onQuit(); else show('home'); });
  window.addEventListener('resize', size);
  if (document.fonts) Promise.all(['600 12px BC', 'italic 900 12px BC', 'italic 800 12px BC'].map(f => document.fonts.load(f))).then(draw, draw);
  window.CFBW = { spin, next, start, show, logoSrc, lum, shade, onConfs, renderGrid, closeSheets, openSheet, state: () => ({ side, phase, pick, slices: slices.length }) };
  show('home');
})();
