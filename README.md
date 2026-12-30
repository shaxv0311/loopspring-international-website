# LoopSpring International

Publish this directory at the domain root with directory indexes enabled. No install, build command, backend or Node.js runtime is required. For hosting services that request an output directory, use the repository root (.).

Keep the language directories, assets, sitemaps and root files together. Paths beginning with / assume the site is served at the origin root. Preview over HTTP using a static file server. Opening files directly or hosting under a subdirectory will break those paths.

The root page checks the saved ls_lang choice, then browser language preferences, then English. Keep / free of host redirects. Explicit language paths always win. The language picker stores manual choices in localStorage.

SEO URLs are already published in the files. Local previews retain the production canonical URLs. For a future domain change only, set SITE_URL to the new origin in PowerShell and run this optional maintenance snippet from this folder. It reads the previous origin from robots.txt and updates the existing files in place.

```powershell
@'
from pathlib import Path
from urllib.parse import urlsplit
import os, re

origin = os.environ["SITE_URL"].rstrip("/")
url = urlsplit(origin)
if url.scheme not in ("http", "https") or not url.hostname or origin != f"{url.scheme}://{url.netloc}" or url.username is not None:
    raise ValueError("SITE_URL must be an HTTP or HTTPS origin")
robots = Path("robots.txt")
old = re.search(rb"(?m)^Sitemap: (https?://[^/\s]+)/sitemap\.xml\s*$", robots.read_bytes())[1]
for file in [*Path(".").rglob("index.html"), *Path(".").rglob("404.html"), *Path(".").rglob("*.xml"), robots]:
    data = file.read_bytes()
    updated = data.replace(old + b"/", origin.encode() + b"/")
    if updated != data:
        file.write_bytes(updated)
'@ | python -
```

Edit the published HTML, CSS and JavaScript directly. Each of the 33 languages has 60 content pages and a localized 404 page. Keep canonical links, alternate language links and sitemaps synchronized when changing routes. Update asset version query strings when changing cached CSS or JavaScript.

Hosts supporting _headers and _redirects can use them directly. On other hosts configure equivalent headers, legacy redirects and 404 handling as needed. Contact links open the visitor’s email application. Forms have no server-side delivery.

Keep archives, research and development files outside this directory. Git ignore rules do not prevent a static server from serving local files.

Testimonials are embedded in each localized HTML page. Keep the sample disclosure until all illustrative quotes have been replaced with approved customer reviews. The reviews.local.json source files are unnecessary for deployment.
