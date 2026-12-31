/* Khushi Vijay, portfolio. Every page of the magazine lives in this file, in reading order.
   To add a project: add it to SECTIONS and add its pages, two at a time so spreads stay paired.
   To replace a drawing: save the new picture over assets/img/<name>.webp and run python3 sizes.py.
   Helpers: fig(name, caption)           a drawing at its true shape, full column width; tap to zoom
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
const mag = n => `<i class="mag" aria-hidden="true"></i>`;
const shut = (n, t, alt = t) => `<button class="zoom" data-zoom="${n}" aria-label="Zoom in: ${alt}" style="--r:${ratio(n)}">${img(n, alt)}${mag()}</button>${t ? `<figcaption>${t}</figcaption>` : ''}`;
const fig = (n, t, alt) => `<figure class="fig" style="--r:${ratio(n)}">${shut(n, t, alt)}</figure>`;
const photo = (n, t, share = 1) => `<figure class="photo" style="flex:${share} 1 0">${shut(n, t)}</figure>`;
const row = (...f) => `<div class="row">${f.join('')}</div>`;
const strips = (list, on = 0) => `<div class="strips">${list.map(([inside, t, d = ''], i) => `<button class="strip ${i === on ? 'on' : ''}" data-strip aria-pressed="${i === on}">${inside}<span><b>${t}</b>${d}</span></button>`).join('')}</div>`;
const gallery = list => `<div class="gal"><div class="big">${list.map(([n, t], i) => `<figure class="${i ? '' : 'on'}"><button class="zoom" data-zoom="${n}" aria-label="Zoom in: ${t}">${img(n, t)}${mag()}</button><figcaption>${t}</figcaption></figure>`).join('')}</div>
  <div class="pick">${list.map(([n, t], i) => `<button data-pic="${i}" class="${i ? '' : 'on'}" aria-label="Show ${t}">${img(n)}</button>`).join('')}</div></div>`;
const head = (t, d = '') => `<header><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}</header>`;
const data = r => `<dl class="data">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const key = (r, c = '') => `<dl class="key ${c}">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

/* Internship rooms and lights come from internship.js. It is a private home, so that file and the in-*.webp drawings are kept out of the public repository. */
var ROOMS = window.ROOMS || [];
const plan = (h, name) => { const n = `in-${name}-${h}`; return `${img(n, name === 'plan' ? 'Layout plan' : 'Electrical plan')}`; };
const finder = h => { const list = ROOMS.filter(r => r[0] === h);
  return `<figure class="finder ${h}"><div class="plan">${plan(h, 'plan')}<svg viewBox="0 0 1767 1476" aria-hidden="true">${list.map((r, i) => `<polygon data-room="${i}" points="${r[3]}"/>`).join('')}</svg><button class="zoom lone" data-zoom="in-plan-${h}" aria-label="Zoom in: layout plan">${mag()}</button></div>
  <figcaption><output>Choose a room to find it on the plan.</output></figcaption><div class="names">${list.map((r, i) => r[2] ? `<button data-room="${i}" data-say="${r[1]}, ${r[2]} mm" aria-pressed="false">${r[1]}</button>` : '').join('')}</div></figure>`; };
const GLOW = { d: 150, p: 170, s: 95, c: 400 };
const lights = h => { const list = ROOMS.filter(r => r[0] === h);
  return `<figure class="finder lights ${h}"><div class="plan">${plan(h, 'ele')}<svg viewBox="0 0 1767 1476" aria-hidden="true"><defs><radialGradient id="glow-${h}"><stop offset="0" stop-color="#ffb52e" stop-opacity=".85"/><stop offset=".35" stop-color="#ffcf6b" stop-opacity=".5"/><stop offset="1" stop-color="#ffe3a3" stop-opacity="0"/></radialGradient>${list.map((r, i) => `<clipPath id="clip-${h}${i}"><polygon points="${r[3]}"/></clipPath>`).join('')}</defs>
  <path class="night" fill-rule="evenodd" d="M0 0H1767V1476H0Z${list.map(r => 'M' + r[3].replace(/ /g, 'L') + 'Z').join('')}"/>
  ${list.map((r, i) => `<g data-lamp="${i}" data-n="${r[4].length}"><polygon class="night" points="${r[3]}"/><g class="glow" clip-path="url(#clip-${h}${i})">${r[4].map(([k, x, y]) => `<circle cx="${x}" cy="${y}" r="${GLOW[k]}" fill="url(#glow-${h})"/>`).join('')}</g>${r[4].map(([k, x, y]) => `<circle class="bulb" cx="${x}" cy="${y}" r="${k === 'c' ? 22 : 9}"/>`).join('')}</g>`).join('')}</svg></div>
  <div class="names">${list.map((r, i) => `<button data-lamp="${i}" aria-pressed="false">${r[1]}</button>`).join('')}</div></figure>`; };
