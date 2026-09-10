let heroGlowTarget = 1;
import { PROJECTS, TIMELINE, STACK, SECTIONS, HALL_PLATES,
         GITHUB_USER, GITHUB_SYNC,
         CERTS, CERT_PLATES,
         WEB3FORMS_KEY, CONTACT_EMAIL } from './data.js';

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==================================================================
   Maps a point in plate-image pixels to a point on screen, matching
   what `object-fit: cover` does to the background image.
   ================================================================== */
function coverMap(natW, natH, boxW, boxH) {
  const s = Math.max(boxW / natW, boxH / natH);
  const offX = (boxW - natW * s) / 2;
  const offY = (boxH - natH * s) / 2;
  return { s, at: (x, y) => [offX + x * s, offY + y * s] };
}

/* ==================================================================
   1. WORDMARK — letters materialise one at a time
   ================================================================== */
(function wordmark() {
  const el = $('#wordmark');
  if (!el) return;
  [...'PRANAV'].forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch;
    s.style.animationDelay = `${2.15 + i * 0.13}s`;
    el.appendChild(s);
  });
})();

/* ==================================================================
   2. HERO FIGURE — keys the white studio backdrop out of the clip
      on the GPU, so he can walk in front of the wordmark.
   ================================================================== */
(function heroFigure() {
  const cv = $('#heroFigure');
  const vid = $('#heroVideo');
  if (!cv || !vid) return;

  const gl = cv.getContext('webgl', { premultipliedAlpha: false, alpha: true });
  if (!gl) { cv.style.display = 'none'; return; }

  const VS = `attribute vec2 p;varying vec2 uv;
    void main(){uv=vec2((p.x+1.)/2.,1.-(p.y+1.)/2.);gl_Position=vec4(p,0.,1.);}`;

  /* Luma key: the backdrop measures ~252/255 and the suit is near
     black, so a soft threshold separates them without a green screen.
     The warm lift matches him to the ember light in the scene. */
  /* The clip is alpha-packed: colour in the left half, matte in the right.
     The matte is built offline with a border flood-fill, so specular
     highlights inside the shoes stay solid and the floor shadow is gone. */
  const FS = `precision mediump float;varying vec2 uv;
    uniform sampler2D tex;uniform float glow;
    void main(){
      vec2 c=vec2(uv.x*0.5,uv.y);
      vec3 col=texture2D(tex,c).rgb;
      float a=texture2D(tex,vec2(c.x+0.5,uv.y)).r;
      a=smoothstep(0.12,0.72,a);
      if(a<=.01) discard;
      /* gentle S-curve: deepens the hair and suit so they read as
         material rather than flat grey, without touching the shape */
      col=col*col*(3.0-2.0*col)*0.55+col*0.45;
      col=mix(col,col*vec3(1.32,.74,.44),.30*glow);
      col+=vec3(.30,.10,.02)*pow(1.0-a,2.0)*glow*1.2;
      gl_FragColor=vec4(col,a);
    }`;

  const sh = (t, src) => {
    const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.style.display = 'none'; return; }
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
   [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]
    .forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const uGlow = gl.getUniformLocation(prog, 'glow');

  let ready = false, visible = true;

  /* The clip can finish loading before this listener attaches — a cached
     video is ready almost instantly — and `loadeddata` never fires twice.
     So check the state directly as well, or the figure never appears. */
  function start() {
    if (ready || vid.readyState < 2 || !vid.videoWidth) return;
    cv.width = vid.videoWidth / 2;   // colour half only
    cv.height = vid.videoHeight;
    gl.viewport(0, 0, cv.width, cv.height);
    ready = true;
    vid.play().catch(() => {});
  }

  ['loadeddata', 'loadedmetadata', 'canplay', 'playing'].forEach(ev =>
    vid.addEventListener(ev, start));
  start();                                   // already loaded? go now
  setTimeout(start, 400);                    // last resort for slow decoders

  vid.addEventListener('error', () => {
    console.warn('[portfolio] hero clip failed to load');
    cv.style.display = 'none';
  });

  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible ? vid.play().catch(() => {}) : vid.pause();
  }, { threshold: 0.02 }).observe(cv);

  let glow = 0;
  (function draw() {
    requestAnimationFrame(draw);
    if (!ready || !visible || vid.readyState < 2) return;
    glow += (heroGlowTarget - glow) * 0.06;
    gl.uniform1f(uGlow, glow);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vid);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  })();
})();

