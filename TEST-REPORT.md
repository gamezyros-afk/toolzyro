# TEST REPORT

**Project:** Toolzyro  
**Date:** 2026-12-09  
**Browser:** Chromium (Playwright), desktop 1280px and mobile 375px  
**Method:** automated end-to-end tests (`python3 tests/e2e.py`) that open every page from a local web server and use the tools like a visitor.

## Result

**145 checks run, 145 passed, 0 failed.**

## What was verified for each of the 15 tools

* Generate/calculate works and produces correct output (values checked against known answers where the tool is a calculator).
* Validation: empty or invalid input shows a clear error message instead of failing silently.
* Copy button copies the result to the clipboard and shows a confirmation.
* Reset button: automatically tested on the Stylish Name Generator; all tools use the same shared reset handler (`TZ.bindActions`) with a tool-specific reset function.
* Share button works (native share, or copies text + link when native share is not available).
* WhatsApp button opens `wa.me` with the result text.
* No JavaScript errors in the console.

## Detailed results

### stylish-name-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please type a name first. |
| generates styles | PASS | 31 results |
| result differs from input | PASS | 𝐀𝐚𝐫𝐚𝐯 𝟎𝟕
Copy |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | 𝐀𝐚𝐫𝐚𝐯 𝟎𝟕 / 𝐴𝑎𝑟𝑎𝑣 07 / 𝑨𝒂𝒓𝒂𝒗 𝟎𝟕 / 𝒜𝒶𝓇𝒶𝓋 07 / 𝓐𝓪𝓻𝓪𝓿 𝟎𝟕 |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=%F0%9D%90%80%F0%9D%90%9A%F0%9D%90%AB%F0% |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |
| reset clears input and output | PASS |  |
| non-English input gives clear error | PASS |  |

