/* Color Match — does the word match its ink? 30-second Stroop sprint */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};
  const COLORS = [['PINK', '#FF3F91'], ['ORANGE', '#FF704F'], ['VIOLET', '#A877F0'], ['TEAL', '#28C7C1'], ['GOLD', '#FFC857']];
  const DURATION = 30000;

  PV.games['color-match'] = {
    needsStart: true,
    mount(stage, api) {
      stage.innerHTML = `<div class="cm">
        <div class="timebar" aria-hidden="true"><i></i></div>
        <div class="cm-meta mono small"><span>Streak <b data-streak>0</b></span><span>Multiplier <b data-mult>×1</b></span><span data-left>30s</span></div>
        <div class="cm-word" aria-live="polite">READY</div>
        <p class="cm-q">Does the <b>word</b> match the <b>ink color</b>?</p>
        <div class="cm-btns">
          <button type="button" class="btn cm-no" data-a="no" disabled>No <kbd>←</kbd></button>
          <button type="button" class="btn cm-yes" data-a="yes" disabled>Yes <kbd>→</kbd></button>
        </div>
        <p class="cm-fb mono" aria-live="polite">&nbsp;</p>
      </div>`;
      const $ = (s) => stage.querySelector(s);
      const wordEl = $('.cm-word'), bar = $('.timebar i'), fb = $('.cm-fb');
      let running = false, raf = 0, t0 = 0, score = 0, streak = 0, bestStreak = 0, correct = 0, wrong = 0, match = false;

      const mult = () => Math.min(4, 1 + Math.floor(streak / 5));
      function next() {
        const w = Math.floor(Math.random() * COLORS.length);
        match = Math.random() < 0.5;
        let ink = w;
        if (!match) { do { ink = Math.floor(Math.random() * COLORS.length); } while (ink === w); }
        wordEl.textContent = COLORS[w][0];
        wordEl.style.color = COLORS[ink][1];
      }
      function sync() {
        $('[data-streak]').textContent = streak; $('[data-mult]').textContent = '×' + mult();
        api.setScore(score);
      }
      function answer(yes) {
        if (!running) return;
        if (yes === match) {
          streak++; bestStreak = Math.max(bestStreak, streak); correct++;
          const pts = 10 * mult(); score += pts;
          fb.textContent = `+${pts}`; fb.className = 'cm-fb mono good';
        } else {
          streak = 0; wrong++;
          fb.textContent = 'Miss — streak reset'; fb.className = 'cm-fb mono bad';
        }
        sync(); next();
      }
      function tick(now) {
        const left = Math.max(0, DURATION - (now - t0));
        bar.style.transform = `scaleX(${left / DURATION})`;
        $('[data-left]').textContent = Math.ceil(left / 1000) + 's';
        if (left <= 0) return finish();
        raf = requestAnimationFrame(tick);
      }
      function finish() {
        running = false;
        stage.querySelectorAll('[data-a]').forEach((b) => (b.disabled = true));
        wordEl.textContent = 'TIME'; wordEl.style.color = '';
        api.end(score, { bestStreak, correct, wrong, title: "Time's up", summary: `${correct} right · ${wrong} wrong · best streak ${bestStreak}` });
      }
      function onKey(e) {
        if (!running) return;
        if (e.code === 'ArrowLeft' || e.code === 'KeyN') { e.preventDefault(); answer(false); }
        if (e.code === 'ArrowRight' || e.code === 'KeyY') { e.preventDefault(); answer(true); }
      }
      stage.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) answer(b.dataset.a === 'yes'); });
      document.addEventListener('keydown', onKey);
      sync();

      return {
        start() {
          running = true; score = streak = bestStreak = correct = wrong = 0;
          stage.querySelectorAll('[data-a]').forEach((b) => (b.disabled = false));
          sync(); next(); t0 = performance.now(); raf = requestAnimationFrame(tick);
        },
        destroy() { running = false; cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey); },
      };
    },
  };
})();