/* ==================================================================
   3. PROJECT WALL — eight cards on a cylinder around the figure, so
      the deck curves through the room instead of lying flat on it.
   ================================================================== */
const halls = $('#halls');
const pagerDots = $('#pagerDots');
const hallCount = $('#hallCount');

/* Two rows of four. Columns are 22% apart and cards are capped so the
   horizontal gap stays at 118px on a 1900px screen — nothing overlaps.
   A wall with fewer projects simply leaves the later seats empty. */
const SEATS = [
  { x: -33, y: -12 }, { x: -11, y: -12 }, { x: 11, y: -12 }, { x: 33, y: -12 },
  { x: -33, y:  11 }, { x: -11, y:  11 }, { x: 11, y:  11 }, { x: 33, y:  11 }
];

/* Curated projects keep their explicit page/panel order; anything synced
   from GitHub is appended after them. Pages are then chunks of eight, so
   the seat grid never has to stretch. */
const PER_WALL = SEATS.length;
let allProjects = [...PROJECTS].sort((x, y) =>
  (x.page || 1) - (y.page || 1) || x.panel - y.panel);
let pageCount = 1;
let page = 0;

function chunk(list) {
  const out = [];
  for (let i = 0; i < list.length; i += PER_WALL) out.push(list.slice(i, i + PER_WALL));
  return out.length ? out : [[]];
}

