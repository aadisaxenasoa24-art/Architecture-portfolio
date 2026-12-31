/* Khushi Vijay, portfolio 2026. Every page of the magazine lives in this file, in reading order.
   To add a project: add it to SECTIONS and add its pages, two at a time so spreads stay paired.
   Helpers: fig(name, caption)           a drawing at its true shape, full column width; tap to enlarge
            photo(name, caption, share)  a render or photograph, cropped to take up the space that is left
            row(...figs)                 drawings side by side; photos(share, ...photos) for photographs
            head(title, text)            page title with an optional short text
            data([[label, value]])       a ruled table
            key([[code, text]])          a drawing legend */

const src = n => `assets/img/${n}.webp`;
const img = (n, alt = '', c = '') => `<img class="${c}" src="${src(n)}" alt="${alt}" loading="lazy" draggable="false">`;
const ratio = n => RATIO[n] || 1.5;
const shut = (n, t, alt = t) => `<button class="zoom" data-zoom="${n}" aria-label="Enlarge: ${alt}" style="--r:${ratio(n)}">${img(n, alt)}</button>${t ? `<figcaption>${t}</figcaption>` : ''}`;
const fig = (n, t, alt) => `<figure class="fig" style="--r:${ratio(n)}">${shut(n, t, alt)}</figure>`;
const photo = (n, t, share = 1) => `<figure class="photo" style="flex:${share} 1 0">${shut(n, t)}</figure>`;
const row = (...f) => `<div class="row">${f.join('')}</div>`;                                       // drawings side by side, equal height
const photos = (share, ...f) => `<div class="row" style="flex:${share} 1 0">${f.join('')}</div>`;  // photographs side by side
const head = (t, d = '') => `<header><h2>${t}</h2>${d ? `<p>${d}</p>` : ''}</header>`;
const data = r => `<dl class="data">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;
const key = (r, c = '') => `<dl class="key ${c}">${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`;

const ROOMS = [
  ['display', 'Display space'], ['reception', 'Reception'], ['workshop', 'General workshop'], ['breakout', 'Breakout space'],
  ['fablab', 'Digital fabrication lab'], ['performance', 'Inner performance space'], ['green', 'Green room'], ['auditorium', 'Auditorium'],
  ['library', 'Interactive digital library'], ['cowork', 'Co-working space'], ['arvr', 'AR / VR lab'], ['media', 'Media studio, podcast room'],
  ['studio1', 'Studio 1'], ['studio2', 'Studio 2'], ['makers', 'Workshop'], ['seminar', 'Conference and seminar'],
];

// name, label, how far (in % of the drawing) the layer drops when the ceiling is assembled
const LAYERS = [
  ['structure', 'Structure', 67.2], ['electrical', 'Electrical services', 54.6], ['suspension', 'Ceiling suspension', 40.7],
  ['ceiling', 'Complete ceiling', 28.6], ['lighting', 'Lighting and extract', 16.6],
];

/* page = index of the section's first page; stage = the table colour behind the magazine */
const SECTIONS = [
  { id: 'cover', name: '', page: 0, stage: '#d9dfe3' },
  { id: 'profile', name: 'Profile', page: 1, stage: '#d9dfe3' },
  { id: 'contents', name: 'Contents', page: 2, stage: '#d9dfe3' },
  { id: 'youth-centre', name: 'Youth Centre', page: 3, stage: '#b4c2cb' },
  { id: 'restaurant', name: 'Restaurant', page: 13, stage: '#cdc0bb' },
  { id: 'internship', name: 'Internship', page: 22, stage: '#cdc0bb' },
  { id: 'goa', name: 'Artist Residence', page: 23, stage: '#c3c8ba' },
  { id: 'resume', name: 'Résumé', page: 27, stage: '#d9dfe3' },
];

const PAGES = [];
const add = (cls, ...html) => PAGES.push({ cls, html: html.join('').replace(/(\d) mm/g, '$1\u00a0mm') });

/* ---------- 0–2  Cover, profile, contents ---------- */
add('cover', `<div class="plate">${img('cover-exploded', 'Exploded axonometric of the Youth Centre')}</div>
  <div class="name"><h1>Khushi Vijay</h1><p><span>Interior Design Portfolio<br>Adaptive reuse, ceilings, residential</span><span>2026</span></p></div>`);

add('profile',
  head('Profile'),
  `<div class="cols"><p>I am an interior design student with a minor in fashion communication. I work from the drawing outwards: how a space is planned, what holds it up, how each layer is fixed, and what it is like to use.</p>
  <p>This portfolio covers three studio projects and an internship from 2026. Each is shown through its working drawings first, with models and renders alongside.</p></div>`,
  photo('rn-connection', 'Youth Centre, workshop and fabrication lab', 2.1),
  data([['Discipline', 'Interior design'], ['Minor', 'Fashion communication'], ['Current level', 'Semester 5, Space Design Studio'], ['Software', 'AutoCAD, Rhino, Illustrator'], ['Drawing types', 'Plans, sections, elevations, reflected ceiling plans, lighting and electrical layouts, exploded axonometrics']]));

add('contents', head('Contents'),
  `<ol>${[[3, 'iso-gf', 'Youth Centre', 'Adaptive reuse, Ahmedabad', 'November 2026'], [13, 'rs-under', 'Restaurant', 'Ceilings, services and assembly', 'October 2026'], [22, '', 'Internship', 'Residential working drawings, Kolkata', 'Summer 2026'], [23, 'go-front', 'Artist Residence', 'Two-storey house, Goa', 'May 2026'], [27, '', 'Résumé', 'Education, experience, software', '']]
    .map(([p, i, t, d, w]) => `<li><button data-go="${p}"><b>${p}</b><span class="t">${t}<small>${d}</small></span><span class="w">${w}</span>${i ? img(i) : '<i></i>'}</button></li>`).join('')}</ol>`);

/* ---------- 3–12  Youth Centre ---------- */
add('opener', photo('rn-workshop', 'Ground-floor workshop, looking into the fabrication lab', 2.6),
  head('Youth Centre', 'The Ahmedabad Management Association is reworked as a place for young people to make, learn and perform. The concrete structure, auditorium and garden stay. New rooms are set along one central corridor, divided by glass and translucent polycarbonate so that the work inside stays visible.'),
  data([['Type', 'Adaptive reuse, Space Design Studio, Semester 5'], ['Location', 'Ahmedabad'], ['Team', 'Khushi Vijay and Vidya Gadhvi'], ['Ground floor', 'Exhibition, performance court, fabrication lab, workshop, auditorium'], ['First floor', 'Digital library, AR / VR lab, studios, media studio, co-working, seminar room']]));

add('', head('Existing building and site', 'A long two-storey block between a road and a planted garden, with deep window grids and round openings.'),
  fig('yc-site', 'Site axonometric'),
  photos(1, photo('ph-facade', 'Garden façade'), photo('ph-window', 'Library window'), photo('ph-stair', 'Stair and lightwell')),
  photos(1, photo('ph-screen', 'Entrance screen'), photo('ph-audi', 'Auditorium'), photo('ph-garden', 'Garden')));

add('sketches', head('Concept', 'Early sketches test the partitions first: how much of each room should be open, screened or closed to the corridor.'),
  ...[[['walls', 'Walls and partitions'], ['polycarbonate', 'Translucent polycarbonate']], [['platform', 'Raised platform'], ['walkway', 'North walkway']], [['plan', 'Connected learning spaces'], ['ceiling', 'Studio 2 ceiling']]]
    .map(r => row(...r.map(([n, t]) => fig('sk-' + n, t)))));

add('', head('Building assembly', 'From the top: roof and skylights, first-floor shell, façade screens, first-floor fit-out, ground-floor shell, ground-floor fit-out and auditorium seating.'),
  row(fig('yc-exploded', 'Complete exploded axonometric, 1:200'), fig('yc-structural', 'Structural exploded axonometric, 1:250')),
  photo('rn-landing', 'Entrance landing, with timber louvres shading the glazed front'));

add('plans', head('Plans'),
  `<figure class="fig floors" style="--r:${ratio('iso-ff')}"><div class="zoom"><img class="ff" src="${src('iso-ff')}" alt="First-floor isometric" draggable="false"><img class="gf" src="${src('iso-gf')}" alt="Ground-floor isometric" draggable="false"></div>
  <figcaption><span class="is-ff">First-floor isometric, 1:250</span><span class="is-gf">Ground-floor isometric, 1:250</span><button class="chip" data-floor aria-pressed="false">Show ground floor</button></figcaption></figure>`,
  fig('yc-plan', 'Ground floor on site'),
  '<p>A single corridor links every room and ends at the auditorium. The raised fabrication lab takes the centre of the plan, so making is the first thing visitors pass.</p>');

add('', head('Sections', 'The long sections show the two floors stacked under the existing roof lights. The transverse sections cut the central corridor.'),
  fig('yc-section', 'Perspective longitudinal section A'), fig('yc-section-b', 'Perspective longitudinal section B'),
  row(fig('yc-tC', 'Transverse section C'), fig('yc-tD', 'Transverse section D')), row(fig('yc-tE', 'Transverse section E'), fig('yc-tF', 'Transverse section F')));

add('', head('Digital fabrication lab', 'A glazed room on a raised platform, reached by five risers at each end. The platform is edged in ISMB150 steel beams with 180 × 180 × 12 mm head plates.'),
  fig('fab-plan', 'Plan, 1:50'), fig('fab-aa', 'Longitudinal section A-A, 1:50'),
  key([['16,511', 'overall length'], ['6,795', 'overall width'], ['+750', 'platform level'], ['2,950', 'height above it']], 'four'));

add('', head('Lab interior'), photo('rn-fablab', 'Lab overview'),
  fig('fab-bb', 'Longitudinal section B-B, 1:50'), row(fig('fab-cc', 'Transverse section C-C, 1:50'), fig('fab-dd', 'Transverse section D-D, 1:50')));

add('rooms', head('Sixteen rooms', 'Each room is drawn as its own axonometric to check furniture, partitions and glazing.'),
  `<div class="grid">${ROOMS.map(([n, t]) => fig('rm-' + n, t)).join('')}</div>`);

add('', head('Interiors'),
  photo('rn-display', 'Display and exhibition space', 1.45),
  photos(1, photo('rn-media', 'Media studio, with modular seating'), photo('rn-shelf', 'Suspended material display')),
  photos(1, photo('rn-library', 'Interactive digital library'), photo('rn-cowork', 'Co-working space')));

/* ---------- 13–21  Restaurant ---------- */
add('opener', fig('rs-under', 'The four ceiling systems from below'),
  head('Restaurant', 'Each part of the restaurant is defined by its ceiling. A mirrored coffer marks the main dining room, a run of vaults covers the quieter rooms, and a clip-in panel system serves the kitchen.'),
  data([['Type', 'Interior and ceiling design, Materials and Assembly'], ['C1 Mirror coffer', 'Main dining, underside at +3150 mm'], ['C2, C3 Barrel vault', 'Library, conversation pit and private dining'], ['C4 Clip-in panel', 'Kitchen, finished at +2700 mm, below a slab at +3600 mm']]));

add('', head('Structure'),
  fig('rs-axo', 'Structure, exploded axonometric, 1:50'), row(fig('rs-cut3', 'Vault, coffer and suspension'), fig('rs-cut2', 'Dining sofas and conversation pit')));

add('', head('Furniture plan'), fig('rs-plan', 'Furniture and equipment plan, 1:50'), fig('rs-section', 'Dining longitudinal section, 1:50'),
  key([['P01', 'Walnut ribs and posts, 34 × 125 mm'], ['P02', 'Walnut sill rail, 125 × 60 mm'], ['P03', 'Fluted toughened glass, 10 mm'], ['P04', 'Galvanised base and head channels'], ['P05', 'Walnut head-box fascias and rail'], ['Pit', 'Conversation pit floor at −450 mm']]));

add('', head('Reflected ceiling plan'), fig('rs-rcp', 'Reflected ceiling plan, 1:50'), fig('rs-service', 'Service longitudinal section, 1:50'),
  key([['V02', 'M8 GI threaded-rod hangers'], ['V04', 'Mineral wool, 50 mm'], ['V05', 'CNC-cut MDF formers, 18 mm at 400 mm'], ['V06', 'Flexible gypsum board, 2 × 12 mm'], ['V07', 'Walnut-veneered MDF ribs, 120 × 290 mm'], ['K03', 'Clip-in carriers at 600 mm']]));

add('', head('Lighting'), fig('rs-light', 'Light placement plan, 1:50'), fig('rs-light-sec', 'Service electrical section, 1:50'),
  key([['L01', 'Main dining: 24 opal downlights, 4 pendants'], ['L02', 'Library: 11 round downlights'], ['L03', 'Private dining: 6 round downlights'], ['L04', 'Kitchen: 12 rectangular downlights'], ['L05', 'Washrooms: 5 circular downlights'], ['L06', 'Exit and storage: 4 + 4 rectangular lights']]));

add('', head('Electrical'), fig('rs-elec', 'Electrical routing plan, 1:50'), fig('rs-elec-sec', 'Dining electrical section, 1:50'),
  key([['E01', 'Switchboards, centred at +1200 mm'], ['E02', '25 mm ceiling conduit at +3565 mm'], ['E03', 'Wall chases and 20 mm flexible drops'], ['E05', '6A sockets and 16A power sockets'], ['E07', 'LED drivers and low-voltage feeds'], ['E09', 'Main distribution board']]));

add('', head('Ceiling details'),
  `<div class="row three">${[['1', 'C1 Mirror coffer', ['M8 GI threaded-rod hanger', 'GI primary and furring channel', 'Opaque shadow soffit', '18 mm WBP ply backing', 'Stainless steel J clip', '6 mm bronze safety mirror', '150 × 200 mm walnut-veneered rib']], ['2', 'C2, C3 Barrel vault', ['M8 GI threaded-rod hanger', 'GI primary channel', '50 mm mineral wool', '18 mm MDF former at 400 mm', '2 × 12 mm flexible gypsum', '120 × 290 mm walnut-veneered rib', 'LED profile, opal diffuser']], ['3', 'C4 Kitchen clip-in', ['M8 threaded rod at 1200 mm', 'GI primary channel at 1200 mm', 'Clip-in carrier at 600 mm', '25 × 25 mm perimeter angle', '0.7 mm aluminium panel', 'RAL 9010 finish']]]
    .map(([n, t, l]) => `<div class="det">${fig('rs-d' + n, '', t + ', exploded')}<h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`);

add('pull', head('Ceiling assembly', 'Move the slider to bring the layers together.'),
  `<div class="stack">${img('ex-base', 'Restaurant floor and walls')}${LAYERS.map(([n, t, d]) => `<img class="lay" data-drop="${d}" src="${src('ex-' + n)}" alt="${t}" draggable="false">`).join('')}
  <ul>${LAYERS.map(([, t], i) => `<li style="top:${[8, 21, 34.6, 47.5, 59][i]}%">${t}</li>`).join('')}</ul></div>
  <label class="range"><span>Assembled</span><input type="range" id="pull" min="0" max="100" value="100" aria-label="Pull the ceiling layers apart"><span>Exploded</span></label>`);

add('', head('Materials and services', 'Walnut and bronze are kept to the dining rooms. The kitchen uses wipeable aluminium and stainless steel.'),
  `<ul class="mats">${[['walnut', 'Walnut veneer', 'Ribs, posts and rails'], ['bronze', 'Bronze mirror', '6 mm safety, coffers'], ['fluted', 'Fluted glass', '10 mm toughened, screens'], ['gypsum', 'Flexible gypsum', '2 × 12 mm, vaults'], ['alu', 'Aluminium panel', '0.7 mm, RAL 9010'], ['wool', 'Mineral wool', '50 mm, above vaults']]
    .map(([k, t, d]) => `<li><i class="sw ${k}"></i><b>${t}</b><span>${d}</span></li>`).join('')}</ul>`,
  fig('rs-installed', 'Installed ceilings and electrical services, 1:50'));

/* ---------- 22  Internship ----------
   The drawings belong to a private home, so none are shown until the studio agrees. */
add('intern', head('Internship', 'Working drawings for a private apartment in Kolkata, prepared as a coordinated set of 28 sheets. The drawings are not reproduced here because the home is private.'),
  data([['Period', 'Summer 2026'], ['Project', 'Private residence, Kolkata'], ['Set', '28 sheets, dimensioned in millimetres']]),
  '<h3>Drawing set</h3>',
  data([['Layouts', 'Furniture layout and room plans'], ['Wall elevations', 'Bedrooms, living, dining, passage, pantry and washrooms'], ['Lighting', 'Fixture positions and switching, room by room'], ['Power and data', 'Switchboards, sockets and data points'], ['Services', 'Geysers and air conditioning']]),
  '<h3>Further experience</h3>', data([['Winter 2026', 'Internship']]));

/* ---------- 23–26  Goa ---------- */
add('opener goa', fig('go-front', 'Front elevation, 1:50'), fig('go-site3', 'Site section, with the café and agricultural museum'),
  head('Artist Residence', 'A two-storey house for artists in Goa, planned around an open centre. A deep verandah and a layer of adjustable louvres give shade while letting air through.'),
  data([['Type', 'Residential, Space Design Studio, Semester 4'], ['Ground floor', 'Living, dining, work corner and one bedroom'], ['First floor', 'Two bedrooms and a lounge'], ['Climate', 'Verandah on all sides, louvres front and back']]));

add('goa', head('Sections and elevations'),
  fig('go-sa', 'Section A, 1:50'), fig('go-sb', 'Section B, 1:50'), row(fig('go-left', 'Left elevation, 1:50'), fig('go-right', 'Right elevation, 1:50')));

add('goa', head('Ground floor'), fig('go-gf', 'Ground floor plan, 1:50'),
  '<p>Living and dining open towards the centre. The bedroom takes a front corner, and the kitchen and stair sit along the back.</p>');

add('goa', head('First floor'), fig('go-ff', 'First floor plan, 1:50'),
  row(fig('go-closed', 'Louvres closed, 1:50'), fig('go-open', 'Louvres open, 1:50')));

/* ---------- 27–29  Résumé and back cover ---------- */
add('cv', head('Khushi Vijay', 'Interior design student with a minor in fashion communication.'),
  '<h3>Education</h3>', data([['Interior design', 'Space Design Studio, currently Semester 5'], ['Minor', 'Fashion communication'], ['Institution', 'To be added']]),
  '<h3>Experience</h3>', data([['Winter 2026', 'Internship'], ['Summer 2026', 'Internship. Working drawings for a private residence, Kolkata. Layouts, wall elevations, lighting and electrical.']]),
  '<h3>Contact</h3>', data([['Email', 'To be added'], ['Phone', 'To be added']]));
add('cv', '<h3>Projects</h3>', data([['November 2026', 'Youth Centre, Ahmedabad. Adaptive reuse, with Vidya Gadhvi.'], ['October 2026', 'Restaurant. Ceiling design, services and assembly details.'], ['May 2026', 'Artist Residence, Goa. Two-storey house with a louvred verandah.']]),
  '<h3>Software</h3>', data([['Programs', 'AutoCAD, Rhino, Illustrator']]),
  '<h3>Drawing and documentation</h3>', data([['Design', 'Plans, sections, elevations, axonometrics'], ['Technical', 'Reflected ceiling plans, lighting layouts, electrical routing, assembly details'], ['Presentation', 'Exploded drawings, perspective sections, sheet layout']]),
  '<h3>Awards and languages</h3>', data([['Awards', 'To be added'], ['Languages', 'To be added']]));

add('back', '<p><b>Khushi Vijay</b><br>Interior Design Portfolio<br>2026</p>');
