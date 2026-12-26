/* Engineering case studies: metrics, filters, cards and the detail drawer.
   Content lives in js/data/engineeringStories.js. Uses $ and still from js/main.js. */
{
  const drawer = $('story'), body = $('storybody'), grid = $('cards');
  let category = '', shown = engineeringStories, at = 0, closing = 0;

  /* small helpers: text is always set as text, never as markup */
  const el = (tag, cls, ...kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    n.append(...kids);
    return n;
  };
  const withArrow = text => {               // "A → B" is read out as "A to B"
    const [a, b] = text.split(' → ');
    if (!b) return [text];
    const arrow = el('span', 'arrow', ' → '); arrow.setAttribute('aria-hidden', 'true');
    return [a, arrow, el('span', 'vh', ' to '), b];
  };
  const withBold = text => text.split('**').map((t, i) => i % 2 ? el('strong', '', t) : t);
  const list = (tag, cls, items, make) => el(tag, cls, ...items.map(t => el('li', '', ...make(t))));
  const badges = s => el('p', 'badges', el('span', 'metric', ...withArrow(s.metricBadge)), el('span', 'state', s.secondaryBadge));
  const tags = s => { const l = list('ul', 'tags', s.techStack, t => [t]); l.setAttribute('aria-label', 'Tech stack'); return l; };

  /* metrics bar */
  $('metrics').append(...impactMetrics.map(m =>
    el('li', '', el('b', '', m.value), el('span', '', m.label), el('strong', '', ...withArrow(m.detail)))));

  /* cards */
  function card(s) {
    const open = el('button', 'read', 'Read War Story ');
    const arrow = el('span', '', '→'); arrow.setAttribute('aria-hidden', 'true');
    open.append(arrow);
    open.setAttribute('aria-label', 'Read War Story: ' + s.title);
    open.setAttribute('aria-haspopup', 'dialog');
    open.onclick = () => show(s);
    const c = el('li', 'card', el('p', 'cat', s.category), el('h3', '', s.title), badges(s), el('p', 'brief', s.shortSummary), tags(s), open);
    c.dataset.id = s.id;
    return c;
  }

  function draw() {
    shown = engineeringStories.filter(s => !category || s.category === category);
    const cards = shown.map(card);
    // A featured card fills a row. So does a last card that would sit alone.
    let cell = 0;
    shown.forEach((s, i) => {
      const wide = s.featured || (i === shown.length - 1 && cell % 2 === 0);
      cards[i].classList.toggle('wide', wide);
      cell += wide ? 2 : 1;
    });
    grid.replaceChildren(...cards);
    $('storycount').textContent = shown.length + (shown.length === 1 ? ' story' : ' stories');
  }

  const filters = $('storyfilters');
  const chips = ['', ...storyCategories].map(c => {
    const b = el('button', 'chip', c || 'All');
    b.onclick = () => {
      category = c;
      chips.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    };
    b.setAttribute('aria-pressed', String(!c));
    return b;
  });
  filters.prepend(...chips);
  draw();

  /* drawer */
  const setHash = h => { try { history.replaceState(null, '', h || location.pathname + location.search); } catch {} };

  function show(s) {
    clearTimeout(closing); closing = 0;
    drawer.classList.remove('leaving');
    if (!shown.includes(s)) chips[0].click();
    at = shown.indexOf(s);
    const title = el('h2', '', s.title); title.id = 'storytitle'; title.tabIndex = -1;
    const part = (name, content) => el('section', '', el('h3', '', name), content);
    body.replaceChildren(
      el('p', 'cat', s.category), title,
      el('p', 'role', 'Role: ', el('strong', '', s.role)),
      badges(s),
      part('The context', el('p', '', s.context)),
      part('Engineering approach', list('ol', 'steps', s.approach, withBold)),
      part('Outcome and impact', list('ul', 'wins', s.impact, withBold)),
      el('section', 'takeaway', el('h3', '', 'Key takeaway'), el('p', '', s.takeaway)),
      tags(s));
    $('storyat').textContent = `${at + 1} of ${shown.length}`;
    $('storyprev').disabled = at === 0;
    $('storynext').disabled = at === shown.length - 1;
    if (!drawer.open) {
      // Keep the page from shifting when its scrollbar goes away.
      document.body.style.paddingRight = innerWidth - root.clientWidth + 'px';
      root.classList.add('locked');
      drawer.showModal();
    }
    body.scrollTop = 0;
    title.focus({ preventScroll: true });
    setHash('#story-' + s.id);
  }

  function hide() {
    if (!drawer.open || closing) return;
    drawer.classList.add('leaving');
    closing = setTimeout(() => drawer.close(), still.matches ? 0 : 200);
  }
  drawer.addEventListener('close', () => {
    clearTimeout(closing); closing = 0;
    drawer.classList.remove('leaving');
    root.classList.remove('locked');
    document.body.style.paddingRight = '';
    setHash('');
    // Return to the card for the story last read, which may not be the one first opened.
    grid.querySelector(`[data-id="${shown[at].id}"] .read`)?.focus();
  });
  drawer.addEventListener('cancel', e => { e.preventDefault(); hide(); });   // Escape
  // Only a press that starts on the backdrop closes, so selecting text does not.
  drawer.addEventListener('pointerdown', e => { if (e.target === drawer) hide(); });
  $('storyclose').onclick = hide;
  $('storyprev').onclick = () => show(shown[at - 1]);
  $('storynext').onclick = () => show(shown[at + 1]);

  // A link such as /#story-incremental-api-load opens that story.
  const fromLink = () => {
    const s = engineeringStories.find(x => '#story-' + x.id === location.hash);
    if (s) { $('stories').scrollIntoView({ behavior: 'instant' }); show(s); }
  };
  addEventListener('hashchange', fromLink);
  fromLink();
}
