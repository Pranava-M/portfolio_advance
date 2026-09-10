#!/usr/bin/env python3
"""
Set your live URL everywhere in one go.

    python3 setdomain.py https://your-site.vercel.app

Run it once after your first deploy, then push again. It fixes the social
preview image, the canonical link, the sitemap and the structured data —
all of which need an absolute URL to work.
"""
import sys, pathlib

if len(sys.argv) != 2:
    sys.exit("usage: python3 setdomain.py https://your-site.vercel.app")

url = sys.argv[1].rstrip('/')
if not url.startswith('http'):
    sys.exit("The URL must start with https://")

host = url.split('//', 1)[1]
changed = 0
for path in ['index.html', 'sitemap.xml', 'robots.txt']:
    f = pathlib.Path(path)
    if not f.exists():
        continue
    text = f.read_text()
    new = text.replace('https://REPLACE-WITH-YOUR-DOMAIN', url) \
              .replace('REPLACE-WITH-YOUR-DOMAIN', host)
    if new != text:
        f.write_text(new)
        n = text.count('REPLACE-WITH-YOUR-DOMAIN')
        print(f"  {path}: {n} replaced")
        changed += n

print(f"\nDone — {changed} placeholders set to {url}")
print("Commit and push, then check the preview at")
print("  https://www.opengraph.xyz/  (paste your URL)")