/* numbered points on a drawing, with their names below */
const spots = (n, t, list) => `<figure class="fig spots" style="--r:${ratio(n)}"><div class="zoom">${img(n, t)}${list.map(([, x, y], i) => `<button class="spot" data-spot="${i}" style="left:${x}%;top:${y}%" aria-label="${list[i][0]}">${i + 1}</button>`).join('')}<button class="zoom lone" data-zoom="${n}" aria-label="Zoom in: ${t}">${mag()}</button></div>
  <ol>${list.map(([l], i) => `<li><button data-spot="${i}"><b>${i + 1}</b>${l}</button></li>`).join('')}</ol></figure>`;
/* two drawings in one place, with a button to change between them */
const swap = (n1, t1, n2, t2, ask1, ask2) => `<figure class="fig swap" style="--r:${ratio(n1)}"><div class="zoom">${img(n1, t1, 'b')}${img(n2, t2, 'a')}<button class="zoom lone" data-zoom="${n1}" data-pair="${n1}|${n2}" aria-label="Zoom in">${mag()}</button></div>
  <figcaption><span class="is-b">${t1}</span><span class="is-a">${t2}</span><button class="chip" data-swap="${ask1}|${ask2}" aria-pressed="false">${ask2}</button></figcaption></figure>`;

/* internship: the layers of the floor, from the base up; each sits 18.003% of the drawing above the last */
const FLOOR = [['base', 'Base'], ['walls', 'Walls'], ['glass', 'Windows and glazing'], ['cabinets', 'Cabinets'], ['furniture', 'Furniture']];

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
  { id: 'goa', name: 'Goa Residency', page: 27, stage: '#d3c9b6', tab: 1 },
  { id: 'resume', name: 'Résumé', page: 35, stage: '#c9d4dc', tab: 1 },
];

const PAGES = [];
const add = (cls, ...html) => PAGES.push({ cls, html: html.join('').replace(/(\d) mm/g, '$1\u00a0mm') });

/* ---------- 0–2  Cover, profile, contents ---------- */
add('cover', `<div class="plate">${img('cover-exploded', 'Exploded axonometric of the Youth Centre')}<div class="torch" aria-hidden="true">${img('cover-exploded')}</div></div>
  <div class="name"><h1>Khushi Vijay</h1><p><span>Interior Design Portfolio<br>Adaptive reuse, ceilings, residential</span><span>2026</span></p></div>`);

add('profile',
  photo('rn-connection', 'Youth Centre, workshop and fabrication lab', 1),
  head('Profile', 'I am a space design student at Anant National University, with a minor in fashion communication. I work from the drawing outwards: how a space is planned, what holds it up, how each layer is fixed, and what it is like to use.'),
  `<ol class="when">${[[27, 'May', 'Goa Artist Residency'], [20, 'Summer', 'Internship'], [13, 'October', 'Restaurant'], [3, 'November', 'Youth Centre']].map(([p, m, t]) => `<li><button data-go="${p}"><b>${m} 2026</b><span>${t}</span></button></li>`).join('')}</ol>`,
  data([['Studying', 'Space Design, Semester 6'], ['Software', 'AutoCAD, Rhino, Illustrator, Photoshop, Canva']]));

{ const list = [[3, 'rn-library', 'Youth Centre', 'Adaptive reuse, Ahmedabad', 'November 2026'], [13, 'rs-under', 'Restaurant', 'Ceilings, services and assembly', 'October 2026'], [20, 'in-iso', 'Internship', 'Private apartment, Kolkata', 'Summer 2026'], [27, 'go-land', 'Goa Artist Residency', 'Two-storey house around a skylit court', 'May 2026'], [35, 'yc-structural', 'Résumé', 'Education, experience, software', '']];
add('contents navy', head('Contents'),
  `<ol>${list.map(([p, , t, d, w], i) => `<li><button data-go="${p}" data-peek="${i}"><b>${p}</b><span class="t">${t}<small>${d}</small></span><span class="w">${w}</span></button></li>`).join('')}</ol>
  <div class="peek">${list.map(([, n], i) => img(n, '', (i ? '' : 'on ') + (n.startsWith('rn') ? 'full' : ''))).join('')}</div>`); }

