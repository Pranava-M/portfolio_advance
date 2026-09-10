/* ------------------------------------------------------------------
   Contact form delivery.

   Leave WEB3FORMS_KEY empty and the form falls back to opening the
   visitor's mail app with everything pre-filled — so it never silently
   swallows a message.

   To have messages arrive in the inbox instead:
     1. Go to web3forms.com, type machireddy12@gmail.com, press create.
     2. The access key arrives by email. No account, no password.
     3. Paste it between the quotes below.
   The key is safe to publish — it only ever delivers to that address.
   ------------------------------------------------------------------ */
export const WEB3FORMS_KEY = '';
export const CONTACT_EMAIL = 'machireddy12@gmail.com';

/* ------------------------------------------------------------------
   All of Pranav's content lives here. Edit this file to change the
   site — nothing else needs touching.
   ------------------------------------------------------------------ */

/* `panel` sets left-to-right order across the curved wall (1 = far left).
   The strongest work sits in the middle where the perspective is gentlest. */
export const PROJECTS = [
  {
    page: 1,
    panel: 8,
    name: 'Consensus Explorer',
    blurb: 'An interactive walk through nine blockchain consensus algorithms — how each one agrees, what it costs, and which real networks made that trade-off.',
    note: 'Nine algorithms compared across scalability, security, decentralisation and attack surface. Every panel on the page updates together when you pick one.',
    tech: ['Next.js 15','React 19','TypeScript','Tailwind','GSAP','Three.js','Lenis'],
    year: '2026',
    img: 'p-consensus.jpg',
    href: 'https://github.com/Pranava-M/consensus-Algorithms-Blockchain1'
  },
  {
    page: 1,
    panel: 1,
    name: 'Magic Karpet',
    blurb: 'Makes a coloured cloth disappear in a live webcam feed by locking onto its hue and painting the captured background back over it.',
    note: 'HSV masking against a background plate grabbed at startup. Ghost, glitch, thermal and night-vision modes on top, with live FPS and coverage readouts.',
    tech: ['Python','OpenCV','NumPy','HSV masking'],
    year: '2026',
    img: 'p-karpet.jpg',
    href: 'https://github.com/Pranava-M/Magic-Karpet'
  },
  {
    page: 1,
    panel: 3,
    name: 'VeriCred',
    blurb: 'Scores a gig worker\u2019s creditworthiness from their platform work history, then writes the decision to a blockchain so it cannot be quietly rewritten.',
    note: 'Gig workers have almost no formal credit record, so their CIBIL scores read low regardless of how reliably they work. VeriCred uses platform history as the substitute signal, and hash-chains every decision on Polygon so it is independently checkable on PolygonScan.',
    tech: ['Python','Flask','Solidity','Polygon','Web3.py','Chart.js'],
    year: '2026',
    img: 'p-vericred.jpg',
    caseStudy: 'case-vericred.html',
    href: 'https://github.com/Pranava-M/VeriCred'
  },
  {
    page: 1,
    panel: 5,
    name: 'College AI Assistant',
    blurb: 'Reads the college WhatsApp groups so you don\u2019t have to, and pulls out the timetable changes, room moves, cancellations and exam notices.',
    note: 'Seven groups monitored live. Gemini classifies each message, and anything that changes your schedule gets surfaced and optionally emailed to you each morning.',
    tech: ['React','TypeScript','Node.js','Express','Gemini','Baileys','Node-Cron'],
    year: '2026',
    img: 'p-college.jpg',
    href: 'https://github.com/Pranava-M/College-Assistant'
  },
  {
    page: 1,
    panel: 2,
    name: 'Bookstore Spine',
    blurb: 'A working bookstore \u2014 96 books, live cover art, reviews, wishlist and cart \u2014 behind a scroll-driven entrance.',
    note: 'The first thing I built with a real database behind it rather than files. MongoDB holds the catalog, Express serves a REST API, React renders the shop. Wishlist and cart persist per user instead of living in one browser.',
    tech: ['MongoDB','Express','React','Node.js','REST API','JavaScript'],
    year: '2026',
    img: 'p-bookstore.jpg',
    href: 'https://github.com/Pranava-M/bookstore-spine'
  },
  {
    page: 1,
    panel: 7,
    name: 'TicketSpot',
    blurb: 'A desktop booking app for cinema seats and restaurant tables, with an admin side for managing what comes in.',
    note: 'Built as a packaged Electron desktop app rather than a website — seat state, reservations and admin submissions all persist locally.',
    tech: ['Electron','JavaScript','HTML5','CSS3','electron-builder'],
    year: '2025',
    img: 'p-ticketspot.jpg',
    href: 'https://github.com/Pranava-M/MovieBooking'
  },
  {
    page: 1,
    panel: 4,
    name: 'Hand Gesture Volume Control',
    blurb: 'Controls the system volume from a webcam. Open hand turns it up, fist turns it down, thumb up mutes.',
    note: 'MediaPipe\u2019s 21-point hand landmark model does the tracking; PyAutoGUI fires the system-level volume calls. A Flask page streams the feed so you can see what it thinks your hand is doing.',
    tech: ['Python','OpenCV','MediaPipe','Flask','PyAutoGUI'],
    year: '2025',
    img: 'p-gesture.jpg',
    illustration: true,
    href: 'https://github.com/Pranava-M/Hand-Gesture-Volume-Control'
  },
  {
    page: 1,
    panel: 6,
    name: 'Flood-It solvers',
    blurb: 'Four algorithms race to solve the same Flood-It board, next to a version you can play yourself.',
    note: 'Bucket Sort with BFS, Divide and Conquer with a greedy step, Backtracking, and Dynamic Programming — all run against one board so the move counts can be compared directly.',
    tech: ['Java','Swing','BFS','Backtracking','Dynamic Programming'],
    year: '2025',
    img: 'p-floodit.jpg',
    illustration: true,
    href: 'https://github.com/Pranava-M/DSA-and-DAA'
  },
  {
    page: 2,
    panel: 1,
    name: 'AI Email Sorter',
    blurb: 'A Gmail agent that reads incoming mail and files it \u2014 LinkedIn, college, shopping, banking \u2014 asking Gemini only about the ones it can\u2019t place.',
    note: 'Known senders are matched by rule, which is cheap and instant. Unknown mail goes to Gemini for a category. Thirteen labels created and filled on a real inbox.',
    tech: ['Python','Gmail API','Gemini','OAuth 2.0'],
    year: '2026',
    img: 'p-email.jpg',
    href: 'https://github.com/Pranava-M/AI-Email-Sorting-Agent-Project'
  }
,
  {
    page: 2,
    panel: 2,
    name: 'Athenaeum',
    blurb: 'A library system with three faces on one core \u2014 a browser UI, a Swing desktop app and a console client \u2014 covering loans, reservations, fines and reports.',
    note: 'The interesting part is that all three interfaces talk to the same REST API over a small HTTP server, so the rules live in one place. Passwords are hashed with PBKDF2-HMAC-SHA256 rather than stored plainly.',
    tech: ['Java 17','Swing','REST API','JavaScript','PBKDF2','Java2D'],
    year: '2026',
    img: 'p-library.jpg',
    illustration: true,
    href: 'https://github.com/Pranava-M/Library--Managment'
  },
  {
    page: 2,
    panel: 3,
    name: 'Hospital Management',
    blurb: 'A console hospital system handling patients, doctors, appointments, prescriptions, queues and bed allocation, with separate workflows for each role.',
    note: 'Written as an exercise in object-oriented design rather than a UI \u2014 interfaces, polymorphism, composition and a package structure that keeps the three roles apart.',
    tech: ['Java','OOP','Interfaces','Polymorphism','Collections'],
    year: '2026',
    img: 'p-hospital.jpg',
    illustration: true,
    caseStudy: 'case-hospital.html',
    href: 'https://github.com/Pranava-M/Hospital_mangment_system'
  },
  {
    page: 2,
    panel: 4,
    name: 'EXPOS-NITC',
    blurb: 'An operating system built up stage by stage on the XSM machine \u2014 filesystem, bootstrap loader, executable handling, interrupts, kernel stack and console output.',
    note: 'The lowest-level thing I have written. Each stage adds one piece of a working OS, so you end up with something that actually boots rather than a description of how booting works.',
    tech: ['SPL','XSM Machine','Kernel','Filesystems','Interrupts'],
    year: '2026',
    img: 'p-expos.jpg',
    illustration: true,
    caseStudy: 'case-expos.html',
    href: 'https://github.com/Pranava-M/EXPOS-NITC'
  }
];

