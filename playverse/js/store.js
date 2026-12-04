/* PLAYVERSE — player state, persisted in localStorage (this browser only) */
(function () {
  const PV = window.PV;
  const KEY = 'playverse.v1';
  const listeners = [];

  function blank(id, username, character, accent) {
    return {
      id, username, character: character || 'axel', accent: accent || 'violet',
      xp: 0, coins: 0, coinsEarned: 0, challengesClaimed: 0,
      history: [], best: {}, totals: {}, plays: {}, achievements: {},
      daily: null, titles: [], title: '', created: Date.now(),
    };
  }
  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); if (s && s.profiles) return s; }
    } catch (e) { /* storage blocked or corrupt */ }
    return null;
  }

  let state = read() || { current: 'guest', profiles: {}, wishlist: [] };
  if (!state.profiles.guest) state.profiles.guest = blank('guest', 'Guest');
  if (!state.profiles[state.current]) state.current = 'guest';
  if (!Array.isArray(state.wishlist)) state.wishlist = [];
  Object.values(state.profiles).forEach((p) => { const b = blank(); for (const k in b) if (p[k] === undefined) p[k] = b[k]; });

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ } }
  function emit() { listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } }); }
  function commit() { save(); emit(); }
  const cur = () => state.profiles[state.current];

  /* ---------- time helpers ---------- */
  function dayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function weekStart() {
    const d = new Date(); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    return d.getTime();
  }

  /* ---------- levels ---------- */
  function levelInfo(xp) {
    let level = 1, need = 100, rem = xp;
    while (rem >= need) { rem -= need; level++; need = 100 + (level - 1) * 50; }
    return { level, into: rem, need, pct: Math.round((rem / need) * 100) };
  }

  /* ---------- daily challenges ---------- */
  function seeded(seed) {
    let h = 1779033703 ^ seed.length;
    for (let i = 0; i < seed.length; i++) { h = Math.imul(h ^ seed.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); h ^= h >>> 16;
      return (h >>> 0) / 4294967296;
    };
  }
  function todaysChallenges() {
    const r = seeded('playverse-' + dayKey());
    const pool = PV.CHALLENGES.slice();
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const out = [], seen = new Set();
    for (const c of pool) {
      const k = c.game || 'any';
      if (seen.has(k)) continue;
      seen.add(k); out.push(c);
      if (out.length === 3) break;
    }
    return out;
  }
  function daily(p) {
    const k = dayKey();
    if (!p.daily || p.daily.date !== k) p.daily = { date: k, done: [], claimed: [], plays: 0, bonus: false };
    return p.daily;
  }

  /* ---------- achievements ---------- */
  function checkAchievements(p, ctx) {
    const got = [];
    for (const a of PV.ACHIEVEMENTS) {
      if (p.achievements[a.id]) continue;
      let ok = false;
      try { ok = !!a.test(p, ctx || null, levelInfo(p.xp)); } catch (e) { ok = false; }
      if (ok) {
        p.achievements[a.id] = Date.now();
        p.coins += PV.ACHIEVEMENT_COINS; p.coinsEarned += PV.ACHIEVEMENT_COINS;
        got.push(a);
      }
    }
    return got;
  }

  /* ---------- game results ---------- */
  function recordGame(gameId, score, meta) {
    meta = meta || {};
    const p = cur(), g = PV.gameById(gameId);
    const before = levelInfo(p.xp).level;
    const xp = Math.max(1, Math.min(150, Math.round(g.xp(score, meta))));
    const coins = Math.max(1, Math.round(xp / 2));
    p.xp += xp; p.coins += coins; p.coinsEarned += coins;
    p.plays[gameId] = (p.plays[gameId] || 0) + 1;

    const ranked = meta.ranked !== false;
    const prev = p.best[gameId];
    let newBest = false;
    if (ranked) {
      if (prev == null || score > prev) { newBest = prev != null ? true : score > 0; p.best[gameId] = score; }
      p.totals[gameId] = (p.totals[gameId] || 0) + score;
    }
    p.history.unshift({ g: gameId, s: score, xp, c: coins, at: Date.now(), r: ranked });
    if (p.history.length > 300) p.history.length = 300;

    const d = daily(p); d.plays++;
    const ctx = { g: gameId, s: score, m: meta, d };
    const challenges = [];
    for (const c of todaysChallenges()) {
      if (d.done.includes(c.id)) continue;
      let ok = false; try { ok = !!c.test(ctx); } catch (e) { ok = false; }
      if (ok) { d.done.push(c.id); challenges.push(c); }
    }
    const unlocked = checkAchievements(p, ctx);
    const after = levelInfo(p.xp).level;
    commit();
    return { xp, coins, newBest, ranked, best: p.best[gameId], total: p.totals[gameId] || 0,
      levelUp: after > before ? after : 0, unlocked, challenges };
  }

  /* ---------- rewards ---------- */
  function claimChallenge(id) {
    const p = cur(), d = daily(p);
    if (!d.done.includes(id) || d.claimed.includes(id)) return null;
    d.claimed.push(id);
    p.xp += PV.CHALLENGE_REWARD.xp; p.coins += PV.CHALLENGE_REWARD.coins; p.coinsEarned += PV.CHALLENGE_REWARD.coins;
    p.challengesClaimed++;
    const unlocked = checkAchievements(p, null);
    commit();
    return { unlocked };
  }
  function claimBonus() {
    const p = cur(), d = daily(p);
    if (d.bonus) return false;
    d.bonus = true; p.coins += PV.DAILY_BONUS; p.coinsEarned += PV.DAILY_BONUS;
    checkAchievements(p, null);
    commit();
    return true;
  }
  function buyTitle(id) {
    const p = cur(), t = PV.TITLES.find((x) => x.id === id);
    if (!t || p.titles.includes(id)) return { ok: false, msg: 'Already owned.' };
    if (p.coins < t.cost) return { ok: false, msg: `You need ${t.cost - p.coins} more coins.` };
    p.coins -= t.cost; p.titles.push(id); p.title = id;
    commit();
    return { ok: true };
  }
  function equipTitle(id) {
    const p = cur();
    if (id && !p.titles.includes(id)) return;
    p.title = id || ''; commit();
  }

  /* ---------- profiles ---------- */
  function updateProfile(patch) {
    const p = cur();
    if (patch.character && (patch.character === 'axel' || patch.character === 'nova')) p.character = patch.character;
    if (patch.accent && PV.ACCENTS[patch.accent]) p.accent = patch.accent;
    commit();
  }
  function createProfile(username, character, accent, keepGuest) {
    username = String(username || '').trim();
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) return { ok: false, msg: 'Use 3–16 letters, numbers or underscores.' };
    const lower = username.toLowerCase();
    if (lower === 'guest' || Object.values(state.profiles).some((p) => p.id !== 'guest' && p.username.toLowerCase() === lower))
      return { ok: false, msg: `“${username}” is already taken on this device. Try another name or log in.` };
    const id = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let p = blank(id, username, character, accent);
    const guest = state.profiles.guest;
    if (keepGuest && guest.history.length) {
      p = Object.assign(JSON.parse(JSON.stringify(guest)), { id, username, character: p.character, accent: p.accent, created: Date.now() });
      state.profiles.guest = blank('guest', 'Guest');
    }
    state.profiles[id] = p; state.current = id;
    commit();
    return { ok: true, profile: p };
  }
  function login(id) { if (state.profiles[id]) { state.current = id; commit(); } }
  function logout() { state.current = 'guest'; commit(); }
  function resetProgress() {
    const p = cur();
    state.profiles[p.id] = blank(p.id, p.username, p.character, p.accent);
    commit();
  }

  /* ---------- wishlist (device-wide) ---------- */
  function toggleWish(id) {
    const i = state.wishlist.indexOf(id);
    if (i >= 0) state.wishlist.splice(i, 1); else state.wishlist.push(id);
    commit();
    return i < 0;
  }

  /* ---------- leaderboards (real local data only) ---------- */
  function leaderboard(board, period) {
    const ws = weekStart(), rows = [];
    for (const p of Object.values(state.profiles)) {
      const hist = period === 'week' ? p.history.filter((h) => h.at >= ws) : p.history;
      if (board === 'xp') {
        const value = period === 'week' ? hist.reduce((a, h) => a + h.xp, 0) : p.xp;
        if (!hist.length && !value) continue;
        rows.push({ p, value, at: hist[0] ? hist[0].at : null });
        continue;
      }
      const g = PV.gameById(board);
      const runs = hist.filter((h) => h.g === board && h.r);
      if (!runs.length) continue;
      const value = g.rank === 'sum' ? runs.reduce((a, h) => a + h.s, 0) : Math.max(...runs.map((h) => h.s));
      const at = g.rank === 'sum' ? runs[0].at : runs.find((h) => h.s === value).at;
      rows.push({ p, value, at });
    }
    rows.sort((a, b) => b.value - a.value || (a.at || 0) - (b.at || 0));
    return rows;
  }
  function devicePlays() {
    const out = {};
    for (const p of Object.values(state.profiles)) for (const k in p.plays) out[k] = (out[k] || 0) + p.plays[k];
    return out;
  }

  // Keep other tabs in sync
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY) return;
    const next = read(); if (next) { state = next; emit(); }
  });

  PV.store = {
    cur, levelInfo, dayKey, weekStart, todaysChallenges,
    daily: () => daily(cur()),
    profiles: () => Object.values(state.profiles),
    on: (f) => listeners.push(f),
    recordGame, claimChallenge, claimBonus, buyTitle, equipTitle,
    updateProfile, createProfile, login, logout, resetProgress,
    toggleWish, isWished: (id) => state.wishlist.includes(id), wishlist: () => state.wishlist.slice(),
    leaderboard, devicePlays,
  };
})();
