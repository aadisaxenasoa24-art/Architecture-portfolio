{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const book = $('#book'), shift = $('#shift'), last = PAGES.length - 1;
  const here = i => SECTIONS.findLast(s => s.page <= i);
  const inner = (p, i) => `<div class="pg ${p.cls}"><div class="in">${p.html}</div>${i && i < last ? `<p class="foot"><b>${i}</b><span>${here(i).name}</span></p>` : ''}</div>`;

  book.innerHTML = PAGES.map((p, i) => `<section class="page ${i % 2 ? 'left' : 'right'}" aria-label="Page ${i}" ${i === 0 || i === last ? 'data-density="hard"' : ''}>${inner(p, i)}</section>`).join('');
  const pages = $$('.page', book);

  /* The stage is sized here; page type is set in cqw, so a page looks the same at any size. */
  let limit;
  const fit = () => {
    const w = innerWidth, h = innerHeight - $('nav').offsetHeight - 12, one = w / innerHeight < 1;
    const bw = one ? Math.min(w - 24, (h - 16) * .75) : Math.min(w * .95, (h - 28) * 1.5, 1560);
    shift.style.width = bw + 'px';
    limit = bw * (one ? .7 : .3);   // tells the library whether one page or two fit
    return one;
  };
  let single = fit();
  const flip = new St.PageFlip(book, { width: 600, height: 800, size: 'stretch', minWidth: limit, maxWidth: 1000, minHeight: 100, maxHeight: 1400, showCover: true, usePortrait: true, mobileScrollSupport: false, maxShadowOpacity: .35, flippingTime: calm ? 1 : 850, disableFlipByClick: true, drawShadow: true, autoSize: true });
  book.style.minWidth = book.style.minHeight = 0;
  flip.loadFromHTML(pages);

  const loaded = new Set();
  const warm = i => { for (let k = Math.max(0, i - 3); k <= Math.min(last, i + 5); k++) if (!loaded.has(k)) { loaded.add(k); for (const m of PAGES[k].html.matchAll(/assets\/img\/[\w-]+\.webp/g)) new Image().src = m[0]; } };

  $('#tabs').innerHTML = SECTIONS.filter(s => s.tab).map(s => `<button class="tab ${s.id === 'contents' ? 'keep' : ''}" data-go="${s.page}">${s.name}</button>`).join('');
  let lit = true, reveal = () => {};
  const sync = () => {
    const i = flip.getCurrentPageIndex(), s = here(i + (single || !i ? 0 : 1));
    document.body.style.backgroundColor = s.stage;
    shift.style.transform = single ? '' : i === 0 ? 'translateX(-25%)' : i >= last ? 'translateX(25%)' : '';
    $('#count').textContent = i === 0 ? 'Cover' : i >= last ? 'Back cover' : single ? `${i} of ${last - 1}` : `${i}–${i + 1} of ${last - 1}`;
    $$('.tab').forEach(t => t.classList.toggle('at', t.dataset.go == s.page));
    lit = i === 0; reveal(i);
    $('#prev').disabled = i === 0; $('#next').disabled = i >= last;
    warm(i);
  };
  const go = i => {
    const from = flip.getCurrentPageIndex(); warm(i);
    if (from === i) return;
    if (single) { if (i === from + 1) flip.flipNext('bottom'); else if (i === from - 1) back(); else { flip.turnToPage(i); sync(); } }   // the library misses its mark on long jumps between single pages
    else if (calm) flip.turnToPage(i); else flip.flip(i);
  };
  /* With click-to-flip off, the library ignores flipPrev() on single pages; allow it for this one call. */
  const back = () => { const set = flip.getSettings(); set.disableFlipByClick = false; flip.flipPrev('bottom'); set.disableFlipByClick = true; };
  flip.on('flip', () => { sync(); const s = SECTIONS.find(s => s.page === flip.getCurrentPageIndex() || (!single && s.page === flip.getCurrentPageIndex() + 1)); if (s) history.replaceState(null, '', '#' + s.id); });
  flip.on('changeOrientation', sync);
  addEventListener('resize', () => { single = fit(); flip.getSettings().minWidth = limit; flip.update(); sync(); });
  const byHash = () => { const s = SECTIONS.find(s => '#' + s.id === location.hash); if (s) { flip.turnToPage(s.page); sync(); } };
  addEventListener('hashchange', byHash);
  sync(); byHash();

  /* ---- single pages (phones): a swipe anywhere, even over a drawing, turns the page ----
     The library's own dragging is kept for spreads; here it would swallow quick swipes. */
  const stage = $('#stage'); let from = null, swiped = false;
  ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'mouseup'].forEach(n => stage.addEventListener(n, e => { if (single || e.target.matches('input')) e.stopPropagation(); }, { capture: true, passive: true }));
  stage.style.touchAction = 'none';
  stage.addEventListener('pointerdown', e => { swiped = false; from = single && e.isPrimary && !e.target.matches('input') ? [e.clientX, e.clientY] : null; }, true);
  addEventListener('pointerup', e => {
    if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    swiped = true; if (dx < 0) flip.flipNext('bottom'); else back();
  });
  addEventListener('pointercancel', () => from = null);
  stage.addEventListener('click', e => { if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); } }, true);

  /* ---- zoom: any drawing, or the open pages. Pinch, scroll, double-tap or the buttons; drag to move ---- */
  const view = $('#view'), pan = $('.pan', view), cargo = $('.cargo', view), ptr = new Map();
  let at = { x: 0, y: 0, s: 1 }, size = [1, 1], gap, moved, tapped = 0;
  const place = (soft) => {
    const W = pan.clientWidth, H = pan.clientHeight, w = size[0] * at.s, h = size[1] * at.s;
    at.x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, at.x)); at.y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, at.y));
    cargo.style.transition = soft && !calm ? 'transform .25s' : ''; cargo.style.transform = `translate(${at.x}px,${at.y}px) scale(${at.s})`;
  };
  const zoomBy = (k, x = pan.clientWidth / 2, y = pan.clientHeight / 2, soft) => { const s = Math.min(9, Math.max(1, at.s * k)); k = s / at.s; at = { x: x - (x - at.x) * k, y: y - (y - at.y) * k, s }; place(soft); };
  const show = (html, r, label, s = 1, fx = .5, fy = .5) => {
    cargo.innerHTML = html; $('#view>p').textContent = label; ptr.clear(); if (!view.open) view.showModal();
    const W = pan.clientWidth, H = pan.clientHeight, w = Math.min(W - 16, (H - 16) * r); size = [w, w / r];
    cargo.style.width = size[0] + 'px'; cargo.style.height = size[1] + 'px';
    at = { s, x: W / 2 - w * s * fx, y: H / 2 - w / r * s * fy }; place();
  };
  const enlarge = (n, alt) => show(`<img src="${src(n)}" alt="${alt}" draggable="false">`, ratio(n), alt);
  let copies = 0;   // a page as it is now: lights on, layers settled; drawing references are renamed so they stay unique
  const copy = i => { const k = 'c' + ++copies + '-'; return $('.pg', pages[i]).outerHTML.replace(/ id="(?!glow-|clip-)[\w-]+"/g, '').replace(/id="(glow|clip)-/g, `id="${k}$1-`).replace(/url\((&quot;)?#/g, `url($1#${k}`); };
  const pageHtml = i => `<section class="mini ${i % 2 ? 'left' : 'right'}" inert>${copy(i)}</section>`;
  const closer = (s = 1.8, fx, fy) => {
    const i = flip.getCurrentPageIndex(), two = !single && i && i < last;
    show((two ? [i, i + 1] : [i]).map(pageHtml).join(''), two ? 1.5 : .75, two ? `Pages ${i} and ${i + 1}` : i && i < last ? `Page ${i}` : 'Cover', s, fx, fy);
    if (!two) $('.mini', cargo).style.width = '100%';
    $$('img', cargo).forEach(m => m.loading = 'eager');
  };
  $('#look').onclick = () => closer(1.8, single ? .5 : .25, .3);
  $$('[data-by]', view).forEach(b => b.onclick = () => { if (+b.dataset.by) zoomBy(+b.dataset.by, undefined, undefined, true); else { at.s = 1; place(true); } });
  pan.addEventListener('wheel', e => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, { passive: false });
  pan.addEventListener('pointerdown', e => { ptr.set(e.pointerId, [e.clientX, e.clientY]); pan.setPointerCapture(e.pointerId); gap = 0; if (ptr.size === 1) moved = 0; });
  pan.addEventListener('pointermove', e => {
    const was = ptr.get(e.pointerId); if (!was) return; const now = [e.clientX, e.clientY];
    ptr.set(e.pointerId, now); moved += Math.hypot(now[0] - was[0], now[1] - was[1]);
    if (ptr.size === 1) { at.x += now[0] - was[0]; at.y += now[1] - was[1]; place(); }
    else { const [a, b] = [...ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) zoomBy(d / gap, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); gap = d; }
  });
  const lift = e => {
    if (!ptr.delete(e.pointerId)) return; gap = 0;
    if (e.type === 'pointerup' && !ptr.size && moved < 8) { if (e.timeStamp - tapped < 350) { if (at.s > 1.05) { at.s = 1; place(true); } else zoomBy(2.6, e.clientX, e.clientY, true); tapped = 0; } else tapped = e.timeStamp; }
  };
  pan.addEventListener('pointerup', lift); pan.addEventListener('pointercancel', lift);
  view.addEventListener('keydown', e => { const k = { '+': 1.5, '=': 1.5, '-': 1 / 1.5 }[e.key]; if (k) zoomBy(k, undefined, undefined, true); });
  /* pinching, double-clicking or ctrl-scrolling the magazine itself opens the same view, at that spot */
  const spot = (x, y) => { const r = book.getBoundingClientRect(), i = flip.getCurrentPageIndex(), half = !single && (i === 0 || i >= last); let fx = (x - r.left) / r.width; if (half) fx = i ? fx * 2 : fx * 2 - 1; const c = v => Math.min(1, Math.max(0, v)); closer(2.2, c(fx), c((y - r.top) / r.height)); };
  $('#stage').addEventListener('dblclick', e => { if (!e.target.closest('button,input,polygon,a')) spot(e.clientX, e.clientY); });
  $('#stage').addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); if (e.deltaY < 0 && !view.open) spot(e.clientX, e.clientY); } }, { passive: false });
  $('#stage').addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); from = null; const [a, b] = e.touches; spot((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); } }, { passive: false, capture: true });

  /* ---- every page at once ---- */
  const sheet = $('#sheet'), thumbs = $('#thumbs');
  $('#all').onclick = () => {
    {
      const spreads = [[0]]; for (let i = 1; i < last; i += 2) spreads.push([i, i + 1]); spreads.push([last]);
      thumbs.innerHTML = spreads.map(s => `<div class="th" data-page="${s[0]}" role="button" tabindex="0" aria-label="Go to page ${s[0]}"><div inert>${s.map(i => `<section class="mini ${i % 2 ? 'left' : 'right'}">${copy(i)}</section>`).join('')}</div></div>`).join('');
    }
    sheet.showModal();
  };
  const jump = e => { const t = e.target.closest('.th'); if (t) { sheet.close(); go(+t.dataset.page); } };
  thumbs.onclick = jump; thumbs.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(e); } };

  /* ---- things to play with ---- */
