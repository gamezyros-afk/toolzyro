# Deployment Guide: GitHub + Cloudflare Pages (Free)

You need: a free GitHub account and a free Cloudflare account. No server, no build tool and no paid plan.


> **Repository snapshot note (December 2026):** The current `main` branch contains the published static HTML/CSS/JavaScript files. The `build/` source directory and `tests/e2e.py` referenced in older documentation are not present in this repository snapshot. `TEST-REPORT.md` records a previous 145-check run; it is not a runnable test suite in this branch. For current edits, update the canonical files under `tools/` and `assets/` directly.

## Step 0: Set your real domain and email (recommended before uploading)

The site ships with placeholders so that it works immediately. Replace them with your final values:

```bash
python3 build/build.py --domain https://YOUR-SITE.pages.dev --email you@example.com
```

* If you do not have a custom domain yet, Cloudflare will give you `https://<project-name>.pages.dev`. Use that after you create the project in Step 2, then run the command above, commit and push again.
* This updates canonical URLs, Open Graph tags, `sitemap.xml`, `robots.txt` and the contact email in the legal pages.

## Step 1: Upload to GitHub

**Option A: Website upload (no Git needed)**

1. Unzip `toolzyro.zip` on your computer.
2. Go to https://github.com/new, create a repository named `toolzyro` (Public or Private both work with Cloudflare).
3. Click **uploading an existing file**, drag the **contents** of the unzipped folder (so that `index.html` is at the root of the repository), then click **Commit changes**.

**Option B: Git command line**

```bash
cd toolzyro
git init
git add .
git commit -m "Initial Toolzyro site"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/toolzyro.git
git push -u origin main
```

## Step 2: Deploy on Cloudflare Pages

1. Log in to https://dash.cloudflare.com and open **Workers & Pages**.
2. Click **Create application**, choose the **Pages** tab and then **Connect to Git**.
3. Authorise GitHub and select your `toolzyro` repository.
4. Build settings (this is a static site, so nothing is built):
   * **Framework preset:** None
   * **Build command:** leave empty
   * **Build output directory:** `/` (or leave empty)
5. Click **Save and Deploy**. After about a minute your site is live at `https://<project-name>.pages.dev`.

Every later `git push` to `main` redeploys automatically.

*Cloudflare's dashboard labels change over time. If a button name differs, look for "Create a project" under Pages and "Connect to Git".*

## Step 3: Custom domain (optional)

1. In your Pages project open **Custom domains** and click **Set up a custom domain**.
2. Enter your domain and follow the DNS instructions. HTTPS is enabled automatically.
3. Re-run `python3 build/build.py --domain https://your-domain.com --email you@your-domain.com`, commit and push.

## Step 4: Search Engines

1. Open https://search.google.com/search-console and add your site (URL prefix method).
2. Submit `https://your-domain/sitemap.xml` under **Sitemaps**.
3. Do the same in Bing Webmaster Tools if you want Bing traffic.

## Step 5: Google AdSense (when you are ready)

1. Apply at https://adsense.google.com with your live domain. Make sure the About, Contact, Privacy Policy, Terms and Disclaimer pages are accessible (they are included).
2. After approval, add the AdSense script from your account into the page `<head>` (in `build/build.py` inside the `head()` function) and rebuild.
3. Paste each ad unit's code into the `.ad-slot` placeholders (marked with an `ADSENSE` comment) and remove the "Advertisement space" text.
4. Update the Privacy Policy wording if needed and add a cookie consent banner if you serve visitors in regions that require it (EU, UK).
5. Do not click your own ads.

## Hosting notes

* `_headers` adds basic security headers and long caching for `/assets/*`. Cloudflare Pages reads this file automatically. If you later change CSS/JS and visitors see old files, rename the file or add a version query such as `style.css?v=2` in `build/build.py`.
* `404.html` is served automatically for unknown URLs.
* Cloudflare Pages shows pages without the `.html` extension (for example `/tools/gst-calculator`). The canonical URLs and sitemap use this format. Old `.html` links redirect to it automatically.
* Other free hosts (GitHub Pages, Netlify, Vercel) also work because the site is plain static files. On GitHub Pages, use the repository root as the publishing source.

## Quick checklist after going live

- [ ] Open the home page and one tool on your phone.
- [ ] Try Copy, Reset, Share and WhatsApp on any tool.
- [ ] Open a wrong URL and confirm the custom 404 page appears.
- [ ] Visit `/sitemap.xml` and `/robots.txt`.
- [ ] Confirm the Contact page shows your real email.
- [ ] Submit the sitemap in Google Search Console.
