# Pranav Machireddy — portfolio

https://mpranavportfolio.netlify.app/


https://professionalport1.netlify.app/

A five-scene cinematic portfolio. Written from scratch: no framework, no
template, no build step. Open `serve.py` and it runs.

## Run it

```bash
python3 serve.py
```

Then open http://localhost:8000. It must be served over http, not opened
as a `file://` path — the code is split into ES modules and browsers block
those on the filesystem.

## The five scenes

| | |
|---|---|
| Entrance | The wordmark, with the walking clip keyed live on the GPU |
| About | Who you are, education, coursework, resume download |
| Stack | Languages and libraries on the glass slabs |
| Timeline | Two walls: the dated career arc, then the certificates |
| Projects | Eight cards on a curve around the figure, opened on click |
| Contact | Links |

## Changing the content

**Everything you'll want to edit is in `src/data.js`.** Nothing else needs
touching.

- **Add a project** — add an object to `PROJECTS`. `page` picks which wall
  it hangs on and `panel` (1–8) its position on that wall. Put the
  screenshot in `public/img/` and name it in `img`.
- **Add a ninth project** — give it `page: 2` and `panel: 1`. A second wall
  appears automatically with its own arrows and page buttons. A wall with
  one project shows one card; the empty seats simply aren't drawn.
- **Add a third wall** — `page: 3`, and add another image filename to
  `HALL_PLATES`. If you run out of plates the last one repeats.
  `scene-hall-3.jpg` is already in the folder and wired up, ready for
  your seventeenth project.
- **Add a certificate** — add an entry to `CERTS` with `slot` (1–8),
  name, org, when, and the image filename. Put the image in
  `public/img/`. Certificates live on walls after the timeline arc and
  chunk into eights automatically: a ninth certificate creates a second
  certificate wall with its own page button. Plates cycle through
  `CERT_PLATES`, so add filenames there if you want the walls to differ.
- **Certificates vs timeline** — `TIMELINE` holds the five dated career
  milestones on the arc; `CERTS` holds everything else. Keeping them
  separate is deliberate, so nothing appears twice.
- **Swap a screenshot** — drop the new file into `public/img/` and change
  the `img` value. That's the whole job.
- **Add a timeline entry** — add to `TIMELINE`. `x` and `y` are percentages
  across `scene-timeline.jpg`, so a new node has to sit on the painted arc.
  The existing five sit at x = 14.56, 28.91, 43.01, 54.08 and 63.86.
- **Change the tagline** — it's in `index.html`.
- **Change the About text or coursework** — also `index.html`, in the
  `#about` section.

## Case studies

`case-studies.html` is the index — a panel per study, pick one. Behind it
sit `case-vericred.html`, `case-expos.html` and `case-hospital.html`,
deliberately calm
compared with the rest of the site — it's the page someone reads rather
than looks at. It's linked from the VeriCred card and the header.

EXPOS and Hospital Management are written from your own answers. VeriCred
still has **two sections marked and waiting**: why Polygon specifically,
and what you'd do differently. Search `case-vericred.html` for `doc__note`
to find them.

To add a fourth, copy one of the files, change the content, add a panel to
`case-studies.html`, and add `caseStudy: 'your-file.html'` to that project
in `src/data.js`. Any project with that field links to its case study
instead of straight to GitHub.

## The contact form

Out of the box the form validates the input and then opens the visitor's
mail app with the message pre-filled, addressed to
machireddy12@gmail.com. That always works and never silently loses a
message, but it does depend on the visitor having a mail app set up.

To have messages arrive in the inbox directly instead:

1. Go to web3forms.com, type in machireddy12@gmail.com, press create.
2. An access key arrives by email. No account, no password, free.
3. Paste it into `WEB3FORMS_KEY` at the top of `src/data.js`.

The key is safe to publish — it only ever delivers to that one address.
Once it's set the form posts in the background and reports back honestly:
it says "sent" only when the API confirms, and otherwise tells the visitor
to email directly. There's a hidden honeypot field to catch bots.

## Deploying

1. Push this folder to a GitHub repository.
2. Go to vercel.com, sign in with GitHub, **Add New → Project**, pick the
   repo. Framework preset: **Other**. Leave the build command empty and
   the output directory as `./` — there is no build step. Deploy.
3. **Name the Vercel project `pranav-machireddy`.** The URLs in this
   project are already set to `https://pranav-machireddy.vercel.app`, so
   using that name means nothing else needs changing.

   If you use a different name, or add a custom domain later, run:

   ```bash
   python3 setdomain.py https://your-actual-url
   ```

   then commit and push. That fills in the canonical link, the social
   preview image, the sitemap and the structured data, all of which need
   an absolute URL to work. Vercel redeploys automatically on every push.

## Offline support

`sw.js` is a service worker. HTML, CSS and JS use network-first, so you
always get the newest version when online and the cached copy only appears
if the network fails. Images, fonts and video use cache-first, since they
are large and their filenames change when their content does.

