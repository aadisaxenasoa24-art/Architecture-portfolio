/* Khushi Vijay, portfolio. Every page of the magazine lives in this file, in reading order.
   To add a project: add it to SECTIONS and add its pages, two at a time so spreads stay paired.
   To replace a drawing: save the new picture over assets/img/<name>.webp and run python3 sizes.py.
   Helpers: fig(name, caption)           a drawing at its true shape, full column width
            photo(name, caption, share)  a render or photograph, cropped to take up the space that is left
            row(...figs)                 drawings side by side
            strips([...])                upright strips; the chosen one opens
            gallery([...])               one large photograph with thumbnails to choose from
            head(title, text)            page title with an optional short text
            data([[label, value]])       a ruled table
            key([[code, text]])          a drawing legend */

const src = n => `assets/img/${n}.webp`;
const img = (n, alt = '', c = '') => `<img class="${c}" src="${src(n)}" alt="${alt}" loading="lazy" draggable="false">`;
const ratio = n => RATIO[n] || 1.5;
const shut = (n, t, alt = t) => `<div class="zoom" style="--r:${ratio(n)}">${img(n, alt)}</div>${t ? `<figcaption>${t}</figcaption>` : ''}`;
const fig = (n, t, alt) => `<figure class="fig" style="--r:${ratio(n)}">${shut(n, t, alt)}</figure>`;
const photo = (n, t, share = 1) => `<figure class="photo" style="flex:${share} 1 0">${shut(n, t)}</figure>`;
const row = (...f) => `<div class="row">${f.join('')}</div>`;
const strips = (list, on = 0) => `<div class="strips">${list.map(([inside, t, d = ''], i) => `<button class="strip ${i === on ? 'on' : ''}" data-strip aria-pressed="${i === on}">${inside}<span><b>${t}</b>${d}</span></button>`).join('')}</div>`;
const gallery = list => `<div class="gal"><div class="big">${list.map(([n, t], i) => `<figure class="${i ? '' : 'on'}"><div class="zoom">${img(n, t)}</div><figcaption>${t}</figcaption></figure>`).join('')}</div>
  <div class="pick">${list.map(([n, t], i) => `<button data-pic="${i}" class="${i ? '' : 'on'}" aria-label="Show ${t}">${img(n)}</button>`).join('')}</div></div>`;
const head = (t, d = '') => `<header><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}</header>`;
const data = r => `<dl class="data">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const key = (r, c = '') => `<dl class="key ${c}">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

/* Internship rooms and lights come from internship.js. It is a private home, so that file and the in-*.webp drawings are kept out of the public repository. */
var ROOMS = window.ROOMS || [];
const plan = (h, name) => { const n = `in-${name}-${h}`; return `${img(n, name === 'plan' ? 'Layout plan' : 'Electrical plan')}`; };
const finder = h => { const list = ROOMS.filter(r => r[0] === h);
  return `<figure class="finder ${h}"><div class="plan">${plan(h, 'plan')}<svg viewBox="0 0 1767 1476" aria-hidden="true">${list.map((r, i) => `<polygon data-room="${i}" points="${r[3]}"/>`).join('')}</svg></div>
  <figcaption><output>Choose a room to find it on the plan.</output></figcaption><div class="names">${list.map((r, i) => r[2] ? `<button data-room="${i}" data-say="${r[1]}, ${r[2]} mm" aria-pressed="false">${r[1]}</button>` : '').join('')}</div></figure>`; };
