/* Tic Tac Toe — Easy AI, unbeatable Hard AI (minimax), or 2 players */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let savedMode = 'easy';
  const session = { win: 0, loss: 0, draw: 0 };

  function winner(b) {
    for (const L of LINES) { const [a, c, d] = L; if (b[a] && b[a] === b[c] && b[a] === b[d]) return { p: b[a], L }; }
    return b.every(Boolean) ? { p: 'draw', L: [] } : null;
  }
  function minimax(b, player, depth) {
    const w = winner(b);
    if (w) return { score: w.p === 'O' ? 10 - depth : w.p === 'X' ? depth - 10 : 0 };
    let best = null;
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = player;
      const r = minimax(b, player === 'O' ? 'X' : 'O', depth + 1);
      b[i] = null;
      if (!best || (player === 'O' ? r.score > best.score : r.score < best.score)) best = { i, score: r.score };
    }
    return best;
  }

  PV.games['tic-tac-toe'] = {
    mount(stage, api) {
      let mode = savedMode, b, turn, over, lock, destroyed = false, aiTimer = null;
      stage.innerHTML = `<div class="ttt">
        <div class="seg" role="group" aria-label="Opponent">
          <button type="button" data-m="easy">Easy AI</button>
          <button type="button" data-m="hard">Hard AI</button>
          <button type="button" data-m="pvp">2 Players</button>
        </div>
        <p class="ttt-status" aria-live="polite"></p>
        <div class="ttt-board">${Array.from({ length: 9 }, (_, i) => `<button type="button" class="ttt-cell" data-i="${i}" aria-label="Square ${i + 1}"></button>`).join('')}</div>
        <p class="ttt-tally mono small muted"></p>
      </div>`;
      const statusEl = stage.querySelector('.ttt-status');
      const cells = [...stage.querySelectorAll('.ttt-cell')];
      const tallyEl = stage.querySelector('.ttt-tally');
      let line = [];

      function render() {
        stage.querySelectorAll('[data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.m === mode)));
        cells.forEach((c, i) => {
          c.textContent = b[i] || '';
          c.className = 'ttt-cell' + (b[i] ? ' ' + b[i].toLowerCase() : '') + (line.includes(i) ? ' win' : '');
          c.disabled = !!b[i] || over;
          c.setAttribute('aria-label', `Square ${i + 1}${b[i] ? ', ' + b[i] : ''}`);
        });
        if (!over) statusEl.textContent = mode === 'pvp' ? `${turn} to move` : turn === 'X' ? 'Your move — you are X' : 'AI is thinking…';
        tallyEl.textContent = mode === 'pvp' ? 'Local match · not ranked' : `This session vs AI — W ${session.win} · L ${session.loss} · D ${session.draw}`;
      }
      function newRound() {
        clearTimeout(aiTimer);
        b = Array(9).fill(null); turn = 'X'; over = false; lock = false; line = [];
        api.setScore(session.win);
        render();
      }
      function randomEmpty() { const e = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); return e[Math.floor(Math.random() * e.length)]; }
      function aiMove() {
        if (destroyed || over) return;
        const i = mode === 'hard' || Math.random() < 0.45 ? minimax(b.slice(), 'O', 0).i : randomEmpty();
        b[i] = 'O'; lock = false; after();
      }
      function after() {
        const w = winner(b);
        if (w) return finish(w);
        turn = turn === 'X' ? 'O' : 'X';
        render();
        if (mode !== 'pvp' && turn === 'O') { lock = true; aiTimer = setTimeout(aiMove, 380); }
      }
      function finish(w) {
        over = true; line = w.L;
        let result, title;
        if (w.p === 'draw') { result = 'draw'; title = 'Draw'; }
        else if (mode === 'pvp') { result = w.p === 'X' ? 'x' : 'o'; title = `${w.p} wins!`; }
        else { result = w.p === 'X' ? 'win' : 'loss'; title = result === 'win' ? 'You win!' : 'The AI wins'; }
        if (mode !== 'pvp') session[result === 'win' ? 'win' : result === 'loss' ? 'loss' : 'draw']++;
        statusEl.textContent = title;
        render();
        api.setScore(session.win);
        setTimeout(() => {
          if (destroyed) return;
          api.end(mode !== 'pvp' && result === 'win' ? 1 : 0, {
            mode, result, ranked: mode !== 'pvp', title, noScore: true,
            summary: mode === 'pvp' ? 'Local 2-player match' : `${mode === 'hard' ? 'Hard' : 'Easy'} AI · session W ${session.win} · L ${session.loss} · D ${session.draw}`,
          });
        }, 900);
      }
      stage.addEventListener('click', (e) => {
        const m = e.target.closest('[data-m]');
        if (m) { mode = savedMode = m.dataset.m; newRound(); return; }
        const c = e.target.closest('.ttt-cell');
        if (!c || over || lock) return;
        const i = +c.dataset.i;
        if (b[i]) return;
        if (mode !== 'pvp' && turn !== 'X') return;
        b[i] = turn; after();
      });
      newRound();
      return { destroy() { destroyed = true; clearTimeout(aiTimer); } };
    },
  };
})();