Requests to other origins — the GitHub API, the contact form — are never
cached, or they would return stale results.

**When you deploy an update, bump `CACHE_VERSION` at the top of `sw.js`.**
It is currently `pranav-v2`.
Old caches are deleted on activation, so nothing accumulates.

The site is installable: on a phone, "Add to home screen" gives it an icon
and opens it without browser chrome.

## Command menu

Ctrl+K (or Cmd+K), or just `/`, opens a searchable jump list — every
section, every project, the case studies and the outside links. Arrow keys
move, Enter opens, Escape closes. There is also a "Jump to" button in the header
for people who don't know the shortcut.

## GitHub sync

`GITHUB_SYNC` in `src/data.js` is on by default. On load the page fetches
your public repositories and appends any that aren't already covered by a
curated card, so your hand-written entries always win and nothing appears
twice. Forks, archived and private repos are skipped. Results are cached
for six hours.

Repos without a screenshot get a monogram tile rather than a broken image.

Two things worth knowing. The GitHub API allows 60 unauthenticated
requests per hour **per IP address**, so on a shared or campus network the
request will often be refused — the page falls back to the curated walls
silently, which is why nothing breaks. And the sync shows *everything*
public, including practice repos. If that's not what you want, set
`GITHUB_SYNC = false` and the walls stay exactly as curated.

## Adding your resume

Save it as a PDF at `public/doc/resume.pdf`. The download button in the
About section is hidden until that file exists and appears on its own once
it does — so it can never link to a missing file. Delete the file and the
button disappears again.

## Adding the About background

The About section looks for `public/img/scene-about.jpg`. If it isn't
there the image is removed and the section falls back to a dark panel,
which is a deliberate fallback, not a broken state. Drop a 16:9 image in
under that name to use one.

### Replacing a background plate

Regenerate any room image, keep it 16:9 at 1600x900, and drop it into
`public/img/` under the same name. Nothing is measured against the plate
any more — the cards, logos and timeline stops are all positioned in code —
so a new room swaps in with no other change.

Two exceptions worth knowing. The toolkit ring uses `ribbon-mask.png` to
send a travelling light along the painted curve; a new toolkit image needs
a new mask. And the timeline stops sit at percentages in `TIMELINE`, which
have to land on the arc painted in `scene-timeline.jpg`.

## Two cards are illustrations

Hand Gesture Volume Control and Flood-It carry a visible
"Illustration, not a screen capture" marker, because those images are not
captures of the running software. Nothing on the page claims otherwise.
To replace them with real ones:

1. Screenshot the program running.
2. Save it into `public/img/`.
3. In `src/data.js`, point `img` at the new file and delete the
   `illustration: true` line.

The marker disappears on its own.

## How the project wall works

The eight boards are laid out in code, not painted into the room: two rows
of four, columns 22% apart with cards capped at 300px, which leaves a 118px
horizontal gap and a 29px vertical gap at 1900px wide. Nothing can overlap.
Outer columns turn slightly inward and sit further back so the grid still
reads with depth. The bottom row ends at 49% of the viewport, clear of the
figure's head at roughly 52%.

Hovering a board flips it to a back face with the year, a description and
the tech list. Clicking opens that project's GitHub repository in a new
tab — the boards are real `<a>` elements, so middle-click and right-click
work as expected.

The timeline stops are links too: each certificate opens the matching
LinkedIn post, and the 2024 stop opens the GitHub profile.

Cards are real buttons, so they stay clickable, focusable and readable by a
screen reader. On mobile the perspective is dropped entirely and the row
becomes a snap-scrolling carousel.

## How the hero figure works

`hero.mp4` is alpha-packed: colour in the left half of the frame, the
matte in the right, which is why the file is 1440x1280 for a 720x1280
picture. Browsers won't play a genuine alpha video, so this is the way
round it, and a small WebGL shader recombines the two halves at draw time.

The matte itself is built offline. A pure colour key doesn't work here:
the polished shoes throw near-white specular highlights that measure the
same as the studio floor, so a threshold either punches holes through the
shoes or keeps the floor shadow as a grey smear. Instead, pixels that look
like the studio are flood-filled from the frame border — background is
connected to the edge, whereas a highlight inside a shoe is enclosed by
the silhouette and therefore survives. The largest remaining blob is kept,
which also drops stray sparkle on the floor.

If WebGL is unavailable the canvas hides itself and the scene still works.

## Accessibility

- Keyboard: every panel and timeline node is a real button; Escape closes
  an opened project.
- `prefers-reduced-motion` disables the parallax, the grain and the
  letter-by-letter reveal.
- Below 820px the scenes reflow: the stack becomes a grid, the timeline
  card goes full width, and the opened project stacks vertically.

## Files

```
index.html          markup for all five scenes
src/style.css       everything visual
src/data.js         all content — edit this one
src/main.js         scroll engine, video keyer, panel projection
public/img/         plates, screenshots, certificates
public/video/       hero.mp4
serve.py            local server
```
