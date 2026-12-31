// 3D models you can turn right round: drag, swipe sideways, or use the buttons. Loaded when nearly on screen.
const MODELS = {
  he10b: ['excavator', 'createHE10B'], r06: ['r06', 'createR06'], r10eco: ['excavator', 'createR10Eco'], hb18e: ['excavator', 'createHB18E'], r10: ['excavator', 'createR10Kubota'], r13: ['excavator', 'createR13'],
  r480: ['turn-stock', 'createR480'], r420: ['r420', 'createR420'], titan504: ['turn-stock', 'createTitan504'], rockbucket: ['turn-stock', 'createRockBucket'], titan25: ['turn-stock', 'createTitan25'], dumper: ['dumper', 'createDumper'], generator: ['turn-stock', 'createGenerator'],
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('[data-spin]').forEach((box) => {
  const canvas = box.querySelector('canvas'), stage = box.querySelector('.turn'), bar = box.querySelector('.turn-bar'), play = bar.querySelector('[data-do=play]'), plus = bar.querySelector('[data-do=in]'), minus = bar.querySelector('[data-do=out]');
  const start = -32, now = { turn: start, tilt: 14, zoom: 1 }, goal = { ...now };
  const lamps = bar.querySelector('[data-do=lights]'); let dark = false;
  let rig, playing = !calm.matches, visible = false, raf = 0, last = 0, held = null;
  const limit = (v, a, b) => Math.min(b, Math.max(a, v));
  const label = () => { play.textContent = playing ? 'Stop turning' : 'Turn by itself'; };
  const zoomed = () => { plus.disabled = goal.zoom >= 1.9; minus.disabled = goal.zoom <= 1; };
  const tick = (time) => {
    const dt = Math.min(50, time - last) / 1000; last = time; raf = 0;
    if (playing && !held) goal.turn += 16 * dt;
    const k = calm.matches || held ? 1 : 1 - Math.exp(-dt * 9); let moving = false;
    for (const n in now) { const d = goal[n] - now[n]; if (Math.abs(d) > 0.002) { now[n] += d * k; moving = true; } }
    rig.view(now.turn, now.tilt, now.zoom);
    if (visible && (playing || moving || held)) raf = requestAnimationFrame(tick);
  };
  const run = () => { if (rig && visible && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stop = () => { if (playing) { playing = false; goal.turn = now.turn; label(); } };
  // dragging: sideways turns it, up and down tips it (mouse only, so a finger can still scroll the page)
  stage.addEventListener('pointerdown', (e) => { if (!rig || e.button || held) return; stop(); held = { id: e.pointerId, x: e.clientX, y: e.clientY }; stage.setPointerCapture(e.pointerId); stage.classList.add('held'); run(); });
  stage.addEventListener('pointermove', (e) => { if (held?.id !== e.pointerId) return; const per = 220 / stage.clientWidth; goal.turn += (e.clientX - held.x) * per; if (e.pointerType === 'mouse') goal.tilt = limit(goal.tilt + (e.clientY - held.y) * per * 0.5, 2, 62); held.x = e.clientX; held.y = e.clientY; });
  const drop = () => { held = null; stage.classList.remove('held'); };
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) stage.addEventListener(n, drop);
  bar.addEventListener('click', (e) => {
    const what = e.target.closest('button')?.dataset.do; if (!what || !rig) return;
    if (what === 'play') { playing = !playing; if (!playing) goal.turn = now.turn; label(); return run(); }
    if (what === 'lights') { dark = !dark; rig.lights(dark); box.classList.toggle('dark', dark); lamps.textContent = dark ? 'Lights off' : 'Lights on'; }
    if (what === 'left' || what === 'right') { stop(); goal.turn += what === 'left' ? -45 : 45; }
    if (what === 'in' || what === 'out') { goal.zoom = limit(goal.zoom + (what === 'in' ? 0.3 : -0.3), 1, 1.9); zoomed(); }
    run();
  });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(stage);
  const near = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    near.disconnect();
    try {
      await document.fonts.load('800 20px Archivo');
      const [file, make] = MODELS[box.dataset.spin];
      rig = await (await import(`./${file}.js`))[make](canvas); rig.view(now.turn, now.tilt, now.zoom);
      box.classList.add('live'); bar.hidden = false; lamps.hidden = !rig.lights || box.dataset.spin === 'generator'; // its dials aren’t lamps
      label(); zoomed(); run();
      addEventListener('resize', () => rig.view(now.turn, now.tilt, now.zoom));
    } catch (err) { console.warn('3D view not available, showing the picture instead.', err); }
  }, { rootMargin: '700px' });
  near.observe(box);
});
