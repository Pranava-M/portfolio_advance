"""Checks the site the way a visitor sees it.

1. Every local href/src in every page points at a file that exists (and #anchors exist).
2. Every page loads in Chromium at desktop and phone width with no JavaScript errors,
   no 404s and no page you can scroll sideways. Outside requests (the contact form,
   fonts) are blocked, so this also proves the site works when they are down.
3. The root 404.html, served the way GitHub Pages serves it for a missing URL at any
   depth, is styled and its "Back to the portfolio" link opens the site.

Run:  pip install playwright && playwright install chromium && python tests/check_site.py
"""
import functools, html.parser, http.server, os, socketserver, sys, threading, urllib.parse

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.join(REPO, "pranav-portfolio")
PAGES = sorted(f for f in os.listdir(ROOT) if f.endswith(".html"))


class Refs(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.refs, self.ids = [], set()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get("id"):
            self.ids.add(a["id"])
        for key in ("href", "src", "poster"):
            if a.get(key):
                self.refs.append(a[key])


def check_links():
    parsed = {}
    for name in PAGES:
        p = Refs()
        with open(os.path.join(ROOT, name), encoding="utf-8") as f:
            p.feed(f.read())
        parsed[name] = p
    problems = []
    for name, p in parsed.items():
        for ref in p.refs:
            if ref.startswith(("http://", "https://", "mailto:", "tel:", "data:", "javascript:")):
                continue
            path, _, frag = ref.partition("#")
            path = urllib.parse.unquote(path.split("?")[0]).lstrip("/")
            target = name if not path else os.path.normpath(path)
            if path and not os.path.exists(os.path.join(ROOT, target)):
                problems.append(f"{name}: {ref} -> file not found")
            elif frag and target in parsed and frag not in parsed[target].ids:
                problems.append(f"{name}: {ref} -> no element with id '{frag}'")
    return problems


def check_pages():
    from playwright.sync_api import sync_playwright

    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    server = socketserver.TCPServer(("127.0.0.1", 0), handler)
    base = f"http://127.0.0.1:{server.server_address[1]}"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    problems = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for width, height in ((1366, 900), (390, 844)):
            ctx = browser.new_context(viewport={"width": width, "height": height})
            ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
            for name in PAGES:
                page = ctx.new_page()
                errors, missing = [], []
                page.on("pageerror", lambda e: errors.append(str(e)))
                page.on("console", lambda m: errors.append(m.text)
                        if m.type == "error" and "Failed to load resource" not in m.text else None)
                page.on("response", lambda r: missing.append(r.url) if r.status >= 400 else None)
                page.goto(f"{base}/{name}", wait_until="load")
                page.wait_for_timeout(500)
                sideways = page.evaluate("window.scrollTo(5000, 0), window.scrollX")
                label = f"{name} at {width}px"
                problems += [f"{label}: JavaScript error: {e}" for e in errors]
                problems += [f"{label}: 404 for {u}" for u in missing]
                if sideways:
                    problems.append(f"{label}: page scrolls sideways by {sideways}px")
                print(f"checked {label}")
                page.close()
            ctx.close()
        browser.close()
    server.shutdown()
    return problems


def check_root_404():
    """Serve the repo at /portfolio_advance/ like GitHub Pages, with /404.html for misses."""
    from playwright.sync_api import sync_playwright

    prefix = "/portfolio_advance"

    class Pages(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def translate_path(self, path):
            path = path.split("?")[0]
            rel = path[len(prefix):] if path.startswith(prefix) else "/__outside__"
            return os.path.join(REPO, rel.lstrip("/"))

        def send_error(self, code, *args, **kwargs):
            page = os.path.join(REPO, "404.html")
            if code == 404 and os.path.exists(page):
                self.send_response(404)
                self.send_header("Content-Type", "text/html")
                self.end_headers()
                with open(page, "rb") as f:
                    self.wfile.write(f.read())
            else:
                super().send_error(code, *args, **kwargs)

    server = socketserver.TCPServer(("127.0.0.1", 0), Pages)
    base = f"http://127.0.0.1:{server.server_address[1]}"
    threading.Thread(target=server.serve_forever, daemon=True).start()
    problems = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page()
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        for missing in ("/portfolio_advance/nope", "/portfolio_advance/a/b/c.html"):
            failed = []
            page.on("response", lambda r: failed.append(r.url)
                    if r.status >= 400 and r.request.resource_type != "document" else None)
            page.goto(base + missing)
            if "Not found" not in page.title():
                problems.append(f"{missing}: custom 404 page not shown (title {page.title()!r})")
                continue
            if "Times" in page.evaluate("getComputedStyle(document.body).fontFamily"):
                problems.append(f"{missing}: 404 page is unstyled")
            problems += [f"{missing}: 404 page asset missing: {u}" for u in failed]
            page.click("text=Back to the portfolio")
            if not page.url.endswith("/portfolio_advance/pranav-portfolio/index.html"):
                problems.append(f"{missing}: back link went to {page.url}")
            print(f"checked 404 at {missing}")
        browser.close()
    server.shutdown()
    return problems


if __name__ == "__main__":
    problems = check_links()
    print(f"links: {len(problems)} problem(s) in {len(PAGES)} pages")
    if "--links-only" not in sys.argv:
        problems += check_pages()
        problems += check_root_404()
    for p in problems:
        print("PROBLEM", p)
    print("OK" if not problems else f"{len(problems)} problem(s)")
    sys.exit(1 if problems else 0)