### couple-name-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter both names. |
| same names rejected | PASS |  |
| generates names | PASS | 16 results |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Rohera / Meehan / Reera / Mohan / Rohameera / Rohaneera |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Rohera%0AMeehan%0AReera%0AMohan%0ARohame |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### friendship-compatibility-calculator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter both names. |
| order independent, shows percentage | PASS | 70% |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Kabir & Simran friendship score: 70% (Great friend |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Kabir%20%26%20Simran%20friendship%20scor |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### birthday-greeting-card-generator

| Check | Result | Detail |
|---|---|---|
| empty name shows error | PASS | Please enter the birthday person’s name. |
| canvas card is drawn | PASS | 1167 painted samples |
| PNG download works | PASS | birthday-card-priya.png |
| invalid age rejected | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Happy 25th Birthday, Priya! / Wishing you a day fill |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Happy%2025th%20Birthday%2C%20Priya!%0AWi |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### funny-caption-generator

| Check | Result | Detail |
|---|---|---|
| generates captions without keyword | PASS | 5 |
| keyword used in captions | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | No pizza, no happiness. / Pizza is my cardio. / Stay w |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=No%20pizza%2C%20no%20happiness.%0APizza% |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### instagram-bio-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter at least your niche, name or interests. |
| bios generated and each <= 150 chars | PASS | 10 bios, max 93 |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Ananya / Travel Blogger / Living my own script / D |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Ananya%20%7C%20Travel%20Blogger%20%7C%20 |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### hashtag-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter at least one keyword. |
| 30 unique hashtags for Instagram | PASS | 30 tags |
| platform limit respected (X = 3) | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | #travel #mountaintrek #mountain |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=%23travel%20%23mountaintrek%20%23mountai |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### youtube-title-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter your video topic. |
| generates titles with length info | PASS | 10 titles |
| single style works | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | How to Video Editing (Step by Step Guide) / How to V |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=How%20to%20Video%20Editing%20(Step%20by% |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### youtube-description-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter your video title. |
| rejects fewer than 3 chapters | PASS |  |
| rejects invalid link | PASS |  |
| full description built | PASS | 282 chars |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | 10 Python Tips. Learn ten practical Python tips. /  /  |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=10%20Python%20Tips.%20Learn%20ten%20prac |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### reel-hook-generator

| Check | Result | Detail |
|---|---|---|
| empty submit shows error | PASS | Please enter your reel topic or niche. |
| generates hooks | PASS | 8 |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | This personal finance mistake is costing you more  |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=This%20personal%20finance%20mistake%20is |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### thumbnail-size-calculator

| Check | Result | Detail |
|---|---|---|
| default YouTube result 1280x720 16:9 | PASS |  |
| preset change updates result | PASS |  |
| ratio mode 3:2 @1500 = 1500x1000 | PASS |  |
| missing value shows error | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Instagram Portrait Post: 1500x1000 px (3:2 ratio), |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Instagram%20Portrait%20Post%3A%201500x10 |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### image-resizer

| Check | Result | Detail |
|---|---|---|
| no file shows error | PASS | Please upload an image first. |
| rejects non-image file | PASS |  |
| preview + dimensions detected | PASS |  |
| aspect lock updates height | PASS |  |
| resized result shown | PASS |  |
| downloaded file is 400x300 | PASS | (400, 300) |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Resized to 400 x 300 px (65.0 KB) |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Resized%20to%20400%20x%20300%20px%20(65. |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### image-compressor

| Check | Result | Detail |
|---|---|---|
| no file shows error | PASS | Please choose at least one image. |
| invalid max width rejected | PASS |  |
| compresses multiple images | PASS | 2 downloads |
| compressed file smaller than original | PASS | 577463 -> 179093 bytes |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Compressed 2 image(s): 1.71 MB to 379.2 KB (78.3%  |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Compressed%202%20image(s)%3A%201.71%20MB |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### gst-calculator

| Check | Result | Detail |
|---|---|---|
| empty amount shows error | PASS | Please enter a valid amount. |
| 10000 + 18% = 11,800 with CGST/SGST 900 | PASS | Net amount (before GST) ₹10,000.00 GST @ 18% ₹1,800.00 CGST (9%) ₹900.00 SGST/UTGST (9%) ₹ |
| inclusive 10000@18% base 8,474.58 + IGST | PASS | Net amount (before GST) ₹8,474.58 GST @ 18% ₹1,525.42 IGST ₹1,525.42 Total amount (with GS |
| invalid custom rate rejected | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | GST Calculation (7.5%, GST included) / Net amount: ₹ |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=GST%20Calculation%20(7.5%25%2C%20GST%20i |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### profit-margin-calculator

| Check | Result | Detail |
|---|---|---|
| empty cost shows error | PASS | Cost price is required. |
| cost 400 / price 600 -> margin 33.33%, markup 50% | PASS | Profit margin 33.33% Markup 50% Profit per unit ₹200.00 Total revenue ₹600.00 Total cost ₹ |
| price for 20% margin on 400 = 500 | PASS | Selling price needed (per unit) ₹500.00 Profit margin 20% Markup 25% Profit per  |
| margin >= 100 rejected | PASS |  |
| copy button gives feedback | PASS |  |
| clipboard has result | PASS | Profit Margin Report / Revenue: ₹500.00 / Total cost:  |
| WhatsApp opens wa.me | PASS | https://wa.me/?text=Profit%20Margin%20Report%0ARevenue%3A%20 |
| share button works (fallback copy) | PASS |  |
| no console/page errors | PASS |  |

### home

| Check | Result | Detail |
|---|---|---|
| search finds GST Calculator | PASS |  |
| search no-result message | PASS |  |
| category filter shows only image tools | PASS | 3 visible |
| recently used lists the tools opened earlier | PASS | 4 cards |
| no JS errors | PASS |  |
| all internal links resolve | PASS | [] |

### mobile 375px

| Check | Result | Detail |
|---|---|---|
| no horizontal overflow on tool page | PASS |  |
| no horizontal overflow on home | PASS |  |

### mobile

| Check | Result | Detail |
|---|---|---|
| menu toggle opens nav | PASS |  |

### contact

| Check | Result | Detail |
|---|---|---|
| empty form shows validation error | PASS |  |

### site

| Check | Result | Detail |
|---|---|---|
| page about.html loads | PASS |  |
| page contact.html loads | PASS |  |
| page privacy-policy.html loads | PASS |  |
| page terms-and-conditions.html loads | PASS |  |
| page disclaimer.html loads | PASS |  |
| page all-tools.html loads | PASS |  |
| page categories.html loads | PASS |  |
| page 404.html loads | PASS |  |

## Other checks (static analysis)

* 24 HTML pages (15 tools + 9 site pages): unique `<title>` and meta description on every page, exactly one `<h1>` per page, all local links and script/style references resolve.
* `sitemap.xml` lists 23 indexable URLs (the 404 page is excluded); `robots.txt` points to the sitemap.
* Open Graph and Twitter card tags, canonical URL and JSON-LD (WebApplication, FAQPage, BreadcrumbList) are present on tool pages.
* No emoji are used as icons; all icons are inline SVG.
* No paid API, no external script and no tracking code is loaded. The only external requests are user-triggered share links (WhatsApp).

## Known limitations (honest notes)

* **Not tested on real Safari/iOS or Firefox.** Only Chromium was available. The code uses standard APIs, but please do a quick manual check on an iPhone after deployment.
* **WEBP export** depends on the browser; the tools fall back to JPG if it is unsupported.
* **Native Share dialog** cannot be automated; the fallback (copy text and link) was tested.
* **Contact form** opens the visitor's email app (`mailto:`). It was verified for validation only, not for sending.
* **Lighthouse/Core Web Vitals** were not measured in this environment. The site has no framework, no external fonts or scripts, and small JS/CSS files, which is built for good scores. Run Lighthouse on the live URL to confirm.
* **Placeholders:** domain `toolzyro.pages.dev` and email `contact@example.com` must be replaced (see README) before launch.
* **GST rates:** the calculator applies the rate the user selects. Rates change, so the Disclaimer asks users to verify on the official portal.
