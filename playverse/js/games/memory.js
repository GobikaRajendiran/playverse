/* Memory Flip — 4×4 pairs with moves and timer */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};
  const SHAPES = [
    ['#FFC857', '<polygon points="20,3 25,15 38,15 27.5,23 31.5,36 20,28 8.5,36 12.5,23 2,15 15,15"/>'],
    ['#28C7C1', '<polygon points="20,3 36,20 20,37 4,20"/>'],
    ['#FF3F91', '<circle cx="20" cy="20" r="15"/>'],
    ['#FF704F', '<polygon points="20,4 37,35 3,35"/>'],
    ['#8C55D9', '<rect x="6" y="6" width="28" height="28" rx="4"/>'],
    ['#62A8FF', '<polygon points="20,3 35,11.5 35,28.5 20,37 5,28.5 5,11.5"/>'],
    ['#7CF2A0', '<path d="M15 4h10v11h11v10H25v11H15V25H4V15h11z"/>'],
    ['#FF8FC2', '<path fill-rule="evenodd" d="M20 4a16 16 0 1 0 .01 0zM20 12a8 8 0 1 1-.01 0z"/>'],
  ];
  const fmtTime = (s) => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  PV.games['memory-flip'] = {
    mount(stage, api) {
      const deck = [...SHAPES.keys(), ...SHAPES.keys()];
      for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; }
      let open = [], matched = 0, moves = 0, seconds = 0, timer = null, lock = false, done = false;

      stage.innerHTML = `<div class="mem">
        <div class="mem-status mono"><span>Moves <b data-moves>0</b></span><span>Pairs <b data-pairs>0</b>/8</span><span>Time <b data-time>0:00</b></span></div>
        <div class="mem-grid">${deck.map((k, i) => `<button type="button" class="mem-card" data-i="${i}" aria-label="Hidden card">
          <span class="mem-inner"><span class="face face-back">${PV.icon.brand}</span>
          <span class="face face-front" style="color:${SHAPES[k][0]}"><svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true">${SHAPES[k][1]}</svg></span></span></button>`).join('')}</div>
      </div>`;
      const cards = [...stage.querySelectorAll('.mem-card')];
      const $ = (s) => stage.querySelector(s);
      const sync = () => {
        $('[data-moves]').textContent = moves; $('[data-pairs]').textContent = matched;
        $('[data-time]').textContent = fmtTime(seconds); api.setScore(`${matched}/8`);
      };

      stage.addEventListener('click', (e) => {
        const c = e.target.closest('.mem-card');
        if (!c || lock || done || c.classList.contains('up')) return;
        if (!timer) timer = setInterval(() => { seconds++; sync(); }, 1000);
        c.classList.add('up'); c.setAttribute('aria-label', 'Card ' + (deck[+c.dataset.i] + 1));
        open.push(c);
        if (open.length < 2) return;
        moves++;
        const [a, b] = open;
        if (deck[+a.dataset.i] === deck[+b.dataset.i]) {
          a.classList.add('done'); b.classList.add('done'); a.disabled = b.disabled = true;
          open = []; matched++;
          if (matched === 8) {
            done = true; clearInterval(timer);
            const score = Math.max(50, 1000 - Math.max(0, moves - 8) * 30 - seconds * 4);
            sync();
            setTimeout(() => api.end(score, { moves, seconds, title: 'Board cleared!', summary: `${moves} moves · ${fmtTime(seconds)}` }), 500);
          }
        } else {
          lock = true;
          setTimeout(() => {
            a.classList.remove('up'); b.classList.remove('up');
            a.setAttribute('aria-label', 'Hidden card'); b.setAttribute('aria-label', 'Hidden card');
            open = []; lock = false;
          }, 750);
        }
        sync();
      });
      sync();
      return { destroy() { clearInterval(timer); done = true; } };
    },
  };
})();