/* the apartment after dark. .map is the light falling on the plan; .act holds the doors, the fittings and the person */
const HALF = 1767, rooms = ROOMS.map((r, i) => { const o = r[0] === 'e' ? HALF : 0, p = r[3].split(' ').map(q => { const [x, y] = q.split(',').map(Number); return [x + o, y]; }); return { i, name: r[1], half: r[0], pts: p, to: Math.max(...p.map(q => q[0])), lamps: r[4].map(([k, x, y]) => [k, x + o, y]) }; });
const POOL = { d: 138, p: 128, s: 80, c: 380 }, SAY = { d: 'downlight', p: 'pendant', s: 'spotlight', c: 'chandelier' };
const walk = h => { const o = h === 'e' ? HALF : 0, box = `${o} 0 ${HALF} 1476`, list = rooms.filter(r => r.half === h || (h === 'e' && r.to > HALF)), pts = r => r.pts.map(p => p.join()).join(' '), W = window.WALK || { doors: {} };
  const spill = (key, [x, y, l, shut]) => { const a = shut * Math.PI / 180, X = x + l * Math.cos(a), Y = y + l * Math.sin(a), nx = -Math.sin(a), ny = Math.cos(a), tx = Math.cos(a) * 60, ty = Math.sin(a) * 60; return [1, -1].map(k => `<polygon data-side="${k}" fill="url(#glow-s${h}-${key})" points="${x},${y} ${X},${Y} ${X + nx * k * 210 + tx},${Y + ny * k * 210 + ty} ${x + nx * k * 210 - tx},${y + ny * k * 210 - ty}"/>`).join(''); };
  return `<figure class="finder walk ${h}"><div class="plan">${img('in-walk-' + h, 'Layout plan after dark')}
  <svg class="map" viewBox="${box}" aria-hidden="true"><defs><radialGradient id="glow-d${h}"><stop offset="0" stop-color="#fffaf0"/><stop offset=".3" stop-color="#ffefd2" stop-opacity=".86"/><stop offset=".65" stop-color="#ffe0b0" stop-opacity=".3"/><stop offset="1" stop-color="#ffdaa0" stop-opacity="0"/></radialGradient><radialGradient id="glow-p${h}"><stop offset="0" stop-color="#ffe9c0"/><stop offset=".4" stop-color="#ffd79a" stop-opacity=".7"/><stop offset="1" stop-color="#ffc87a" stop-opacity="0"/></radialGradient><radialGradient id="glow-t${h}"><stop offset="0" stop-color="#d8dce6" stop-opacity=".95"/><stop offset=".45" stop-color="#b9c1d2" stop-opacity=".5"/><stop offset="1" stop-color="#8d99b3" stop-opacity="0"/></radialGradient>
  ${Object.entries(W.doors).map(([k, [x, y, l, a]]) => `<radialGradient id="glow-s${h}-${k}" gradientUnits="userSpaceOnUse" cx="${x + l / 2 * Math.cos(a * Math.PI / 180)}" cy="${y + l / 2 * Math.sin(a * Math.PI / 180)}" r="205"><stop offset="0" stop-color="#ffe3b4" stop-opacity=".95"/><stop offset=".5" stop-color="#ffd99c" stop-opacity=".5"/><stop offset="1" stop-color="#ffd38f" stop-opacity="0"/></radialGradient>`).join('')}${list.map(r => `<clipPath id="clip-${h}${r.i}"><polygon points="${pts(r)}"/></clipPath>`).join('')}</defs>
  <rect x="${o - 40}" y="-40" width="${HALF + 80}" height="1556" fill="#4a5672"/><circle class="torchlight" r="150" fill="url(#glow-t${h})"/>
  ${Object.entries(W.doors).map(([k, d]) => `<g class="spill" data-door="${k}">${spill(k, d)}</g>`).join('')}
  ${list.map(r => `<g class="rm" data-rm="${r.i}" clip-path="url(#clip-${h}${r.i})"><polygon class="amb" points="${pts(r)}"/>${r.lamps.map(([k, x, y], n) => `<circle class="pool ${k}" style="--n:${n}" cx="${x}" cy="${y}" r="${POOL[k]}" fill="url(#glow-${k === 'd' || k === 's' ? 'd' : 'p'}${h})"/>`).join('')}</g>`).join('')}</svg>
  <svg class="act" viewBox="${box}" aria-hidden="true">${list.map(r => `<polygon class="pickroom" data-walk="${r.name}" points="${pts(r)}"/>`).join('')}
  ${Object.entries(W.doors).map(([k, [x, y, l, shut, , glass]]) => `<g class="leaf ${glass ? 'glass' : ''}" data-door="${k}" transform="translate(${x} ${y}) rotate(${shut})"><rect y="-5.5" width="${l}" height="11"/><circle cx="${l - 15}" cy="0" r="4.5"/></g>`).join('')}
  ${list.map(r => `<g class="bulbs" data-rm="${r.i}">${r.lamps.map(([k, x, y], n) => `<circle class="bulb" style="--n:${n}" cx="${x}" cy="${y}" r="${k === 'c' ? 20 : k === 'p' ? 11 : 6.5}"/>`).join('')}</g>`).join('')}
  <g class="person"><ellipse class="shade" cx="-7" cy="9" rx="30" ry="36"/><ellipse class="foot-l" cy="-13" rx="17" ry="8"/><ellipse class="foot-r" cy="13" rx="17" ry="8"/><ellipse class="arm-l" cy="-28" rx="14" ry="7.5"/><ellipse class="arm-r" cy="28" rx="14" ry="7.5"/><rect class="body" x="-15" y="-27" width="30" height="54" rx="15"/><circle class="face" cx="4" r="14.5"/><circle class="hair" cx="-2" r="15.5"/></g></svg></div>
  <div class="names">${list.filter(r => r.half === h).map(r => `<button data-walk="${r.name}" aria-pressed="false">${r.name}</button>`).join('')}</div></figure>`; };
/* numbered points on a drawing, with their names below */
const spots = (n, t, list) => `<figure class="fig spots" style="--r:${ratio(n)}"><div class="zoom">${img(n, t)}${list.map(([, x, y], i) => `<button class="spot" data-spot="${i}" style="left:${x}%;top:${y}%" aria-label="${list[i][0]}">${i + 1}</button>`).join('')}</div>
  <ol>${list.map(([l], i) => `<li><button data-spot="${i}"><b>${i + 1}</b>${l}</button></li>`).join('')}</ol></figure>`;
