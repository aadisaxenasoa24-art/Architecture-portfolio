/* Khushi Vijay, portfolio 2026. Every page of the magazine lives in this file, in reading order.
   To add a project: add a section to SECTIONS and push its pages (always an even number).
   Helpers: img(name, alt, class)   a picture from assets/img
            zoom(name, alt, class)  the same, but a tap opens it full screen
            half(name, 'l'|'r')     one half of a picture that runs across both pages */

const src = n => `assets/img/${n}.webp`;
const img = (n, alt = '', c = '') => `<img class="${c}" src="${src(n)}" alt="${alt}" loading="lazy" draggable="false">`;
const zoom = (n, alt, c = '') => `<button class="zoom ${c}" data-zoom="${n}" aria-label="Enlarge: ${alt}">${img(n, alt)}</button>`;
const half = (n, side, pos = '50%') => `<div class="half ${side}" style="background-image:url(${src(n)});--y:${pos}"></div>`;
const bleed = (n, alt) => `<div class="bleed" role="img" aria-label="${alt}" style="background-image:url(${src(n)})"></div>`;
const cap = (t, c = '') => `<p class="cap ${c}">${t}</p>`;

const ROOMS = [
  ['display', 'Display space'], ['workshop', 'General workshop'], ['breakout', 'Breakout space'], ['fablab', 'Digital fabrication lab'],
  ['auditorium', 'Auditorium'], ['performance', 'Inner performance space'], ['green', 'Green room'], ['reception', 'Reception'],
  ['arvr', 'AR / VR lab'], ['media', 'Digital media studio and podcast room'], ['studio1', 'Studio 1'], ['studio2', 'Studio 2'],
  ['library', 'Interactive digital library'], ['cowork', 'Co-working space'], ['makers', 'Workshop'], ['seminar', 'Conference and seminar room'],
];

// name, label, how far (in % of the drawing) the layer drops when the ceiling is assembled
const LAYERS = [
  ['structure', 'Structure', 67.2], ['electrical', 'Electrical services', 54.6], ['suspension', 'Ceiling suspension', 40.7],
  ['ceiling', 'Complete ceiling', 28.6], ['lighting', 'Lighting and extract', 16.6],
];

/* page = index of the section's first page; stage = the table colour behind the magazine */
const SECTIONS = [
  { id: 'cover', name: 'Cover', page: 0, stage: '#d8d1c4' },
  { id: 'contents', name: 'Contents', page: 5, stage: '#d8d1c4' },
  { id: 'youth-centre', name: 'Youth Centre', page: 7, stage: '#93a9b7' },
  { id: 'ceilings', name: 'Restaurant Ceilings', page: 25, stage: '#b9a7a0' },
  { id: 'internship', name: 'Twenty-eight sheets', page: 35, stage: '#c3ccd1' },
  { id: 'goa', name: 'The verandah house', page: 37, stage: '#a9ae94' },
  { id: 'next', name: 'Winter internship', page: 44, stage: '#2a3a49' },
  { id: 'resume', name: 'Résumé', page: 45, stage: '#d8d1c4' },
];

const PAGES = [];
const add = (cls, html) => PAGES.push({ cls, html });

/* ---------- 0–6  Front of book ---------- */
add('cover', `
  <div class="plate">${img('iso-ff', 'Isometric drawing of the Youth Centre, first floor')}</div>
  <h1>Khushi<br>Vijay</h1>
  <div class="band"><p>Interior Design Portfolio</p><p>2026</p></div>`);

add('endpaper', `${img('yc-exploded', 'Exploded axonometric of the Youth Centre')}`);
add('titlepage', `
  <h2>Selected<br>Works</h2>
  <p class="lede">Khushi Vijay<br>Interior design, with a minor in fashion communication</p>
  <ul><li><b>Youth Centre</b><span>Adaptive reuse, Ahmedabad</span></li><li><b>Restaurant Ceilings</b><span>Materials and assembly</span></li><li><b>Residence, Kolkata</b><span>Internship</span></li><li><b>Artist Residency</b><span>Goa</span></li></ul>`);

