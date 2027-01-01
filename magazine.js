{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const book = $('#book'), shift = $('#shift'), last = PAGES.length - 1;
  const here = i => SECTIONS.findLast(s => s.page <= i);
  const inner = (p, i) => `<div class="pg ${p.cls}"><div class="in">${p.html}</div>${i && i < last ? `<p class="foot"><b>${i}</b><span>${here(i).name}</span></p>` : ''}</div>`;

  book.innerHTML = PAGES.map((p, i) => `<section class="page ${i % 2 ? 'left' : 'right'}" aria-label="Page ${i}" ${i === 0 || i === last ? 'data-density="hard"' : ''}>${inner(p, i)}</section>`).join('');
  const pages = $$('.page', book);

  /* The stage is sized here; page type is set in cqw, so a page looks the same at any size. */
  let limit, want = null;   // want: the reader's own choice of one page or two
  try { want = localStorage.getItem('pages'); } catch {}
  const fit = () => {
    const w = innerWidth, h = innerHeight - $('nav').offsetHeight - 12, one = want ? want === '1' : w < 560 && w < innerHeight;   // two pages side by side, except on an upright phone
    const bw = one ? Math.min(w - 24, (h - 16) * .75) : Math.min(w * .95, (h - 28) * 1.5, 1560);
    shift.style.width = bw + 'px';
    { const b = $('#spread'); b.classList.toggle('one', !one); $('.w', b).textContent = one ? 'Two pages' : 'One page'; b.setAttribute('aria-label', one ? 'Show two pages' : 'Show one page'); }
    limit = bw * (one ? .7 : .3);   // tells the library whether one page or two fit
    return one;
  };
  let single = fit();
  const flip = new St.PageFlip(book, { width: 600, height: 800, size: 'stretch', minWidth: limit, maxWidth: 1000, minHeight: 100, maxHeight: 1400, showCover: true, usePortrait: true, mobileScrollSupport: false, maxShadowOpacity: .35, flippingTime: calm ? 1 : 850, disableFlipByClick: true, drawShadow: true, autoSize: true });
  book.style.minWidth = book.style.minHeight = 0;
  flip.loadFromHTML(pages);

  const loaded = new Set();
  const warm = i => { for (let k = Math.max(0, i - 3); k <= Math.min(last, i + 5); k++) if (!loaded.has(k)) { loaded.add(k); for (const m of PAGES[k].html.matchAll(/assets\/img\/[\w\/-]+\.webp/g)) new Image().src = m[0]; } };

  $('#tabs').innerHTML = SECTIONS.filter(s => s.tab).map(s => `<button class="tab ${s.id === 'contents' ? 'keep' : ''}" data-go="${s.page}">${s.name}</button>`).join('');
  let lit = true, reveal = () => {}, tip = () => {};
  const sync = () => {
    const i = flip.getCurrentPageIndex(), s = here(i + (single || !i ? 0 : 1));
    document.body.style.backgroundColor = s.stage;
    shift.style.transform = single ? '' : i === 0 ? 'translateX(-25%)' : i >= last ? 'translateX(25%)' : '';
    $('#count').textContent = i === 0 ? 'Click the right side to open' : i >= last ? 'Back cover' : single ? `${i} of ${last - 1}` : `${i}–${i + 1} of ${last - 1}`;
    $$('.tab').forEach(t => t.classList.toggle('at', t.dataset.go == s.page));
    lit = i === 0; reveal(i);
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
  flip.on('flip', () => { tip(); sync(); const s = SECTIONS.find(s => s.page === flip.getCurrentPageIndex() || (!single && s.page === flip.getCurrentPageIndex() + 1)); if (s) history.replaceState(null, '', '#' + s.id); });
  flip.on('changeOrientation', sync);
  const refit = () => { single = fit(); flip.getSettings().minWidth = limit; flip.update(); sync(); };
  addEventListener('resize', refit);
  $('#spread').onclick = () => { if (flip.getState() !== 'read') return; want = single ? '2' : '1'; try { localStorage.setItem('pages', want); } catch {} refit(); };
  const byHash = () => { const s = SECTIONS.find(s => '#' + s.id === location.hash); if (s) { flip.turnToPage(s.page); sync(); } };
  addEventListener('hashchange', byHash);
  sync(); byHash();

  /* ---- turning pages ----
     Click the right side for the next page and the left side for the one before; or swipe. With a mouse a corner can also
     be dragged. A swipe anywhere, even over a drawing, turns the page. */
  const stage = $('#stage'), glass = $('#glass'), inGlass = $('.lens div', glass);
  const CONTROL = 'button,input,a,label,.turn,[data-walk],[data-room],[data-row]';
  let from = null, swiped = false, hold = 0, looking = false, kept = false, power = 2.6;
  ['touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'mouseup'].forEach(n => stage.addEventListener(n, e => { if (single || looking || n[0] === 't' || e.target.closest('input,.turn')) e.stopPropagation(); }, { capture: true, passive: true }));
  addEventListener('mousemove', e => { if (looking) e.stopImmediatePropagation(); }, true);
  addEventListener('touchmove', e => { if (looking) e.stopImmediatePropagation(); }, { capture: true, passive: true });
  stage.style.touchAction = 'none';
  stage.addEventListener('pointerdown', e => {
    swiped = false; from = null; clearTimeout(hold); if (!e.isPrimary || e.button || e.target.closest('input,.turn')) return;
    from = [e.clientX, e.clientY]; if (kept) { put(e); return; }
    if (book.contains(e.target)) hold = setTimeout(() => { if (from) { flip.isUserTouch = false; look(e.clientX, e.clientY, e.pointerType); swiped = true; } }, 380);
  }, true);
  addEventListener('pointermove', e => {
    if (looking) { put(e); return; }
    if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 9) clearTimeout(hold);
  });
  addEventListener('pointerup', e => {
    clearTimeout(hold); if (looking && !kept) { away(); from = null; swiped = true; return; }
    if (!from || (!single && e.pointerType === 'mouse') || looking) { from = null; return; } const dx = e.clientX - from[0], dy = e.clientY - from[1]; from = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    swiped = true; if (flip.getState() !== 'read') return; if (dx < 0) flip.flipNext('bottom'); else back();
  });
  addEventListener('pointercancel', () => { from = null; clearTimeout(hold); if (!kept) away(); });
  stage.addEventListener('contextmenu', e => { if (e.pointerType === 'touch' || looking) e.preventDefault(); });
  let press = [0, 0]; stage.addEventListener('pointerdown', e => press = [e.clientX, e.clientY], true);
  stage.addEventListener('click', e => {
    if (swiped) { swiped = false; e.stopPropagation(); e.preventDefault(); return; }
    if (kept) { if (e.detail && lastType === 'mouse') away(); e.stopPropagation(); e.preventDefault(); return; }
    if (e.target.closest(CONTROL) || Math.hypot(e.clientX - press[0], e.clientY - press[1]) > 9 || flip.getState() !== 'read') return;
    const r = book.getBoundingClientRect(), i = flip.getCurrentPageIndex();
    if (i === 0) flip.flipNext('bottom'); else if (i >= last) back(); else if (e.clientX > r.left + r.width / 2) flip.flipNext('bottom'); else back();
  }, true);

  /* ---- the magnifying glass: press and hold anywhere, or pick it up from the bar ---- */
  let lastType = 'mouse', spotAt = [0, 0];
  const put = e => { lastType = e.pointerType || lastType; const lift = lastType === 'mouse' ? 0 : glass.offsetWidth * .62; aim(e.clientX, e.clientY - lift, e.clientX, e.clientY - lift); };
  const aim = (x, y) => { // the glass shows whatever is under its own centre
    spotAt = [x, y]; const r = book.getBoundingClientRect(), R = glass.offsetWidth / 2;
    glass.style.transform = `translate(${x - R}px,${y - R}px)`; inGlass.style.transform = `translate(${R - (x - r.left) * power}px,${R - (y - r.top) * power}px) scale(${power})`; };
  const fill = () => { const i = flip.getCurrentPageIndex(), two = !single, r = book.getBoundingClientRect(), list = two ? (i === 0 ? [null, 0] : i >= last ? [last, null] : [i, i + 1]) : [i];
    inGlass.style.width = r.width + 'px'; inGlass.style.height = r.height + 'px';
    inGlass.innerHTML = list.map(k => k === null ? '<section class="mini none"></section>' : pageHtml(k)).join(''); $$('.mini', inGlass).forEach(m => m.style.width = 100 / list.length + '%'); full(inGlass); };
  const look = (x, y, type = 'mouse') => { looking = true; lastType = type; fill(); glass.hidden = false; put({ clientX: x, clientY: y, pointerType: type }); requestAnimationFrame(() => glass.classList.add('up')); document.body.classList.add('looking'); };
  const away = () => { if (!looking) return; looking = kept = false; glass.classList.remove('up'); glass.hidden = true; inGlass.innerHTML = ''; document.body.classList.remove('looking'); $('#look').setAttribute('aria-pressed', false); };
  $('#look').onclick = e => { if (looking) { away(); return; } if (!e.detail) { closer(1.8, .25, .3); return; } const r = book.getBoundingClientRect(); look(r.left + r.width / 2, r.top + r.height / 2, lastType === 'mouse' ? 'mouse' : 'touch'); kept = true; $('#look').setAttribute('aria-pressed', true); };
  $('#look').addEventListener('pointerdown', e => lastType = e.pointerType);
  stage.addEventListener('wheel', e => { if (looking) { e.preventDefault(); power = clampTo(power * Math.exp(-e.deltaY * .0015), 1.6, 6); aim(...spotAt); } }, { passive: false });
  const clampTo = (v, a, b) => Math.min(b, Math.max(a, v));
  flip.on('changeState', e => { if (looking && e.data === 'read') fill(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && looking) away(); });
  { const t = $('#tip'); let n = 0; tip = () => { if (n++ === 1) { t.classList.add('up'); setTimeout(() => t.classList.remove('up'), 6500); } }; }

  /* ---- the whole page close up: spread two fingers, or ctrl-scroll. Drag to move, double-tap to come back ---- */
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
  /* close up, each light copy is exchanged for the full drawing as soon as that has arrived */
  const full = root => { $$('img', root).forEach(m => { m.loading = 'eager'; const s = m.getAttribute('src'); if (s.includes('/s/')) { const b = new Image(); b.onload = () => m.src = b.src; b.src = s.replace('/s/', '/'); } }); dress(root, 2); };
  let dress = () => {};
  let copies = 0;   // a page as it is now: lights on, layers settled; drawing references are renamed so they stay unique
  const copy = i => { const k = 'c' + ++copies + '-'; return $('.pg', pages[i]).outerHTML.replace(/ id="(?!glow-|clip-)[\w-]+"/g, '').replace(/id="(glow|clip)-/g, `id="${k}$1-`).replace(/url\((&quot;)?#/g, `url($1#${k}`); };
  const pageHtml = i => `<section class="mini ${i % 2 ? 'left' : 'right'}" inert>${copy(i)}</section>`;
  const closer = (s = 1.8, fx, fy) => {
    away(); const i = flip.getCurrentPageIndex(), two = !single && i && i < last;
    show((two ? [i, i + 1] : [i]).map(pageHtml).join(''), two ? 1.5 : .75, two ? `Pages ${i} and ${i + 1}` : i && i < last ? `Page ${i}` : 'Cover', s, fx, fy);
    if (!two) $('.mini', cargo).style.width = '100%';
    full(cargo);
  };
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
  view.addEventListener('keydown', e => { const k = { '+': 1.5, '=': 1.5, '-': 1 / 1.5 }[e.key], m = { ArrowLeft: [120, 0], ArrowRight: [-120, 0], ArrowUp: [0, 120], ArrowDown: [0, -120] }[e.key]; if (k) zoomBy(k, undefined, undefined, true); if (m) { at.x += m[0]; at.y += m[1]; place(true); } });
  const spot = (x, y) => { clearTimeout(hold); const r = book.getBoundingClientRect(), i = flip.getCurrentPageIndex(), half = !single && (i === 0 || i >= last); let fx = (x - r.left) / r.width; if (half) fx = i ? fx * 2 : fx * 2 - 1; const c = v => Math.min(1, Math.max(0, v)); closer(2.2, c(fx), c((y - r.top) / r.height)); };
  stage.addEventListener('wheel', e => { if (e.ctrlKey && !looking) { e.preventDefault(); if (e.deltaY < 0 && !view.open) spot(e.clientX, e.clientY); } }, { passive: false });
  stage.addEventListener('touchstart', e => { if (e.touches.length === 2) { e.preventDefault(); from = null; const [a, b] = e.touches; spot((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); } }, { passive: false, capture: true });

  /* ---- every page at once ---- */
  const sheet = $('#sheet'), thumbs = $('#thumbs');
  $('#all').onclick = () => {
    {
      const spreads = [[0]]; for (let i = 1; i < last; i += 2) spreads.push([i, i + 1]); spreads.push([last]);
      thumbs.innerHTML = spreads.map(s => `<div class="th" data-page="${s[0]}" role="button" tabindex="0" aria-label="Go to page ${s[0]}"><div inert>${s.map(i => `<section class="mini ${i % 2 ? 'left' : 'right'}">${copy(i)}</section>`).join('')}</div></div>`).join('');
    }
    sheet.showModal(); dress(thumbs, 1);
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
    $$('.lay', build).forEach((l, i) => { const t = i ? clamp((v - .03 - (i - 1) * .19) / .2) : 1, e = t < .82 ? (t / .82) ** 2 : 1 - .02 * Math.sin((t - .82) / .18 * Math.PI); if (i && t > 0) now = i; l.style.transform = `translateY(${18.003 * i * e}%)`; l.style.opacity = v > .985 ? 0 : 1; });
    whole.style.opacity = soft(clamp((v - .92) / .06)); const z = soft(clamp((v - .79) / .15));
    pile.style.transform = `translate(${-19 * z}cqw,${-34 * z}cqw) scale(${(1 + .83 * z) / 1.83})`;
    $$('.steps li', build).forEach((s, i) => s.classList.toggle('now', i === now)); $('.steps', build).classList.toggle('done', v > .8);
  };
  const stop = () => { cancelAnimationFrame(run); run = 0; play.textContent = 'Play'; };
  const start = () => { stop(); if (+drop.value > 99) drop.value = 0; if (calm) { drop.value = 100; settle(); return; } let was = performance.now(); play.textContent = 'Pause';
    let frac = +drop.value;
    const step = t => { frac += Math.max(0, t - was) / 75; drop.value = frac; was = t; settle(); if (frac < 100) run = requestAnimationFrame(step); else stop(); }; run = requestAnimationFrame(step); };
  drop.oninput = () => { stop(); settle(); }; settle();
  const buildPage = PAGES.findIndex(p => p.cls.startsWith('build'));
  reveal = i => { const open = i === buildPage || (!single && i + 1 === buildPage); if (open && !shown) { shown = true; drop.value = 0; settle(); } else if (!open) { shown = false; stop(); } };

  /* Goa: the roof goes first, then the first floor is lifted clear of the ground floor. All three drawings share one frame. */
  { const lift = $('#lift'), house = $('.house', book), tiers = $$('.tiers li', book), ramp = (v, a, b) => soft(clamp((v - a) / (b - a)));
  const raise = () => { const v = lift.value / 100, r = ramp(v, 0, .45), f = ramp(v, .45, 1);
    $('.ff', house).style.transform = `translateY(${-7 - 63 * f}%)`; const rf = $('.rf', house); rf.style.transform = `translateY(${-13 - 42 * r}%)`; rf.style.opacity = 1 - ramp(v, .25, .5); rf.style.visibility = v >= .5 ? 'hidden' : '';
    const now = v < .3 ? 0 : v < .72 ? 1 : 2; tiers.forEach((l, i) => l.classList.toggle('now', i === now || (now === 2 && i === 1))); };
  lift.oninput = raise; raise(); }

  /* the perfume box: tap to fold, drag to turn it round */
  { const turn = $('.turn', book), bar = $('#fold'), chip = $('[data-fold]', book), say = $('.folds output', book), b3 = foldBox($('canvas', turn), calm), SAY = [[.03, 'Flat sheet'], [.33, 'Four walls'], [.6, 'The base locks'], [.77, 'The bottle goes in'], [.985, 'The wrap closes'], [2, 'Closed']];
    let raf = 0, grip = null, far = 0; const halt = () => { cancelAnimationFrame(raf); raf = 0; };
    const show = () => { const v = bar.value / 1000; if (b3) b3.set(v); say.textContent = SAY.find(s => v < s[0])[1]; chip.textContent = raf ? 'Pause' : v > .985 ? 'Open it again' : 'Fold it'; };
    const play = () => { if (raf) { halt(); show(); return; } const back = bar.value > 985, end = back ? 0 : 1000; if (calm) { bar.value = end; show(); return; } let was = performance.now(), v = +bar.value;
      const step = now => { v += Math.min(50, now - was) / (back ? 4 : 8) * (back ? -1 : 1); was = now; const done = back ? v <= 0 : v >= 1000; bar.value = done ? end : v; if (done) halt(); else raf = requestAnimationFrame(step); show(); }; raf = requestAnimationFrame(step); show(); };
    if (b3) { turn.classList.add('live'); new ResizeObserver(() => b3.draw()).observe(turn);
      turn.addEventListener('pointerdown', e => { grip = e.clientX; far = 0; turn.setPointerCapture(e.pointerId); });
      turn.addEventListener('pointermove', e => { if (grip === null) return; const d = e.clientX - grip; grip = e.clientX; far += Math.abs(d); b3.turn(d * .5); });
      turn.addEventListener('pointerup', () => { if (grip !== null && far < 8) play(); grip = null; }); turn.addEventListener('pointercancel', () => grip = null); }
    chip.onclick = play; bar.oninput = () => { halt(); show(); }; show(); flip.on('flip', () => { if (raf) { halt(); show(); } }); }

  /* ---- the sun in Goa: one sun for the land and for the house ----
     Light travels along the plane of the section. Every cut wall, slab and roof is swept away from the sun to give its shadow;
     what is left inside the rooms is sunlight. Each page is one canvas, and only the pages on show are drawn. */
  const days = $$('.day', book), mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const between = (list, v) => { const n = Math.max(1, list.findIndex(s => s[0] >= v)), a = list[n - 1], b = list[n]; return [a, b, (v - a[0]) / (b[0] - a[0])]; };
  const SKY = [ // time, top, horizon, disc, soil, text, trees, stars, lamps, sunlight in rooms, shade in rooms
    [0, [226, 190, 176], [252, 226, 196], [255, 214, 150], [128, 82, 62], [70, 28, 30], .92, 0, .12, [214, 162, 108], [92, 82, 94]],
    [18, [188, 216, 228], [240, 238, 222], [255, 244, 214], [143, 92, 70], [29, 33, 38], 1, 0, 0, [204, 184, 148], [94, 92, 100]],
    [40, [178, 212, 228], [238, 238, 226], [255, 246, 220], [143, 92, 70], [29, 33, 38], 1, 0, 0, [200, 188, 162], [96, 95, 102]],
    [58, [170, 205, 222], [246, 230, 200], [255, 238, 190], [143, 92, 70], [29, 33, 38], 1, 0, 0, [210, 176, 122], [90, 84, 92]],
    [71, [120, 104, 136], [242, 160, 106], [255, 176, 92], [104, 60, 52], [255, 255, 255], .82, 0, .2, [226, 146, 76], [74, 62, 78]],
    [77, [58, 60, 98], [206, 122, 108], [255, 150, 90], [70, 48, 52], [255, 255, 255], .7, .25, .75, [62, 60, 84], [56, 56, 80]],
    [84, [26, 36, 64], [84, 82, 118], [222, 230, 242], [46, 40, 50], [255, 255, 255], .6, .8, 1, [78, 90, 122], [42, 48, 72]],
    [100, [18, 30, 50], [48, 66, 100], [226, 232, 240], [40, 38, 48], [255, 255, 255], .58, 1, 1, [100, 114, 150], [38, 44, 68]]];
  const SAYING = [[0, 'Low morning light under the eaves.'], [9, 'The sun clears the roof and finds the court.'], [26, 'Light drops through both floors.'], [47, 'It crosses the court towards the stair.'], [61, 'Late sun reaches in under the verandah.'], [73, 'The lamps come on.'], [86, 'Moonlight through the open roof.']];
  const cast = (list, [dx, dy]) => { const L = 2600; let d = ''; for (const p of list) { d += poly(p); for (let i = 0; i < p.length; i += 2) { const x = p[i], y = p[i + 1], X = p[(i + 2) % p.length], Y = p[(i + 3) % p.length], q = [x, y, X, Y, X + dx * L, Y + dy * L, x + dx * L, y + dy * L]; if ((X - x) * dy - (Y - y) * dx < 0) d += poly([q[0], q[1], q[6], q[7], q[4], q[5], q[2], q[3]]); else d += poly(q); } } return d; };
  /* outlines are all wound the same way so overlapping shadows add up */
  const wound = p => { let a = 0; for (let i = 0; i < p.length; i += 2) a += p[i] * p[(i + 3) % p.length] - p[(i + 2) % p.length] * p[i + 1]; if (a < 0) { const q = []; for (let i = p.length - 2; i >= 0; i -= 2) q.push(p[i], p[i + 1]); return q; } return p; };
  const SOLID = Object.fromEntries(Object.entries(HOUSE).map(([k, h]) => [k, [h.cut.map(wound), h.half.map(wound)]]));
  const LAND = [[60, 'go-day1', 581 / 7200, 5.6], [101, 'go-day3', 584 / 7200, 40]], STANDS = { left: ['a', 15.996, 31.539, 60], right: ['b', 153.511, 31.804, 101] };   // height on the page, picture, shape, soil; where the house stands, in hundredths of a page
  const OUT = { a: [435, 298, 890, 60, 1110, 60, 1565, 298, 1547, 298, 1547, 712, 453, 712, 453, 298], b: [371, 298, 890, 60, 1110, 60, 1630, 298, 1604, 298, 1596, 480, 1596, 712, 404, 712, 404, 480, 396, 298] };
  const STARS = [[12, 9, .26], [33, 20, .2], [52, 7, .24], [71, 26, .26], [88, 12, .21], [21, 33, .21], [61, 36, .2], [94, 34, .24]], PANES = new Path2D('M1127 359h55v70h-55zM1203 359h197v70h-197zM819 556h133v70h-133z');
  const ROOMSHAPE = {}, board = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), pics = {};
  for (const k in HOUSE) { ROOMSHAPE[k] = new Path2D(HOUSE[k].rooms.map(poly).join('')); }
  const pic = n => pics[n] ||= new Promise(r => { const m = new Image(); m.onload = () => r(m); m.onerror = () => r(null); m.src = `assets/img/${n}.webp`; });
  let sun = 36, shade = { v: -1 }, spare;
  /* the parts that never change are prepared once for each canvas: what stands behind, and what is lit by its own lamps */
  const ready = async (cv, W) => {
    const land = cv.dataset.scene === 'land', side = cv.closest('.right') ? 'right' : 'left', H = Math.round(W * 4 / 3), u = W / 100, off = side === 'right' ? -W : 0;
    const back = board(W, H), front = board(W, H), B = back.getContext('2d'), F = front.getContext('2d');
    if (land) { const im = await Promise.all(LAND.map(l => pic(l[1]))); LAND.forEach(([at, , r], i) => im[i] && B.drawImage(im[i], off, (at - 200 * r) * u, 200 * u, 200 * r * u));
      const [k, x, w, at] = STANDS[side], s = w / 2000 * u; F.save(); F.translate(off + x * u, at * u - 712 * s); F.scale(s, s); F.clip(new Path2D(poly(OUT[k]))); F.setTransform(1, 0, 0, 1, 0, 0); F.drawImage(back, 0, 0); F.restore(); }
    else { const [g, h] = await Promise.all([pic('go-grove'), pic('go-house')]), t = 200 * 1853 / 3641, y = (400 / 3 - 21 - t) * u; if (g) B.drawImage(g, off, y, 2 * W, t * u);
      B.globalCompositeOperation = 'destination-in'; const fade = B.createLinearGradient(0, y, 0, y + t * u * .12); fade.addColorStop(0, '#0000'); fade.addColorStop(1, '#000'); B.fillStyle = fade; B.fillRect(0, 0, W, H); if (h) F.drawImage(h, off, y, 2 * W, t * u); }
    return { land, side, W, H, u, off, back, front, glow: board(W >> 1, H >> 1) };
  };
  const shadows = v => { if (shade.v === v) return shade; const night = v > 77, th = Math.PI * (night ? .39 + .09 * (v - 77) / 23 : .06 + .88 * v / 76), dir = [Math.cos(th), Math.sin(th)]; shade = { v, dir }; for (const k in SOLID) shade[k] = SOLID[k].map(l => new Path2D(cast(l, dir))); return shade; };
  const small = q => { const W = Math.min(q.W, 560), H = Math.round(W * 4 / 3), fit = b => { const s = board(W, H); s.getContext('2d').drawImage(b, 0, 0, W, H); return s; }; return { ...q, W, H, u: W / 100, off: q.off && -W, back: fit(q.back), front: fit(q.front), glow: board(W >> 1, H >> 1) }; };
  const draw = (cv, v, quick) => {   // quick: a smaller picture while the sun is moving, the sharp one as soon as it rests
    if (!cv.kit) return; const q = quick ? cv.kit.small ||= small(cv.kit) : cv.kit; if (cv.width !== q.W) { cv.width = q.W; cv.height = q.H; } const { land, side, W, H, u, off } = q, c = cv.getContext('2d'), [a, b, t] = between(SKY, v), col = k => `rgb(${mix(a[k], b[k], t)})`, num = k => a[k] + (b[k] - a[k]) * t, clip01 = x => Math.min(1, Math.max(0, x)), S = shadows(v), [dx, dy] = S.dir;
    const sky = c.createLinearGradient(0, 0, 0, H * .82); sky.addColorStop(0, col(1)); sky.addColorStop(1, col(2)); c.fillStyle = sky; c.fillRect(0, 0, W, H);
    const up = v > 77 ? clip01((v - 78) / 6) : clip01((76.5 - v) / 4), st = num(7), x = (100 - 88 * dx) * u + off, y = (land ? 62 - 46 * dy : 60 - 51 * dy) * u, [r, g, l] = mix(a[3], b[3], t);
    if (st > .01) { c.globalAlpha = st; c.fillStyle = '#fff'; for (const [X, Y, R] of STARS) { c.beginPath(); c.arc(X * u, (Y * 1.1 + (side === 'left' ? 24 : 0)) * u, R * u, 0, 7); c.fill(); } }
    c.globalAlpha = up; const halo = c.createRadialGradient(x, y, 7 * u, x, y, 26 * u); halo.addColorStop(0, `rgba(${r},${g},${l},.5)`); halo.addColorStop(.45, `rgba(${r},${g},${l},.2)`); halo.addColorStop(1, `rgba(${r},${g},${l},0)`); c.fillStyle = halo; c.fillRect(x - 26 * u, y - 26 * u, 52 * u, 52 * u); c.fillStyle = col(3); c.beginPath(); c.arc(x, y, 8.5 * u, 0, 7); c.fill(); c.globalAlpha = 1;
    const dark = 1 - num(6); if (dark < .01) c.drawImage(q.back, 0, 0); else { if (!spare || spare.width !== W || spare.height !== H) spare = board(W, H); const s = spare.getContext('2d'); s.globalCompositeOperation = 'copy'; s.drawImage(q.back, 0, 0); s.globalCompositeOperation = 'source-atop'; s.fillStyle = `rgba(0,0,0,${dark})`; s.fillRect(0, 0, W, H); c.drawImage(spare, 0, 0); }
    if (land) { c.fillStyle = col(4); for (const [at, , , h] of LAND) c.fillRect(0, (at - .15) * u, W, h * u); }
    c.drawImage(q.front, 0, 0);
    /* light in the rooms, at half size so its edges stay soft */
    const [k, hx, hw, at] = land ? STANDS[side] : ['b'], s = land ? hw / 2000 * u : 2 * W / 1400, ox = land ? off + hx * u : off - 300 * s, oy = land ? at * u - 712 * s : (400 / 3 - 21) * u - 712.5 * s;
    const G = q.glow.getContext('2d'); G.setTransform(1, 0, 0, 1, 0, 0); G.globalCompositeOperation = 'source-over'; G.globalAlpha = 1; G.fillStyle = col(9); G.fillRect(0, 0, q.glow.width, q.glow.height);
    G.setTransform(s / 2, 0, 0, s / 2, ox / 2, oy / 2); G.fillStyle = col(10); G.fill(S[k][0]); G.globalAlpha = .6; G.fill(S[k][1]);
    const on = num(8); if (on > .01) { G.globalAlpha = on; G.globalCompositeOperation = 'screen'; for (const [X, Y, A, Z] of HOUSE[k].lamps) { const e = G.createRadialGradient(X, Y * .98 + 8, 0, X, Y * .98 + 8, 250); e.addColorStop(0, '#ffd48c'); e.addColorStop(.35, 'rgba(217,163,92,.92)'); e.addColorStop(1, 'rgba(138,90,52,.12)'); G.fillStyle = e; G.fillRect(A, Y, Z - A, Y < 400 ? 187 : 205); } }
    c.save(); c.setTransform(s, 0, 0, s, ox, oy); c.clip(ROOMSHAPE[k], 'evenodd'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'hard-light'; c.drawImage(q.glow, 0, 0, W, H); c.restore();
    if (!land) { if (on > .01) { c.save(); c.setTransform(s, 0, 0, s, ox, oy); c.globalCompositeOperation = 'multiply'; c.globalAlpha = on * .92; c.fillStyle = '#2c3a60'; c.fill(PANES); c.restore(); } c.fillStyle = col(4); c.fillRect(0, (400 / 3 - 21.2) * u, W, 22 * u); }
  };
  const lights = $$('.light', book), indexOf = new Map(lights.map(cv => [cv, pages.indexOf(cv.closest('.page'))]));
  const tune = async (cv, W) => { if (!W) { W = Math.min(1200, Math.round(book.clientWidth / (single ? 1 : 2) * Math.min(2, devicePixelRatio || 1))); } if (cv.at !== W) { cv.at = W; const kit = await ready(cv, W); if (cv.at !== W) return; cv.width = kit.W; cv.height = kit.H; cv.kit = kit; } draw(cv, sun); };
  let now = -9;
  const seen = i => { now = i; lights.forEach(cv => { const d = indexOf.get(cv) - i; if (d > -3 && d < 5) tune(cv); else if (cv.kit && (d < -8 || d > 10)) { cv.kit = null; cv.at = 0; cv.width = cv.height = 1; } }); };
  dress = (root, k) => $$('.light', root).forEach(cv => tune(cv, k > 1 ? 1500 : 400));
  const words = v => {
    const site = $$('.site', book), tx = v < 69 ? '#1d2126' : '#fff'; if (site[0].tx !== tx) site.forEach(p => { p.tx = tx; p.style.setProperty('--tx', tx); });
    const h = v < 76 ? 6.25 + v / 76 * 12.25 : 18.5 + (v - 76) / 24 * 4, m = Math.round(h * 12) * 5, H = Math.floor(m / 60), clock = `${(H + 11) % 12 + 1}:${String(m % 60).padStart(2, '0')} ${H < 12 ? 'am' : 'pm'}`, say = SAYING.findLast(s => s[0] <= v)[1];
    $$('.hour', book).forEach(p => { if (p.firstChild.textContent !== clock) p.firstChild.textContent = clock; if (p.lastChild.textContent !== say) p.lastChild.textContent = say; });
    days.forEach(d => { if (+d.value !== v) d.value = v; d.setAttribute('value', v); });
  };
  let sunJob = 0;
  let calmDown = 0;
  const shine = all => { sunJob = 0; words(sun); lights.forEach(cv => { const d = indexOf.get(cv) - now; if (all || (d >= 0 && d < (single ? 1 : 2))) draw(cv, sun, !all); }); if (!all) { clearTimeout(calmDown); calmDown = setTimeout(() => shine(true), 180); } };
  days.forEach(d => { d.oninput = () => { sun = +d.value; sunJob ||= requestAnimationFrame(() => shine()); }; d.onchange = () => { clearTimeout(calmDown); calmDown = setTimeout(() => shine(true), 30); }; }); words(sun);

  /* ---- coming home: a person walks the plan; doors open and lights come on as they arrive ---- */
  const W = window.WALK, halves = $$('.walk', book), walkPage = PAGES.findIndex(p => p.html.includes('class="finder walk w"'));
  let arrive = () => {};
  if (W && halves.length) {
    const P = W.points, near = {}; W.paths.forEach(([a, b, d]) => { (near[a] ??= []).push([b, d]); (near[b] ??= []).push([a, d]); });
    const part = (sel, k) => $$(`${sel}[data-door="${k}"]`, book), dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const inside = ([x, y], r) => { let c = false; const p = r.pts; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
    const roomAt = p => rooms.find(r => inside(p, r)), named = n => rooms.find(r => r.name === n);
    const doors = {}; for (const k in W.doors) { const [x, y, l, shut, open] = W.doors[k], a = shut * Math.PI / 180; doors[k] = { k, mid: [x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2], n: [-Math.sin(a), Math.cos(a)], shut, turn: open - shut, at: x, open: 0, want: 0, x, y }; }
    const drawDoor = d => { const e = d.open < 1 ? 1 - (1 - d.open) ** 2 : 1; part('.leaf', d.k).forEach(g => g.setAttribute('transform', `translate(${d.x} ${d.y}) rotate(${(d.shut + d.turn * e).toFixed(1)})`)); part('.spill', d.k).forEach(g => { g.style.opacity = e; $$('polygon', g).forEach(q => { const s = +q.dataset.side, r = roomAt([d.mid[0] - d.n[0] * s * 45, d.mid[1] - d.n[1] * s * 45]), to = roomAt([d.mid[0] + d.n[0] * s * 45, d.mid[1] + d.n[1] * s * 45]); q.style.opacity = r && on.has(r.i) && !(to && on.has(to.i)) ? 1 : 0; }); }); };
    /* lights */
    const on = new Set(), leaving = {}; let keep = false;
    const says = $$('.say', book);
    const tell = t => says.forEach(o => o.textContent = t);
    const light = (r, to) => { clearTimeout(leaving[r.i]); if (to === on.has(r.i)) return; to ? on.add(r.i) : on.delete(r.i); $$(`[data-rm="${r.i}"]`, book).forEach(g => g.classList.toggle('on', to)); Object.values(doors).forEach(drawDoor); if (keep && to) tell(r.name); };
    /* the person */
    const men = $$('.person', book), beams = $$('.torchlight', book), limbs = men.map(m => ['.foot-l', '.foot-r', '.arm-l', '.arm-r'].map(c => $(c, m)));
    let pos = [...P[W.start]], node = W.start, next = null, way = [], face = 0, phase = 0, pace = 0, goal = null, room = null, raf = 0, was = 0, full = 500, tour = null, rest = 0;
    const drawPerson = () => { const k = single ? 1.55 : 1.3, s = Math.sin(phase) * Math.min(1, pace / 200) * 15; men.forEach((m, i) => { m.setAttribute('transform', `translate(${pos[0].toFixed(1)} ${pos[1].toFixed(1)}) rotate(${face.toFixed(1)}) scale(${k})`); const [a, b, c, d] = limbs[i]; a.setAttribute('cx', s); b.setAttribute('cx', -s); c.setAttribute('cx', -s * .8); d.setAttribute('cx', s * .8); }); beams.forEach(b => { b.style.opacity = room && on.has(room.i) ? 0 : 1; b.setAttribute('cx', pos[0]); b.setAttribute('cy', pos[1]); }); };
    const route = (a, z) => { const best = { [a]: 0 }, by = {}, open = new Set([a]); while (open.size) { let u = null; for (const q of open) if (u === null || best[q] < best[u]) u = q; open.delete(u); if (u === z) break; for (const [v] of near[u]) { const c = best[u] + dist(P[u], P[v]); if (c < (best[v] ?? 1e9)) { best[v] = c; by[v] = u; open.add(v); } } } const list = []; for (let q = z; q !== a; q = by[q]) list.unshift(q); return list; };
    const gate = (a, b) => near[a].find(q => q[0] === b)?.[1];
    const shown = () => { const i = flip.getCurrentPageIndex(); return single ? (i === walkPage ? 'w' : i === walkPage + 1 ? 'e' : '') : i === walkPage ? 'both' : ''; };
    const mark = () => $$('.walk button[data-walk]', book).forEach(b => { const y = b.dataset.walk === goal; b.classList.toggle('on', y); b.setAttribute('aria-pressed', y); });
    const enter = r => { if (r === room) return; const old = room; room = r; if (old && !keep && goal) leaving[old.i] = setTimeout(() => { if (room !== old) light(old, false); }, 900); if (r && goal) light(r, true); };
    const arrived = () => { if (!goal) { for (const k in doors) doors[k].want = 0; return; } const r = named(goal); if (!keep) tell(r ? `${r.name}, lights on` : ''); if (tour) { rest = 420; } };
    const nextRoom = () => { if (!tour.length) { tour = null; tell('Every room is lit'); btn(); return; } send(tour.shift()); };
    const btn = () => $$('[data-tour]', book).forEach(b => { b.textContent = tour ? 'Stop here' : 'Walk the whole home'; b.setAttribute('aria-pressed', !!tour); });
    const send = name => {
      goal = name; mark(); const z = W.stand[name], vis = shown();
      if (single && !tour) { const h = named(name).half; if ((h === 'w') !== (pos[0] < HALF)) { const q = W.across[h === 'w' ? 0 : 1]; pos = [...P[q]]; node = q; next = null; way = []; enter(null); } }
      if (calm) { pos = [...P[z]]; node = z; next = null; way = []; const r = named(name); enter(r); drawPerson(); arrived(); if (tour) while (tour.length) light(named(tour.shift()), true), tour.length || (tour = null, btn()); return; }
      way = route(next || node, z); let len = next ? dist(pos, P[next]) : 0, a = next || node; way.forEach(q => { len += dist(P[a], P[q]); a = q; });
      full = tour ? 880 : Math.min(1050, Math.max(330, len / 3.9)); if (!keep) tell(`Walking to ${/room|lounge|passage|toilet|loo|kitchen|bar|pantry|office|mandir|utility/i.test(name) && !/'s|Bedroom 1/.test(name) ? 'the ' : ''}${name.replace(/^(?!Bedroom 1|Parents|Daughter|Maid|Men)./, c => c.toLowerCase())}`);
      if (!raf) { was = performance.now(); raf = requestAnimationFrame(tick); }
    };
    const tick = t => {
      const dt = Math.min(.05, Math.max(0, t - was) / 1000); was = t; raf = requestAnimationFrame(tick); const vis = shown(); if (!vis) return;
      let busy = false;
      for (const k in doors) { const d = doors[k]; if (d.open !== d.want) { d.open = d.want ? Math.min(1, d.open + dt / .62) : Math.max(0, d.open - dt / .8); drawDoor(d); busy = true; } }
      if (rest > 0) { rest -= dt * 1000; if (rest <= 0 && tour) nextRoom(); busy = true; }
      if (!next && way.length) { next = way.shift(); }
      if (next) {
        busy = true; const to = P[next], dx = to[0] - pos[0], dy = to[1] - pos[1], left = Math.hypot(dx, dy), g = gate(node, next), d = g && doors[g]; let cap = full;
        if (d && !d.past) { const away = dist(pos, d.mid); if (away < 95 || left < 50) { for (const k in doors) if (doors[k] !== d) doors[k].want = 0; d.want = 1; const r = roomAt(P[next]) || roomAt([d.mid[0] + dx / left * 50, d.mid[1] + dy / left * 50]); if (d.open > .28 && r && goal) light(r, true); if (d.open < .62 && away < 78) cap = 0; if (d.open > .9 && away < 30) d.past = true; } }
        pace += Math.max(-dt * 2600, Math.min(dt * 1500, cap - pace)); if (cap === 0 && pace < 5) pace = 0;
        const step = Math.min(left, pace * dt); if (left > .01) { pos[0] += dx / left * step; pos[1] += dy / left * step; const want = Math.atan2(dy, dx) * 180 / Math.PI, turn = ((want - face + 540) % 360) - 180; face += turn * Math.min(1, dt * 11); }
        phase += step / 17; const r = roomAt(pos); if (r !== room && (r || !d)) enter(r);
        if (left - step < 1) { if (d) d.past = false; node = next; next = way.shift() || null; if (!next) { enter(roomAt(pos) || room); arrived(); } }
        if (single && tour && !flipping) { const h = pos[0] < HALF ? 'w' : 'e'; if (h !== vis) { flipping = true; go(walkPage + (h === 'e' ? 1 : 0)); setTimeout(() => flipping = false, 1200); } }
      } else pace = Math.max(0, pace - dt * 2600);
      drawPerson(); if (!busy && !pace) { cancelAnimationFrame(raf); raf = 0; }
    };
    let flipping = false; const met = {};
    const walkTo = name => { tour = null; rest = 0; if (keep) { keep = false; rooms.forEach(r => { if (r !== room) light(r, false); }); } btn(); send(name); };
    const dark = () => { tour = null; rest = 0; keep = false; way = []; btn(); rooms.forEach(r => light(r, false)); for (const k in doors) { doors[k].want = 0; } goal = null; mark(); tell('All lights off'); if (!raf) { was = performance.now(); raf = requestAnimationFrame(tick); } };
    book.addEventListener('click', e => {
      const t = e.target.closest('[data-walk],[data-tour],[data-off]'); if (!t) return; const d = t.dataset;
      if ('walk' in d) walkTo(d.walk); else if ('off' in d) dark(); else if (tour) { tour = null; rest = 0; btn(); } else { keep = true; tour = [...W.tour]; if (pos[0] > HALF) tour = [...W.tour.slice(12), ...W.tour.slice(0, 12)]; btn(); nextRoom(); }
    });
    for (const k in doors) drawDoor(doors[k]); drawPerson(); tell('');
    arrive = i => { const v = shown(); drawPerson(); if (v && (next || way.length || rest > 0) && !raf) { was = performance.now(); raf = requestAnimationFrame(tick); } };
  }
  /* nothing plays by itself: a page waits for the reader */
  const before = reveal; reveal = i => { before(i); arrive(i); seen(i); };
  reveal(flip.getCurrentPageIndex());

  $$('[data-var]', book).forEach(r => r.oninput = () => r.closest('.pg').style.setProperty(r.dataset.var, r.value));
  /* rooms on the plan */
  const find = (f, n) => { $$('[data-room]', f).forEach(b => { const on = b.dataset.room === n; b.classList.toggle('on', on); if (on && b.dataset.say) $('output', f).textContent = b.dataset.say; if (b.dataset.say) b.setAttribute('aria-pressed', on); }); };
  $$('.finder', book).forEach(f => $('svg', f).addEventListener('click', e => { if (e.target.dataset.room) find(f, e.target.dataset.room); }));
  /* cover: the bright patch follows the pointer, and wanders when left alone */
  { const torch = $('.torch', book), cover = $('.pg', book); let held = 0;
    const put = (x, y) => { torch.style.setProperty('--x', x + 'cqw'); torch.style.setProperty('--y', y + 'cqw'); };
    cover.addEventListener('pointermove', e => { const r = cover.getBoundingClientRect(), k = 100 / r.width; held = performance.now(); put((e.clientX - r.left) * k - 5, (e.clientY - r.top) * k + 19); });
    const roam = t => { if (lit && t - held > 1600 && !document.hidden) put(48 + 30 * Math.sin(t / 3100), 62 + 34 * Math.sin(t / 4300 + 1)); requestAnimationFrame(roam); }; if (!calm) requestAnimationFrame(roam); }

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t || t.closest('[inert]')) return; const d = t.dataset;
    if ('go' in d) go(+d.go);
    else if (t.classList.contains('x')) t.closest('dialog').close();
    else if ('play' in d) run ? stop() : start();
    else if ('spot' in d) $$('[data-spot]', t.closest('.spots')).forEach(s => s.classList.toggle('on', s.dataset.spot === d.spot));
    else if ('swap' in d) { const on = t.closest('.swap').classList.toggle('swapped'); t.textContent = d.swap.split('|')[on ? 0 : 1]; t.setAttribute('aria-pressed', on); }
    else if ('strip' in d) $$('.strip', t.parentNode).forEach(s => { s.classList.toggle('on', s === t); s.setAttribute('aria-pressed', s === t); });
    else if ('pic' in d) { const g = t.closest('.gal'); $$('.big figure', g).forEach((f, i) => f.classList.toggle('on', i == d.pic)); $$('.pick button', g).forEach(b => b.classList.toggle('on', b === t)); }
    else if ('pair' in d) { const g = t.closest('.pg'); $$('.pairs figure', g).forEach((f, i) => f.classList.toggle('on', i == d.pair)); $$('[data-pair]', g).forEach(b => { b.classList.toggle('on', b === t); b.setAttribute('aria-pressed', b === t); }); }
    else if ('room' in d) find(t.closest('.finder'), d.room);
  });
  /* Controls inside a page must not start a page turn. */
  $$('button,input,.finder svg,a', book).forEach(b => ['mousedown', 'touchstart'].forEach(n => b.addEventListener(n, e => e.stopPropagation(), { passive: true })));
  addEventListener('keydown', e => {
    if (document.querySelector('dialog[open]') || e.target.matches('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') flip.flipNext('bottom');
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') back();
    if (e.key === 'Home') go(0); if (e.key === 'End') go(last);
  });
}