/* Nodes measured off scene-timeline.jpg (1600 x 900), as percentages. */
export const TIMELINE = [
  { x: 14.56, y: 36.74, when: '2024',
    title: 'Started B.Tech CSE',
    where: 'Amrita Vishwa Vidyapeetham, Ettimadai',
    bullets: ['Started the B.Tech in computer science, graduating 2028.',
              'First year spent on C, data structures and the fundamentals.'],
    link: 'https://github.com/Pranava-M' },
  { x: 28.91, y: 51.68, when: 'May 2025',
    title: 'BETA Tester',
    where: 'RIVALS',
    bullets: ['Tested pre-release builds and filed reproducible bug reports against them.',
              'First time working to someone else\u2019s release schedule rather than my own.'],
    cert: 'cert-rivals.jpg',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7345516833577254912/' },
  { x: 43.01, y: 61.33, when: 'Jul 2025',
    title: 'Data Analyst intern',
    where: 'Unified Mentor',
    bullets: ['Learned the fundamentals of data analysis \u2014 cleaning messy data and interpreting what was left.',
              'Designed and organised database tables so the data could actually be retrieved efficiently.'],
    cert: 'cert-unified.jpg',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7358368093477240833/' },
  { x: 54.08, y: 68.70, when: '2025',
    title: 'CodeSpark, 72-hour build',
    where: 'Unstop · GEC Siwan',
    bullets: ['Seventy-two hours to take an idea from nothing to something that ran.',
              'Awarded a Certificate of Excellence by the Developer Community, GEC Siwan.'],
    cert: 'cert-codespark.jpg',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7383425712764096512/' },
  { x: 63.86, y: 72.94, when: 'Jan 2026',
    title: 'Python and Full Stack',
    where: 'QSkill · SR India',
    bullets: ['Built full-stack applications with modern frameworks, focused on scaling.',
              'Designed API endpoints for handling data exchange between front and back end.'],
    cert: 'cert-qskill-fullstack.jpg',
    link: 'https://www.linkedin.com/feed/update/urn:li:activity:7429758234929950720/' }
];

/* Positioned to sit on the glass slabs in scene-universe.jpg,
   clear of the figure in the middle. */
/* Seventeen tools placed in two vertical arcs that follow the light ring,
   with a short row underneath. The top centre is left empty for the
   heading, and the middle column is left empty for the figure. */
export const STACK = [
  { name: 'JavaScript', note: 'where I started',      icon: 'javascript', group: 'Languages', x: 20, y: 33 },
  { name: 'TypeScript', note: 'typed front ends',     icon: 'typescript', group: 'Languages', x: 11, y: 42 },
  { name: 'React',      note: 'Next.js front ends',   icon: 'react',      group: 'Web',      x:  8, y: 52 },
  { name: 'Node.js',    note: 'Express APIs',         icon: 'nodejs',     group: 'Web',     x: 10, y: 62 },
  { name: 'Electron',   note: 'TicketSpot desktop',   icon: 'electron',   group: 'Web',   x: 16, y: 72 },
  { name: 'SQL',        note: 'schema design',        icon: 'mysql',      group: 'Data',      x: 26, y: 81 },
  { name: 'Git',        note: 'every project',        icon: 'git',        group: 'Tools',        x: 38, y: 88 },
  { name: 'Claude',     note: 'pair programming',     icon: 'claude',     group: 'Tools',     x: 62, y: 88 },
  { name: 'Haskell',    note: 'functional coursework',icon: 'haskell',    group: 'Languages',x: 74, y: 81 },
  { name: 'C',          note: 'first language',       icon: 'c',          group: 'Languages',          x: 84, y: 72 },
  { name: 'Solidity',   note: 'VeriCred on Polygon',  icon: 'solidity',   group: 'Web',   x: 90, y: 62 },
  { name: 'Flask',      note: 'two backends',         icon: 'flask',      group: 'Web',      x: 92, y: 52 },
  { name: 'Java',       note: 'DSA, Swing',           icon: 'java',       group: 'Languages',       x: 89, y: 42 },
  { name: 'Python',     note: 'CV, agents, backends', icon: 'python',     group: 'Languages',     x: 80, y: 33 },
  { name: 'OpenCV',     note: 'two projects shipped', icon: 'opencv',     group: 'ML & CV',     x: 68, y: 27 },
  { name: 'TensorFlow', note: 'coursework',           icon: 'tensorflow', group: 'ML & CV', x: 32, y: 27 },
  { name: 'PyTorch',    note: 'coursework',           icon: 'pytorch',    group: 'ML & CV',    x: 50, y: 96 }
];

/* Pull public repositories from GitHub and show them after the curated
   projects. Set to false to keep only what's in PROJECTS below. */
export const GITHUB_USER = 'Pranava-M';
export const GITHUB_SYNC = true;

export const HALL_PLATES = ['scene-hall.jpg', 'scene-hall-2.jpg', 'scene-hall-3.jpg'];

/* Certificate walls cycle through these the same way the project walls do.
   Add more filenames here and they'll be used in turn. */
export const CERT_PLATES = ['scene-timeline-2.jpg'];

/* Courses, workshops and competitions. The five dated career milestones
   live in TIMELINE; these are everything else. */
export const CERTS = [
  { page: 1, slot: 1, name: 'AWS Cloud Practitioner Essentials',
    org: 'Amazon Web Services', when: 'May 2026', img: 'cert-aws.jpg' },
  { page: 1, slot: 2, name: 'Data Analytics Assessment',
    org: 'LearnTube.ai', when: 'Aug 2025', img: 'cert-learntube.jpg' },
  { page: 1, slot: 3, name: 'Snaplocal Innovation Challenge',
    org: 'Unstop \u00b7 Snaplocal', when: '2025', img: 'cert-snaplocal.jpg' },
  { page: 1, slot: 4, name: 'Smart Agentic AI workshop',
    org: 'ECLearnix EdTech', when: 'Mar 2025', img: 'cert-eclearnix.jpg' },
  { page: 1, slot: 5, name: 'Anokha 2024 \u2014 Ragnarok',
    org: 'Amrita National Techfest', when: 'Oct 2024', img: 'cert-anokha.jpg' }
];

export const SECTIONS = [
  ['entrance','Top'], ['about','About'], ['universe','Stack'],
  ['timeline','Timeline'],
  ['hall','Projects'], ['contact','Contact']
];