add('full', bleed('ph-stair', 'A concrete stair rising towards daylight') + cap('Stair and lightwell, Ahmedabad Management Association. Site photograph.', 'on low'));
add('note', `
  <h2>Profile</h2>
  <div class="body">
    <p>I am an interior design student with a minor in fashion communication. My work looks at how a space is constructed, and at how it is presented and understood.</p>
    <p>This portfolio brings together three studio projects and one internship from 2026. They are explained through plans, sections, reflected ceiling plans, exploded assemblies and renders.</p>
    <p>The projects run from the most recent to the earliest. Every drawing can be enlarged, and several can be taken apart.</p>
  </div>
  <div class="base">${img('yc-tC', 'Transverse section through the Youth Centre')}</div>`);

add('contents', `
  <h2>Contents</h2>
  <ol>
    ${[[4, 'Profile', ''], [6, 'Chronology', ''], [7, 'Youth Centre', 'Adaptive reuse of the Ahmedabad Management Association'], [25, 'Restaurant Ceilings', 'Four ceiling systems, from plan to assembly'], [35, 'Residence, Kolkata', 'Internship working drawings'], [37, 'Artist Residency', 'A two-storey house in Goa'], [45, 'Résumé', '']]
      .map(([p, t, d]) => `<li><button data-go="${p}"><b>${p}</b><span>${t}${d ? `<small>${d}</small>` : ''}</span></button></li>`).join('')}
  </ol>`);
add('year', `
  <h2>Chronology</h2>
  <ul>
    <li><button data-go="37"><b>May</b><span>Artist Residency, Goa<small>Semester 4, Space Design Studio</small></span></button></li>
    <li><button data-go="35"><b>Summer</b><span>Internship, residence in Kolkata<small>Working drawings</small></span></button></li>
    <li><button data-go="25"><b>October</b><span>Restaurant Ceilings<small>Materials and Assembly</small></span></button></li>
    <li><button data-go="7"><b>November</b><span>Youth Centre<small>Semester 5, Space Design Studio</small></span></button></li>
    <li><button data-go="44"><b>Winter</b><span>Internship<small>2026</small></span></button></li>
  </ul>`);

/* ---------- 7–24  Youth Centre ---------- */
add('full open', half('rn-workshop', 'l') + `<h2 class="big yl">Youth</h2>`);
add('full open', half('rn-workshop', 'r') + `<h2 class="big yr">Centre</h2>` + cap('Ground-floor workshop, looking into the fabrication lab', 'on low right'));

add('found', `
  <h2>The existing<br><i>building</i></h2>
  ${[['ph-facade', 'Garden elevation'], ['ph-screen', 'Entrance screen'], ['ph-audi', 'Auditorium']]
    .map(([n, t], i) => `<figure class="pola p${i}">${zoom(n, t)}<figcaption>${t}</figcaption></figure>`).join('')}`);
add('intro', `
  <h2>An institute,<br>reworked for <i>youth</i></h2>
  <div class="body two">
    <p>The Ahmedabad Management Association is a long concrete building with a garden, a large auditorium and distinctive round windows. The proposal keeps these and gives the building to a younger public.</p>
    <p>The ground floor is for making. A display space, a breakout lounge and a workshop lead to a fabrication lab raised 750 mm off the floor and wrapped in glass, so anyone passing can watch.</p>
    <p>The first floor is quieter: a digital library, co-working, two studios, an AR and VR lab, and a media studio with its own podcast room.</p>
  </div>
  <p class="credit">Adaptive reuse. Space Design Studio, Semester 5.<br>By Khushi Vijay and Vidya Gadhvi.</p>`);

add('full', half('yc-site', 'l'));
add('full', half('yc-site', 'r') + cap('Site axonometric', 'low right'));

add('sketch', `
  <h2>Concept <i>sketches</i></h2>
  <div class="grid">${[['walls', 'Walls and partitions'], ['polycarbonate', 'Translucent polycarbonate'], ['platform', 'Raised platform'], ['walkway', 'North walkway'], ['plan', 'Connect learning'], ['ceiling', 'Studio 2 ceiling']]
    .map(([n, t]) => `<figure>${zoom('sk-' + n, t)}<figcaption>${t}</figcaption></figure>`).join('')}</div>`);
