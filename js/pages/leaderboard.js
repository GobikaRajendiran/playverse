/* Leaderboard — weekly / all-time, built only from real local results */
(function () {
  const PV = window.PV, S = PV.store, esc = PV.esc;
  PV.pages = PV.pages || {};
  const v = { period: 'week', board: 'xp' };

  PV.pages.leaderboard = function (main) {
    const me = S.cur();
    const live = PV.GAMES.filter((g) => g.live);
    const g = v.board === 'xp' ? null : PV.gameById(v.board);
    const rows = S.leaderboard(v.board, v.period);
    const label = g ? (g.rank === 'sum' ? 'Wins vs AI' : 'Best score') : v.period === 'week' ? 'XP from games' : 'Total XP';
    const ws = new Date(S.weekStart()).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });

    main.innerHTML = `<section class="section wrap lb">
      <div class="page-head">
        <p class="eyebrow">Leaderboard</p>
        <h1>${g ? esc(g.name) : 'Overall XP'}</h1>
        <p class="muted">${v.period === 'week' ? `This week, since ${ws}` : 'All-time'} · real results from players on this device. Global rankings arrive with online accounts.</p>
      </div>
      <div class="lib-controls">
        <div class="seg" role="group" aria-label="Period">
          <button type="button" data-period="week" aria-pressed="${v.period === 'week'}">Weekly</button>
          <button type="button" data-period="all" aria-pressed="${v.period === 'all'}">All-time</button>
        </div>
      </div>
      <div class="filters" role="group" aria-label="Board">
        <button type="button" class="fchip" data-board="xp" aria-pressed="${v.board === 'xp'}">Overall XP</button>
        ${live.map((x) => `<button type="button" class="fchip" data-board="${x.id}" aria-pressed="${v.board === x.id}">${esc(x.name)}</button>`).join('')}
      </div>
      <div class="panel lb-panel">
        ${rows.length ? `<div class="table-wrap"><table class="lb-table">
          <thead><tr><th>#</th><th>Player</th><th class="num">${label}</th><th class="num">Set</th></tr></thead>
          <tbody>${rows.map((r, i) => `<tr class="${r.p.id === me.id ? 'is-me' : ''}">
            <td><span class="rank r${i + 1}">${i + 1}</span></td>
            <td><span class="lb-player">${PV.avatar(r.p, 34)}<span><b>${esc(r.p.username)}</b>${r.p.id === me.id ? ' <span class="you">You</span>' : ''}<span class="small muted">Level ${S.levelInfo(r.p.xp).level}${r.p.title ? ' · ' + esc(PV.titleName(r.p.title)) : ''}</span></span></span></td>
            <td class="num lb-val">${PV.fmt(r.value)}</td>
            <td class="num muted small">${PV.timeAgo(r.at)}</td></tr>`).join('')}</tbody></table></div>`
          : `<div class="empty"><p><b>No ${v.period === 'week' ? 'scores this week' : 'scores yet'}${g ? ' for ' + esc(g.name) : ''}.</b></p>
             <p class="small muted">Finish a run and it’s posted here instantly.</p>
             <a class="btn btn-sm btn-primary" href="${g ? '#play-' + g.id : '#games'}">${g ? 'Play ' + esc(g.name) : 'Pick a game'}</a></div>`}
      </div>
    </section>`;

    main.querySelectorAll('[data-period]').forEach((b) => b.addEventListener('click', () => { v.period = b.dataset.period; PV.pages.leaderboard(main); }));
    main.querySelectorAll('[data-board]').forEach((b) => b.addEventListener('click', () => { v.board = b.dataset.board; PV.pages.leaderboard(main); }));
  };
  PV.pages.leaderboard.focus = (id) => { v.board = id; };
})();
