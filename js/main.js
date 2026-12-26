const $ = id => document.getElementById(id);
const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');

/* ---------- navigation, theme, copy ---------- */
{
  const menu = $('menu'), nav = $('nav');
  const open = on => { nav.classList.toggle('open', on); menu.setAttribute('aria-expanded', on); };
  menu.onclick = () => open(!nav.classList.contains('open'));
  nav.addEventListener('click', e => { if (e.target.closest('a')) open(false); });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('open')) { open(false); menu.focus(); }
  });

  $('theme').onclick = () => {
    const now = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    root.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch {}
  };

  // Underline the section being read.
  const links = [...nav.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver(seen => {
    for (const s of seen) {
      const a = links.find(l => l.hash === '#' + s.target.id);
      if (s.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    }
  }, { rootMargin: '-45% 0px -54%' });
  links.forEach(a => spy.observe(document.querySelector(a.hash)));

  $('copy').onclick = async () => {
    const mail = 'anshjainsdw@gmail.com';
    try { await navigator.clipboard.writeText(mail); $('said').textContent = 'Email address copied.'; }
    catch { $('said').textContent = 'Copying was blocked. The address is ' + mail; }
  };
}

/* ---------- the live pipeline ----------
   Rows are made up, but the checks are real: each row is tested for a missing
   ID, then for a repeat in the current batch, then its checksum is compared
   with what the target already holds. Only new or changed rows load. */
{
  const canvas = $('flow'), ctx = canvas.getContext('2d');
  const MISSING = 0, DUPLICATE = 1, SAME = 2, LOADED = 3;
  const COLORS = ['#ff8a75', '#a9b0f5', '#d9dcfa', '#ffd23f'];
  const CITIES = ['Indore', 'Pune', 'Delhi', 'Surat', 'Kochi', 'Jaipur', 'Nagpur', 'Bhopal'];
  const any = list => list[Math.floor(Math.random() * list.length)];

  const target = new Map();           // id -> checksum already loaded
  const current = new Map();          // id -> city in the source system
  let batch = [];                     // recent row keys, for finding repeats
  let last = null;
  const counts = [0, 0, 0, 0];

  const checksum = text => {          // FNV-1a
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  };

  for (let id = 1001; id < 1060; id++) {
    const city = any(CITIES);
    current.set(id, city);
    target.set(id, checksum(id + city));
  }

  function makeRow(messy) {
    const r = Math.random(), [missing, repeat] = messy ? [0.4, 0.25] : [0.14, 0.12];
    if (r < missing) return { id: null, city: any(CITIES) };
    if (r < missing + repeat && last) return { ...last };
    const id = any([...current.keys()]);
    if (Math.random() < 0.62) current.set(id, any(CITIES.filter(c => c !== current.get(id))));
    return last = { id, city: current.get(id) };
  }

  function check(row) {
    if (row.id === null) return MISSING;
    const sum = checksum(row.id + row.city), key = row.id + ':' + sum;
    if (batch.includes(key)) return DUPLICATE;
    batch = [...batch.slice(-11), key];
    if (target.get(row.id) === sum) return SAME;
    target.set(row.id, sum);
    return LOADED;
  }

  const show = () => counts.forEach((n, i) => { $('n' + i).textContent = n; });

  /* drawing */
  let W = 0, H = 0, bw, bh, cols, rows;
  const GAP = 4;
  let blocks = [];                    // {row, bin, x, y, vy, slot}
  const piles = [0, 0, 0, 0];         // next free slot in each bin
  const centre = bin => (bin + 0.5) * W / 4;
  const slotX = b => centre(b.bin) - (cols * (bw + GAP) - GAP) / 2 + (b.slot % cols) * (bw + GAP);
  const slotY = b => H - 8 - bh - Math.floor(b.slot / cols) * (bh + GAP);

  function claim(b) {                 // take a slot; a full pile drains by one line
    if (piles[b.bin] >= cols * rows) {
      piles[b.bin] -= cols;
      blocks = blocks.filter(o => o.bin !== b.bin || o.slot === null || (o.slot -= cols) >= 0);
    }
    b.slot = piles[b.bin]++;
  }

  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
    if (!w || (w === W && h === H)) return;
    const ratio = W ? w / W : 1;
    W = w; H = h;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const wide = w > 700;
    bw = wide ? 50 : 20; bh = wide ? 22 : 12;
    cols = Math.max(2, Math.min(5, Math.floor((w / 4 - 12) / (bw + GAP))));
    rows = Math.floor((h - 74) / (bh + GAP));
    const landed = blocks.filter(b => b.slot !== null);
    blocks = blocks.filter(b => b.slot === null);
    blocks.forEach(b => b.x *= ratio);
    piles.fill(0);
    for (const b of landed) { blocks.push(b); claim(b); b.x = slotX(b); b.y = slotY(b); }
    draw();
  }

  const BELT = 14;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, BELT + bh + 3, centre(3) + bw / 2, 2);
    ctx.fillStyle = '#ffffff40';
    for (let i = 0; i < 4; i++) ctx.fillRect(centre(i) - 1, BELT + bh + 5, 2, H - BELT - bh - 5);
    ctx.font = '600 13px Archivo, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const b of blocks) {
      ctx.fillStyle = b.slot === null ? '#ffffff' : COLORS[b.bin];
      ctx.beginPath(); ctx.roundRect(b.x, b.y, bw, bh, 3); ctx.fill();
      if (bw > 40) { ctx.fillStyle = '#15162f'; ctx.fillText(b.row.id ?? 'null', b.x + bw / 2, b.y + bh / 2 + 1); }
    }
  }

  function send(messy, instant) {
    const row = makeRow(messy), b = { row, bin: check(row), x: -bw, y: BELT, vy: 0, slot: null };
    blocks.push(b);
    if (instant) land(b, true);
  }
  function land(b, instant) {
    claim(b);
    b.x = instant ? slotX(b) : b.x;
    if (instant) b.y = slotY(b);
    counts[b.bin]++;
  }

  let queued = 0, wait = 0, before = 0, frame = 0, paused = false, visible = true;
  function tick(now) {
    const dt = Math.min((now - before) / 1000, 0.05); before = now;
    wait -= dt;
    if (wait <= 0) {
      send(queued > 0);
      if (queued) queued--;
      wait = queued ? (bw + 8) / (W / 4) : 0.42;
    }
    const speed = W / 4;
    for (const b of [...blocks]) {
      if (b.slot === null) {
        b.x += speed * dt;
        if (b.x + bw / 2 >= centre(b.bin)) land(b);
      } else {
        const y = slotY(b);
        b.x += (slotX(b) - b.x) * Math.min(1, dt * 9);
        if (b.y < y) { b.vy += 900 * dt; b.y = Math.min(y, b.y + b.vy * dt); } else { b.y = y; b.vy = 0; }
      }
    }
    show(); draw();
    frame = requestAnimationFrame(tick);
  }
  function run() {
    cancelAnimationFrame(frame); frame = 0;
    if (!paused && visible && !still.matches) { before = performance.now(); frame = requestAnimationFrame(tick); }
    $('pause').hidden = still.matches;
  }

  $('burst').onclick = () => {
    if (still.matches) { for (let i = 0; i < 25; i++) send(true, true); show(); draw(); return; }
    queued = Math.min(queued + 25, 100);
    if (paused) $('pause').click();
  };
  $('pause').onclick = () => {
    paused = !paused;
    $('pause').textContent = paused ? 'Play' : 'Pause';
    run();
  };

  layout();
  for (let i = 0; i < 44; i++) send(false, true);
  show(); draw();
  const size = new ResizeObserver(layout); size.observe(canvas);
  const seen = new IntersectionObserver(e => { visible = e.at(-1).isIntersecting; run(); }); seen.observe(canvas);
  still.addEventListener('change', run);
  document.fonts?.ready.then(draw);
}