const pull = $('input.pull', book), rest = pull.closest('.pg'), lay = $$('.lay', rest);
  const sink = () => { const t = 1 - pull.value / 100; lay.forEach(l => l.style.transform = `translateY(${l.dataset.drop * t}%)`); const k = $('.stack', rest); k.classList.toggle('shut', t > .12); k.style.transform = `translateY(${-30 * t}cqw) scale(${1 + .4 * t})`; };
  pull.oninput = sink; sink();

  /* the internship floor: walls, glazing, cabinets and furniture fall onto the base in turn, then become the finished drawing */
  const drop = $('#drop'), build = drop.closest('.pg'), pile = $('.stack', build), whole = $('.whole', build), play = $('[data-play]', build); let run = 0, shown = false;
  const clamp = v => Math.min(1, Math.max(0, v)), soft = v => v * v * (3 - 2 * v);
  const settle = () => {
    const v = drop.value / 100; let now = 0;
    $$('.lay', build).forEach((l, i) => { const t = i ? clamp((v - .03 - (i - 1) * .19) / .2) : 1, e = t < .82 ? (t / .82) ** 2 : 1 - .02 * Math.sin((t - .82) / .18 * Math.PI); if (i && t > 0) now = i; l.style.transform = `translateY(${18.003 * i * e}%)`; l.style.opacity = v > .98 ? 0 : 1; });
    whole.style.opacity = soft(clamp((v - .92) / .06)); const z = soft(clamp((v - .79) / .15));
    pile.style.transform = `translate(${-19 * z}cqw,${-34 * z}cqw) scale(${1 + .83 * z})`;
    $$('.steps li', build).forEach((s, i) => s.classList.toggle('now', i === now)); $('.steps', build).classList.toggle('done', v > .8);
  };
  const stop = () => { cancelAnimationFrame(run); run = 0; play.textContent = 'Play'; };
  const start = () => { stop(); if (+drop.value > 99) drop.value = 0; if (calm) { drop.value = 100; settle(); return; } let was = performance.now(); play.textContent = 'Pause';
    let frac = +drop.value;
    const step = t => { frac += Math.max(0, t - was) / 75; drop.value = frac; was = t; settle(); if (frac < 100) run = requestAnimationFrame(step); else stop(); }; run = requestAnimationFrame(step); };
  drop.oninput = () => { stop(); settle(); }; settle();
  const buildPage = PAGES.findIndex(p => p.cls.startsWith('build'));
  reveal = i => { const open = i === buildPage || (!single && i + 1 === buildPage); if (open && !shown) { shown = true; drop.value = 0; settle(); setTimeout(() => { if (shown) start(); }, calm ? 0 : 900); } else if (!open) { shown = false; stop(); } };

  /* a day on the site: one sun crosses both pages */
  const days = $$('.day', book), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const SKY = [ // time, top, horizon, sun, soil, text, drawing brightness, stars, warm windows
    [0, [238, 205, 184], [250, 232, 205], [255, 214, 150], [128, 82, 62], [70, 28, 30], .94, 0, 0],
    [25, [188, 216, 228], [240, 238, 222], [255, 244, 214], [143, 92, 70], [29, 33, 38], 1, 0, 0],
    [55, [170, 205, 222], [246, 230, 200], [255, 238, 190], [143, 92, 70], [29, 33, 38], 1, 0, 0],
    [76, [92, 84, 122], [238, 150, 104], [255, 176, 92], [96, 56, 52], [255, 255, 255], .8, 0, .55],
    [100, [18, 30, 50], [48, 66, 100], [226, 232, 240], [40, 38, 48], [255, 255, 255], .62, 1, 1]];
  const sky = v => {
    const n = Math.max(1, SKY.findIndex(s => s[0] >= v)), a = SKY[n - 1], b = SKY[n], t = (v - a[0]) / (b[0] - a[0]), c = k => `rgb(${mix(a[k], b[k], t)})`, f = k => (a[k] + (b[k] - a[k]) * t).toFixed(3);
    const x = 12 + v * 1.74, y = 56 - 24 * Math.sin(Math.PI * (.12 + v / 100 * .76)) ;
    $$('.site', book).forEach(p => { const set = (k, w) => p.style.setProperty(k, w), right = p.parentNode.classList.contains('right');
      set('--s1', c(1)); set('--s2', c(2)); set('--sc', c(3)); set('--so', c(4)); set('--tx', c(5)); set('--br', f(6)); set('--st', f(7)); set('--wa', f(8)); set('--sx', x - (right ? 100 : 0) + 'cqw'); set('--sy', y + 'cqw'); });
    days.forEach(d => { if (+d.value !== +v) d.value = v; d.setAttribute('value', v); });
  };
  days.forEach(d => d.oninput = () => sky(+d.value)); sky(36);

  /* lights: tap a room, or its name */
  const lamps = $$('.lights', book), count = () => { const on = lamps.flatMap(f => $$('g[data-lamp].on', f)), n = on.reduce((s, g) => s + +g.dataset.n, 0), all = lamps.flatMap(f => $$('g[data-lamp]', f)); $('.lit', book).textContent = `${n} of ${all.reduce((s, g) => s + +g.dataset.n, 0)} lights on`; const b = $('[data-all]', book), full = on.length === all.length; b.textContent = full ? 'Switch everything off' : 'Switch on every light'; b.setAttribute('aria-pressed', full); };
  const lamp = (f, n, to) => { const g = $(`g[data-lamp="${n}"]`, f), b = $(`button[data-lamp="${n}"]`, f), on = g.classList.toggle('on', to); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); };
  lamps.forEach(f => $('svg', f).addEventListener('click', e => { const g = e.target.closest('g[data-lamp]'); if (g) { lamp(f, g.dataset.lamp); count(); } }));
  const every = () => { const to = $$('.lights g[data-lamp]:not(.on)', book).length > 0; let k = 0; lamps.forEach(f => $$('g[data-lamp]', f).forEach(g => { const go = () => { lamp(f, g.dataset.lamp, to); count(); }; calm ? go() : setTimeout(go, 45 * k++); })); };
  ROOMS.filter(r => r[0] === 'e').forEach((r, i) => { if (r[1] === 'Formal living' || r[1] === 'Dining') lamp(lamps[1], i, true); }); count();

  $$('[data-var]', book).forEach(r => r.oninput = () => r.closest('.pg').style.setProperty(r.dataset.var, r.value));
  /* rooms on the plan */
  const find = (f, n) => { $$('[data-room]', f).forEach(b => { const on = b.dataset.room === n; b.classList.toggle('on', on); if (on && b.dataset.say) $('output', f).textContent = b.dataset.say; if (b.dataset.say) b.setAttribute('aria-pressed', on); }); };
  $$('.finder', book).forEach(f => $('svg', f).addEventListener('click', e => { if (e.target.dataset.room) find(f, e.target.dataset.room); }));
  /* contents: the picture follows the line you point at */
  $$('[data-peek]', book).forEach(b => ['pointerenter', 'focus'].forEach(n => b.addEventListener(n, () => { const p = b.closest('.pg'); $$('.peek img', p).forEach((m, i) => m.classList.toggle('on', i == b.dataset.peek)); $$('[data-peek]', p).forEach(o => o.classList.toggle('at', o === b)); })));
  /* cover: the bright patch follows the pointer, and wanders when left alone */
  { const torch = $('.torch', book), cover = $('.pg', book); let held = 0;
    const put = (x, y) => { torch.style.setProperty('--x', x + 'cqw'); torch.style.setProperty('--y', y + 'cqw'); };
    cover.addEventListener('pointermove', e => { const r = cover.getBoundingClientRect(), k = 100 / r.width; held = performance.now(); put((e.clientX - r.left) * k - 5, (e.clientY - r.top) * k + 19); });
    const roam = t => { if (lit && t - held > 1600 && !document.hidden) put(48 + 30 * Math.sin(t / 3100), 62 + 34 * Math.sin(t / 4300 + 1)); requestAnimationFrame(roam); }; if (!calm) requestAnimationFrame(roam); }

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.closest('[inert]')) return; const d = t.dataset;
    if ('go' in d) go(+d.go);
    else if (t.classList.contains('x')) t.closest('dialog').close();
    else if (t.id === 'prev') back(); else if (t.id === 'next') flip.flipNext('bottom');
    else if ('lamp' in d) { lamp(t.closest('.finder'), d.lamp); count(); }
    else if ('all' in d) every();
    else if ('play' in d) run ? stop() : start();
    else if ('spot' in d) $$('[data-spot]', t.closest('.spots')).forEach(s => s.classList.toggle('on', s.dataset.spot === d.spot));
    else if ('swap' in d) { const on = t.closest('.swap').classList.toggle('swapped'); t.textContent = d.swap.split('|')[on ? 0 : 1]; t.setAttribute('aria-pressed', on); const z = $('[data-pair]', t.closest('.swap')); if (z) z.dataset.zoom = z.dataset.pair.split('|')[+on]; }
    else if ('strip' in d) $$('.strip', t.parentNode).forEach(s => { s.classList.toggle('on', s === t); s.setAttribute('aria-pressed', s === t); });
    else if ('pic' in d) { const g = t.closest('.gal'); $$('.big figure', g).forEach((f, i) => f.classList.toggle('on', i == d.pic)); $$('.pick button', g).forEach(b => b.classList.toggle('on', b === t)); }
    else if ('room' in d) find(t.closest('.finder'), d.room);
    else if (d.zoom) enlarge(d.zoom, $('img', t)?.alt || '');
  });
  /* Controls inside a page must not start a page turn. */
  $$('button,input,svg,a', book).forEach(b => ['mousedown', 'touchstart'].forEach(n => b.addEventListener(n, e => e.stopPropagation(), { passive: true })));
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.target.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') flip.flipNext('bottom');
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') back();
    if (e.key === 'Home') go(0); if (e.key === 'End') go(last);
  });
}