/* ---------- 3–12  Youth Centre ---------- */
add('opener navy', photo('rn-workshop', '', 1),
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
  ...[['yc-section', 'Perspective section A'], ['yc-section-b', 'Perspective section B']].map(([n, t]) => `<figure class="pass" style="--r:${ratio(n)}"><div>${img(n, t)}<button class="zoom lone" data-zoom="${n}" aria-label="Zoom in: ${t}">${mag()}</button></div><figcaption>${t}</figcaption></figure>`),
  `<label class="range"><span>Start</span><input type="range" min="0" max="100" value="12" data-var="--t" aria-label="Walk through the sections"><span>End</span></label>`);

add('', head('Cross sections', 'The cross sections cut the central corridor, under the existing roof lights.'),
  photo('rn-landing', 'Entrance landing, with timber louvres shading the glazed front'), row(fig('yc-tC', 'Transverse section C'), fig('yc-tD', 'Transverse section D')));

add('sand', head('Digital fabrication lab', 'A glazed room on a raised platform, reached by five risers at each end. The platform is edged in ISMB150 steel beams.'),
  fig('fab-plan', 'Plan, 1:50'), fig('fab-aa', 'Longitudinal section A-A, 1:50'),
  key([['16,511', 'overall length, mm'], ['6,795', 'overall width, mm'], ['+750', 'platform level, mm'], ['2,950', 'height above it, mm']], 'four'));

add('bleed', photo('rn-fablab', '', 1), head('Inside the lab', 'Benches, machines and storage are set out in two rows, so a group can work around each table.'),
  fig('fab-bb', 'Longitudinal section B-B, 1:50'));

add('dark', head('Ground floor'), gallery([['rn-display', 'Display and exhibition space'], ['rn-workshop', 'Workshop, looking into the fabrication lab'], ['rn-connection', 'Workshop and fabrication lab'], ['rn-shelf', 'Suspended material display']]));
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

/* ---------- 20–26  Internship ---------- */
add('opener navy lined', photo('in-plan', ''),
  head('Internship', 'Drawings for a private apartment in Kolkata: how one large floor is shared between a family wing and a living wing, where every light sits, and how the interior goes together.'),
  data([['Period', 'Summer 2026'], ['Project', 'Private residence, Kolkata'], ['Size', '32.8 m long, two wings around a stair and lift']]));

add('half parch', head('Family wing'), finder('w'));
add('half parch', head('Living wing'), finder('e'));

add('half dusk', head('Lights on', 'Tap a room to switch on its lights.'), lights('w'));
add('half dusk', `<header class="board"><button class="chip" data-all aria-pressed="false">Switch on every light</button><p><output class="lit"></output></p></header>`, lights('e'));

add('parch', head('Electrical layout', 'Each room is wired back to its own switchboard.'), fig('in-ele-l', 'Formal living, bar and mandir, electrical plan, 1:25'), fig('in-ele', 'Whole apartment, electrical plan with services'),
  key([['105', 'recessed downlights, 12 W, 3000 K'], ['14', 'pendant lights'], ['6', 'adjustable spotlights'], ['2', 'chandeliers'], ['36', 'switchboards'], ['6', 'ceiling fans']], 'three'));

add('build parch', head('From base to whole', 'The floor stays still. Everything else settles onto it, one layer at a time.'),
  `<div class="stack drop">${FLOOR.map(([n, t], i) => `<img class="lay" data-i="${i}" src="${src('in-x-' + n)}" alt="${t}" draggable="false">`).join('')}<img class="whole" src="${src('in-iso')}" alt="Finished floor, isometric" draggable="false"></div>
  <ul class="steps">${FLOOR.map(([, t], i) => `<li data-i="${i}" style="top:${80.6 - i * 17.46}cqw">${t}</li>`).join('')}</ul>
  <label class="range"><button class="chip" data-play>Play</button><input type="range" id="drop" min="0" max="100" step=".5" value="0" aria-label="Settle the layers onto the floor"></label>`);

/* ---------- 27–34  Goa ---------- */
add('opener long parch', spots('go-land', 'Site isometric', [['Residency, two floors', 53, 47], ['Coconut, areca and mango grove', 21, 37], ['Kitchen garden and bananas', 38, 40], ['Paddy strips', 62, 20], ['Laterite wall, track and stone path', 66, 66]]),
  head('Goa Artist Residency', 'A house for artists on a planted plot in Goa. The rooms wrap a court that is open to the sky, so daylight reaches the middle of both floors, and a deep verandah shades the outside.'),
  data([['Type', 'Residential, Space Design Studio, Semester 4'], ['Ground floor', 'Living, dining, studio and one bedroom'], ['First floor', 'Two bedrooms, living, kitchen and open terrace']]));

