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
    bw = wide ? 42 : 20; bh = wide ? 18 : 12;
    cols = Math.max(2, Math.min(6, Math.floor((w / 4 - 12) / (bw + GAP))));
    rows = Math.floor((h - 54) / (bh + GAP));
    const landed = blocks.filter(b => b.slot !== null);
    blocks = blocks.filter(b => b.slot === null);
    blocks.forEach(b => b.x *= ratio);
    piles.fill(0);
    for (const b of landed) { blocks.push(b); claim(b); b.x = slotX(b); b.y = slotY(b); }
    draw();
  }

  const BELT = 10;
  const wideRows = () => bw > 40;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, BELT + bh + 3, centre(3) + bw / 2, 2);
    ctx.fillStyle = '#ffffff40';
    for (let i = 0; i < 4; i++) ctx.fillRect(centre(i) - 1, BELT + bh + 5, 2, H - BELT - bh - 5);
    ctx.font = '600 12px Archivo, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const b of blocks) {
      ctx.fillStyle = b.slot === null ? '#ffffff' : COLORS[b.bin];
      ctx.beginPath(); ctx.roundRect(b.x, b.y, bw, bh, 3); ctx.fill();
      if (b.own) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.strokeRect(b.x - 3, b.y - 3, bw + 6, bh + 6); }
      if (wideRows()) { ctx.fillStyle = '#15162f'; ctx.fillText(b.row.id ?? 'null', b.x + bw / 2, b.y + bh / 2 + 1); }
    }
  }

  function send(messy, instant, own) {
    const row = own || makeRow(messy), was = target.has(row.id);
    const b = { own, was, row, bin: check(row), x: -bw, y: BELT, vy: 0, slot: null };
    blocks.push(b);
    if (instant) land(b, true);
  }
  function land(b, instant) {
    claim(b);
    b.x = instant ? slotX(b) : b.x;
    if (instant) b.y = slotY(b);
    counts[b.bin]++;
    if (b.own) $('verdict').textContent = explain(b);
  }

  const explain = ({ row, bin, was }) => [
    'Rejected. A row without an ID cannot be matched to a customer.',
    `Dropped as a duplicate. ${row.id}, ${row.city} already arrived in this batch.`,
    `Skipped. Customer ${row.id} is already stored with ${row.city}, so nothing changed.`,
    was ? `Loaded. Customer ${row.id} now has the city ${row.city}.` : `Loaded. ${row.id} is a new customer.`
  ][bin];

  $('own').onsubmit = e => {
    e.preventDefault();
    const digits = $('ownid').value.replace(/\D/g, '');
    const city = $('owncity').value.trim() || 'no city';
    const row = { id: digits ? Number(digits) : null, city };
    if (row.id !== null) current.set(row.id, city);
    $('verdict').textContent = 'Your row is on the belt.';
    send(false, still.matches, row);
    wait = Math.max(wait, 0.42);
    show(); draw();
    if (paused) $('pause').click();
  };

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

/* ---------- client projects: filters and data flows ---------- */
{
  const jobs = [...document.querySelectorAll('.job')];
  const chips = [...document.querySelectorAll('.filters [data-client]')];
  let client = '', tech = '';

  function filter() {
    let shown = 0;
    for (const j of jobs) {
      const ok = (!client || j.dataset.client === client) && (!tech || j.dataset.tech.split('|').includes(tech));
      j.hidden = !ok; if (ok) shown++;
    }
    chips.forEach(c => c.setAttribute('aria-pressed', c.dataset.client === client));
    $('techoff').hidden = !tech;
    $('techoff').textContent = 'Uses ' + tech + ' (clear)';
    $('count').textContent = shown ? shown + (shown === 1 ? ' project' : ' projects') : 'No projects match both filters';
  }
  chips.forEach(c => c.onclick = () => { client = c.dataset.client; filter(); });
  $('techoff').onclick = () => { tech = ''; filter(); chips[0].focus(); };
  document.querySelectorAll('.skill').forEach(b => b.onclick = () => {
    tech = b.dataset.tech; client = ''; filter();
    $('work').scrollIntoView(); $('techoff').focus({ preventScroll: true });
  });
  filter();

  for (const job of jobs) {
    const flow = job.querySelector('.flow'), steps = [...flow.children];
    let timer = 0;
    const say = document.createElement('div'); say.className = 'say';
    const text = document.createElement('p');
    const again = document.createElement('button'); again.className = 'chip'; again.textContent = 'Play again';
    say.append(text, again);
    const wrap = document.createElement('div'); flow.replaceWith(wrap); wrap.append(flow, say);

    const pick = i => {
      steps.forEach((s, n) => s.firstChild.setAttribute('aria-pressed', n === i));
      text.textContent = steps[i].querySelector('p').textContent;
    };
    steps.forEach((s, i) => {
      const b = document.createElement('button'); b.className = 'stop';
      b.textContent = s.querySelector('b').textContent;
      s.querySelector('b').replaceWith(b);
      while (s.firstChild !== b) s.firstChild.remove();
      b.onclick = () => { stop(); pick(i); };
    });
    flow.classList.add('live');

    const stop = () => { clearTimeout(timer); steps.forEach(s => s.classList.remove('pass')); };
    function play() {
      stop(); pick(0);
      if (still.matches) return;
      const next = i => {
        if (i >= steps.length) return;
        timer = setTimeout(() => {
          steps[i - 1].classList.add('pass');
          timer = setTimeout(() => { steps[i - 1].classList.remove('pass'); pick(i); next(i + 1); }, 550);
        }, 1900);
      };
      next(1);
    }
    again.onclick = play;
    job.addEventListener('toggle', () => {
      if (!job.open) return stop();
      for (const o of jobs) if (o !== job) o.open = false;
      play();
    });
    pick(0);
  }

  // The first project is open at load: start it when it comes into view.
  const first = new IntersectionObserver(e => {
    if (!e.at(-1).isIntersecting) return;
    first.disconnect(); if (jobs[0].open) jobs[0].querySelector('.say .chip').click();
  }, { threshold: 0.6 });
  first.observe(jobs[0]);
}

/* ---------- dashboard pages ---------- */
{
  const shots = $('shots'), tabs = [...document.querySelectorAll('.pages .chip')];
  tabs.forEach((t, i) => t.onclick = () => shots.scrollTo({ left: shots.children[i].offsetLeft - shots.children[0].offsetLeft, behavior: still.matches ? 'auto' : 'smooth' }));
  shots.addEventListener('scroll', () => {
    const at = Math.round(shots.scrollLeft / shots.clientWidth);
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', i === at));
  }, { passive: true });
}
