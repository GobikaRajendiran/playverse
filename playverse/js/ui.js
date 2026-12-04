/* PLAYVERSE — shared UI components: characters, icons, cards, nav, toasts */
(function () {
  const PV = window.PV;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  PV.esc = esc;
  PV.fmt = (n) => (typeof n === 'number' ? n.toLocaleString('en-US') : String(n));
  PV.timeAgo = function (ts) {
    if (!ts) return '—';
    const s = Math.round((Date.now() - ts) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + ' min ago';
    if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    if (s < 86400 * 7) return Math.floor(s / 86400) + ' d ago';
    return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  };

  /* ---------- Original characters (inline SVG, no image assets) ---------- */
  let uid = 0;
  function axel(u) {
    return `<defs>
      <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a06cec"/><stop offset="1" stop-color="#5c3196"/></linearGradient>
      <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#28C7C1"/><stop offset="1" stop-color="#8C55D9"/></linearGradient></defs>
      <path d="M54 150C40 110 52 52 100 48c48 4 60 62 46 102z" fill="#3a2163"/>
      <path d="M14 240c2-44 20-78 58-88h56c38 10 56 44 58 88z" fill="url(#${u}h)"/>
      <path d="M150 166c22 16 32 42 36 74h-30c2-26 0-52-6-74z" fill="#4a2780" opacity=".75"/>
      <path d="M66 214h68l8 26H58z" fill="#4f2a85"/>
      <path d="M86 118h28l2 38H84z" fill="#8a5a3c"/>
      <path d="M58 150c8 32 76 32 84 0l-12-2c-8 20-52 20-60 0z" fill="#6d3fb0"/>
      <path d="M88 168l-2 32M112 168l2 32" stroke="#28C7C1" stroke-width="3" stroke-linecap="round"/>
      <path d="M100 184l-8 16 8-2-4 14 14-20-8 2 6-10z" fill="#FF3F91"/>
      <path d="M68 150c0-22 64-22 64 0" fill="none" stroke="#28C7C1" stroke-width="4"/>
      <rect x="60" y="142" width="14" height="20" rx="6" fill="#1f1835" stroke="#28C7C1" stroke-width="2"/>
      <rect x="126" y="142" width="14" height="20" rx="6" fill="#1f1835" stroke="#28C7C1" stroke-width="2"/>
      <ellipse cx="69" cy="96" rx="6" ry="9" fill="#96633f"/><ellipse cx="131" cy="96" rx="6" ry="9" fill="#96633f"/>
      <ellipse cx="100" cy="92" rx="31" ry="37" fill="#a8714f"/>
      <path d="M118 62c16 18 14 52-6 66 12-16 14-42 6-66z" fill="#8f5e40" opacity=".6"/>
      <path d="M68 92c-8-36 14-52 36-50 24 0 38 18 28 50l-4-18-8 8-4-16-10 10-8-14-8 14-8-10-4 14z" fill="#1c1330"/>
      <path d="M104 43c10 0 17 4 22 9l-10 14-8-8z" fill="#8C55D9"/>
      <path d="M76 82l18-2M106 80l18 2" stroke="#1c1330" stroke-width="3" stroke-linecap="round"/>
      <rect x="72" y="86" width="56" height="15" rx="7" fill="url(#${u}s)"/>
      <path d="M79 91h13" stroke="#fff" stroke-opacity=".6" stroke-width="2" stroke-linecap="round"/>
      <path d="M100 102l-3 8h5" fill="none" stroke="#7a4c31" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M91 117q9 5 18-1" fill="none" stroke="#4a2a1c" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  function nova(u) {
    return `<defs>
      <linearGradient id="${u}j" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff63a6"/><stop offset="1" stop-color="#c3246a"/></linearGradient>
      <linearGradient id="${u}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d1442"/><stop offset="1" stop-color="#170a1e"/></linearGradient></defs>
      <path d="M58 96c-6-36 18-56 44-56 28 0 48 22 42 60 6 40 10 80 4 106H52c-6-30 0-70 6-110z" fill="url(#${u}r)"/>
      <path d="M22 240c2-42 20-74 54-84h48c34 10 52 42 54 84z" fill="url(#${u}j)"/>
      <path d="M64 160c10 12 62 12 72 0l-6-6c-10 10-50 10-60 0z" fill="#FF704F"/>
      <path d="M84 156h32l-6 84H90z" fill="#f3e9f4"/>
      <path d="M84 156l6 84M116 156l-6 84" stroke="#a81f5b" stroke-width="2.4"/>
      <circle cx="100" cy="196" r="7" fill="none" stroke="#28C7C1" stroke-width="3"/>
      <path d="M38 200c4-14 10-24 18-30M162 200c-4-14-10-24-18-30" stroke="#FF704F" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M88 122h24l2 36H86z" fill="#c98b63"/>
      <ellipse cx="100" cy="92" rx="29" ry="36" fill="#e2a882"/>
      <path d="M70 92c-4-34 16-46 34-46 20 0 32 14 28 42-8-16-20-24-34-26-8 8-18 16-28 30z" fill="url(#${u}r)"/>
      <path d="M70 88c-6 22-4 44 2 58-10-16-14-38-8-56z" fill="#2a0f2f"/>
      <path d="M104 46c14 2 24 10 28 26-8-8-18-14-28-16z" fill="#FF3F91"/>
      <rect x="76" y="52" width="48" height="11" rx="5" fill="#FF704F"/>
      <path d="M82 87q6-3 12-1M106 86q6-2 12 1" fill="none" stroke="#2b1230" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="88" cy="96" rx="5.5" ry="3.6" fill="#1d0f24"/><ellipse cx="112" cy="96" rx="5.5" ry="3.6" fill="#1d0f24"/>
      <circle cx="89.5" cy="95" r="1.2" fill="#fff"/><circle cx="113.5" cy="95" r="1.2" fill="#fff"/>
      <path d="M82.5 95l-4-2.5M117.5 95l4-2.5" stroke="#1d0f24" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="84" cy="106" rx="5" ry="2.5" fill="#FF3F91" opacity=".25"/><ellipse cx="116" cy="106" rx="5" ry="2.5" fill="#FF3F91" opacity=".25"/>
      <path d="M100 100l-2 7h4" fill="none" stroke="#b97a57" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M93 115q7 4 14 0q-7 6-14 0z" fill="#e0477f"/>
      <circle cx="129" cy="110" r="4.5" fill="none" stroke="#28C7C1" stroke-width="2"/>`;
  }
  PV.character = function (kind, opts) {
    opts = opts || {};
    const u = 'pv' + ++uid;
    const vb = opts.head ? '52 36 96 96' : '0 0 200 240';
    const name = kind === 'nova' ? 'Nova' : 'Axel';
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${name}">${kind === 'nova' ? nova(u) : axel(u)}</svg>`;
  };
  PV.avatar = function (p, size) {
    const ring = PV.ACCENTS[p.accent] || PV.ACCENTS.violet;
    return `<span class="avatar" style="--s:${size || 40}px;--ring:${ring}">${PV.character(p.character, { head: true })}</span>`;
  };

  /* ---------- Icons ---------- */
  PV.icon = {
    coin: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.5" fill="#FFC857"/><circle cx="10" cy="10" r="5.2" fill="none" stroke="#b9822a" stroke-width="1.7"/></svg>',
    xp: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.5 1.5 4 11h5l-1 7.5L16 9h-5z" fill="#28C7C1"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3a3 3 0 0 1-3 4M7 5H4a3 3 0 0 0 3 4M12 14v4M8 20h8"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5 9-10"/></svg>',
    brand: '<svg viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="pvbm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF3F91"/><stop offset="1" stop-color="#FF704F"/></linearGradient></defs><rect x="2" y="2" width="28" height="28" rx="9" fill="url(#pvbm)"/><path d="M12.5 9.5v13l11-6.5z" fill="#100D19"/><circle cx="25" cy="7" r="2.6" fill="#28C7C1"/></svg>',
  };

  const GI = {
    'snake-rush': '<path d="M8 36c0-7 6-8 11-8s11 0 11-7-6-7-11-7"/><path d="M19 14h13c5 0 8-3 8-7"/><circle cx="38" cy="38" r="3.2" fill="currentColor" stroke="none"/>',
    'tic-tac-toe': '<path d="M18 6v36M30 6v36M6 18h36M6 30h36"/><path d="M8.5 8.5l6 6M14.5 8.5l-6 6"/><circle cx="36" cy="36" r="3.6"/>',
    'memory-flip': '<rect x="5" y="12" width="20" height="28" rx="4"/><rect x="23" y="8" width="20" height="28" rx="4" fill="currentColor" fill-opacity=".25"/>',
    '2048': '<rect x="6" y="6" width="16" height="16" rx="3"/><rect x="26" y="6" width="16" height="16" rx="3"/><rect x="6" y="26" width="16" height="16" rx="3"/><rect x="26" y="26" width="16" height="16" rx="3" fill="currentColor"/>',
    'color-match': '<circle cx="18" cy="19" r="10"/><circle cx="30" cy="19" r="10"/><circle cx="24" cy="30" r="10"/>',
    'whack-a-mole': '<ellipse cx="24" cy="38" rx="18" ry="5"/><path d="M13 37V26a11 11 0 0 1 22 0v11"/><circle cx="20" cy="25" r="1.6" fill="currentColor"/><circle cx="28" cy="25" r="1.6" fill="currentColor"/>',
    'sky-hopper': '<path d="M6 28c6-10 13-10 18-2 5-8 12-8 18 2"/><path d="M24 26v14"/><path d="M18 40h12"/>',
    'brick-breaker': '<path d="M6 8h16v6H6zM26 8h16v6H26zM14 18h20v6H14z"/><circle cx="24" cy="32" r="3"/><path d="M14 42h20"/>',
    'tower-drop': '<path d="M14 40h20v-8H14zM16 32h16v-8H16zM18 24h12v-8H18zM24 4v7"/>',
    'reflex-x': '<path d="M27 4 12 27h11l-3 17 16-24H25z"/>',
    'type-master': '<rect x="4" y="12" width="40" height="24" rx="4"/><path d="M10 19h2M17 19h2M24 19h2M31 19h2M37 19h1M14 29h20"/>',
    'sudoku': '<rect x="6" y="6" width="36" height="36" rx="3"/><path d="M18 6v36M30 6v36M6 18h36M6 30h36"/><rect x="20" y="20" width="8" height="8" fill="currentColor" stroke="none"/>',
    'word-hunt': '<circle cx="20" cy="20" r="12"/><path d="M29 29l13 13"/>',
    'neon-racer': '<path d="M6 30l6-10h20l10 10v6H6z"/><circle cx="14" cy="36" r="4"/><circle cx="34" cy="36" r="4"/>',
    'turbo-track': '<rect x="5" y="12" width="38" height="24" rx="12"/><rect x="14" y="19" width="20" height="10" rx="5"/>',
    'pixel-quest': '<path d="M34 6h8v8L24 32l-8-8z"/><path d="M12 30l6 6M7 41l6-6"/>',
    'mystery-escape': '<circle cx="24" cy="17" r="8"/><path d="M20 23l-4 19h16l-4-19"/>',
    'island-explorer': '<path d="M4 38c8-4 32-4 40 0"/><path d="M13 36c4-8 18-8 22 0"/><circle cx="34" cy="12" r="5"/>',
    'pet-paradise': '<circle cx="24" cy="32" r="8"/><circle cx="12" cy="20" r="4"/><circle cx="20" cy="12" r="4"/><circle cx="28" cy="12" r="4"/><circle cx="36" cy="20" r="4"/>',
  };
  PV.gameIcon = (id) =>
    `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${GI[id] || ''}</svg>`;

  /* ---------- Game card ---------- */
  PV.gameCard = function (g, opts) {
    opts = opts || {};
    const p = PV.store.cur();
    let meta = esc(g.cat);
    let right = '';
    if (g.live) {
      const v = g.rank === 'sum' ? p.totals[g.id] : p.best[g.id];
      right = v != null ? `${g.rank === 'sum' ? 'Wins' : 'Best'} ${PV.fmt(v)}` : 'New';
      if (opts.plays != null) right = `${PV.fmt(opts.plays)} play${opts.plays === 1 ? '' : 's'} here`;
    } else right = PV.store.isWished(g.id) ? 'Wishlisted' : 'In development';
    return `<article class="gcard${g.live ? '' : ' is-soon'}${opts.lg ? ' gcard--lg' : ''}" style="--c1:${g.colors[0]};--c2:${g.colors[1]}">
      <button type="button" class="gcard-hit" data-open="${g.id}" aria-label="${g.live ? 'Play' : 'View'} ${esc(g.name)}">
        <span class="gcard-art">${PV.gameIcon(g.id)}<span class="badge${g.live ? ' badge-live' : ''}">${g.live ? 'Play now' : 'Coming soon'}</span></span>
        <span class="gcard-body">
          <span class="gcard-title">${esc(g.name)}</span>
          <span class="gcard-tag">${esc(g.tag)}</span>
          <span class="gcard-meta"><span>${meta}</span><span>${esc(right)}</span></span>
        </span>
      </button>
    </article>`;
  };

  /* Card click → play or upcoming details */
  PV.openGame = function (id) {
    const g = PV.gameById(id);
    if (!g) return;
    if (g.live) { location.hash = 'play-' + g.id; return; }
    PV.soonModal(g);
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) { e.preventDefault(); PV.openGame(b.getAttribute('data-open')); }
  });

  PV.soonModal = function (g) {
    const prev = document.querySelector('.modal'); if (prev) prev.remove();
    const m = document.createElement('div');
    m.className = 'modal';
    m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', g.name);
    const draw = () => {
      const w = PV.store.isWished(g.id);
      m.innerHTML = `<div class="modal-card" style="--c1:${g.colors[0]};--c2:${g.colors[1]}">
        <div class="gcard-art modal-art">${PV.gameIcon(g.id)}<span class="badge">Coming soon</span></div>
        <div class="modal-body">
          <p class="eyebrow">${esc(g.cat)} · In development</p>
          <h2>${esc(g.name)}</h2>
          <p class="muted">${esc(g.tag)}</p>
          <p class="small muted">This game isn't playable yet. Wishlist it and it'll be marked on your library list.</p>
          <div class="row-btns">
            <button type="button" class="btn ${w ? '' : 'btn-primary'}" data-wish>${w ? PV.icon.check + ' On your wishlist' : 'Add to wishlist'}</button>
            <button type="button" class="btn btn-ghost" data-close>Close</button>
          </div>
        </div></div>`;
    };
    draw();
    const close = () => { m.remove(); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-close]')) return close();
      if (e.target.closest('[data-wish]')) {
        const added = PV.store.toggleWish(g.id);
        PV.toast(added ? `${g.name} added to your wishlist` : `${g.name} removed from your wishlist`);
        draw();
      }
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(m);
    const f = m.querySelector('[data-wish]'); if (f) f.focus();
  };

  /* ---------- Small components ---------- */
  PV.xpBar = function (p) {
    const lv = PV.store.levelInfo(p.xp);
    return `<div class="xp">
      <div class="xp-row"><span class="lvl-badge">LV ${lv.level}</span><span class="mono small muted">${PV.fmt(lv.into)} / ${PV.fmt(lv.need)} XP</span></div>
      <div class="xpbar" role="progressbar" aria-label="Progress to level ${lv.level + 1}" aria-valuemin="0" aria-valuemax="${lv.need}" aria-valuenow="${lv.into}"><i style="width:${lv.pct}%"></i></div>
    </div>`;
  };
  PV.secHead = (eyebrow, title, action) =>
    `<div class="sec-head"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${action || ''}</div>`;
  PV.titleName = (id) => { const t = PV.TITLES.find((x) => x.id === id); return t ? t.name : ''; };

  PV.toast = function (msg, kind) {
    const box = document.getElementById('toasts');
    const t = document.createElement('div');
    t.className = 'toast' + (kind ? ' toast-' + kind : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
  };

  /* ---------- Header + footer ---------- */
  PV.renderHeader = function (route) {
    const p = PV.store.cur();
    const lv = PV.store.levelInfo(p.xp);
    const active = (r) => (route === r || (r === 'games' && route.indexOf('play-') === 0) ? ' class="active" aria-current="page"' : '');
    const guest = p.id === 'guest';
    document.getElementById('site-header').innerHTML = `<div class="wrap nav">
      <a class="brand" href="#home">${PV.icon.brand}<span>PLAYVERSE</span></a>
      <nav class="nav-links" id="nav-links" aria-label="Main">
        <a href="#home"${active('home')}>Home</a>
        <a href="#games"${active('games')}>Games</a>
        <a href="#leaderboard"${active('leaderboard')}>Leaderboard</a>
        <a href="#profile"${active('profile')}>Profile</a>
        ${guest ? `<a href="#login" class="nav-login-m"${active('login')}>Log in / Sign up</a>` : ''}
      </nav>
      <div class="nav-right">
        <a class="chip" href="#profile" title="Coins">${PV.icon.coin}<span>${PV.fmt(p.coins)}</span></a>
        <a class="chip chip-lvl" href="#profile" title="Level">LV ${lv.level}</a>
        ${guest ? '<a class="btn btn-sm btn-primary nav-login" href="#login">Log in</a>' : ''}
        <a class="nav-avatar" href="#profile" aria-label="Your profile: ${esc(p.username)}">${PV.avatar(p, 36)}</a>
        <button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav-links" aria-label="Menu"><span></span><span></span><span></span></button>
      </div>
    </div>`;
    const btn = document.querySelector('.menu-btn');
    btn.addEventListener('click', () => {
      const open = document.getElementById('nav-links').classList.toggle('open');
      btn.setAttribute('aria-expanded', String(open));
    });
  };
  PV.renderFooter = function () {
    document.getElementById('site-footer').innerHTML = `<div class="wrap foot">
      <div><a class="brand" href="#home">${PV.icon.brand}<span>PLAYVERSE</span></a>
      <p class="foot-tag">YOUR WORLD. YOUR GAMES. YOUR RULES.</p></div>
      <nav class="foot-links" aria-label="Footer"><a href="#games">Games</a><a href="#leaderboard">Leaderboard</a><a href="#profile">Profile</a><a href="#login">Log in</a></nav>
      <p class="foot-note">Progress, scores and profiles are saved in this browser only. Online accounts are planned.</p>
    </div>`;
  };
})();
