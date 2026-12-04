/* Router — hash routes: home, games, login, profile, leaderboard, play-<game> */
(function () {
  const PV = window.PV;
  const main = document.getElementById('main');
  const PAGES = ['home', 'games', 'login', 'profile', 'leaderboard'];
  let cleanup = null, route = 'home';

  function render(keepScroll) {
    const y = window.scrollY;
    if (cleanup) { cleanup(); cleanup = null; }
    const m = document.querySelector('.modal'); if (m && !keepScroll) m.remove();
    PV.renderHeader(route);
    if (route.indexOf('play-') === 0) cleanup = PV.pages.play(main, route.slice(5)) || null;
    else PV.pages[route](main);
    if (keepScroll) window.scrollTo(0, y);
    else { window.scrollTo(0, 0); }
  }
  function go() {
    const h = decodeURIComponent((location.hash || '').slice(1));
    route = PAGES.includes(h) || h.indexOf('play-') === 0 ? h : 'home';
    const titles = { home: 'PLAYVERSE', games: 'Games · PLAYVERSE', login: 'Log in · PLAYVERSE', profile: 'Profile · PLAYVERSE', leaderboard: 'Leaderboard · PLAYVERSE' };
    const g = route.indexOf('play-') === 0 && PV.gameById(route.slice(5));
    document.title = g ? g.name + ' · PLAYVERSE' : titles[route] || 'PLAYVERSE';
    render(false);
  }

  // Store changes: always refresh the header; refresh the page unless a game is running.
  PV.store.on(() => {
    if (route.indexOf('play-') === 0) PV.renderHeader(route);
    else render(true);
  });

  window.addEventListener('hashchange', go);
  PV.renderFooter();
  go();
})();
