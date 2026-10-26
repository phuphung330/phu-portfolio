/** Decorative ASCII torus. No personal data, remote resources or WebGL required. */
export function createOrbit(canvas, hero) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { setEnabled() {}, destroy() {} };
  const columns = 68, rows = 44, ramp = ' .,:;+=xX#%@';
  let enabled = true, visible = true, frame = 0, last = 0, time = 0;
  let pointerX = 0, pointerY = 0;
  const draw = () => {
    const width = 544, height = 440;
    canvas.width = width; canvas.height = height;
    ctx.clearRect(0, 0, width, height);
    const depths = new Float32Array(columns * rows).fill(-100);
    const glyphs = new Uint8Array(columns * rows);
    const spin = time * .28 + pointerX * .3, tilt = .78 + pointerY * .22;
    const ca = Math.cos(tilt), sa = Math.sin(tilt), cb = Math.cos(spin), sb = Math.sin(spin);
    for (let u = 0; u < Math.PI * 2; u += .065) {
      const cu = Math.cos(u), su = Math.sin(u);
      for (let v = 0; v < Math.PI * 2; v += .09) {
        const cv = Math.cos(v), sv = Math.sin(v);
        const r = 1.27 + .58 * cv;
        const x = r * cu, y = r * su, z = .58 * sv;
        const ry = y * ca - z * sa, rz = y * sa + z * ca;
        const rx = x * cb - ry * sb, yy = x * sb + ry * cb;
        const scale = 1 / (4.5 - rz);
        const col = Math.round(columns / 2 + rx * scale * 65);
        const row = Math.round(rows / 2 + yy * scale * 43);
        if (col < 0 || col >= columns || row < 0 || row >= rows) continue;
        const index = col + row * columns;
        if (rz > depths[index]) {
          depths[index] = rz;
          const light = .35 + .4 * (cv * cu * .6 - (cv * su * ca - sv * sa) * .5 + (cv * su * sa + sv * ca) * .8);
          glyphs[index] = Math.max(1, Math.min(ramp.length - 1, Math.floor((light + .25) * ramp.length)));
        }
      }
    }
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let row = 0; row < rows; row++) for (let col = 0; col < columns; col++) {
      const index = col + row * columns;
      if (!glyphs[index]) continue;
      ctx.fillStyle = depths[index] > .45 ? '#f2ff93' : depths[index] > -.15 ? '#e2e3ff' : '#9696f4';
      ctx.fillText(ramp[glyphs[index]], col * 8, row * 10);
    }
    ctx.font = '19px "IBM Plex Mono", monospace'; ctx.fillStyle = '#efff83';
    for (let i = 0; i < 3; i++) {
      const angle = time * .22 + i * Math.PI * 2 / 3;
      ctx.fillText(i === 0 ? '+' : i === 1 ? '*' : '·', width / 2 + Math.cos(angle) * 238, height / 2 + Math.sin(angle) * 195);
    }
  };
  const tick = (now) => {
    if (!enabled || !visible || document.hidden) { frame = 0; return; }
    if (now - last > 50) { time += .05; last = now; draw(); }
    frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (enabled && visible && !document.hidden) frame = requestAnimationFrame(tick);
    else if (!enabled) draw();
  };
  const move = (event) => {
    const box = hero.getBoundingClientRect();
    pointerX = (event.clientX - box.left) / box.width - .5;
    pointerY = (event.clientY - box.top) / box.height - .5;
  };
  const visibility = () => sync();
  const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
  observer.observe(hero); hero.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('visibilitychange', visibility); draw(); sync();
  return {
    setEnabled(value) { enabled = value; sync(); },
    destroy() { enabled = false; sync(); observer.disconnect(); hero.removeEventListener('pointermove', move); document.removeEventListener('visibilitychange', visibility); }
  };
}
