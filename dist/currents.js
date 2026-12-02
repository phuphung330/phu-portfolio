/**
 * Subtle dotted flow-field echo for the Contact footer, inspired by ascii-reveal's Currents.
 * Demand-aware: stops ticking whenever off-screen, tab-hidden, reduced-motion, or disabled.
 * Keeps a calm visual zone behind the headline and links so text contrast stays clean.
 */
export function createCurrents(canvas, stage) {
  if (!canvas || !stage) {
    return { setEnabled() {}, burst() {}, destroy() {} };
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { setEnabled() {}, burst() {}, destroy() {} };
  }

  let enabled = true;
  let inView = false;
  let destroyed = false;
  let raf = 0;
  let lastTime = 0;
  let time = 0;
  let width = 1;
  let height = 1;
  let lines = [];
  let runners = [];
  let nextRunnerAt = 1.4;
  let resizeTimer = 0;
  const ptr = { x: -1e4, y: -1e4, active: false };

  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const smooth = t => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = smooth(x - xi);
    const yf = smooth(y - yi);
    const a = hash(xi, yi);
    const b = hash(xi + 1, yi);
    const c = hash(xi, yi + 1);
    const d = hash(xi + 1, yi + 1);
    return (a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf) * 2 - 1;
  };

  function build() {
    const r = stage.getBoundingClientRect();
    width = Math.max(1, Math.round(r.width));
    height = Math.max(1, Math.round(r.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.max(10, Math.min(26, Math.round(width / 58)));
    lines = Array.from({ length: count }, (_, i) => ({
      x0: (i + 0.5) / count,
      phase: (i * 1.73) % 10,
      speed: 0.75 + (i % 5) * 0.12
    }));
    runners = [];
  }

  function lineX(line, y) {
    const u = line.x0 * 2.2;
    const v = (y / height) * 0.85;
    let x = line.x0 * width + noise(u + time * 0.03, v - time * 0.05) * width * 0.045;
    if (ptr.active) {
      const dx = x - ptr.x;
      const dy = (y - ptr.y) * 0.8;
      const d2 = dx * dx + dy * dy;
      if (d2 < 14000) {
        x += (dx >= 0 ? 1 : -1) * Math.exp(-d2 / 5200) * 18;
      }
    }
    return x;
  }

  function calmWeight(x, y) {
    // Keep center headline & links uncluttered.
    const nx = (x - width * 0.44) / Math.max(width * 0.38, 220);
    const ny = (y - height * 0.45) / Math.max(height * 0.34, 160);
    const dist = Math.hypot(nx, ny);
    return Math.min(1, Math.max(0.18, (dist - 0.55) / 0.65));
  }

  function spawnRunner(volley = false) {
    if (!lines.length || runners.length > 18) return;
    const line = lines[Math.floor(Math.random() * lines.length)];
    runners.push({
      line,
      y: volley ? height * (0.12 + Math.random() * 0.45) : -20,
      speed: 220 + Math.random() * 160,
      length: 54 + Math.random() * 44
    });
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    if (!width || !height) return;

    const stepY = 14;
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      const offset = (time * 18 * line.speed) % stepY;
      for (let y = offset; y < height; y += stepY) {
        const x = lineX(line, y);
        const alpha = 0.22 * calmWeight(x, y);
        ctx.fillStyle = `rgba(245, 243, 235, ${alpha.toFixed(3)})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }

    for (const r of runners) {
      for (let s = 0; s < r.length; s += 6) {
        const y = r.y - s;
        if (y < 0 || y > height) continue;
        const x = lineX(r.line, y);
        const tail = 1 - s / r.length;
        const alpha = (0.75 * tail * tail) * calmWeight(x, y);
        ctx.fillStyle = `rgba(239, 255, 131, ${alpha.toFixed(3)})`;
        ctx.fillRect(x - 0.5, y, 2.5, 2.5);
      }
    }
  }

  function step(dt) {
    time += dt;
    nextRunnerAt -= dt;
    if (nextRunnerAt <= 0) {
      spawnRunner(false);
      nextRunnerAt = 2.4 + Math.random() * 2.2;
    }
    for (let i = runners.length - 1; i >= 0; i--) {
      runners[i].y += runners[i].speed * dt;
      if (runners[i].y - runners[i].length > height + 10) {
        runners.splice(i, 1);
      }
    }
  }

  function tick(now) {
    raf = 0;
    if (destroyed || !enabled || !inView || document.hidden) return;
    const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
    lastTime = now;
    step(dt);
    draw();
    raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (destroyed) return;
    if (enabled && inView && !document.hidden) {
      lastTime = 0;
      raf = requestAnimationFrame(tick);
    } else {
      runners = [];
      draw();
    }
  }

  const onPointerMove = e => {
    if (!enabled || e.pointerType === 'touch') return;
    const r = stage.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    ptr.active = true;
  };
  const onPointerLeave = () => { ptr.active = false; };
  const onTriggerOver = e => {
    if (!enabled) return;
    if (e.target.closest?.('[data-currents-trigger]')) {
      spawnRunner(true);
      spawnRunner(true);
    }
  };
  const onVisibility = () => sync();

  const io = new IntersectionObserver(entries => {
    inView = entries.some(entry => entry.isIntersecting);
    sync();
  }, { rootMargin: '120px 0px' });
  io.observe(stage);

  const ro = new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      build();
      draw();
    }, 90);
  });
  ro.observe(stage);

  stage.addEventListener('pointermove', onPointerMove, { passive: true });
  stage.addEventListener('pointerleave', onPointerLeave);
  stage.addEventListener('pointerover', onTriggerOver);
  document.addEventListener('visibilitychange', onVisibility);

  build();
  draw();

  return {
    setEnabled(value) {
      enabled = Boolean(value);
      sync();
    },
    burst(count = 4) {
      if (!enabled) return;
      for (let i = 0; i < count; i++) spawnRunner(true);
    },
    destroy() {
      destroyed = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('pointerover', onTriggerOver);
      document.removeEventListener('visibilitychange', onVisibility);
    }
  };
}
