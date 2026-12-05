/* Game shell — header stats, start / game-over overlays, rewards */
(function () {
  const PV = window.PV, S = PV.store, esc = PV.esc;
  PV.pages = PV.pages || {};

  PV.pages.play = function (main, id) {
    const g = PV.gameById(id);
    const mod = PV.games && PV.games[id];
    if (!g || !g.live || !mod) {
      main.innerHTML = `<section class="section wrap"><div class="empty"><p><b>${g ? esc(g.name) + ' is still in development.' : 'That game doesn’t exist.'}</b></p>
        <p class="small muted">Six games are playable right now.</p><a class="btn btn-primary btn-sm" href="#games">Back to the library</a></div></section>`;
      if (g) PV.soonModal(g);
      return;
    }

    const bestLabel = g.rank === 'sum' ? 'Total wins' : 'Best';
    const bestVal = () => { const p = S.cur(); const v = g.rank === 'sum' ? p.totals[id] : p.best[id]; return v != null ? PV.fmt(v) : '—'; };

    main.innerHTML = `<section class="play wrap" style="--c1:${g.colors[0]};--c2:${g.colors[1]}">
      <div class="play-top">
        <a class="btn btn-ghost btn-sm" href="#games">← Library</a>
        <h1><span class="play-ico">${PV.gameIcon(id)}</span>${esc(g.name)}</h1>
        <div class="play-stats">
          <div class="stat"><span>Score</span><b id="pv-score">0</b></div>
          <div class="stat"><span>${bestLabel}</span><b id="pv-best">${bestVal()}</b></div>
        </div>
        <button type="button" class="btn btn-sm" id="pv-restart">Restart</button>
      </div>
      <div class="play-area">
        <div class="stage" id="pv-stage"></div>
        <div class="overlay" id="pv-overlay" hidden></div>
      </div>
      <p class="play-help">${esc(g.controls)}</p>
    </section>`;

    const stage = main.querySelector('#pv-stage');
    const overlay = main.querySelector('#pv-overlay');
    const scoreEl = main.querySelector('#pv-score');
    let inst = null, ended = false;

    const api = {
      setScore(n) { scoreEl.textContent = PV.fmt(n); },
      end(score, meta) {
        if (ended) return;
        ended = true;
        meta = meta || {};
        const res = S.recordGame(id, score, meta);
        main.querySelector('#pv-best').textContent = bestVal();
        showOver(score, meta, res);
      },
    };

    function mountGame(autoStart) {
      if (inst) inst.destroy();
      stage.innerHTML = ''; ended = false; overlay.hidden = true;
      api.setScore(0);
      inst = mod.mount(stage, api);
      if (mod.needsStart) { if (autoStart) inst.start(); else showStart(); }
    }
    function showStart() {
      overlay.hidden = false;
      overlay.innerHTML = `<div class="ov-ico">${PV.gameIcon(id)}</div>
        <h2>${esc(g.name)}</h2><p class="muted">${esc(g.tag)}</p><p class="small muted">${esc(g.controls)}</p>
        <button type="button" class="btn btn-primary btn-lg" data-ov="start">Start game</button>`;
      overlay.querySelector('[data-ov="start"]').focus();
    }
    function showOver(score, meta, res) {
      const pills = [`<span class="pill">${PV.icon.xp} +${res.xp} XP</span>`, `<span class="pill">${PV.icon.coin} +${res.coins} coins</span>`];
      const extra = [];
      if (res.newBest) extra.push('<p class="ov-best">New personal best!</p>');
      if (res.levelUp) extra.push(`<p class="ov-line">Level up! You’re now level ${res.levelUp}.</p>`);
      res.challenges.forEach((c) => extra.push(`<p class="ov-line">Daily challenge complete: ${esc(c.text)} — claim it on the homepage.</p>`));
      res.unlocked.forEach((a) => extra.push(`<p class="ov-line">Achievement unlocked: <b>${esc(a.name)}</b> (+${PV.ACHIEVEMENT_COINS} coins)</p>`));
      overlay.hidden = false;
      overlay.innerHTML = `<p class="eyebrow">Game over</p>
        <h2>${esc(meta.title || 'Game over')}</h2>
        ${meta.noScore ? '' : `<p class="ov-score">${PV.fmt(score)}</p>`}
        ${meta.summary ? `<p class="muted small">${esc(meta.summary)}</p>` : ''}
        <div class="ov-pills">${pills.join('')}</div>
        ${extra.join('')}
        ${S.cur().id === 'guest' ? '<p class="small muted">Saved as guest. <a href="#login">Create a profile</a> to keep it under your name.</p>' : ''}
        <div class="row-btns center">
          <button type="button" class="btn btn-primary" data-ov="again">Play again</button>
          <a class="btn" href="#leaderboard" data-ov="lb">Leaderboard</a>
          <a class="btn btn-ghost" href="#games">Library</a>
        </div>`;
      overlay.querySelector('[data-ov="again"]').focus();
      if (res.levelUp) PV.toast(`Level up! Level ${res.levelUp}`, 'good');
      res.unlocked.forEach((a) => PV.toast(`Achievement unlocked: ${a.name}`, 'good'));
    }

    overlay.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ov]'); if (!b) return;
      if (b.dataset.ov === 'start') { overlay.hidden = true; inst.start(); }
      if (b.dataset.ov === 'again') mountGame(true);
      if (b.dataset.ov === 'lb') PV.pages.leaderboard.focus(id);
    });
    main.querySelector('#pv-restart').addEventListener('click', () => mountGame(!!mod.needsStart));

    mountGame(false);
    return () => { if (inst) inst.destroy(); };
  };
})();
