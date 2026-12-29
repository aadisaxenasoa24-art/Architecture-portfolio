{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const book = $('#book'), shift = $('#shift'), last = PAGES.length - 1;
  const inner = (p, i) => `<div class="pg ${p.cls}">${p.html}${i && i < last && !/full|endpaper|titlepage|next|sheets|found/.test(p.cls) ? `<b class="folio ${i % 2 ? 'l' : 'r'}">${i}</b>` : ''}</div>`;

  book.innerHTML = PAGES.map((p, i) => `<section class="page ${i % 2 ? 'left' : 'right'}" aria-label="Page ${i}" ${i === 0 || i === last ? 'data-density="hard"' : ''}>${inner(p, i)}</section>`).join('');
  const pages = $$('.page', book);

  /* The stage is sized here; page type is set in cqw, so a page looks the same at any size. */
  const fit = () => {
    const w = innerWidth, h = innerHeight - 76, one = w < 720 || h < 440;
    const bw = one ? Math.min(w - 24, (h - 16) * .75) : Math.min(w * .95, (h - 28) * 1.5, 1560);
    shift.style.width = bw + 'px';
    return one;
  };
  let single = fit();
  const flip = new St.PageFlip(book, { width: 600, height: 800, size: 'stretch', minWidth: 341, maxWidth: 780, minHeight: 200, maxHeight: 1040, showCover: true, usePortrait: true, mobileScrollSupport: false, maxShadowOpacity: .35, flippingTime: calm ? 1 : 850, disableFlipByClick: true, drawShadow: true, autoSize: true });
  flip.loadFromHTML(pages);

  const loaded = new Set();
  const warm = i => { for (let k = Math.max(0, i - 3); k <= Math.min(last, i + 5); k++) if (!loaded.has(k)) { loaded.add(k); for (const m of PAGES[k].html.matchAll(/assets\/img\/[\w-]+\.webp/g)) new Image().src = m[0]; } };

  const here = i => SECTIONS.findLast(s => s.page <= i);
  const sync = () => {
    const i = flip.getCurrentPageIndex(), s = here(i + (single || !i ? 0 : 1));
    document.body.style.backgroundColor = s.stage;
    document.body.classList.toggle('dark', s.id === 'next');
    shift.style.transform = single ? '' : i === 0 ? 'translateX(-25%)' : i >= last ? 'translateX(25%)' : '';
    $('#count').textContent = i === 0 ? 'Cover' : i >= last ? 'Back cover' : single ? `${i} of ${last - 1}` : `${i}–${i + 1} of ${last - 1}`;
    $('#prev').disabled = i === 0; $('#next').disabled = i >= last;
    warm(i);
  };
  const go = i => {
    const from = flip.getCurrentPageIndex(); warm(i);
    if (Math.abs(from - i) < 2 && from !== i && single) flip.flip(i); else if (calm) flip.turnToPage(i); else flip.flip(i);
  };
  flip.on('flip', () => { sync(); const s = SECTIONS.find(s => s.page === flip.getCurrentPageIndex() || (!single && s.page === flip.getCurrentPageIndex() + 1)); if (s) history.replaceState(null, '', '#' + s.id); });
  flip.on('changeOrientation', sync);
  addEventListener('resize', () => { single = fit(); flip.update(); sync(); });
  const byHash = () => { const s = SECTIONS.find(s => '#' + s.id === location.hash); if (s) { flip.turnToPage(s.page); sync(); } };
  addEventListener('hashchange', byHash);
  sync(); byHash();

  /* ---- drawings, full screen ---- */
  const view = $('#view'), pic = $('img', view), pan = $('.pan', view);
  const enlarge = (n, alt) => { pic.src = src(n); pic.alt = alt; pan.className = 'pan'; $('p', view).textContent = alt; view.showModal(); };
  pic.onclick = e => {
    const r = pic.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (pan.classList.toggle('close-up')) { pan.scrollLeft = fx * pic.offsetWidth - pan.clientWidth / 2; pan.scrollTop = fy * pic.offsetHeight - pan.clientHeight / 2; }
  };

  /* ---- every page at once ---- */
  const sheet = $('#sheet'), thumbs = $('#thumbs');
  $('#all').onclick = () => {
    if (!thumbs.firstChild) {
      const spreads = [[0]]; for (let i = 1; i < last; i += 2) spreads.push([i, i + 1]); spreads.push([last]);
      thumbs.innerHTML = spreads.map(s => `<div class="th" data-page="${s[0]}" role="button" tabindex="0" aria-label="Go to page ${s[0]}"><div inert>${s.map(i => `<section class="mini ${i % 2 ? 'left' : 'right'}">${inner(PAGES[i], i).replace(/ id="\w+"/g, '')}</section>`).join('')}</div></div>`).join('');
    }
    sheet.showModal();
  };
  const jump = e => { const t = e.target.closest('.th'); if (t) { sheet.close(); go(+t.dataset.page); } };
  thumbs.onclick = jump; thumbs.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(e); } };

  /* ---- things to play with ---- */
  let room = 3;
  const setRoom = i => {
    room = (i + ROOMS.length) % ROOMS.length; const [n, t] = ROOMS[room];
    $$('[data-room]', book).forEach((b, k) => b.classList.toggle('on', k === room));
    $('[data-room-name]', book).textContent = t; const b = $('[data-room-pic]', book); b.dataset.zoom = 'rm-' + n; $('img', b).src = src('rm-' + n); $('img', b).alt = t;
  };
  setRoom(3);
  const pull = $('#pull'), lay = $$('.lay', book);
  const drop = () => { const t = 1 - pull.value / 100; lay.forEach(l => l.style.transform = `translateY(${l.dataset.drop * t}%)`); const k = $('.stack', book); k.classList.toggle('shut', t > .12); k.style.transform = `translateY(${-34 * t}cqw) scale(${1 + .45 * t})`; };
  pull.oninput = drop; drop();

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.closest('[inert]')) return; const d = t.dataset;
    if ('go' in d) go(+d.go);
    else if (t.classList.contains('x')) t.closest('dialog').close();
    else if (t.id === 'prev') flip.flipPrev('bottom'); else if (t.id === 'next') flip.flipNext('bottom');
    else if ('room' in d) { setRoom(+d.room); if (single) setTimeout(() => go(20), 180); }
    else if ('roomStep' in d) setRoom(room + +d.roomStep);
    else if ('floor' in d) { const on = book.classList.toggle('ground'); t.textContent = on ? 'Put it back' : 'Show ground floor'; t.setAttribute('aria-pressed', on); }
    else if ('louvre' in d) t.setAttribute('aria-pressed', t.classList.toggle('on'));
    else if (d.zoom) enlarge(d.zoom, $('img', t)?.alt || 'Long section');
  });
  /* Controls inside a page must not start a page turn. */
  $$('button,input', book).forEach(b => ['mousedown', 'touchstart'].forEach(n => b.addEventListener(n, e => e.stopPropagation(), { passive: true })));
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.target.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') flip.flipNext('bottom');
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') flip.flipPrev('bottom');
    if (e.key === 'Home') go(0); if (e.key === 'End') go(last);
  });
}