const esc = (v = '') => String(v).replace(/[&<>"']/g,
  ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

function monogram(name) {
  return name.split(/[-_\s]+/).filter(Boolean).slice(0, 2)
             .map(w => w[0]).join('').toUpperCase() || 'GH';
}

function buildWalls() {
  if (!halls) return;
  const groups = chunk(allProjects);
  pageCount = groups.length;
  halls.innerHTML = '';
  pagerDots.innerHTML = '';

  groups.forEach((items, n) => {
    const hall = document.createElement('div');
    hall.className = 'hall';
    hall.dataset.page = n + 1;
    hall.innerHTML =
      `<img class="plate" src="public/img/${HALL_PLATES[n % HALL_PLATES.length]}"
            alt="" aria-hidden="true">
       <div class="plate__shade plate__shade--hall" aria-hidden="true"></div>
       <div class="wall"><div class="wall__rig"></div></div>`;
    const rig = hall.querySelector('.wall__rig');
    items.forEach((proj, i) => rig.appendChild(buildCard(proj, n * PER_WALL + i)));
    halls.appendChild(hall);

    const dot = document.createElement('li');
    dot.innerHTML = `<button type="button" data-page="${n}"><span>${items.length}</span></button>`;
    pagerDots.appendChild(dot);
  });
  page = Math.min(page, pageCount - 1);
}

function buildCard(proj, i) {
  const seat = SEATS[i % SEATS.length];
  const t = seat.x / 33;
  const card = document.createElement('a');
  card.className = 'card' + (proj.source === 'github' ? ' card--repo' : '');
  card.href = proj.caseStudy || proj.href;
  if (!proj.caseStudy) { card.target = '_blank'; card.rel = 'noopener'; }
  card.style.setProperty('--x', seat.x);
  card.style.setProperty('--y', seat.y + 'vh');
  card.style.setProperty('--rz', (-t * 15).toFixed(1) + 'deg');
  card.style.setProperty('--tz', (-(Math.abs(t) ** 1.5) * 150).toFixed(0) + 'px');
  card.style.zIndex = String(20 - Math.round(Math.abs(t) * 10));
  card.setAttribute('aria-label', proj.caseStudy
    ? `${proj.name}, read the case study`
    : `${proj.name} on GitHub, opens in a new tab`);

  const front = proj.img
    ? `<img src="public/img/${esc(proj.img)}" alt="" loading="lazy"><span class="card__veil"></span>`
    : `<span class="repo-visual"><b>${esc(monogram(proj.name))}</b>
         <small>${esc(proj.language || 'Repository')}</small></span>`;

  card.innerHTML =
    `<span class="card__flip">
       <span class="card__face card__face--front">
         ${front}
         <span class="card__title"><i>${proj.source === 'github' ? 'Repository' : 'Project ' + (i + 1)}</i>${esc(proj.name)}</span>
       </span>
       <span class="card__face card__face--back">
         <span class="card__year">${esc(proj.year || 'GitHub')}</span>
         <b>${esc(proj.name)}</b>
         <span class="card__blurb">${esc(proj.blurb)}</span>
         <span class="card__tech">${(proj.tech || []).slice(0, 5).map(t2 => `<i>${esc(t2)}</i>`).join('')}</span>
         <span class="card__more">${proj.caseStudy ? 'Read the case study &rarr;' : 'Open on GitHub &rarr;'}</span>
       </span>
     </span>`;
  return card;
}

buildWalls();

/* ---- GitHub sync -------------------------------------------------
   Repositories already covered by a curated card are skipped, so the
   hand-written entries always win. If GitHub is unreachable, or rate
   limits the request, the curated walls stand on their own.          */
(async function syncGitHub() {
  if (!GITHUB_SYNC) return;
  const KEY = 'pranav-repos-v1';
  const url = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner&sort=updated`;

  const merge = repos => {
    const taken = new Set(PROJECTS.flatMap(p => [
      (p.href || '').toLowerCase().replace(/\/+$/, ''),
      p.name.toLowerCase().replace(/[^a-z0-9]/g, '')
    ]));
    const extras = (repos || [])
      .filter(r => !r.fork && !r.archived && !r.private)
      .filter(r => !taken.has(r.html_url.toLowerCase().replace(/\/+$/, '')) &&
                   !taken.has(r.name.toLowerCase().replace(/[^a-z0-9]/g, '')))
      .map(r => ({
        source: 'github',
        name: r.name.replace(/[-_]+/g, ' '),
        blurb: r.description || 'A public repository. Open it to read the code.',
        tech: [r.language, ...(r.topics || [])].filter(Boolean).slice(0, 5),
        language: r.language || '',
        year: new Date(r.created_at).getFullYear().toString(),
        href: r.html_url
      }));
    if (!extras.length) return;
    allProjects = [...PROJECTS].sort((x, y) =>
      (x.page || 1) - (y.page || 1) || x.panel - y.panel).concat(extras);
    buildWalls();
    showPage(page);
  };

  try {
    const cached = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (cached && Date.now() - cached.time < 6 * 3600 * 1000) return merge(cached.repos);
  } catch { /* no usable cache */ }

  try {
    const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error('GitHub HTTP ' + res.status);
    const repos = await res.json();
    try { localStorage.setItem(KEY, JSON.stringify({ time: Date.now(), repos })); } catch {}
    merge(repos);
  } catch (err) {
    console.info('[portfolio] GitHub unreachable, showing curated projects only.', err.message);
  }
})();

function showPage(n) {
  page = Math.max(0, Math.min(pageCount - 1, n));
  halls.style.transform = `translateX(${-page * 100}%)`;
  $$('button', pagerDots).forEach((b, i) =>
    b.setAttribute('aria-current', String(i === page)));
  $$('.hall', halls).forEach((h, i) => h.classList.toggle('is-live', i === page));
  const here = $$('.card', $$('.hall', halls)[page] || halls).length;
  if (hallCount) hallCount.textContent = pageCount > 1
    ? `${allProjects.length} projects \u00b7 wall ${page + 1} of ${pageCount}`
    : `${here} of them. Open one.`;
  layoutWall();
}

$('#pager')?.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.page !== undefined) showPage(+btn.dataset.page);
  else if (btn.dataset.step) showPage(page + (+btn.dataset.step));
});

addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  if (paletteBox && !paletteBox.hidden) return;
  const step = e.key === 'ArrowRight' ? 1 : -1;
  const mid = innerHeight * 0.5;
  const inView = id => {
    const r = $('#' + id)?.getBoundingClientRect();
    return r && r.top <= mid && r.bottom >= mid;
  };
  if (inView('hall')) { showPage(page + step); e.preventDefault(); }
  else if (inView('timeline')) { showTimePage(timePage + step); e.preventDefault(); }
});

function layoutWall() {
  $$('.wall').forEach(w =>
    w.querySelector('.wall__rig').style.setProperty('--span', w.clientWidth + 'px'));
}

/* ==================================================================
   3b. CERTIFICATES — the second wall of the timeline section. Same
       seat grid as the projects, but the cards are documents.
   ================================================================== */
/* Certificates chunk into walls of eight, exactly like the projects, so
   adding a ninth creates a second certificate wall rather than stacking
   two cards on one seat. */
const timeWalls = $('#timeWalls');
const timeDots = $('#timeDots');
const timeHead = $('#timeHead');
const timeSub = $('#timeSub');
let timePage = 0;
let certWalls = 1;

function buildCertWalls() {
  if (!timeWalls) return;
  const sorted = [...CERTS].sort((x, y) => (x.page || 1) - (y.page || 1) || x.slot - y.slot);
  const groups = chunk(sorted);
  certWalls = groups.length;

  $$('.hall[data-cert]', timeWalls).forEach(el => el.remove());
  $$('button[data-cert]', timeDots).forEach(el => el.parentElement.remove());

  groups.forEach((items, n) => {
    const hall = document.createElement('div');
    hall.className = 'hall';
    hall.dataset.cert = n + 1;
    hall.innerHTML =
      `<img class="plate" src="public/img/${CERT_PLATES[n % CERT_PLATES.length]}"
            alt="" aria-hidden="true">
       <div class="plate__shade plate__shade--warm" aria-hidden="true"></div>
       <div class="wall"><div class="wall__rig"></div></div>`;
    const rig = hall.querySelector('.wall__rig');

    items.forEach((c, i) => {
      const seat = SEATS[i % SEATS.length];
      const t = seat.x / 33;
      const a2 = document.createElement('a');
      a2.className = 'card card--cert';
      a2.href = `public/img/${c.img}`;
      a2.target = '_blank';
      a2.rel = 'noopener';
      a2.style.setProperty('--x', seat.x);
      a2.style.setProperty('--y', seat.y + 'vh');
      a2.style.setProperty('--rz', (-t * 15).toFixed(1) + 'deg');
      a2.style.setProperty('--tz', (-(Math.abs(t) ** 1.5) * 150).toFixed(0) + 'px');
      a2.style.zIndex = String(20 - Math.round(Math.abs(t) * 10));
      a2.setAttribute('aria-label', `${c.name}, ${c.org}, ${c.when}. Opens the certificate.`);
      a2.innerHTML =
        `<span class="card__flip">
           <span class="card__face card__face--front">
             <img src="public/img/${esc(c.img)}" alt="" loading="lazy">
             <span class="card__veil"></span>
             <span class="card__title"><i>${esc(c.when)}</i>${esc(c.name)}</span>
           </span>
           <span class="card__face card__face--back">
             <span class="card__year">${esc(c.when)}</span>
             <b>${esc(c.name)}</b>
             <span class="card__blurb">${esc(c.org)}</span>
             <span class="card__more">Open the certificate &rarr;</span>
           </span>
         </span>`;
      rig.appendChild(a2);
    });
    timeWalls.appendChild(hall);

    const li = document.createElement('li');
    li.innerHTML = `<button type="button" data-cert="${n}" data-page="${n + 1}">${
      groups.length > 1 ? 'Certificates ' + (n + 1) : 'Certificates'}</button>`;
    timeDots.appendChild(li);
  });
}

buildCertWalls();

const TIME_COPY = [
  ['A journey<br>through time',
   'Started 2024. Every entry is dated and has a certificate behind it.']
];

function showTimePage(n) {
  const last = certWalls;                       // 0 = journey, 1..certWalls = certs
  timePage = Math.max(0, Math.min(last, n));
  timeWalls.style.transform = `translateX(${-timePage * 100}%)`;
  $$('button', timeDots).forEach((b, i) =>
    b.setAttribute('aria-current', String(i === timePage)));
  $$('.hall', timeWalls).forEach((h, i) => h.classList.toggle('is-live', i === timePage));

  if (timePage === 0) {
    if (timeHead) timeHead.innerHTML = TIME_COPY[0][0];
    if (timeSub) timeSub.textContent = TIME_COPY[0][1];
  } else {
    const here = $$('.card', $$('.hall', timeWalls)[timePage]).length;
    if (timeHead) timeHead.innerHTML = 'Certificates';
    if (timeSub) timeSub.textContent = certWalls > 1
      ? `${CERTS.length} in total \u00b7 wall ${timePage} of ${certWalls}. Click any to open it.`
      : `${here} courses, workshops and competitions. Click any to open it.`;
  }
  layoutWall();
}

$('#timePager')?.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  if (btn.dataset.page !== undefined) showTimePage(+btn.dataset.page);
  else if (btn.dataset.step) showTimePage(timePage + (+btn.dataset.step));
});

/* ==================================================================
   4. TIMELINE — nodes sit on the arc painted into the plate; the
      clock hand swings to whichever one is active.
   ================================================================== */
const arc = $('#arc');
const yearCard = $('#yearCard');  // optional
const hand = $('#clockHand');
let activeYear = -1;

TIMELINE.forEach((t, i) => {
  const b = document.createElement('a');
  b.className = 'stop';
  b.href = t.link;
  b.target = '_blank';
  b.rel = 'noopener';
  b.style.setProperty('--depth', (0.74 + i * 0.065).toFixed(3));
  b.innerHTML =
    `<span class="stop__year">${t.when}</span>
     <span class="stop__dot"></span>
     <span class="stop__card">
       ${t.cert ? `<img src="public/img/${t.cert}" alt="" loading="lazy">`
                : '<span class="stop__seal">2024</span>'}
       <b>${t.title}</b><small>${t.where}</small>
     </span>`;
  b.setAttribute('aria-label',
    `${t.when}, ${t.title} at ${t.where}. Opens in a new tab.`);
  b.classList.add('is-open');
  b.addEventListener('mouseenter', () => showYear(i));
  b.addEventListener('focus', () => showYear(i));
  b.addEventListener('click', () => showYear(i));
  arc?.appendChild(b);
});

function layoutTimeline() {
  if (!arc) return;
  const W = arc.clientWidth, H = arc.clientHeight;
  const { at } = coverMap(1600, 900, W, H);
  $$('.stop', arc).forEach((b, i) => {
    const [x, y] = at(TIMELINE[i].x / 100 * 1600, TIMELINE[i].y / 100 * 900);
    b.style.left = x + 'px';
    b.style.top = y + 'px';
  });
}

function showYear(i) {
  if (i === activeYear) return;
  activeYear = i;
  const t = TIMELINE[i];
  $$('.stop', arc).forEach((b, n) => {
    b.setAttribute('aria-current', String(n === i));
    b.classList.toggle('is-live', n === i);
  });
  if (yearCard) {
    yearCard.hidden = false;
    yearCard.innerHTML =
      `<span class="when">${t.when} &middot; ${t.where}</span>
       <h3>${t.title}</h3>
       <ul>${t.bullets.map(b => `<li>${b}</li>`).join('')}</ul>`;
  }
  if (hand && !REDUCED) {
    /* The clock hand is painted into the plate; its hot tip sits at
       (910, 495) in the 1600x900 image. Draw the beam from there. */
    const W = arc.clientWidth, H = arc.clientHeight;
    const { at } = coverMap(1600, 900, W, H);
    const [hx, hy] = at(910, 495);
    const node = $$('.stop', arc)[i];
    const ab = arc.getBoundingClientRect(), nb = node.getBoundingClientRect();
    const px = nb.left + nb.width / 2 - ab.left;
    const py = nb.top + nb.height / 2 - ab.top;
    hand.style.left = hx + 'px';
    hand.style.top = hy + 'px';
    hand.style.height = Math.hypot(px - hx, py - hy) + 'px';
    hand.style.transform = `rotate(${Math.atan2(px - hx, py - hy) * -180 / Math.PI}deg)`;
  }
}

/* ==================================================================
   4c. RESUME — the button stays hidden until public/doc/resume.pdf
       exists, so it can never link to a missing file.
   ================================================================== */
(async function resumeLink() {
  const slot = $('#resumeSlot');
  if (!slot) return;
  try {
    const r = await fetch('public/doc/resume.pdf', { method: 'HEAD' });
    if (r.ok) slot.hidden = false;
  } catch { /* no resume yet - button stays hidden */ }
})();

/* ==================================================================
   5. TECH STACK
   ================================================================== */
const stackList = $('#orbit');
STACK.forEach((s, i) => {
  const li = document.createElement('li');
  li.style.left = s.x + '%';
  li.style.top = s.y + '%';
  li.style.setProperty('--d', (0.72 + (i % 4) * 0.13).toFixed(2));
  li.style.setProperty('--drift', (i % 2 ? 1 : -1) * (5 + i) + 'px');
  li.innerHTML =
    `<img src="public/icon/${s.icon}.svg"
          alt="" loading="lazy" onerror="this.remove()">
     <span><b>${s.name}</b><small>${s.note}</small></span>
     <em class="orbit__grp">${s.group}</em>`;
  stackList?.appendChild(li);
});

/* ==================================================================
   5b. CONTACT FORM — posts to Web3Forms when a key is configured, and
       otherwise hands the message to the visitor's mail app. It never
       reports success it can't back up.
   ================================================================== */
(function contactForm() {
  const form = $('#contactForm');
  if (!form) return;
  const status = $('#contactStatus');
  const send = $('#contactSend');

  const say = (msg, kind) => {
    status.textContent = msg;
    status.className = 'contact__status' + (kind ? ' is-' + kind : '');
  };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (data.botcheck) return;                       // honeypot tripped

    const name = (data.name || '').trim();
    const email = (data.email || '').trim();
    const message = (data.message || '').trim();
    if (!name || !email || !message) return say('Please fill in all three fields.', 'bad');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email))
      return say('That email address doesn\u2019t look right.', 'bad');

    if (!WEB3FORMS_KEY) {                            // no key: hand off to mail app
      const body = `${message}\n\n\u2014 ${name} (${email})`;
      location.href = `mailto:${CONTACT_EMAIL}?subject=${
        encodeURIComponent('Portfolio message from ' + name)}&body=${encodeURIComponent(body)}`;
      return say('Opening your mail app\u2026', 'ok');
    }

    send.disabled = true;
    say('Sending\u2026');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Portfolio message from ${name}`,
          from_name: 'Portfolio',
          name, email, message
        })
      });
      const out = await res.json();
      if (out.success) {
        form.reset();
        say('Sent. I\u2019ll reply to ' + email + '.', 'ok');
      } else {
        say('That didn\u2019t send. Please email ' + CONTACT_EMAIL + ' directly.', 'bad');
      }
    } catch {
      say('No connection. Please email ' + CONTACT_EMAIL + ' directly.', 'bad');
    } finally {
      send.disabled = false;
    }
  });
})();