add('full', bleed('rn-landing', 'Timber louvres and dark steel frames along a walkway under flowering trees') + cap('Entrance landing', 'on low'));

const floors = side => `<div class="floor gf">${half('iso-gf', side)}</div><div class="floor ff">${half('iso-ff', side)}</div>`;
add('floors', floors('l') + `<h2>Lift off the<br><i>first floor</i></h2><button class="chip" data-floor aria-pressed="false">Show ground floor</button>`);
add('floors', floors('r') + `<p class="cap low right"><span class="is-ff">First floor</span><span class="is-gf">Ground floor</span>, isometric</p>`);

add('cutl', `<h2>One corridor,</h2><div class="strip">${half('yc-section', 'l')}</div>
  <div class="pair">${zoom('yc-tC', 'Perspective transverse section C')}${zoom('yc-tE', 'Perspective transverse section E')}</div>${cap('Transverse sections C and E')}`);
add('cutr', `<h2><i>two floors</i></h2><div class="strip">${half('yc-section', 'r')}</div>
  <div class="pair">${zoom('yc-tD', 'Perspective transverse section D')}${zoom('yc-tF', 'Perspective transverse section F')}</div>
  <p class="cap"><button class="link" data-zoom="yc-section">Enlarge the long section</button></p>`);

add('index', `
  <h2>Sixteen <i>rooms</i></h2>
  <div class="grid">${ROOMS.map(([n, t], i) => `<button data-room="${i}" aria-label="${t}">${img('rm-' + n)}</button>`).join('')}</div>
  <p class="hand">Select a room</p>`);
add('room', `<p class="hand">Room study</p><h2 data-room-name>${ROOMS[3][1]}</h2>
  <button class="zoom" data-room-pic data-zoom="rm-fablab" aria-label="Enlarge the room">${img('rm-fablab', ROOMS[3][1])}</button>
  <div class="step"><button data-room-step="-1" aria-label="Previous room">←</button><button data-room-step="1" aria-label="Next room">→</button></div>`);

add('fab', `
  <h2>Fabrication<br><i>lab</i></h2>
  <p class="body">Five risers at each end carry you up to the machines. Steel edge beams hold the platform, and the height turns making into something to watch.</p>
  ${zoom('fab-plan', 'Fabrication lab plan')}
  ${zoom('fab-aa', 'Fabrication lab, longitudinal section A-A')}
  ${cap('Plan and section A-A')}`);
add('full', bleed('rn-shelf', 'Suspended shelves of material samples beside a terrazzo column') + cap('Suspended material display', 'on low'));

add('wear', `
  <h2>Furniture<br><i>and fittings</i></h2>
  ${[['pouf-yellow', 'Stacked pouffe, in marigold'], ['pouf-teal', 'The same, in teal'], ['pouf-red', 'And in brick, best in pairs'], ['table', 'Worktable with cutting mat'], ['booth', 'Listening booth, hung from the ceiling'], ['bench', 'Shared bench, six stools']]
    .map(([n], i) => `<div class="it i${i}">${img('cut-' + n)}<b>${i + 1}</b></div>`).join('')}
  <ol>${['Stacked pouffe, marigold', 'Stacked pouffe, teal', 'Stacked pouffe, brick', 'Worktable, cutting mat', 'Curved booth', 'Shared bench, six stools'].map((t, i) => `<li><b>${i + 1}</b> ${t}</li>`).join('')}</ol>`);
add('full', `<div class="bleed" role="img" aria-label="Media studio with red, yellow and teal pouffes" style="background-image:url(${src('rn-media')});background-position:26% 50%"></div>` + cap('Ground-floor media studio', 'on top'));

/* ---------- 25–34  Restaurant ceilings ---------- */
add('look', `<h2>Look<br><i>up</i></h2><p class="body">A restaurant organised by its ceilings. Each part of the plan has its own system, so the ceiling tells you which room you are in.</p>
  <p class="credit">Restaurant ceiling design. Materials and Assembly, October 2026.</p>`);
