/* 2048 — slide-and-merge on a 4×4 grid */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};

  PV.games['2048'] = {
    mount(stage, api) {
      stage.innerHTML = `<div class="t48">
        <p class="t48-note" hidden></p>
        <div class="t48-board" aria-label="2048 board">${'<div class="t48-cell"></div>'.repeat(16)}</div>
      </div>`;
      const cells = [...stage.querySelectorAll('.t48-cell')];
      const note = stage.querySelector('.t48-note');
      const board = stage.querySelector('.t48-board');
      let grid, score = 0, won = false, over = false, fresh = null;

      function add() {
        const empty = [];
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid[r][c]) empty.push([r, c]);
        if (!empty.length) return;
        const [r, c] = empty[Math.floor(Math.random() * empty.length)];
        grid[r][c] = Math.random() < 0.9 ? 2 : 4;
        fresh = r * 4 + c;
      }
      const getLine = (i, d) =>
        d === 'left' ? grid[i].slice() : d === 'right' ? grid[i].slice().reverse()
        : d === 'up' ? [0, 1, 2, 3].map((r) => grid[r][i]) : [3, 2, 1, 0].map((r) => grid[r][i]);
      const posFor = (i, k, d) => (d === 'left' ? [i, k] : d === 'right' ? [i, 3 - k] : d === 'up' ? [k, i] : [3 - k, i]);
      function slide(line) {
        const a = line.filter(Boolean), out = [], merged = [];
        for (let i = 0; i < a.length; i++) {
          if (a[i] === a[i + 1]) { out.push(a[i] * 2); score += a[i] * 2; merged.push(out.length - 1); i++; }
          else out.push(a[i]);
        }
        while (out.length < 4) out.push(0);
        return { out, merged };
      }
      const maxTile = () => Math.max(...grid.flat());
      function canMove() {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const v = grid[r][c];
          if (!v || (c < 3 && grid[r][c + 1] === v) || (r < 3 && grid[r + 1][c] === v)) return true;
        }
        return false;
      }
      function render(mergedSet) {
        cells.forEach((el, idx) => {
          const v = grid[Math.floor(idx / 4)][idx % 4];
          el.textContent = v || '';
          el.dataset.v = v > 2048 ? 'big' : v || '';
          el.dataset.len = String(v).length;
          el.classList.remove('pop', 'merge');
          if (v && idx === fresh) el.classList.add('pop');
          else if (mergedSet && mergedSet.has(idx)) el.classList.add('merge');
        });
      }
      function move(d) {
        if (over) return;
        let moved = false;
        const mergedSet = new Set();
        for (let i = 0; i < 4; i++) {
          const line = getLine(i, d);
          const { out, merged } = slide(line);
          if (out.some((v, k) => v !== line[k])) moved = true;
          out.forEach((v, k) => { const [r, c] = posFor(i, k, d); grid[r][c] = v; });
          merged.forEach((k) => { const [r, c] = posFor(i, k, d); mergedSet.add(r * 4 + c); });
        }
        if (!moved) return;
        add(); render(mergedSet); api.setScore(score);
        const mt = maxTile();
        if (!won && mt >= 2048) { won = true; note.hidden = false; note.textContent = 'You built 2048! Keep going for a bigger score.'; }
        if (!canMove()) { over = true; setTimeout(() => api.end(score, { maxTile: mt, title: 'No moves left', summary: `Biggest tile: ${mt}` }), 600); }
      }

      const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down' };
      function onKey(e) { const d = KEYS[e.code]; if (d) { e.preventDefault(); move(d); } }
      let t0 = null;
      board.addEventListener('touchstart', (e) => { const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; }, { passive: true });
      board.addEventListener('touchend', (e) => {
        if (!t0) return;
        const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
      });
      document.addEventListener('keydown', onKey);

      grid = Array.from({ length: 4 }, () => Array(4).fill(0));
      add(); add(); render(); api.setScore(0);
      return { destroy() { over = true; document.removeEventListener('keydown', onKey); } };
    },
  };
})();