/* ==================================================================
   5c. COMMAND MENU — Ctrl+K, Cmd+K or "/" opens a searchable jump list.
   ================================================================== */
const paletteBox = $('#commandPalette');

(function commandMenu() {
  const input = $('#paletteInput');
  const list = $('#paletteList');
  const trigger = $('#commandTrigger');
  if (!paletteBox || !input || !list) return;

  const go = id => $('#' + id)?.scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
  const later = fn => setTimeout(fn, REDUCED ? 0 : 450);

  const commands = [
    ...SECTIONS.map(([id, label]) => ({ label, hint: 'Section', run: () => go(id) })),
    { label: 'Certificates', hint: 'Timeline',
      run: () => { go('timeline'); later(() => showTimePage(1)); } },
    { label: 'Case studies', hint: 'Writing',
      run: () => { location.href = 'case-studies.html'; } },
    ...PROJECTS.map(p => ({
      label: p.name, hint: 'Project',
      run: () => { go('hall'); later(() => {
        const i = allProjects.indexOf(p);
        if (i >= 0) showPage(Math.floor(i / PER_WALL));
      }); } })),
    { label: 'GitHub', hint: 'External',
      run: () => window.open('https://github.com/' + GITHUB_USER, '_blank', 'noopener') },
    { label: 'LinkedIn', hint: 'External',
      run: () => window.open('https://www.linkedin.com/in/pranav-machireddy-554163311', '_blank', 'noopener') },
    { label: 'Email Pranav', hint: 'Contact',
      run: () => { location.href = 'mailto:' + CONTACT_EMAIL; } }
  ];

  let shown = commands.slice(), active = 0;

  function render(q = '') {
    const term = q.trim().toLowerCase();
    shown = term
      ? commands.filter(c => `${c.label} ${c.hint}`.toLowerCase().includes(term))
      : commands.slice();
    if (active >= shown.length) active = Math.max(0, shown.length - 1);
    list.innerHTML = shown.length
      ? shown.map((c, i) =>
          `<li><button type="button" data-i="${i}" class="${i === active ? 'is-active' : ''}">
             <strong>${esc(c.label)}</strong><small>${esc(c.hint)}</small></button></li>`).join('')
      : '<li class="palette__empty">Nothing matches that.</li>';
  }

  const isOpen = () => !paletteBox.hidden;

  function openBox() {
    paletteBox.hidden = false;
    input.value = '';
    active = 0;
    render();
    requestAnimationFrame(() => input.focus());
  }
  function closeBox() {
    paletteBox.hidden = true;
    trigger?.focus();
  }
  function run(i) { const c = shown[i]; if (!c) return; closeBox(); c.run(); }

  render();                                   // populate before it is ever shown

  trigger?.addEventListener('click', openBox);
  paletteBox.addEventListener('click', e => {
    if (e.target.closest('[data-close-palette]')) return closeBox();
    const btn = e.target.closest('[data-i]');
    if (btn) run(+btn.dataset.i);
  });
  input.addEventListener('input', () => { active = 0; render(input.value); });

  /* Escape is handled on the input too: when the field has focus some
     browsers don't bubble the key up to the document. */
  const keys = e => {
    if (!isOpen()) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeBox(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); active = Math.min(shown.length - 1, active + 1); render(input.value); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); active = Math.max(0, active - 1); render(input.value); }
    if (e.key === 'Enter')     { e.preventDefault(); run(active); }
  };
  input.addEventListener('keydown', keys);
  paletteBox.addEventListener('keydown', keys);

  addEventListener('keydown', e => {
    if (isOpen()) { keys(e); return; }
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
    if (((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) ||
        (e.key === '/' && !typing)) {
      e.preventDefault();
      openBox();
    }
  });
})();

