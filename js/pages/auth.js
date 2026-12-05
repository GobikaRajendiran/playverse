/* Login / Signup — local profiles saved in this browser */
(function () {
  const PV = window.PV, S = PV.store, esc = PV.esc;
  PV.pages = PV.pages || {};
  let tab = null;

  PV.pages.login = function (main) {
    const p = S.cur();
    const others = S.profiles().filter((x) => x.id !== 'guest');
    if (!tab) tab = others.length ? 'login' : 'signup';
    const guest = S.profiles().find((x) => x.id === 'guest');
    const guestHas = guest.history.length > 0;

    const signup = `<form class="auth-form" id="pv-signup" novalidate>
      <div class="field"><label for="su-name">Username</label>
        <input class="input" id="su-name" name="username" maxlength="16" autocomplete="username" placeholder="e.g. NeonDrifter" required>
        <span class="small muted">3–16 letters, numbers or underscores.</span></div>
      <fieldset class="field"><legend>Choose your character</legend>
        <div class="pick-grid">
          <label class="pick"><input type="radio" name="character" value="nova" checked><span class="pick-art">${PV.character('nova')}</span><b>NOVA</b><span class="small muted">Pink streetwear</span></label>
          <label class="pick"><input type="radio" name="character" value="axel"><span class="pick-art">${PV.character('axel')}</span><b>AXEL</b><span class="small muted">Purple streetwear</span></label>
        </div></fieldset>
      <fieldset class="field"><legend>Avatar ring color</legend>
        <div class="swatches">${Object.entries(PV.ACCENTS).map(([k, v], i) => `<label class="swatch" style="--sw:${v}" title="${k}"><input type="radio" name="accent" value="${k}"${i === 1 ? ' checked' : ''}><span class="sr">${k}</span></label>`).join('')}</div></fieldset>
      ${guestHas ? `<label class="check"><input type="checkbox" name="keep" checked> Move my guest progress (${PV.fmt(guest.xp)} XP, ${PV.fmt(guest.coins)} coins) into this profile</label>` : ''}
      <p class="form-error" role="alert"></p>
      <button class="btn btn-primary btn-lg btn-block" type="submit">Create profile</button>
    </form>`;

    const login = `<div class="auth-form">
      ${others.length ? `<p class="muted small">Pick a profile saved in this browser.</p>
        <ul class="profile-list">${others.map((x) => `<li><button type="button" class="profile-pick${x.id === p.id ? ' is-current' : ''}" data-login="${x.id}">
          ${PV.avatar(x, 44)}<span><b>${esc(x.username)}</b><span class="small muted">Level ${S.levelInfo(x.xp).level} · ${PV.fmt(x.coins)} coins</span></span>
          <span class="small">${x.id === p.id ? 'Signed in' : 'Log in'}</span></button></li>`).join('')}</ul>`
        : `<div class="empty"><p><b>No profiles in this browser yet.</b></p><p class="small muted">Create one to keep your name, character and scores together.</p><button type="button" class="btn btn-sm btn-primary" data-tab="signup">Create a profile</button></div>`}
      <button type="button" class="btn btn-ghost btn-block" data-guest>${p.id === 'guest' ? 'Keep playing as guest' : 'Log out and play as guest'}</button>
    </div>`;

    main.innerHTML = `<section class="section wrap auth">
      <div class="auth-side">
        <p class="eyebrow">Player profile</p>
        <h1>One profile.<br>Every game.</h1>
        <p class="muted">Save your XP, coins, achievements and best scores under your own name, and pick who you play as.</p>
        <div class="auth-duo"><span>${PV.character('nova')}</span><span>${PV.character('axel')}</span></div>
        <p class="small muted note">Profiles are stored in this browser. No email or password is collected yet — online accounts and cross-device sync come later.</p>
      </div>
      <div class="auth-card panel">
        <div class="seg seg-block" role="tablist">
          <button type="button" role="tab" data-tab="signup" aria-pressed="${tab === 'signup'}">Sign up</button>
          <button type="button" role="tab" data-tab="login" aria-pressed="${tab === 'login'}">Log in</button>
        </div>
        ${tab === 'signup' ? signup : login}
      </div>
    </section>`;

    main.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; PV.pages.login(main); }));
    main.querySelectorAll('[data-login]').forEach((b) => b.addEventListener('click', () => {
      const x = S.profiles().find((y) => y.id === b.dataset.login);
      S.login(b.dataset.login); PV.toast(`Logged in as ${x.username}`, 'good'); location.hash = 'profile';
    }));
    const g = main.querySelector('[data-guest]');
    if (g) g.addEventListener('click', () => { S.logout(); location.hash = 'home'; });
    const form = main.querySelector('#pv-signup');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const r = S.createProfile(fd.get('username'), fd.get('character'), fd.get('accent'), !!fd.get('keep'));
      if (!r.ok) { form.querySelector('.form-error').textContent = r.msg; form.querySelector('#su-name').focus(); return; }
      tab = 'login';
      PV.toast(`Welcome to PLAYVERSE, ${r.profile.username}`, 'good');
      location.hash = 'profile';
    });
  };
})();
