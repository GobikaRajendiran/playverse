/* Whack-a-Mole — 30 seconds, critters (+10), gold (+30), bombs (−20) */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};
  const DURATION = 30000;

  PV.games['whack-a-mole'] = {
    needsStart: true,
    mount(stage, api) {
      stage.innerHTML = `<div class="wm">
        <div class="timebar" aria-hidden="true"><i></i></div>
        <div class="wm-meta mono small"><span data-left>30s</span><span data-fb>&nbsp;</span></div>
        <div class="wm-grid">${Array.from({ length: 9 }, (_, i) => `<button type="button" class="wm-hole" data-i="${i}" aria-label="Hole ${i + 1}"><span class="wm-critter"></span></button>`).join('')}</div>
        <ul class="wm-legend small muted"><li><i class="lg lg-mole"></i>Critter +10</li><li><i class="lg lg-gold"></i>Gold +30</li><li><i class="lg lg-bomb"></i>Bomb −20</li></ul>
      </div>`;
      const holes = [...stage.querySelectorAll('.wm-hole')];
      const bar = stage.querySelector('.timebar i'), leftEl = stage.querySelector('[data-left]'), fbEl = stage.querySelector('[data-fb]');
      const state = holes.map(() => ({ type: null, t: null }));
      let running = false, raf = 0, spawnT = null, t0 = 0, score = 0, hits = 0, misses = 0;

      function hide(i, cls) {
        const s = state[i];
        clearTimeout(s.t); s.type = null;
        holes[i].classList.remove('up', 'gold', 'bomb');
        if (cls) { holes[i].classList.add(cls); setTimeout(() => holes[i].classList.remove(cls), 220); }
      }
      function spawn() {
        if (!running) return;
        const elapsed = performance.now() - t0, k = Math.min(1, elapsed / DURATION);
        const free = state.map((s, i) => (s.type ? -1 : i)).filter((i) => i >= 0);
        if (free.length) {
          const i = free[Math.floor(Math.random() * free.length)];
          const r = Math.random();
          const type = r < 0.12 ? 'gold' : r < 0.26 ? 'bomb' : 'mole';
          state[i].type = type;
          holes[i].classList.add('up');
          if (type !== 'mole') holes[i].classList.add(type);
          holes[i].setAttribute('aria-label', `Hole ${i + 1}: ${type === 'mole' ? 'critter' : type}`);
          const upFor = (type === 'gold' ? 800 : 1150) - k * 450;
          state[i].t = setTimeout(() => { if (state[i].type === 'mole' || state[i].type === 'gold') misses++; hide(i); holes[i].setAttribute('aria-label', `Hole ${i + 1}`); }, upFor);
        }
        spawnT = setTimeout(spawn, 720 - k * 330);
      }
      function whack(i) {
        if (!running) return;
        const t = state[i].type;
        if (!t) return;
        let d = 0;
        if (t === 'mole') d = 10; else if (t === 'gold') d = 30; else d = -20;
        score = Math.max(0, score + d);
        if (d > 0) hits++;
        fbEl.textContent = (d > 0 ? '+' : '−') + Math.abs(d);
        fbEl.className = d > 0 ? 'good' : 'bad';
        hide(i, d > 0 ? 'hit' : 'boom');
        holes[i].setAttribute('aria-label', `Hole ${i + 1}`);
        api.setScore(score);
      }
      function tick(now) {
        const left = Math.max(0, DURATION - (now - t0));
        bar.style.transform = `scaleX(${left / DURATION})`;
        leftEl.textContent = Math.ceil(left / 1000) + 's';
        if (left <= 0) return finish();
        raf = requestAnimationFrame(tick);
      }
      function finish() {
        running = false; clearTimeout(spawnT);
        holes.forEach((_, i) => hide(i));
        api.end(score, { hits, misses, title: "Time's up", summary: `${hits} hits · ${misses} got away` });
      }
      stage.querySelector('.wm-grid').addEventListener('pointerdown', (e) => {
        const h = e.target.closest('.wm-hole'); if (h) { e.preventDefault(); whack(+h.dataset.i); }
      });
      stage.querySelector('.wm-grid').addEventListener('keydown', (e) => {
        const h = e.target.closest('.wm-hole');
        if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); whack(+h.dataset.i); }
      });
      api.setScore(0);

      return {
        start() {
          running = true; score = hits = misses = 0; api.setScore(0);
          t0 = performance.now(); raf = requestAnimationFrame(tick); spawnT = setTimeout(spawn, 400);
        },
        destroy() { running = false; cancelAnimationFrame(raf); clearTimeout(spawnT); state.forEach((s) => clearTimeout(s.t)); },
      };
    },
  };
})();