/* two drawings in one place, with a button to change between them */
const swap = (n1, t1, n2, t2, ask1, ask2) => `<figure class="fig swap" style="--r:${ratio(n1)}"><div class="zoom">${img(n1, t1, 'b')}${img(n2, t2, 'a')}</div>
  <figcaption><span class="is-b">${t1}</span><span class="is-a">${t2}</span><button class="chip" data-swap="${ask1}|${ask2}" aria-pressed="false">${ask2}</button></figcaption></figure>`;

/* site photographs on a fixed grid. Press a small one and it changes places with the large one; tabs, when there are any, choose a set */
const frames = (side, pics, on = 1) => `<div class="album ${side} n${pics.length} ${on ? 'on' : ''}">${pics.map(([n, t], k) => `<button class="shot s${k}" data-shot aria-label="${t}">${img(n, t)}</button>`).join('')}<p>${pics[0][1]}</p></div>`;
const albums = (side, sets) => `<div class="ears">${sets.map(([t], i) => `<button data-tab="${i}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${t}</button>`).join('')}</div><div class="sheets">${sets.map(([, p], i) => frames(side, p, !i)).join('')}</div>`;

/* the Goa sections, for the sun. Units: the section drawing is 2000 wide. cut = what stops light, half = louvres and posts that let some through */
const roof = (l, a, b, r) => [[l, 298, a, 62, a, 72, l + 24, 298], [b, 62, r, 298, r - 24, 298, b, 72]], box = (x, y, X, Y) => [x, y, X, y, X, Y, x, Y];
const HOUSE = {
  b: { rooms: [box(546, 300, 1184, 487), box(1200, 300, 1454, 487), box(1454, 357, 1470, 487), box(546, 497, 1454, 684), box(1454, 554, 1470, 684), box(546, 487, 742, 497), box(908, 487, 1093, 497), box(892, 684, 1108, 692), box(908, 692, 1093, 702),
      /* the cut stair is left out, so it stays red */ box(546, 585, 602, 597), ...[597, 607, 617.5, 628.5, 640, 651, 662, 673].map((y, i) => box(602 + i * 17.6, y, 619.6 + i * 17.6, Math.min(684, y + 22)))],
    cut: [...roof(373, 893, 1108, 1628), box(405, 487, 530, 497), box(742, 487, 908, 497), box(1093, 487, 1595, 497), box(530, 300, 546, 710), box(1184, 300, 1200, 490), box(1454, 300, 1470, 356), box(1454, 497, 1470, 553), box(405, 300, 430, 311), box(1570, 300, 1595, 311), box(546, 585, 602, 597), [602, 597, 620, 597, 742, 684, 700, 684]],
    half: [box(397, 312, 438, 474), box(1562, 312, 1603, 474), box(1048, 634, 1134, 676), box(1254, 634, 1382, 676), box(1228, 438, 1352, 480), [971, 608, 988, 608, 988, 650, 971, 650]],
    lamps: [[682, 300, 546, 816], [1000, 300, 818, 1184], [1328, 300, 1200, 1470], [660, 497, 546, 816], [1000, 497, 818, 1184], [1328, 497, 1200, 1470]] },
  a: { rooms: [box(579, 300, 1184, 487), box(1200, 300, 1406, 487), box(594, 497, 1406, 684), box(908, 487, 1093, 497)],
    cut: [...roof(435, 890, 1110, 1565), box(479, 487, 908, 497), box(1093, 487, 1522, 497), box(1184, 300, 1200, 487), box(578, 497, 594, 553), box(578, 627, 594, 684), box(1406, 497, 1422, 710)],
    half: [box(453, 300, 479, 710), box(1522, 300, 1547, 710), box(489, 312, 579, 474), box(1422, 312, 1511, 474)],
    lamps: [[700, 300, 579, 925], [1100, 300, 925, 1184], [1300, 300, 1200, 1406], [700, 497, 594, 925], [1000, 497, 818, 1203], [1300, 497, 1203, 1406]] } };
const poly = p => 'M' + p.map((v, i) => (i && i % 2 === 0 ? 'L' : i ? ' ' : '') + v).join('') + 'Z';
let suns = 0;
const rays = (k, view, style = '', soft = 0) => { const h = HOUSE[k], u = ++suns; return `<svg class="rays" data-house="${k}" viewBox="${view}" style="${style}" aria-hidden="true"><defs><clipPath id="clip-r${u}"><path clip-rule="evenodd" d="${h.rooms.map(poly).join('')}"/></clipPath>${soft ? `<filter id="glow-f${u}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${soft}"/></filter>` : ''}
  ${h.lamps.map(([x, y], i) => `<radialGradient id="glow-l${u}-${i}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y + 8}" r="250" gradientTransform="translate(0 ${y * -.02})"><stop offset="0" stop-color="#ffd48c"/><stop offset=".35" stop-color="#d9a35c" stop-opacity=".92"/><stop offset="1" stop-color="#8a5a34" stop-opacity=".12"/></radialGradient>`).join('')}</defs>
  <g clip-path="url(#clip-r${u})"><rect class="sunlit" width="2000" height="712"/><g ${soft ? `filter="url(#glow-f${u})"` : ''}><path class="cast"/><path class="cast slats"/></g>${h.lamps.map(([, y, a, b], i) => `<rect class="lampglow" x="${a}" y="${y}" width="${b - a}" height="${y < 400 ? 187 : 205}" fill="url(#glow-l${u}-${i})"/>`).join('')}</g></svg>`; };

