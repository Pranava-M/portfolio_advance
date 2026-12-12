# Cinematic Portfolio

An experimental, five-scene portfolio site I wrote from scratch with **no framework, no template and no build
step** — plain HTML, CSS and JavaScript ES modules. Visitors move through the site like a short film: an entrance,
an about scene, a technology stack, a timeline and a gallery of project cards arranged on a curve.

> My current portfolio is at **[pranav-machireddy.netlify.app](https://pranav-machireddy.netlify.app)**.
> This repository is the earlier, more experimental cinematic version, kept as a design project.

**Live demo:** [pranava-m.github.io/portfolio_advance](https://pranava-m.github.io/portfolio_advance/pranav-portfolio/)

## Highlights

- **Scene-based layout** — Entrance, About, Stack, Timeline and Projects, each a full-screen scene.
- **Live video keying** — the entrance clip is chroma-keyed on the GPU in real time.
- **Data-driven content** — every project, certificate and timeline entry lives in `src/data.js`; walls and pages are generated from it.
- **Case studies** — long-form write-ups for VeriCred, eXpOS, the Hospital Management System and the ML capstone.
- **Contact form** — validated input, a spam honeypot, and delivery through Web3Forms or the visitor's mail app.
- **Works offline** — a service worker caches the site after the first visit.

## Running it locally

Requires Python 3. The site uses ES modules, so it must be served over HTTP rather than opened as a file.

```bash
git clone https://github.com/Pranava-M/portfolio_advance.git
cd portfolio_advance/pranav-portfolio
python3 serve.py
```

Then open http://localhost:8000.

## Project structure

```text
pranav-portfolio/
├── index.html              the five scenes
├── case-*.html             case study pages
├── src/
│   ├── data.js             all editable content
│   └── ...                 scene, animation and form modules
└── public/                 fonts, icons, images, video and resume
```

Instructions for editing content and deploying are in [pranav-portfolio/README.md](pranav-portfolio/README.md).

---

### Author

**Pranav Machireddy** — B.Tech Computer Science and Engineering, Amrita Vishwa Vidyapeetham  
[Portfolio](https://pranav-machireddy.netlify.app) · [LinkedIn](https://www.linkedin.com/in/pranav-machireddy-554163311) · [GitHub](https://github.com/Pranava-M)
