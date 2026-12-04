(function () {
  const cv = document.getElementById('wheel'), ctx = cv.getContext('2d');
  const $ = id => document.getElementById(id);
  const TAU = Math.PI * 2, POINTER = -Math.PI / 2;
  let filter = 'all', side = 'away', phase = 'conf'; // phase: conf | team | done
  let slices = [], rot = 0, spinning = false, waiting = false; // waiting = result shown, need button
  const pick = { away: { conf: null, team: null }, home: { conf: null, team: null } };

  function hexRgb(h) { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
  function lum(h) { const [r, g, b] = hexRgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function shade(h, f) { const c = hexRgb(h).map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return `rgb(${c})`; }
  const fullTeam = t => t[0] + ' ' + t[1];
  const confLabel = c => `${c.name} (${c.abbr})`;

  function confs() { return CONFS.filter(c => filter === 'all' || c.p4); }

  function setSlices() {
    if (phase === 'conf') {
      slices = confs().map(c => ({ main: c.abbr, sub: c.name, color: c.color, ref: c }));
    } else {
      const c = pick[side].conf, taken = side === 'home' ? pick.away.team : null;
      slices = c.teams.filter(t => t !== taken).map(t => ({ main: t[0], sub: t[1], color: t[2], ref: t }));
    }
    draw();
  }

  function size() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), w = cv.clientWidth;
    cv.width = cv.height = Math.round(w * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  }

  function fitFont(text, weight, max, min, width) {
    let s = max;
    for (; s > min; s -= 0.5) { ctx.font = `${weight} ${s}px BC, 'Barlow Condensed', 'Arial Narrow', sans-serif`; if (ctx.measureText(text).width <= width) break; }
    return s;
  }

  function draw() {
    const W = cv.clientWidth; if (!W) return;
    const cx = W / 2, cy = W / 2, R = W / 2 - 6, n = slices.length, step = TAU / n;
    ctx.clearRect(0, 0, W, W);
    // rim
    ctx.beginPath(); ctx.arc(cx, cy, R + 4, 0, TAU); ctx.fillStyle = '#f6c31c'; ctx.fill();
    for (let i = 0; i < n; i++) {
      const s = slices[i], a0 = rot + i * step, a1 = a0 + step;
      const g = ctx.createRadialGradient(cx, cy, R * 0.15, cx, cy, R);
      g.addColorStop(0, shade(s.color, -0.35)); g.addColorStop(1, n > 1 && i % 2 ? shade(s.color, 0.06) : s.color);
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, a1); ctx.closePath();
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#0c1016'; ctx.lineWidth = 2; ctx.stroke();
      // label along the radius, reading outward-in from the rim
      const mid = (((a0 + step / 2) % TAU) + TAU) % TAU, flip = mid > Math.PI / 2 && mid < Math.PI * 1.5;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a0 + step / 2 + (flip ? Math.PI : 0));
      ctx.textAlign = flip ? 'left' : 'right'; ctx.textBaseline = 'middle';
      const X = flip ? -(R - 18) : R - 18;
      const txt = lum(s.color) > 0.62 ? '#0c1016' : '#ffffff';
      ctx.fillStyle = txt; ctx.shadowColor = txt === '#ffffff' ? '#000a' : 'transparent'; ctx.shadowBlur = 3;
      const len = R * 0.66, arcH = Math.min(R * 0.6 * step, 80);
      if (phase === 'conf') {
        const fs = fitFont(s.main, 'italic 900', Math.min(26, arcH * 0.42), 9, len);
        ctx.fillText(s.main.toUpperCase(), X, -fs * 0.32);
        const fs2 = fitFont(s.sub, '600', Math.min(13, arcH * 0.24), 6, len);
        ctx.globalAlpha = 0.9; ctx.fillText(s.sub, X, fs2 * 0.95); ctx.globalAlpha = 1;
      } else {
        const one = n > 12, label = s.main.toUpperCase();
        const fs = fitFont(label, 'italic 900', Math.min(22, arcH * (one ? 0.62 : 0.4)), 7, len);
        ctx.fillText(label, X, one ? 0 : -fs * 0.3);
        if (!one) { const fs2 = fitFont(s.sub, '600', Math.min(13, arcH * 0.24), 6, len); ctx.globalAlpha = 0.9; ctx.fillText(s.sub, X, fs2 * 0.95); ctx.globalAlpha = 1; }
      }
      ctx.restore();
    }
    // hub
    ctx.shadowBlur = 0;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.17, 0, TAU); ctx.fillStyle = '#0c1016'; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = '#f6c31c'; ctx.stroke();
    ctx.fillStyle = spinning || waiting ? '#5b6676' : '#f6c31c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `italic 900 ${Math.round(R * 0.09)}px BC, sans-serif`; ctx.fillText('SPIN', cx, cy + 1);
    // pointer tick when near a slice edge
    const local = (((POINTER - rot) % TAU) + TAU) % TAU, frac = (local % step) / step;
    const tilt = frac < 0.12 ? -22 * (1 - frac / 0.12) : 0;
    $('pointer').style.transform = `rotate(${tilt}deg)`;
  }

  function winnerIndex() { const n = slices.length, local = (((POINTER - rot) % TAU) + TAU) % TAU; return Math.floor(local / (TAU / n)) % n; }

  function spin() {
    if (spinning || waiting || phase === 'done' || !slices.length) return;
    const n = slices.length, step = TAU / n, idx = Math.floor(Math.random() * n);
    const off = 0.15 + Math.random() * 0.7;
    let target = POINTER - (idx + off) * step;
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
    const S = side === 'away' ? 'away' : 'home';
    if (phase === 'conf') {
      pick[S].conf = s.ref;
      showResult('You have selected', confLabel(s.ref), `${s.ref.teams.length} teams on the wheel`, 'Spin Team Wheel', s.ref.color);
    } else {
      pick[S].team = s.ref;
      showResult(`The ${S} team is`, fullTeam(s.ref), confLabel(pick[S].conf), S === 'away' ? 'Now Spin For Home Team' : 'See The Matchup', s.ref[2]);
    }
    updateSteps();
  }

  function showResult(k, big, small, btn, color) {
    $('rK').textContent = k; $('rBig').textContent = big; $('rSmall').textContent = small; $('rBtn').textContent = btn;
    $('result').style.borderTopColor = color;
    const r = $('result'); r.classList.remove('show'); void r.offsetWidth; r.classList.add('show');
    $('prompt').innerHTML = '';
  }

  function next() {
    $('result').classList.remove('show'); waiting = false;
    if (phase === 'conf') phase = 'team';
    else if (side === 'away') { side = 'home'; phase = 'conf'; }
    else { phase = 'done'; showMatch(); }
    if (phase !== 'done') { rot = Math.random() * TAU; setSlices(); setPrompt(); }
    updateSteps();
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
      $(S === 'away' ? 'sAway' : 'sHome').classList.toggle('on', side === S && phase !== 'done');
    }
  }

  function card(el, S) {
    const t = pick[S].team, c = pick[S].conf, light = lum(t[2]) > 0.62;
    el.style.background = `linear-gradient(100deg, ${t[2]} 0%, ${shade(t[2], -0.45)} 100%)`;
    el.style.color = light ? '#0c1016' : '#fff';
    el.innerHTML = `<div class="tag">${S.toUpperCase()}</div><div><div class="nm"></div><div class="cf"></div></div>`;
    el.querySelector('.nm').textContent = fullTeam(t);
    el.querySelector('.cf').textContent = confLabel(c);
  }

  function showMatch() {
    card($('mAway'), 'away'); card($('mHome'), 'home');
    const m = $('match'); m.classList.add('show');
    $('prompt').innerHTML = `<b>${pick.away.team[0]}</b> at <b>${pick.home.team[0]}</b>`;
    setTimeout(() => m.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  }

  function reset() {
    side = 'away'; phase = 'conf'; waiting = false; spinning = false;
    pick.away = { conf: null, team: null }; pick.home = { conf: null, team: null };
    $('match').classList.remove('show'); $('result').classList.remove('show');
    rot = Math.random() * TAU; setSlices(); setPrompt(); updateSteps();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cv.addEventListener('click', spin);
  $('rBtn').addEventListener('click', next);
  $('again').addEventListener('click', reset);
  document.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    if (spinning) return;
    document.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b));
    filter = b.dataset.f; reset();
  }));
  window.addEventListener('resize', size);
  if (document.fonts) document.fonts.ready.then(draw);
  window.CFBW = { spin, next, reset, state: () => ({ side, phase, pick, slices: slices.length }) };
  reset(); size();
})();