/* ==================================================================
   6. SCROLL — pinning, parallax, section rail
   ================================================================== */
const railList = $('#railList');
SECTIONS.forEach(([id, label]) => {
  const li = document.createElement('li');
  li.innerHTML = `<button type="button" data-go="${id}">${label}</button>`;
  railList?.appendChild(li);
});
railList?.addEventListener('click', e => {
  const id = e.target.dataset?.go;
  if (id) $('#' + id).scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth' });
});

const scenes = $$('.scene');
let ticking = false;

function frame() {
  ticking = false;
  const vh = innerHeight;

  scenes.forEach(sec => {
    const r = sec.getBoundingClientRect();
    const total = r.height - vh;
    const p = clamp(-r.top / (total || 1));
    const onScreen = r.top < vh && r.bottom > 0;

    const plate = $('.plate', sec);
    if (plate && onScreen && !REDUCED) {
      plate.style.transform = `scale(${1.05 + p * 0.07}) translate3d(0,${(p - 0.5) * -3.5}%,0)`;
    }

    if (sec.id === 'entrance') heroGlowTarget = 1 - p * 0.6;

    if (sec.id === 'universe' && onScreen) {
      stackList.style.setProperty('--drift-y', ((p - 0.5) * -22).toFixed(1) + 'px');
    }

    if (sec.id === 'timeline' && onScreen && p > 0.08) {
      showYear(Math.min(TIMELINE.length - 1, Math.floor((p - 0.08) / 0.86 * TIMELINE.length)));
    }

    if ((sec.id === 'hall' || sec.id === 'gallery') && onScreen) {
      $$('.wall__rig', sec).forEach(r =>
        r.style.setProperty('--spin', (-3.5 + p * 7).toFixed(2) + 'deg'));
    }

    if (onScreen && r.top <= vh * 0.5 && r.bottom >= vh * 0.5) {
      $$('button', railList).forEach(b =>
        b.setAttribute('aria-current', String(b.dataset.go === sec.id)));
    }
  });
}

function onScroll() {
  if (!ticking) { ticking = true; requestAnimationFrame(frame); }
}
addEventListener('scroll', onScroll, { passive: true });

function relayout() {
  /* each step is isolated: a failure in one must not blank the page */
  for (const step of [layoutWall, layoutTimeline, frame]) {
    try { step(); } catch (err) { console.error('[portfolio]', step.name, err); }
  }
}
addEventListener('resize', relayout);
addEventListener('orientationchange', () => setTimeout(relayout, 250));
addEventListener('load', relayout);
relayout();
showPage(0);
showTimePage(0);


/* ==================================================================
   8. OFFLINE — registers the service worker so the site keeps working
      with no connection. Skipped on file:// where it isn't allowed.
   ================================================================== */
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(err =>
      console.info('[portfolio] offline support unavailable:', err.message));
  });
}
