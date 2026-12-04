/* PLAYVERSE — static content: games, challenges, achievements, titles */
(function () {
  const PV = (window.PV = window.PV || {});
  const P = '#FF3F91', O = '#FF704F', V = '#8C55D9', T = '#28C7C1', Gd = '#FFC857';

  PV.CATEGORIES = ['Arcade', 'Puzzle', 'Brain', 'Racing', 'Adventure', 'Casual'];
  PV.ACCENTS = { violet: V, pink: P, orange: O, teal: T };

  function game(id, name, cat, live, tag, c1, c2, extra) {
    return Object.assign({ id, name, cat, live, tag, colors: [c1, c2] }, extra || {});
  }

  // rank: 'best' = highest single score, 'sum' = total across runs
  PV.GAMES = [
    game('snake-rush', 'Snake Rush', 'Arcade', true, 'Eat, grow and dodge your own tail as the pace climbs.', T, V, {
      rank: 'best', unit: 'pts', controls: 'Arrow keys or WASD to steer · Space to pause · swipe or use the pad on touch',
      xp: (s) => 5 + Math.floor(s / 10) * 2 }),
    game('tic-tac-toe', 'Tic Tac Toe', 'Puzzle', true, 'Three in a row against the AI or a friend on the same screen.', P, V, {
      rank: 'sum', unit: 'wins', controls: 'Tap a square · pick Easy AI, Hard AI or 2 Players',
      xp: (s, m) => m.mode === 'pvp' ? 5 : m.result === 'win' ? 15 : m.result === 'draw' ? (m.mode === 'hard' ? 15 : 8) : 4 }),
    game('memory-flip', 'Memory Flip', 'Brain', true, 'Match all eight pairs in as few moves as you can.', V, P, {
      rank: 'best', unit: 'pts', controls: 'Tap cards to flip · fewer moves and less time score higher',
      xp: (s) => 10 + Math.floor(s / 50) }),
    game('2048', '2048', 'Puzzle', true, 'Slide and merge matching tiles to build the 2048 block.', O, P, {
      rank: 'best', unit: 'pts', controls: 'Arrow keys or WASD · swipe on touch',
      xp: (s) => 5 + Math.floor(s / 100) }),
    game('color-match', 'Color Match', 'Brain', true, 'Does the word match its ink? Answer fast to build streak bonuses.', T, O, {
      rank: 'best', unit: 'pts', controls: '← or No · → or Yes · 30 seconds on the clock',
      xp: (s) => 5 + Math.floor(s / 20) }),
    game('whack-a-mole', 'Whack-a-Mole', 'Arcade', true, 'Bop glitch critters, grab the gold ones, leave the bombs alone.', O, V, {
      rank: 'best', unit: 'pts', controls: 'Tap or click critters · 30 seconds on the clock',
      xp: (s) => 5 + Math.floor(s / 10) }),

    game('sky-hopper', 'Sky Hopper', 'Arcade', false, 'Flap through neon towers without clipping a wing.', T, P),
    game('brick-breaker', 'Brick Breaker', 'Arcade', false, 'Bounce, break and power up through glowing brick walls.', P, O),
    game('tower-drop', 'Tower Drop', 'Casual', false, 'Time every drop to stack the tallest tower in the city.', O, Gd),
    game('reflex-x', 'Reflex X', 'Brain', false, 'Split-second reaction tests that get meaner every round.', Gd, P),
    game('type-master', 'Type Master', 'Brain', false, 'Race the clock with clean, fast typing.', V, T),
    game('sudoku', 'Sudoku', 'Puzzle', false, 'Classic 9×9 logic grids, from easy to fiendish.', T, V),
    game('word-hunt', 'Word Hunt', 'Puzzle', false, 'Find hidden words in a scrambled letter grid.', P, V),
    game('neon-racer', 'Neon Racer', 'Racing', false, 'Weave through night traffic on a glowing highway.', P, T),
    game('turbo-track', 'Turbo Track', 'Racing', false, 'Top-down time trials with drift boosts.', O, T),
    game('pixel-quest', 'Pixel Quest', 'Adventure', false, 'A pocket-sized pixel RPG starring Axel and Nova.', V, O),
    game('mystery-escape', 'Mystery Escape', 'Adventure', false, 'Crack room puzzles and find the way out.', V, P),
    game('island-explorer', 'Island Explorer', 'Adventure', false, 'Chart an island, gather loot and uncover old ruins.', T, Gd),
    game('pet-paradise', 'Pet Paradise', 'Casual', false, 'Raise, feed and style a pocket pet companion.', P, Gd),
  ];
  PV.gameById = (id) => PV.GAMES.find((g) => g.id === id);
  PV.FEATURED = ['2048', 'snake-rush', 'memory-flip'];

  // ctx = { g: gameId, s: score, m: meta, d: today's daily record }
  PV.CHALLENGE_REWARD = { xp: 40, coins: 30 };
  PV.CHALLENGES = [
    { id: 'snake-50', game: 'snake-rush', text: 'Score 50 or more in Snake Rush', test: (c) => c.g === 'snake-rush' && c.s >= 50 },
    { id: 'snake-120', game: 'snake-rush', text: 'Score 120 or more in Snake Rush', test: (c) => c.g === 'snake-rush' && c.s >= 120 },
    { id: 'ttt-win', game: 'tic-tac-toe', text: 'Beat the AI in Tic Tac Toe', test: (c) => c.g === 'tic-tac-toe' && c.m.mode !== 'pvp' && c.m.result === 'win' },
    { id: 'ttt-hard', game: 'tic-tac-toe', text: 'Hold the Hard AI to a draw', test: (c) => c.g === 'tic-tac-toe' && c.m.mode === 'hard' && c.m.result !== 'loss' },
    { id: 'mem-60', game: 'memory-flip', text: 'Clear Memory Flip in under 60 seconds', test: (c) => c.g === 'memory-flip' && c.m.seconds < 60 },
    { id: 'mem-18', game: 'memory-flip', text: 'Clear Memory Flip in 18 moves or fewer', test: (c) => c.g === 'memory-flip' && c.m.moves <= 18 },
    { id: '2048-1000', game: '2048', text: 'Score 1,000 in 2048', test: (c) => c.g === '2048' && c.s >= 1000 },
    { id: '2048-256', game: '2048', text: 'Build a 256 tile in 2048', test: (c) => c.g === '2048' && c.m.maxTile >= 256 },
    { id: 'color-150', game: 'color-match', text: 'Score 150 in Color Match', test: (c) => c.g === 'color-match' && c.s >= 150 },
    { id: 'color-10', game: 'color-match', text: 'Hit a 10-answer streak in Color Match', test: (c) => c.g === 'color-match' && c.m.bestStreak >= 10 },
    { id: 'whack-150', game: 'whack-a-mole', text: 'Score 150 in Whack-a-Mole', test: (c) => c.g === 'whack-a-mole' && c.s >= 150 },
    { id: 'play-3', game: null, text: 'Finish any 3 games today', test: (c) => c.d.plays >= 3 },
  ];

  // test(profile, ctx|null, levelInfo)
  PV.ACHIEVEMENT_COINS = 25;
  PV.ACHIEVEMENTS = [
    { id: 'first', name: 'First Spawn', desc: 'Finish your first game', test: (p) => p.history.length > 0 },
    { id: 'snake100', name: 'Long Haul', desc: 'Score 100 in Snake Rush', test: (p) => (p.best['snake-rush'] || 0) >= 100 },
    { id: 'tttwin', name: 'Checkmate-ish', desc: 'Beat the AI in Tic Tac Toe', test: (p, c) => c && c.g === 'tic-tac-toe' && c.m.mode !== 'pvp' && c.m.result === 'win' },
    { id: 'tttwall', name: 'Stone Wall', desc: 'Draw against the Hard AI', test: (p, c) => c && c.g === 'tic-tac-toe' && c.m.mode === 'hard' && c.m.result === 'draw' },
    { id: 'photo', name: 'Photographic', desc: 'Clear Memory Flip in 12 moves or fewer', test: (p, c) => c && c.g === 'memory-flip' && c.m.moves <= 12 },
    { id: 'tile512', name: 'Tile Tycoon', desc: 'Build a 512 tile in 2048', test: (p, c) => c && c.g === '2048' && c.m.maxTile >= 512 },
    { id: 'colors', name: 'True Colors', desc: 'Hit a 15-answer streak in Color Match', test: (p, c) => c && c.g === 'color-match' && c.m.bestStreak >= 15 },
    { id: 'hammer', name: 'Hammer Time', desc: 'Score 200 in Whack-a-Mole', test: (p) => (p.best['whack-a-mole'] || 0) >= 200 },
    { id: 'lineup', name: 'Full Lineup', desc: 'Play all six live games', test: (p) => PV.GAMES.filter((g) => g.live).every((g) => p.plays[g.id]) },
    { id: 'lvl5', name: 'Rising Star', desc: 'Reach level 5', test: (p, c, lv) => lv.level >= 5 },
    { id: 'coins500', name: 'Stacked', desc: 'Earn 500 coins in total', test: (p) => p.coinsEarned >= 500 },
    { id: 'daily3', name: 'Daily Grinder', desc: 'Claim 3 daily challenge rewards', test: (p) => p.challengesClaimed >= 3 },
  ];

  PV.DAILY_BONUS = 20;
  PV.TITLES = [
    { id: 'night-runner', name: 'Night Runner', cost: 100 },
    { id: 'neon-ace', name: 'Neon Ace', cost: 250 },
    { id: 'sunset-legend', name: 'Sunset Legend', cost: 500 },
    { id: 'arcade-royalty', name: 'Arcade Royalty', cost: 1000 },
  ];
})();