add('parch', head('Four sides', 'Tall timber louvres screen the front and rear. The two sides open onto a railed verandah.'),
  swap('go-front', 'Front elevation, 1:75', 'go-rear', 'Rear elevation, 1:75', 'See the front', 'See the rear'), swap('go-left', 'Left side elevation, 1:75', 'go-right', 'Right side elevation, 1:75', 'See the left side', 'See the right side'));

{ const strip = (n, at, names) => `<div class="land" style="top:${at}cqw"><img src="${src(n)}" alt="Site sectional elevation" draggable="false"><i class="warm" style="left:${names[0][1]}cqw"></i><i class="soil"></i>${names.map(([t, x], i) => `<span class="${i ? '' : 'us'}" style="left:${x}cqw">${t}</span>`).join('')}</div>`;
  const land = strip('go-day1', 60, [['Residency', 32], ['Agro museum', 86], ['Building under construction', 146], ['Cowshed museum', 172]]) + strip('go-day3', 101, [['Residency', 169], ['Existing guest houses', 20], ['Agro museum', 84], ['Café', 154]]);
  const day = '<label class="range"><span>Morning</span><input type="range" class="day" min="0" max="100" value="36" aria-label="Move the sun across the site"><span>Night</span></label>';
  add('site', '<div class="sky"><i class="stars"></i><i class="sun"></i></div>', land, head('One day on the land', 'Move the sun. Both site elevations run across the two pages.'), day);
  add('site', '<div class="sky"><i class="stars"></i><i class="sun"></i></div>', land, day); }

add('parch', head('Ground floor'), fig('go-gf', 'Ground floor plan, 1:50'),
  '<p>Living, dining and the studio open onto the skylit court, with the kitchen and stair along the back.</p>');
add('parch', head('First floor'), fig('go-ff', 'First floor plan, 1:50'),
  '<p>Two bedrooms, a living room and an open terrace look over the void. The verandah runs around all four sides.</p>');

add('parch', head('Sections'), fig('go-sa', 'Section A-A, looking to the rear, 1:50'), fig('go-sb', 'Section B-B, with the entrance on the right, 1:50'));
add('parch', head('Roof', 'Mangalore tiles on four slopes, falling away from one opening to the sky.'), fig('go-roof', 'Roof plan, 1:75'));

/* ---------- 35–37  Résumé and back cover ----------
   The phone number is kept out of this file because the repository is public; phone.js supplies it. */
add('cv', head('Khushi Vijay', 'Space design student with a minor in fashion communication.'),
  '<h3>Education</h3>', data([['University', 'Anant National University'], ['Course', 'Space Design, currently Semester 6'], ['Minor', 'Fashion communication']]),
  '<h3>Experience</h3>', data([['Summer 2026', 'Internship. Private residence, Kolkata: layout, lighting and electrical drawings, and isometrics.'], ['Winter 2026', 'Internship']]),
  '<h3>Contact</h3>', data([['Email', '<a href="mailto:khushi.v2110@gmail.com">khushi.v2110@gmail.com</a>'], ...(window.PHONE ? [['Phone', `<a href="tel:+91${PHONE}">${PHONE.slice(0, 5)} ${PHONE.slice(5)}</a>`]] : [])]));
add('cv sky', '<h3>Projects</h3>', data([['November 2026', '<button class="link" data-go="3">Youth Centre, Ahmedabad</button>Adaptive reuse, with Vidya Gadhvi.'], ['October 2026', '<button class="link" data-go="13">Restaurant</button>Ceiling design, services and assembly details.'], ['May 2026', '<button class="link" data-go="27">Goa Artist Residency</button>Two-storey house around a skylit court.']]),
  '<h3>Software</h3>', `<ul class="tags">${['AutoCAD', 'Rhino', 'Illustrator', 'Photoshop', 'Canva'].map(t => `<li>${t}</li>`).join('')}</ul>`,
  '<h3>Drawing and documentation</h3>', data([['Design', 'Plans, sections, elevations, axonometrics'], ['Technical', 'Reflected ceiling plans, lighting layouts, electrical routing, assembly details'], ['Presentation', 'Exploded drawings, perspective sections, sheet layout']]),
  '<h3>Languages</h3>', `<ul class="tags"><li>Hindi</li><li>English</li></ul>`);

add('back', '<p><b>Khushi Vijay</b><br>Interior Design Portfolio<br>2026</p>');