/* internship: the layers of the floor, from the base up; each sits 18.003% of the drawing above the last */
const FLOOR = [['base', 'Base', 2.2681, 72.368, 95.5234], ['walls', 'Walls', 3.8675, 53.5552, 93.9241], ['glass', 'Windows and glazing', 2.2681, 35.449, 93.5461], ['cabinets', 'Cabinets', 13.4053, 20.2546, 77.989], ['furniture', 'Furniture', 5.4668, .947, 88.1665]];   // file, name, left, top, width in % of the exploded drawing

// name, label, how far (in % of the drawing) the layer drops when the ceiling is assembled
const LAYERS = [
  ['structure', 'Structure', 67.2], ['electrical', 'Electrical services', 54.6], ['suspension', 'Ceiling suspension', 40.7],
  ['ceiling', 'Complete ceiling', 28.6], ['lighting', 'Lighting and extract', 16.6],
];

/* page = index of the section's first page; stage = the table colour behind the magazine; tab = shown in the bar */
const SECTIONS = [
  { id: 'cover', name: '', page: 0, stage: '#c9d4dc' },
  { id: 'profile', name: 'Profile', page: 1, stage: '#c9d4dc' },
  { id: 'contents', name: 'Contents', page: 2, stage: '#c9d4dc', tab: 1 },
  { id: 'youth-centre', name: 'Youth Centre', page: 3, stage: '#a9bbc7', tab: 1 },
  { id: 'restaurant', name: 'Restaurant', page: 13, stage: '#cdb6b2', tab: 1 },
  { id: 'internship', name: 'Internship', page: 20, stage: '#a9bbc7', tab: 1 },
  { id: 'goa', name: 'Goa Residency', page: 29, stage: '#d3c9b6', tab: 1 },
  { id: 'resume', name: 'Résumé', page: 39, stage: '#c9d4dc', tab: 1 },
];

const PAGES = [];
const add = (cls, ...html) => PAGES.push({ cls, html: html.join('').replace(/(\d) mm/g, '$1\u00a0mm') });

/* ---------- 0–2  Cover, profile, contents ---------- */
add('cover', `<div class="plate">${img('cover-exploded', 'Exploded axonometric of the Youth Centre')}<div class="torch" aria-hidden="true">${img('cover-exploded')}</div></div>
  <div class="name"><h1>Khushi Vijay</h1><p><span>Interior Design Portfolio<br>Adaptive reuse, ceilings, residential</span><span>2026</span></p></div>`);

add('profile',
  photo('rn-connection', 'Youth Centre, workshop and fabrication lab', 1),
  head('Profile', 'I am a space design student at Anant National University, with a minor in fashion communication. I work from the drawing outwards: how a space is planned, what holds it up, how each layer is fixed, and what it is like to use.'),
  `<ol class="when">${[[29, 'May', 'Goa Artist Residency'], [20, 'Summer', 'Internship'], [13, 'October', 'Restaurant'], [3, 'November', 'Youth Centre']].map(([p, m, t]) => `<li><button data-go="${p}"><b>${m} 2026</b><span>${t}</span></button></li>`).join('')}</ol>`,
  data([['Studying', 'Space Design, Semester 6'], ['Software', 'AutoCAD, Rhino, Illustrator, Photoshop, Canva']]));

{ const list = [[3, 'rn-library', 'Youth Centre', 'Adaptive reuse, Ahmedabad', 'November 2026'], [13, 'rs-under', 'Restaurant', 'Ceilings, services and assembly', 'October 2026'], [20, 'in-iso', 'Internship', 'Sukriti Kanoria Design Studio, Kolkata', 'Summer 2026'], [29, 'go-land', 'Goa Artist Residency', 'Two-storey house around a skylit court', 'May 2026'], [39, 'yc-structural', 'Résumé', 'Education, experience, software', '']];
add('contents navy', head('Contents'),
  `<ol>${list.map(([p, , t, d, w], i) => `<li><button data-go="${p}" data-peek="${i}"><b>${p}</b><span class="t">${t}<small>${d}</small></span><span class="w">${w}</span></button></li>`).join('')}</ol>
  <div class="peek">${list.map(([, n], i) => img(n, '', (i ? '' : 'on ') + (n.startsWith('rn') ? 'full' : ''))).join('')}</div>`); }

/* ---------- 3–12  Youth Centre ---------- */
add('opener navy', photo('rn-landing', '', 1),
  head('Youth Centre', 'The Ahmedabad Management Association is reworked as a place for young people to make, learn and perform. The concrete structure, auditorium and garden stay. New rooms are set along one central corridor, divided by glass and translucent polycarbonate so that the work inside stays visible.'),
  data([['Type', 'Adaptive reuse, Space Design Studio, Semester 5'], ['Location', 'Ahmedabad'], ['Team', 'Khushi Vijay and Vidya Gadhvi']]));

