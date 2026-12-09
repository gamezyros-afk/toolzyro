# TOOLZYRO

Premium free online tools website. Pure **HTML5 + CSS3 + Vanilla JavaScript**: no framework, no backend, no paid API, no login. It is 100% static and works on GitHub and Cloudflare Pages free hosting.


> **Repository snapshot note (December 2026):** The current `main` branch contains the published static HTML/CSS/JavaScript files. The `build/` source directory and `tests/e2e.py` referenced in older documentation are not present in this repository snapshot. `TEST-REPORT.md` records a previous 145-check run; it is not a runnable test suite in this branch. For current edits, update the canonical files under `tools/` and `assets/` directly.

## The 15 tools

| # | Tool | Page |
|---|------|------|
| 1 | Stylish Name Generator | `tools/stylish-name-generator.html` |
| 2 | Couple Name Generator | `tools/couple-name-generator.html` |
| 3 | Friendship Compatibility Calculator | `tools/friendship-compatibility-calculator.html` |
| 4 | Birthday Greeting Card Generator (PNG download) | `tools/birthday-greeting-card-generator.html` |
| 5 | Funny Caption Generator | `tools/funny-caption-generator.html` |
| 6 | Instagram Bio Generator (150 char check) | `tools/instagram-bio-generator.html` |
| 7 | Hashtag Generator | `tools/hashtag-generator.html` |
| 8 | YouTube Title Generator | `tools/youtube-title-generator.html` |
| 9 | YouTube Description Generator | `tools/youtube-description-generator.html` |
| 10 | Reel Hook Generator | `tools/reel-hook-generator.html` |
| 11 | Thumbnail Size Calculator | `tools/thumbnail-size-calculator.html` |
| 12 | Image Resizer (in browser) | `tools/image-resizer.html` |
| 13 | Image Compressor (in browser, up to 10 files) | `tools/image-compressor.html` |
| 14 | GST Calculator (CGST / SGST / IGST) | `tools/gst-calculator.html` |
| 15 | Profit Margin Calculator | `tools/profit-margin-calculator.html` |

Every tool has: input, output, Copy, Reset, Share (native share, falls back to copy), WhatsApp share, validation and error messages, and its own URL.

## Folder structure

```
toolzyro/
├── index.html                  Home (hero, search, popular, trending, recently used, categories, all tools)
├── all-tools.html              All tools with search and category filter
├── categories.html             Tools grouped by category
├── about.html  contact.html  privacy-policy.html  terms-and-conditions.html  disclaimer.html
├── 404.html                    Custom 404 (Cloudflare Pages uses it automatically)
├── sitemap.xml  robots.txt  _headers  favicon.svg
├── tools/                      One HTML page per tool (15)
├── assets/
│   ├── css/style.css           Whole design system (dark navy / purple / blue / cyan)
│   ├── js/script.js            Shared helpers: copy, share, WhatsApp, toast, search, recent tools
│   ├── js/data.js              Tool list + SVG icons (generated)
│   ├── js/tools/*.js           One JS file per tool (logic + UI wiring)
│   └── img/og-image.png        Social preview image (1200x630)
├── build/                      Page generator (build.py) and tool content (data.py)
├── tests/e2e.py                Browser tests (Playwright) + last-run.json
├── README.md  DEPLOYMENT.md  TEST-REPORT.md
```

## Important: set your domain and email

Pages, sitemap, canonical URLs and Open Graph tags use a placeholder domain (`https://toolzyro.pages.dev`) and a placeholder contact email (`contact@example.com`). Replace them once with your real values:

```bash
python3 build/build.py --domain https://your-domain.com --email you@your-domain.com
```

This regenerates every HTML page, `sitemap.xml`, `robots.txt` and the preview image. Python 3 is required (Pillow is optional and only used for the preview image).

## Editing content

* Change tool text, SEO titles/descriptions, FAQs or form fields: edit `build/data.py`, then run `python3 build/build.py`.
* Change the header, footer, home page or legal pages: edit `build/build.py`, then rebuild.
* Change colours and layout: edit the CSS variables at the top of `assets/css/style.css`.
* Tool logic: `assets/js/tools/<tool-name>.js`. Each file exposes pure functions that can be tested in Node.

Do not edit the generated `.html` files by hand if you plan to rebuild, because a rebuild overwrites them.

## Adding a new tool

1. Add an entry to the `TOOLS` list in `build/data.py` (slug, name, SEO text, form HTML, FAQ).
2. Create `assets/js/tools/<slug>.js` following an existing tool (use `TZ.bindActions` for Copy / Reset / Share / WhatsApp).
3. Run `python3 build/build.py`. The page, home cards, search, sitemap and footer links update automatically.

## Monetization

* **Google AdSense:** empty, clearly marked placeholders (`.ad-slot`) exist on the home page, all-tools, categories and every tool page. No fake ad or publisher ID is included. After AdSense approval, add the AdSense script tag to the page head template in `build/build.py` and paste your ad unit code inside the placeholders (see the comment inside each). Update the Privacy Policy and add a cookie consent notice if your audience requires it.
* **Affiliate links:** `.affiliate-slot` placeholders are included on the pages. Use `rel="sponsored noopener"` on affiliate links.

## Privacy

Text and image processing happens in the visitor's browser. Nothing is uploaded. The only data stored is the list of recently opened tools in `localStorage` on the visitor's own device.

## Browser support

Current Chrome, Edge, Firefox and Safari (desktop and mobile). The Image tools need the Canvas API; WEBP export depends on the browser (the tool falls back to JPG when unsupported).

## Notes and limits

* The GST tool uses the rate the user selects. GST rates change; users are told to verify on the official portal. The Disclaimer page covers this.
* The Friendship Compatibility tool is for entertainment and is labelled that way.
* Hashtag Generator creates variations only. It does not show live popularity (that would need a paid API).
* The Contact form opens the visitor's email app (`mailto:`) because a static site has no server. If you want a server-side form later, you can connect a free form service.