add('under', zoom('rs-under', 'The four ceilings seen from below') + `
  <dl><dt>Mirror coffer</dt><dd>Main dining. Bronze mirror in walnut ribs.</dd>
  <dt>Barrel vault</dt><dd>Library, conversation pit and private dining. Curved gypsum between deep walnut ribs.</dd>
  <dt>Clip-in panel</dt><dd>Kitchen. White aluminium that comes down for cleaning.</dd>
  <dt>Plain soffit</dt><dd>Exits, storage and washrooms.</dd></dl>`);

add('plans', `<h2>The floor</h2>${zoom('rs-plan', 'Furniture plan')}${zoom('rs-section', 'Longitudinal section through the dining room')}${cap('Furniture plan and dining section')}`);
add('plans', `<h2><i>and its reflection</i></h2>${zoom('rs-rcp', 'Reflected ceiling plan')}
  <p class="body">24 coffers with a downlight in each. Four pendants drop between them. The slab sits at 3600 and the mirror at 3150, so everything that hangs, clips or carries current has to fit in what is left.</p>${cap('Reflected ceiling plan')}`);

add('details', `<h2>How it<br><i>hangs</i></h2>
  ${[['1', 'Mirror coffer', 'Ply backing, J clips and concealed retainers hold 6 mm bronze safety mirror.'], ['2', 'Barrel vault', 'CNC-cut MDF formers every 400 mm, skinned in two layers of flexible gypsum.'], ['3', 'Kitchen clip-in', 'Threaded rods every 1200 mm, carriers every 600 mm, 0.7 mm aluminium panels.']]
    .map(([n, t, d]) => `<figure>${zoom('rs-d' + n, t + ', exploded')}<figcaption><b>${t}</b>${d}</figcaption></figure>`).join('')}`);
add('pull', `<h2>Pull it <i>apart</i></h2>
  <div class="stack">${img('ex-base', 'Restaurant floor and walls')}${LAYERS.map(([n, t, d]) => `<img class="lay" data-drop="${d}" src="${src('ex-' + n)}" alt="${t}" draggable="false">`).join('')}
  <ul>${LAYERS.map(([, t], i) => `<li style="top:${[8, 21, 34.6, 47.5, 59][i]}%">${t}</li>`).join('')}</ul></div>
  <label class="range"><span class="hand">Assemble / explode</span><input type="range" id="pull" min="0" max="100" value="100" aria-label="Pull the ceiling layers apart"></label>`);

add('fabric', `<h2>Material<br><i>palette</i></h2>
  <ul>${[['walnut', 'Walnut veneer', 'on MDF ribs'], ['bronze', 'Bronze mirror', '6 mm, safety backed'], ['fluted', 'Fluted glass', '10 mm, toughened'], ['gypsum', 'Flexible gypsum', '2 × 12 mm'], ['alu', 'Clip-in aluminium', '0.7 mm, RAL 9010'], ['wool', 'Mineral wool', '50 mm']]
    .map(([k, t, d]) => `<li><i class="sw ${k}"></i><b>${t}</b><span>${d}</span></li>`).join('')}</ul>`);
add('axo', zoom('rs-axo', 'Exploded axonometric of the restaurant with its ceilings lifted') + cap('Structure, exploded axonometric', 'low'));

add('cuts', zoom('rs-cut3', 'Cutaway through the entrance and private dining') + zoom('rs-cut2', 'Cutaway through the dining room and conversation pit') + cap('Cutaways through entrance, private dining and conversation pit', 'low'));
add('installed', `<p class="quote">Above the finished ceiling: <i>rods, channels, conduit and light.</i></p>` + zoom('rs-installed', 'Installed ceiling services seen from above') + cap('Installed model', 'low'));

/* ---------- 35–36  Summer internship ----------
   The drawings belong to a live private home, so none are shown until the studio agrees. */
