/* Player Profile — identity, rewards, best scores, achievements, history */
(function () {
  const PV = window.PV, S = PV.store, esc = PV.esc;
  PV.pages = PV.pages || {};
  let confirmReset = false;

  PV.pages.profile = function (main) {
    const p = S.cur(), lv = S.levelInfo(p.xp), d = S.daily();
    const guest = p.id === 'guest';
    const live = PV.GAMES.filter((g) => g.live);
    const unlocked = Object.keys(p.achievements).length;

    main.innerHTML = `<section class="section wrap profile">
      <div class="pf-hero panel" style="--ring:${PV.ACCENTS[p.accent]}">
        <div class="pf-art">${PV.character(p.character)}</div>
        <div class="pf-info">
          <p class="eyebrow">${guest ? 'Guest player' : p.title ? esc(PV.titleName(p.title)) : 'Player'}</p>
          <h1>${esc(p.username)}</h1>
          <p class="muted small">Playing as ${p.character === 'nova' ? 'Nova' : 'Axel'} · Level ${lv.level}</p>
          ${PV.xpBar(p)}
          <div class="stat-row">
            <div class="stat-box"><span>Total XP</span><b>${PV.icon.xp}${PV.fmt(p.xp)}</b></div>
            <div class="stat-box"><span>Coins</span><b>${PV.icon.coin}${PV.fmt(p.coins)}</b></div>
            <div class="stat-box"><span>Games</span><b>${PV.fmt(p.history.length)}</b></div>
            <div class="stat-box"><span>Achievements</span><b>${unlocked}/${PV.ACHIEVEMENTS.length}</b></div>
          </div>
          <div class="row-btns">
            ${guest ? '<a class="btn btn-primary" href="#login">Create a profile</a><a class="btn btn-ghost" href="#login">Log in</a>'
              : '<a class="btn" href="#login">Switch profile</a><button type="button" class="btn btn-ghost" data-logout>Log out</button>'}
          </div>
        </div>
      </div>

      <div class="pf-grid">
        <div class="panel">
          <h2 class="panel-title">Character &amp; avatar</h2>
          <div class="seg" role="group" aria-label="Character">
            <button type="button" data-char="axel" aria-pressed="${p.character === 'axel'}">Axel</button>
            <button type="button" data-char="nova" aria-pressed="${p.character === 'nova'}">Nova</button>
          </div>
          <p class="small-head">Avatar ring</p>
          <div class="swatches">${Object.entries(PV.ACCENTS).map(([k, v]) => `<button type="button" class="swatch${p.accent === k ? ' is-on' : ''}" style="--sw:${v}" data-accent="${k}" aria-label="${k} ring" aria-pressed="${p.accent === k}"></button>`).join('')}</div>
          <p class="small-head">Equipped title</p>
          <div class="filters">
            <button type="button" class="fchip" data-equip="" aria-pressed="${!p.title}">None</button>
            ${p.titles.map((t) => `<button type="button" class="fchip" data-equip="${t}" aria-pressed="${p.title === t}">${esc(PV.titleName(t))}</button>`).join('')}
          </div>
          ${p.titles.length ? '' : '<p class="small muted">Buy titles with coins in the rewards shop.</p>'}
        </div>

        <div class="panel">
          <h2 class="panel-title">Rewards</h2>
          <div class="reward-row">
            <div><b>Daily drop</b><p class="small muted">${PV.DAILY_BONUS} coins once a day</p></div>
            ${d.bonus ? `<span class="pill pill-done">${PV.icon.check} Claimed</span>` : `<button type="button" class="btn btn-sm btn-teal" data-bonus>Claim</button>`}
          </div>
          <p class="small-head">Title shop</p>
          <ul class="shop">${PV.TITLES.map((t) => {
            const own = p.titles.includes(t.id);
            return `<li><span><b>${esc(t.name)}</b><span class="small muted mono">${PV.icon.coin}${PV.fmt(t.cost)}</span></span>
              ${own ? `<span class="pill pill-done">${PV.icon.check} Owned</span>` : `<button type="button" class="btn btn-sm" data-buy="${t.id}"${p.coins < t.cost ? ' aria-disabled="true"' : ''}>Buy</button>`}</li>`;
          }).join('')}</ul>
          <p class="small muted">Earn coins from every game, daily challenges, the daily drop and achievements (+${PV.ACHIEVEMENT_COINS} each).</p>
        </div>
      </div>

      <div class="panel">
        <h2 class="panel-title">Best scores</h2>
        <div class="table-wrap"><table>
          <thead><tr><th>Game</th><th class="num">Best</th><th class="num">Plays</th><th></th></tr></thead>
          <tbody>${live.map((g) => {
            const v = g.rank === 'sum' ? p.totals[g.id] : p.best[g.id];
            return `<tr><td><span class="game-cell" style="--c1:${g.colors[0]}">${PV.gameIcon(g.id)}${esc(g.name)}</span></td>
              <td class="num">${v != null ? PV.fmt(v) + (g.rank === 'sum' ? ' wins' : '') : '—'}</td><td class="num">${PV.fmt(p.plays[g.id] || 0)}</td>
              <td class="num"><a class="btn btn-sm btn-ghost" href="#play-${g.id}">Play</a></td></tr>`;
          }).join('')}</tbody></table></div>
      </div>

      <div class="panel">
        <h2 class="panel-title">Achievements <span class="muted mono small">${unlocked}/${PV.ACHIEVEMENTS.length}</span></h2>
        <ul class="ach-grid">${PV.ACHIEVEMENTS.map((a) => {
          const at = p.achievements[a.id];
          return `<li class="ach${at ? '' : ' locked'}"><span class="ach-ico">${at ? PV.icon.trophy : PV.icon.lock}</span>
            <span><b>${esc(a.name)}</b><span class="small muted">${esc(a.desc)}</span>${at ? `<span class="small mono ach-date">Unlocked ${PV.timeAgo(at)}</span>` : ''}</span></li>`;
        }).join('')}</ul>
      </div>

      <div class="panel">
        <h2 class="panel-title">Game history</h2>
        ${p.history.length ? `<div class="table-wrap"><table>
          <thead><tr><th>Game</th><th class="num">Score</th><th class="num">XP</th><th class="num">Coins</th><th class="num">When</th></tr></thead>
          <tbody>${p.history.slice(0, 25).map((h) => {
            const g = PV.gameById(h.g);
            const sc = h.g === 'tic-tac-toe' ? (h.r ? (h.s ? 'Win' : 'No win') : '2P match') : PV.fmt(h.s);
            return `<tr><td>${esc(g ? g.name : h.g)}</td><td class="num">${sc}</td><td class="num">+${h.xp}</td><td class="num">+${h.c}</td><td class="num muted">${PV.timeAgo(h.at)}</td></tr>`;
          }).join('')}</tbody></table></div>${p.history.length > 25 ? `<p class="small muted">Showing the latest 25 of ${p.history.length} games.</p>` : ''}`
          : '<div class="empty"><p><b>No games yet.</b></p><p class="small muted">Your finished games show up here with the XP and coins they earned.</p><a class="btn btn-sm btn-primary" href="#games">Play a game</a></div>'}
      </div>

      <div class="panel danger-zone">
        <div><b>Reset progress</b><p class="small muted">Clears XP, coins, scores, history and achievements for ${esc(p.username)}. This can’t be undone.</p></div>
        <div class="row-btns">${confirmReset
          ? '<button type="button" class="btn btn-danger" data-reset-yes>Yes, reset everything</button><button type="button" class="btn btn-ghost" data-reset-no>Cancel</button>'
          : '<button type="button" class="btn btn-ghost" data-reset>Reset progress…</button>'}</div>
      </div>
    </section>`;

    const on = (sel, fn) => main.querySelectorAll(sel).forEach((b) => b.addEventListener('click', () => fn(b)));
    on('[data-char]', (b) => S.updateProfile({ character: b.dataset.char }));
    on('[data-accent]', (b) => S.updateProfile({ accent: b.dataset.accent }));
    on('[data-equip]', (b) => S.equipTitle(b.dataset.equip));
    on('[data-bonus]', () => { if (S.claimBonus()) PV.toast(`+${PV.DAILY_BONUS} coins added`, 'good'); });
    on('[data-buy]', (b) => {
      const r = S.buyTitle(b.dataset.buy);
      if (r.ok) PV.toast(`Title unlocked and equipped: ${PV.titleName(b.dataset.buy)}`, 'good'); else PV.toast(r.msg, 'bad');
    });
    on('[data-logout]', () => { S.logout(); PV.toast('Logged out. Playing as guest.'); location.hash = 'home'; });
    on('[data-reset]', () => { confirmReset = true; PV.pages.profile(main); });
    on('[data-reset-no]', () => { confirmReset = false; PV.pages.profile(main); });
    on('[data-reset-yes]', () => { confirmReset = false; S.resetProgress(); PV.toast('Progress reset'); });
  };
})();