add('sky', head('Existing building', 'A long two-storey block between a road and a planted garden, with deep window grids and round openings.'),
  fig('yc-site', 'Site axonometric'),
  strips([['ph-facade', 'Garden façade'], ['ph-window', 'Library window'], ['ph-stair', 'Stair and lightwell'], ['ph-screen', 'Entrance screen'], ['ph-audi', 'Auditorium'], ['ph-garden', 'Garden']].map(([n, t]) => [img(n, t), t])));

add('side', head('Building assembly'),
  `<div class="beside"><ol>${['Roof and skylights', 'First-floor shell', 'Façade screens', 'First-floor fit-out', 'Ground-floor shell', 'Ground-floor fit-out', 'Auditorium seating'].map(t => `<li>${t}</li>`).join('')}</ol>${fig('yc-exploded', 'Exploded axonometric, 1:200')}</div>`);

add('sand', head('Plans', 'One corridor links every room and ends at the auditorium. The raised fabrication lab takes the centre, so making is the first thing visitors pass.'),
  `<figure class="fig swap" style="--r:${ratio('iso-ff')}"><div class="zoom">${img('iso-ff', 'First-floor isometric', 'b')}${img('iso-gf', 'Ground-floor isometric', 'a')}</div>
  <figcaption><span class="is-b">First-floor isometric, 1:250</span><span class="is-a">Ground-floor isometric, 1:250</span><button class="chip" data-swap="Show first floor|Show ground floor" aria-pressed="false">Show ground floor</button></figcaption></figure>`,
  fig('yc-plan', 'Ground floor on site'));

add('walk sky', head('Long sections', 'Move the slider to walk through the building, from one end to the other.'),
  ...[['yc-section', 'Perspective section A'], ['yc-section-b', 'Perspective section B']].map(([n, t]) => `<figure class="pass" style="--r:${ratio(n)}"><div>${img(n, t)}</div><figcaption>${t}</figcaption></figure>`),
  `<label class="range"><span>Start</span><input type="range" min="0" max="100" value="12" data-var="--t" aria-label="Walk through the sections"><span>End</span></label>`);

add('', head('Cross sections', 'The cross sections cut the central corridor, under the existing roof lights.'),
  photo('rn-workshop', 'Workshop on the ground floor, looking into the fabrication lab'), row(fig('yc-tC', 'Transverse section C'), fig('yc-tD', 'Transverse section D')));

add('sand', head('Digital fabrication lab', 'A glazed room on a raised platform, reached by five risers at each end. The platform is edged in ISMB150 steel beams.'),
  fig('fab-plan', 'Plan, 1:50'), fig('fab-aa', 'Longitudinal section A-A, 1:50'),
  key([['16,511', 'overall length, mm'], ['6,795', 'overall width, mm'], ['+750', 'platform level, mm'], ['2,950', 'height above it, mm']], 'four'));

add('bleed', photo('rn-fablab', '', 1), head('Inside the lab', 'Benches, machines and storage are set out in two rows, so a group can work around each table.'),
  fig('fab-bb', 'Longitudinal section B-B, 1:50'));

add('dark', head('Ground floor'), gallery([['rn-display', 'Display and exhibition space'], ['rn-connection', 'Workshop and fabrication lab'], ['rn-workshop', 'Workshop, looking into the fabrication lab'], ['rn-bench', 'Fabrication lab bench, against the louvred front'], ['rn-shelf', 'Suspended material display']]));
add('dark', head('First floor'), gallery([['rn-library', 'Interactive digital library'], ['rn-media', 'Media studio, with modular seating'], ['rn-cowork', 'Co-working space']]));

/* ---------- 13–19  Restaurant ---------- */
add('opener red', `<div class="panel">${fig('rs-under', '', 'The four ceiling systems from below')}</div>`,
  head('Restaurant', 'Each part of the restaurant is defined by its ceiling. A mirrored coffer marks the main dining room, a run of vaults covers the quieter rooms, and a clip-in panel system serves the kitchen.'),
  data([['C1 Mirror coffer', 'Main dining, underside at +3150 mm'], ['C2, C3 Barrel vault', 'Library, conversation pit and private dining'], ['C4 Clip-in panel', 'Kitchen, finished at +2700 mm']]));

add('', head('Furniture plan'), fig('rs-plan', 'Furniture and equipment plan, 1:50'), fig('rs-section', 'Dining longitudinal section, 1:50'),
  key([['P01', 'Walnut ribs and posts, 34 × 125 mm'], ['P03', 'Fluted toughened glass, 10 mm'], ['V06', 'Flexible gypsum board, 2 × 12 mm'], ['V07', 'Walnut-veneered MDF ribs, 120 × 290 mm']]));

