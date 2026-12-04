/* Snake Rush — canvas grid snake with speed ramp */
(function () {
  const PV = window.PV;
  PV.games = PV.games || {};

  PV.games['snake-rush'] = {
    needsStart: true,
    mount(stage, api) {
      const N = 18, C = 24, SIZE = N * C;
      stage.innerHTML = `<div class="snake">
        <canvas aria-label="Snake Rush board"></canvas>
        <div class="dpad" aria-label="Direction pad">
          <button type="button" data-d="up" aria-label="Up">▲</button>
          <button type="button" data-d="left" aria-label="Left">◀</button>
          <button type="button" data-d="down" aria-label="Down">▼</button>
          <button type="button" data-d="right" aria-label="Right">▶</button>
        </div></div>`;
      const cv = stage.querySelector('canvas');
      const ctx = cv.getContext('2d');
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = SIZE * dpr; cv.height = SIZE * dpr; ctx.scale(dpr, dpr);

      const DIRS = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
      let snake, dir, queue, food, score, speed, timer = null, running = false, paused = false, dead = false;

      const rand = (n) => Math.floor(Math.random() * n);
      function placeFood() {
        let f;
        do { f = { x: rand(N), y: rand(N) }; } while (snake.some((s) => s.x === f.x && s.y === f.y));
        food = f;
      }
      function reset() {
        snake = [{ x: 7, y: 9 }, { x: 6, y: 9 }, { x: 5, y: 9 }];
        dir = DIRS.right; queue = []; score = 0; speed = 150; dead = false; paused = false;
        placeFood(); api.setScore(0); draw();
      }
      function turn(name) {
        const d = DIRS[name];
        const last = queue.length ? queue[queue.length - 1] : dir;
        if ((d.x === -last.x && d.y === -last.y) || (d.x === last.x && d.y === last.y)) return;
        if (queue.length < 2) queue.push(d);
      }
      function step() {
        if (queue.length) dir = queue.shift();
        const h = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        const eat = h.x === food.x && h.y === food.y;
        const body = eat ? snake : snake.slice(0, -1);
        if (h.x < 0 || h.y < 0 || h.x >= N || h.y >= N || body.some((s) => s.x === h.x && s.y === h.y)) return die();
        snake.unshift(h);
        if (eat) { score += 10; api.setScore(score); speed = Math.max(70, speed - 3); placeFood(); }
        else snake.pop();
        draw();
      }
      function loop() {
        if (!running || paused) return;
        step();
        if (running) timer = setTimeout(loop, speed);
      }
      function die() {
        running = false; dead = true; draw();
        setTimeout(() => api.end(score, { length: snake.length }), 450);
      }
      function setPaused(v) {
        if (!running) return;
        paused = v; clearTimeout(timer);
        if (!paused) timer = setTimeout(loop, speed);
        draw();
      }

      function rr(x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
        ctx.fill();
      }
      function draw() {
        ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.fillStyle = 'rgba(140,85,217,0.07)';
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if ((x + y) % 2) ctx.fillRect(x * C, y * C, C, C);
        // food
        const fx = food.x * C + C / 2, fy = food.y * C + C / 2;
        ctx.fillStyle = 'rgba(255,63,145,0.22)'; ctx.beginPath(); ctx.arc(fx, fy, C * 0.62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FF3F91'; ctx.beginPath(); ctx.arc(fx, fy, C * 0.34, 0, Math.PI * 2); ctx.fill();
        // snake
        snake.forEach((s, i) => {
          const t = i / Math.max(1, snake.length - 1);
          ctx.fillStyle = i === 0 ? (dead ? '#FF5A6E' : '#5ff0e9') : `rgba(40,199,193,${1 - t * 0.55})`;
          rr(s.x * C + 2, s.y * C + 2, C - 4, C - 4, 6);
        });
        // eyes
        const h = snake[0];
        ctx.fillStyle = '#100D19';
        const ex = dir.y !== 0 ? [6, C - 9] : [C / 2 + dir.x * 4 - 1.5, C / 2 + dir.x * 4 - 1.5];
        const ey = dir.x !== 0 ? [6, C - 9] : [C / 2 + dir.y * 4 - 1.5, C / 2 + dir.y * 4 - 1.5];
        ctx.fillRect(h.x * C + ex[0], h.y * C + ey[0], 3, 3);
        ctx.fillRect(h.x * C + ex[1], h.y * C + ey[1], 3, 3);
        if (paused) {
          ctx.fillStyle = 'rgba(16,13,25,0.72)'; ctx.fillRect(0, 0, SIZE, SIZE);
          ctx.fillStyle = '#F5EFFF'; ctx.font = '700 22px Unbounded, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('PAUSED', SIZE / 2, SIZE / 2); ctx.font = '500 13px Manrope, sans-serif';
          ctx.fillText('Press Space or tap the board', SIZE / 2, SIZE / 2 + 26);
        }
      }

      const KEYMAP = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
      function onKey(e) {
        const k = KEYMAP[e.code];
        if (k && running) { e.preventDefault(); if (paused) setPaused(false); turn(k); }
        else if (e.code === 'Space' && running) { e.preventDefault(); setPaused(!paused); }
      }
      let t0 = null;
      function onTouchStart(e) { const t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; }
      function onTouchEnd(e) {
        if (!t0 || !running) return;
        const t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) { if (paused) setPaused(false); return; }
        if (paused) setPaused(false);
        turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up');
      }
      function onClickBoard() { if (paused) setPaused(false); }
      function onVis() { if (document.hidden && running && !paused) setPaused(true); }
      function onPad(e) {
        const b = e.target.closest('[data-d]'); if (!b || !running) return;
        if (paused) setPaused(false);
        turn(b.dataset.d);
      }

      document.addEventListener('keydown', onKey);
      document.addEventListener('visibilitychange', onVis);
      cv.addEventListener('touchstart', onTouchStart, { passive: true });
      cv.addEventListener('touchend', onTouchEnd);
      cv.addEventListener('click', onClickBoard);
      stage.querySelector('.dpad').addEventListener('click', onPad);
      reset();

      return {
        start() { reset(); running = true; timer = setTimeout(loop, speed); },
        destroy() {
          running = false; clearTimeout(timer);
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('visibilitychange', onVis);
        },
      };
    },
  };
})();
