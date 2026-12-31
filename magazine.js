{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const book = $('#book'), shift = $('#shift'), last = PAGES.length - 1;
  const here = i => SECTIONS.findLast(s => s.page <= i);
  const inner = (p, i) => `<div class="pg ${p.cls}"><div class="in">${p.html}</div>${i && i < last ? `<p class="foot"><b>${i}</b><span>${here(i).name}</span></p>` : ''}</div>`;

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

  const sync = () => {
    const i = flip.getCurrentPageIndex(), s = here(i + (single || !i ? 0 : 1));
    document.body.style.backgroundColor = s.stage;
    shift.style.transform = single ? '' : i === 0 ? 'translateX(-25%)' : i >= last ? 'translateX(25%)' : '';
    $('#count').textContent = i === 0 ? 'Cover' : i >= last ? 'Back cover' : single ? `${i} of ${last - 1}` : `${i}–${i + 1} of ${last - 1}`;
    $('#prev').disabled = i === 0; $('#next').disabled = i >= last;
    warm(i);
  };
  const go = i => {
    const from = flip.getCurrentPageIndex(); warm(i);
    if (Math.abs(from - i) < 2 && from !== i && single) flip.flip(i); else if (calm) flip.turnToPage(i); else flip.flip(i);
  };
  /* With click-to-flip off, the library ignores flipPrev() on single pages; allow it for this one call. */
  const back = () => { const set = flip.getSettings(); set.disableFlipByClick = false; flip.flipPrev('bottom'); set.disableFlipByClick = true; };
  flip.on('flip', () => { sync(); const s = SECTIONS.find(s => s.page === flip.getCurrentPageIndex() || (!single && s.page === flip.getCurrentPageIndex() + 1)); if (s) history.replaceState(null, '', '#' + s.id); });
  flip.on('changeOrientation', sync);
  addEventListener('resize', () => { single = fit(); flip.update(); sync(); });
  const byHash = () => { const s = SECTIONS.find(s => '#' + s.id === location.hash); if (s) { flip.turnToPage(s.page); sync(); } };
  addEventListener('hashchange', byHash);
  sync(); byHash();

  /* ---- single pages (phones): a swipe anywhere, even over a drawing, turns the page ----
     The library's own dragging is kept for spreads; here it would swallow quick swipes. */
  const stage = $('#stage'); let from = null, swiped = false;
  ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'mouseup'].forEach(n => stage.addEventListener(n, e => { if (single && !e.target.matches('input')) e.stopPropagation(); }, { capture: true, passive: true }));
  stage.style.touchAction = 'pinch-zoom';
  stage.addEventListener('pointerdown', e => { swiped = false; from = single && e.isPrimary && !e.target.matches('input') ? [e.clientX, e.clientY] : null; }, true);
  addEventListener('pointerup', e => {
    if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    swiped = true; if (dx < 0) flip.flipNext('bottom'); else back();
  });
  addEventListener('pointercancel', () => from = null);
  stage.addEventListener('click', e => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);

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
  const pull = $('#pull'), lay = $$('.lay', book);
  const drop = () => { const t = 1 - pull.value / 100; lay.forEach(l => l.style.transform = `translateY(${l.dataset.drop * t}%)`); const k = $('.stack', book); k.classList.toggle('shut', t > .12); k.style.transform = `translateY(${-30 * t}cqw) scale(${1 + .4 * t})`; };
  pull.oninput = drop; drop();

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.closest('[inert]')) return; const d = t.dataset;
    if ('go' in d) go(+d.go);
    else if (t.classList.contains('x')) t.closest('dialog').close();
    else if (t.id === 'prev') back(); else if (t.id === 'next') flip.flipNext('bottom');
    else if ('floor' in d) { const on = book.classList.toggle('ground'); t.textContent = on ? 'Show first floor' : 'Show ground floor'; t.setAttribute('aria-pressed', on); }
    else if (d.zoom) enlarge(d.zoom, $('img', t)?.alt || '');
  });
  /* Controls inside a page must not start a page turn. */
  $$('button,input', book).forEach(b => ['mousedown', 'touchstart'].forEach(n => b.addEventListener(n, e => e.stopPropagation(), { passive: true })));
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.target.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') flip.flipNext('bottom');
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') back();
    if (e.key === 'Home') go(0); if (e.key === 'End') go(last);
  });
}