add('sky', head('Reflected ceiling plan'), fig('rs-rcp', 'Reflected ceiling plan, 1:50'), fig('rs-service', 'Service longitudinal section, 1:50'),
  key([['V02', 'M8 GI threaded-rod hangers'], ['V04', 'Mineral wool, 50 mm'], ['V05', 'CNC-cut MDF formers, 18 mm at 400 mm'], ['K03', 'Clip-in carriers at 600 mm']]));

add('sand', head('Ceiling details'),
  `<div class="dets">${[['1', 'C1 Mirror coffer', ['M8 GI threaded-rod hanger', 'GI primary and furring channel', '18 mm WBP ply backing', '6 mm bronze safety mirror', '150 × 200 mm walnut-veneered rib']], ['2', 'C2, C3 Barrel vault', ['M8 GI threaded-rod hanger', '50 mm mineral wool', '18 mm MDF former at 400 mm', '2 × 12 mm flexible gypsum', '120 × 290 mm walnut-veneered rib']], ['3', 'C4 Kitchen clip-in', ['M8 threaded rod at 1200 mm', 'GI primary channel at 1200 mm', 'Clip-in carrier at 600 mm', '0.7 mm aluminium panel', 'RAL 9010 finish']]]
    .map(([n, t, l]) => `<div class="det">${fig('rs-d' + n, '', t + ', exploded')}<div><h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div></div>`).join('')}</div>`);

add('pull', head('Ceiling assembly', 'Move the slider to bring the layers together.'),
  `<div class="stack">${img('ex-base', 'Restaurant floor and walls')}${LAYERS.map(([n, t, d]) => `<img class="lay" data-drop="${d}" src="${src('ex-' + n)}" alt="${t}" draggable="false">`).join('')}
  <ul>${LAYERS.map(([, t], i) => `<li style="top:${[8, 21, 34.6, 47.5, 59][i]}%">${t}</li>`).join('')}</ul></div>
  <label class="range"><span>Assembled</span><input type="range" class="pull" min="0" max="100" value="100" aria-label="Pull the ceiling layers apart"><span>Exploded</span></label>`);

add('', head('Lighting', 'Each room has its own fitting, placed on the ceiling grid.'), fig('rs-light', 'Light placement plan, 1:50'), fig('rs-elec-sec', 'Dining electrical section, 1:50'),
  key([['L01', 'Main dining: 24 opal downlights, 4 pendants'], ['L02', 'Library: 11 round downlights'], ['L03', 'Private dining: 6 round downlights'], ['L04', 'Kitchen: 12 rectangular downlights']]));

add('bleed mats', strips([['walnut', 'Walnut veneer', 'Ribs, posts and rails'], ['bronze', 'Bronze mirror', '6 mm safety, coffers'], ['fluted', 'Fluted glass', '10 mm toughened, screens'], ['gypsum', 'Flexible gypsum', '2 × 12 mm, vaults'], ['alu', 'Aluminium panel', '0.7 mm, RAL 9010'], ['wool', 'Mineral wool', '50 mm, above vaults']].map(([k, t, d]) => [`<i class="sw ${k}"></i>`, t, d]), 1),
  head('Materials', 'Walnut and bronze are kept to the dining rooms. The kitchen uses wipeable aluminium and stainless steel.'),
  fig('rs-installed', 'Installed ceilings and electrical services, 1:50'));

/* ---------- 20–28  Internship ---------- */
add('opener navy lined', photo('in-plan', ''),
  head('Internship', 'I interned at Sukriti Kanoria Design Studio in Kolkata, working on apartment renovations and a commercial jewellery store. The main project was the renovation of this private apartment: its plans, lighting, electrical layout and isometrics.'),
  data([['Studio', 'Sukriti Kanoria Design Studio, Kolkata'], ['Worked on', 'Apartment renovations and a commercial jewellery store'], ['Main project', 'Private residence, 32.8 m long, two wings around a stair and lift']]));

add('half parch', head('Family wing'), finder('w'));
add('half parch', head('Living wing'), finder('e'));

add('half dusk', head('Coming home', 'Choose a room. The person walks there, the door opens, and the lights come on.'), walk('w'));
add('half dusk', `<header class="board"><button class="chip" data-tour aria-pressed="false">Walk the whole home</button><button class="chip plain" data-off>Lights off</button><p><output class="say" aria-live="polite"></output></p></header>`, walk('e'));

