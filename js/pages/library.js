/* Games Library — search, category and status filters */
(function () {
  const PV = window.PV, esc = PV.esc;
  PV.pages = PV.pages || {};
  const f = { q: '', cat: 'All', status: 'all' };

  PV.pages.games = function (main) {
    const live = PV.GAMES.filter((g) => g.live).length;
    main.innerHTML = `<section class="section wrap lib">
      <div class="page-head">
        <p class="eyebrow">Game Library</p>
        <h1>All games</h1>
        <p class="muted">${PV.GAMES.length} games · ${live} playable now · ${PV.GAMES.length - live} in development</p>
      </div>
      <div class="lib-controls">
        <label class="search" for="lib-q"><span class="sr">Search games</span>${PV.icon.search}
          <input id="lib-q" type="search" placeholder="Search games" autocomplete="off" value="${esc(f.q)}"></label>
        <div class="seg" role="group" aria-label="Availability">
          <button type="button" data-status="all">All</button>
          <button type="button" data-status="live">Playable</button>
          <button type="button" data-status="soon">Coming soon</button>
        </div>
      </div>
      <div class="filters" role="group" aria-label="Category">
        ${['All', ...PV.CATEGORIES].map((c) => `<button type="button" class="fchip" data-cat="${c}">${c}</button>`).join('')}
      </div>
      <p class="lib-count mono small muted" aria-live="polite"></p>
      <div class="ggrid" id="lib-grid"></div>
    </section>`;

    const grid = main.querySelector('#lib-grid'), count = main.querySelector('.lib-count');
    function draw() {
      main.querySelectorAll('[data-cat]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === f.cat)));
      main.querySelectorAll('[data-status]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === f.status)));
      const q = f.q.trim().toLowerCase();
      const list = PV.GAMES.filter((g) =>
        (f.cat === 'All' || g.cat === f.cat) &&
        (f.status === 'all' || (f.status === 'live' ? g.live : !g.live)) &&
        (!q || g.name.toLowerCase().includes(q) || g.cat.toLowerCase().includes(q) || g.tag.toLowerCase().includes(q)));
      count.textContent = `Showing ${list.length} of ${PV.GAMES.length}`;
      grid.innerHTML = list.length ? list.map((g) => PV.gameCard(g)).join('')
        : `<div class="empty wide"><p><b>No games match “${esc(f.q || f.cat)}”.</b></p><p class="small muted">Try another name or clear the filters.</p><button type="button" class="btn btn-sm" data-clear>Clear filters</button></div>`;
    }
    main.querySelector('#lib-q').addEventListener('input', (e) => { f.q = e.target.value; draw(); });
    main.addEventListener('click', (e) => {
      const c = e.target.closest('[data-cat]'); if (c) { f.cat = c.dataset.cat; draw(); }
      const s = e.target.closest('[data-status]'); if (s) { f.status = s.dataset.status; draw(); }
      if (e.target.closest('[data-clear]')) { f.q = ''; f.cat = 'All'; f.status = 'all'; main.querySelector('#lib-q').value = ''; draw(); }
    });
    draw();
  };
})();