add('sheets', `<b class="num">28</b><p>sheets for one<br><i>apartment</i></p>`);
add('register', `<h2>What it takes<br>to <i>build a home</i></h2>
  <p class="body">Summer 2026, internship. A full working set for a residence in Kolkata, in millimetres.</p>
  <ul><li><b>Layout</b><span>Furniture and room layout plans</span></li><li><b>Elevations</b><span>Every wall of the bedrooms, living, dining, passage, pantry and washrooms</span></li><li><b>Electrical</b><span>Room by room: lighting, switchboards, power, data, geysers and air conditioning</span></li></ul>
  <p class="hand">Drawings kept private for the client</p>`);

/* ---------- 37–43  Goa ---------- */
add('goa-open', half('go-site3', 'l') + `<h2>The verandah<br><i>house</i></h2>`);
add('goa-open', half('go-site3', 'r') + `<p class="body">A residency for artists in Goa, set among palms, a café and an agricultural museum. Two floors around an open centre, with a deep covered edge on every side.</p><p class="credit">Space Design Studio, Semester 4. May 2026.</p>`);

add('plan', `<h2>Below</h2>${zoom('go-gf', 'Ground floor plan')}${cap('Ground floor plan. Living, dining, a work corner and one bedroom around the open centre.')}`);
add('plan', `<h2><i>Above</i></h2>${zoom('go-ff', 'First floor plan')}${cap('First floor plan. Two bedrooms and a lounge, behind louvres front and back.')}`);

add('louvre', `<h2>Open the<br><i>louvres</i></h2>
  <button class="lou" data-louvre aria-pressed="false" aria-label="Open or close the louvres"><span class="shut">${img('go-closed', 'Louvres closed')}</span><span class="ajar">${img('go-open', 'Louvres open')}</span></button>
  <p class="hand">Tap to open and close</p>
  ${zoom('go-front', 'Front elevation')}${cap('Front elevation')}`);
add('goa-text', `<p class="quote">The house wears a second skin. <i>Shut it and the rooms go quiet. Angle it and the breeze comes through.</i></p>${zoom('go-left', 'Left elevation, with its long balustrade')}${cap('Left elevation')}`);

add('goa-sec', `<h2>Around an<br><i>open centre</i></h2>${zoom('go-sa', 'Section A')}${zoom('go-sb', 'Section B')}${cap('Sections A and B')}`);

/* ---------- 44–47  Back of book ---------- */
add('next', `<h2>Winter<br><i>internship</i></h2><p class="body">Current work, 2026. Drawings to follow.</p>`);

add('cv', `<h2>Khushi<br>Vijay</h2><p class="lede">Interior design student, with a minor in fashion communication.</p>
  <h3>Study</h3><ul><li><b>Interior design</b><span>Space Design, now in Semester 5</span></li><li><b>Minor</b><span>Fashion communication</span></li><li class="tba"><b>Before that</b><span class="hand">to add</span></li></ul>
  <h3>Contact</h3><ul><li class="tba"><b>Email</b><span class="hand">to add</span></li><li class="tba"><b>Phone</b><span class="hand">to add</span></li></ul>`);
add('cv two', `<h3>Experience</h3><ul><li><b>Winter 2026</b><span>Internship</span></li><li><b>Summer 2026</b><span>Internship. Residential working drawings, Kolkata</span></li></ul>
  <h3>Projects</h3><ul><li><b>Nov 2026</b><span>Youth Centre, adaptive reuse, with Vidya Gadhvi</span></li><li><b>Oct 2026</b><span>Restaurant ceilings, materials and assembly</span></li><li><b>May 2026</b><span>Artist residency, Goa</span></li></ul>
  <h3>Draws in</h3><ul><li><b>Software</b><span>AutoCAD, Rhino, Illustrator</span></li><li><b>Drawings</b><span>Plans, sections, reflected ceilings, electrical layouts, exploded axonometrics</span></li></ul>
  <h3>Awards and languages</h3><ul><li class="tba"><b>Both</b><span class="hand">to add</span></li></ul>`);

add('back', `<div class="porthole">${img('ph-books', 'Library shelves around a round window')}</div><p class="hand">Khushi Vijay<br>2026</p>`);