/* the electrical drawing, with what each room holds; point at a room to find it */
{ const n = (r, k) => r[4].filter(l => l[0] === k).length, two = [...new Map(ROOMS.map((r, i) => [r[1], i])).values()], half = Math.ceil(two.length / 2);
  const col = ids => `<table><thead><tr><th>Room</th><th>Down</th><th>Pend.</th><th>Spot</th></tr></thead><tbody>${ids.map(i => `<tr data-row="${i}"><th>${ROOMS[i][1]}</th>${['d', 'p', 's'].map(k => `<td>${n(ROOMS[i], k) || ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  add('parch wires', head('Electrical layout', 'Point at a room in the list to find it on the drawing.'),
    `<figure class="fig wide" style="--r:${ratio('in-ele')}"><div class="zoom">${img('in-ele', 'Electrical plan with services')}<svg viewBox="0 0 3534 1476" aria-hidden="true">${rooms.map(r => `<polygon data-row="${r.i}" points="${r.pts.map(p => p.join()).join(' ')}"/>`).join('')}</svg></div></figure>`,
    `<div class="tables">${col(two.slice(0, half))}${col(two.slice(half))}</div>`,
    key([['105', 'recessed downlights, 12 W, 3000 K'], ['14', 'pendant lights'], ['6', 'adjustable spotlights'], ['2', 'chandeliers'], ['36', 'switchboards'], ['6', 'ceiling fans']], 'three')); }

add('build parch', head('From base to whole', 'The floor stays still. Everything else settles onto it, one layer at a time.'),
  `<div class="stack drop">${FLOOR.map(([n, t, x, y, w], i) => `<div class="lay" data-i="${i}"><img src="${src('in-x-' + n)}" alt="${t}" draggable="false" style="left:${x}%;top:${y}%;width:${w}%"></div>`).join('')}<img class="whole" src="${src('in-iso')}" alt="Finished floor, isometric" draggable="false"></div>
  <ul class="steps">${FLOOR.map(([, t], i) => `<li data-i="${i}" style="top:${80.6 - i * 17.46}cqw">${t}</li>`).join('')}</ul>
  <label class="range"><button class="chip" data-play>Play</button><input type="range" id="drop" min="0" max="100" step=".5" value="0" aria-label="Settle the layers onto the floor"></label>`);

/* other work at the studio: photographs taken on site, kept with internship.js */
add('studio', head('Apartment renovation', 'Another home I worked on at Sukriti Kanoria Design Studio, photographed as it neared completion.'),
  albums('out-l', [['Bathroom', [['in-st-bath1', 'Terrazzo walls and a blue tiled floor'], ['in-st-bath2', 'Vanity against terracotta tiles'], ['in-st-bath3', 'Shower']]],
    ['Bedroom', [['in-st-bed1', 'Bedroom with arched headboards and a full-height wardrobe'], ['in-st-bed2', 'Wallpaper and rounded side unit'], ['in-st-bed3', 'Beds beside the window']]],
    ['Cupboard', [['in-st-cup1', 'Cupboard with round timber knobs and a curved base'], ['in-st-cup2', 'The same cupboard, open'], ['in-st-cup3', 'Shelves and knobs in detail']]]]));
add('studio', head('Jewellery store', 'A commercial interior I worked on at the studio, photographed while it was being finished.'),
  frames('out-r', [['in-st-shop1', 'Mounting the sign on the textured wall'], ['in-st-shop2', 'Entrance, with a glass-block wall and hung display boxes'], ['in-st-shop3', 'Timber display boxes on steel rods'], ['in-st-shop5', 'Patterned floor tiles'], ['in-st-shop6', 'Textured wall finish']]));

/* ---------- 29–38  Goa ---------- */
add('opener long parch', spots('go-land', 'Site isometric', [['Residency, two floors', 53, 47], ['Coconut, areca and mango grove', 21, 37], ['Kitchen garden and bananas', 38, 40], ['Paddy strips', 62, 20], ['Laterite wall and track', 66, 66]]),
  head('Goa Artist Residency', 'A house for artists on a planted plot in Goa. The rooms wrap a court that is open to the sky, so daylight reaches the middle of both floors, and a deep verandah shades the outside.'),
  data([['Type', 'Residential, Space Design Studio, Semester 4'], ['Ground floor', 'Living, dining, studio and one bedroom'], ['First floor', 'Two bedrooms, living, kitchen and open terrace']]));

add('parch brim', head('Four sides', 'Tall timber louvres screen the front and rear. The two sides open onto a railed verandah.'),
  swap('go-front', 'Front elevation, 1:50', 'go-rear', 'Rear elevation, 1:50', 'See the front', 'See the rear'), swap('go-left', 'Left side elevation, 1:50', 'go-right', 'Right side elevation, 1:50', 'See the left side', 'See the right side'));

{ const L = { a: [15.996, 31.539, 'a'], b: [153.511, 31.804, 'b'] };   // where the house stands on each strip, in cqw
  const outline = k => { const [x, w, h] = L[k], u = w / 2000, e = h === 'a' ? [[435, 298], [890, 60], [1110, 60], [1565, 298], [1547, 298], [1547, 712], [453, 712], [453, 298]] : [[371, 298], [890, 60], [1110, 60], [1630, 298], [1604, 298], [1596, 480], [1596, 712], [404, 712], [404, 480], [396, 298]]; return e.map(([X, Y]) => `${((x + X * u) / 2).toFixed(3)}% calc(100% - ${((712 - Y) * u).toFixed(3)}cqw)`).join(); };
  const strip = (n, at, names, k) => `<div class="land" style="top:${at}cqw"><img src="${src(n)}" alt="Site sectional elevation" draggable="false"><img class="own" src="${src(n)}" alt="" draggable="false" style="clip-path:polygon(${outline(k)})">${rays(k, '0 0 2000 712', `left:${L[k][0]}cqw;bottom:0;width:${L[k][1]}cqw`)}<i class="soil"></i>${names.map(([t, x], i) => `<span class="${i ? '' : 'us'}" style="left:${x}cqw">${t}</span>`).join('')}</div>`;
  const land = strip('go-day1', 60, [['Residency', 32], ['Agro museum', 86], ['Building under construction', 138], ['Cowshed museum', 167]], 'a') + strip('go-day3', 101, [['Residency', 169], ['Existing guest houses', 14], ['Agro museum', 84], ['Café', 153]], 'b');
  const day = a => `<label class="range"><span>Morning</span><input type="range" class="day" min="0" max="100" step=".5" value="36" aria-label="${a}"><span>Night</span></label>`, sky = '<div class="sky"><i class="stars"></i><i class="sun"></i></div>';
  add('site', sky, land, head('One day on the land', 'Move the sun. Both site sections run across the two pages.'), day('Move the sun across the site'));
  add('site', sky, land, day('Move the sun across the site'));
  /* the same sun, close up: section B-B across both pages, with real shadows worked out from the cut walls, slabs and roof */
  const scene = `<div class="near"><img class="grove" src="${src('go-grove')}" alt="" draggable="false"><img src="${src('go-house')}" alt="Section B-B" draggable="false">${rays('b', '300 0 1400 712.5', 'inset:0', 2.2)}<svg class="panes" viewBox="300 0 1400 712.5" aria-hidden="true"><path d="M1127 359h55v70h-55zM1203 359h197v70h-197zM819 556h133v70h-133z"/></svg></div><i class="earth"></i>`;
  add('site inside', sky, scene, head('Light in the house', 'Move the sun and watch the light travel through the open court.'), '<p class="hour"><b></b><span></span></p>', day('Move the sun through the house'));
  add('site inside', sky, scene, '<p class="hour"><b></b><span></span></p>', day('Move the sun through the house')); }

add('parch', head('Ground floor'), fig('go-gf', 'Ground floor plan, 1:50'),
  '<p>Living, dining and the studio open onto the skylit court, with the kitchen and stair along the back.</p>');
add('parch', head('First floor'), fig('go-ff', 'First floor plan, 1:50'),
  '<p>Two bedrooms, a living room and an open terrace look over the void. The verandah runs around all four sides.</p>');

add('parch brim', head('Sections', 'Both sections pass through the open court.'), fig('go-sa', 'Section A-A, 1:50'), fig('go-sb', 'Section B-B, 1:50'));
add('parch', head('Roof', 'Mangalore tiles on four slopes, falling away from one opening to the sky.'), fig('go-roof', 'Roof plan, 1:75'));

/* ---------- 39–41  Résumé and back cover ----------
   The phone number is kept out of this file because the repository is public; phone.js supplies it. */
add('cv', head('Khushi Vijay', 'Space design student with a minor in fashion communication.'),
  '<h3>Education</h3>', data([['University', 'Anant National University'], ['Course', 'Space Design, currently Semester 6'], ['Minor', 'Fashion communication']]),
  '<h3>Experience</h3>', data([['Summer 2026', '<b>Sukriti Kanoria Design Studio, Kolkata</b><br>Apartment renovations and a commercial jewellery store, including the layout, lighting and electrical drawings and isometrics for a private residence.']]),
  '<h3>Contact</h3>', data([['Email', '<a href="mailto:khushi.v2110@gmail.com">khushi.v2110@gmail.com</a>'], ...(window.PHONE ? [['Phone', `<a href="tel:+91${PHONE}">${PHONE.slice(0, 5)} ${PHONE.slice(5)}</a>`]] : [])]));
add('cv sky', '<h3>Projects</h3>', data([['November 2026', '<button class="link" data-go="3">Youth Centre, Ahmedabad</button>Adaptive reuse, with Vidya Gadhvi.'], ['October 2026', '<button class="link" data-go="13">Restaurant</button>Ceiling design, services and assembly details.'], ['May 2026', '<button class="link" data-go="29">Goa Artist Residency</button>Two-storey house around a skylit court.']]),
  '<h3>Software</h3>', `<ul class="tags">${['AutoCAD', 'Rhino', 'Illustrator', 'Photoshop', 'Canva'].map(t => `<li>${t}</li>`).join('')}</ul>`,
  '<h3>Drawing and documentation</h3>', data([['Design', 'Plans, sections, elevations, axonometrics'], ['Technical', 'Reflected ceiling plans, lighting layouts, electrical routing, assembly details'], ['Presentation', 'Exploded drawings, perspective sections, sheet layout']]),
  '<h3>Languages</h3>', `<ul class="tags"><li>Hindi</li><li>English</li></ul>`);

add('back', '<p><b>Khushi Vijay</b><br>Interior Design Portfolio<br>2026</p>');
