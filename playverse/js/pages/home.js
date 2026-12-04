/* Homepage */
(function () {
  const PV = window.PV, S = PV.store, esc = PV.esc;
  PV.pages = PV.pages || {};

  function skyline() {
    const b = [[0, 60], [28, 40], [50, 72], [80, 30], [104, 52], [132, 82], [160, 44], [186, 64], [214, 36], [238, 70], [270, 48], [296, 58], [324, 34], [350, 66], [380, 42]];
    let s = '';
    b.forEach(([x, h], i) => {
      s += `<rect x="${x}" y="${100 - h}" width="${i % 3 ? 26 : 30}" height="${h}" fill="#150c26"/>`;
      for (let wy = 100 - h + 8; wy < 94; wy += 12) if ((x + wy) % 3 === 0) s += `<rect x="${x + 6}" y="${wy}" width="4" height="3" fill="${i % 2 ? '#28C7C1' : '#FF3F91'}" opacity=".7"/>`;
    });
    return `<svg class="scene-city" viewBox="0 0 410 100" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }

  function challengeCard(c, d) {
    const done = d.done.includes(c.id), claimed = d.claimed.includes(c.id);
    const g = c.game ? PV.gameById(c.game) : null;
    let action;
    if (claimed) action = `<span class="pill pill-done">${PV.icon.check} Claimed</span>`;
    else if (done) action = `<button type="button" class="btn btn-sm btn-primary" data-claim="${c.id}">Claim +${PV.CHALLENGE_REWARD.xp} XP · ${PV.CHALLENGE_REWARD.coins} coins</button>`;
    else action = g ? `<a class="btn btn-sm" href="#play-${g.id}">Play ${esc(g.name)}</a>` : `<a class="btn btn-sm" href="#games">Pick a game</a>`;
    const prog = c.id === 'play-3' && !done ? `<span class="mono small muted">${Math.min(3, d.plays)} / 3 finished</span>` : '';
    return `<div class="chal${done ? ' is-done' : ''}">
      <p class="chal-game mono">${g ? esc(g.name) : 'Any game'}</p>
      <h3>${esc(c.text)}</h3>${prog}
      <p class="chal-reward small muted">${PV.icon.xp} ${PV.CHALLENGE_REWARD.xp} XP · ${PV.icon.coin} ${PV.CHALLENGE_REWARD.coins} coins</p>
      <div class="chal-act">${action}</div></div>`;
  }

  PV.pages.home = function (main) {
    const p = S.cur(), d = S.daily();
    const featured = PV.FEATURED.map(PV.gameById);
    const counts = S.devicePlays();
    const live = PV.GAMES.filter((g) => g.live);
    const anyPlays = live.some((g) => counts[g.id]);
    const trending = live.slice().sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
    const locked = PV.ACHIEVEMENTS.filter((a) => !p.achievements[a.id]).slice(0, 3);
    const unlockedCount = Object.keys(p.achievements).length;
    const top = S.leaderboard('xp', 'all').slice(0, 5);

    main.innerHTML = `
    <section class="hero">
      <div class="wrap hero-grid">
        <div class="hero-copy">
          <p class="eyebrow">YOUR WORLD. YOUR GAMES. YOUR RULES.</p>
          <h1 class="hero-title">ENTER YOUR <span>UNIVERSE.</span></h1>
          <p class="hero-sub">Discover. Play. Compete. Repeat.</p>
          <div class="hero-cta">
            <a class="btn btn-primary btn-lg" href="#games">Explore Games</a>
            <a class="btn btn-ghost btn-lg" href="#play-snake-rush">Quick play: Snake Rush</a>
          </div>
          <ul class="hero-facts">
            <li><b>6</b>games live now</li>
            <li><b>13</b>more in development</li>
            <li><b>0</b>downloads needed</li>
          </ul>
        </div>
        <div class="scene" aria-label="Axel and Nova on a neon rooftop at sunset">
          <div class="scene-sun"></div>
          ${skyline()}
          <div class="scene-floor"></div>
          <div class="scene-char scene-char--nova">${PV.character('nova')}</div>
          <div class="scene-char scene-char--axel">${PV.character('axel')}</div>
          <span class="scene-tag scene-tag--nova">NOVA</span>
          <span class="scene-tag scene-tag--axel">AXEL</span>
        </div>
      </div>
    </section>

    <section class="section wrap">
      ${PV.secHead('Featured', 'Start with these', '<a class="btn btn-ghost btn-sm" href="#games">All 19 games</a>')}
      <div class="feat-grid">${featured.map((g) => PV.gameCard(g, { lg: true })).join('')}</div>
    </section>

    <section class="section wrap">
      ${PV.secHead('Daily challenges', 'Today’s missions', '<span class="mono small muted">New set every midnight</span>')}
      <div class="chal-grid">
        ${S.todaysChallenges().map((c) => challengeCard(c, d)).join('')}
        <div class="chal chal-bonus">
          <p class="chal-game mono">Daily drop</p>
          <h3>${PV.DAILY_BONUS} free coins, once a day</h3>
          <p class="chal-reward small muted">${PV.icon.coin} Claim it, then come back tomorrow</p>
          <div class="chal-act">${d.bonus ? `<span class="pill pill-done">${PV.icon.check} Claimed today</span>` : `<button type="button" class="btn btn-sm btn-teal" data-bonus>Claim ${PV.DAILY_BONUS} coins</button>`}</div>
        </div>
      </div>
    </section>

    <section class="section wrap">
      <div class="sec-head"><div><p class="eyebrow">Trending</p><h2>${anyPlays ? 'Most played on this device' : 'Live right now'}</h2></div>
        <div class="row-btns"><button type="button" class="icon-btn" data-scroll="-1" aria-label="Scroll left">‹</button><button type="button" class="icon-btn" data-scroll="1" aria-label="Scroll right">›</button></div></div>
      ${anyPlays ? '' : '<p class="muted small sec-note">Nothing played here yet. This row re-orders itself around what you play.</p>'}
      <div class="scroller" tabindex="0" aria-label="Trending games">${trending.map((g) => PV.gameCard(g, anyPlays ? { plays: counts[g.id] || 0 } : {})).join('')}</div>
    </section>

    <section class="section wrap split">
      <div class="panel">
        ${PV.secHead('Rewards', 'Your progress', '<a class="btn btn-ghost btn-sm" href="#profile">Open profile</a>')}
        <div class="mini-player">
          ${PV.avatar(p, 64)}
          <div class="mini-player-info"><p class="mini-name">${esc(p.username)}${p.title ? ` <span class="title-tag">${esc(PV.titleName(p.title))}</span>` : ''}</p>${PV.xpBar(p)}</div>
        </div>
        <div class="stat-row">
          <div class="stat-box"><span>Coins</span><b>${PV.icon.coin}${PV.fmt(p.coins)}</b></div>
          <div class="stat-box"><span>Achievements</span><b>${unlockedCount}/${PV.ACHIEVEMENTS.length}</b></div>
          <div class="stat-box"><span>Games played</span><b>${PV.fmt(p.history.length)}</b></div>
        </div>
        <p class="small-head">Next to unlock</p>
        <ul class="ach-list">${locked.map((a) => `<li class="ach locked"><span class="ach-ico">${PV.icon.lock}</span><span><b>${esc(a.name)}</b><span class="small muted">${esc(a.desc)}</span></span></li>`).join('') || '<li class="muted small">Every achievement unlocked. Nice.</li>'}</ul>
      </div>
      <div class="panel">
        ${PV.secHead('Leaderboard', 'Top players · all-time XP', '<a class="btn btn-ghost btn-sm" href="#leaderboard">Full leaderboard</a>')}
        ${top.length ? `<ol class="lb-mini">${top.map((r, i) => `<li class="${r.p.id === p.id ? 'is-me' : ''}"><span class="rank r${i + 1}">${i + 1}</span>${PV.avatar(r.p, 32)}<span class="lb-name">${esc(r.p.username)}</span><span class="mono">${PV.fmt(r.value)} XP</span></li>`).join('')}</ol>`
          : `<div class="empty"><p><b>No scores yet.</b></p><p class="small muted">Finish a game and your profile shows up here. Rankings only include players on this device until online accounts launch.</p><a class="btn btn-sm btn-primary" href="#games">Play a game</a></div>`}
      </div>
    </section>`;

    main.querySelectorAll('[data-claim]').forEach((b) => b.addEventListener('click', () => {
      const r = S.claimChallenge(b.dataset.claim);
      if (r) { PV.toast(`Challenge reward claimed: +${PV.CHALLENGE_REWARD.xp} XP, +${PV.CHALLENGE_REWARD.coins} coins`, 'good'); r.unlocked.forEach((a) => PV.toast(`Achievement unlocked: ${a.name}`, 'good')); }
    }));
    const bonus = main.querySelector('[data-bonus]');
    if (bonus) bonus.addEventListener('click', () => { if (S.claimBonus()) PV.toast(`+${PV.DAILY_BONUS} coins added`, 'good'); });
    const sc = main.querySelector('.scroller');
    main.querySelectorAll('[data-scroll]').forEach((b) => b.addEventListener('click', () => {
      sc.scrollBy({ left: +b.dataset.scroll * sc.clientWidth * 0.8, behavior: 'smooth' });
    }));
    sc.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sc.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * 280, behavior: 'smooth' }); }
    });
  };
})();
