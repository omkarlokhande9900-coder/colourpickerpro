# Colour Picker Pro — Colour Picker from Image

SEO tool site targeting **"color picker from image"** (60,500 US/mo), plus
image color picker (12,100), color from image (5,400), hex code from image
(4,400), get color from image (2,900), color dropper from image (1,300).

Plain static site — no build step, no dependencies (an Astro version was tried
and removed at the owner's request; the site is back to its original files).

## Design
Applied from the **Replicate DESIGN.md** on getdesign.md
(https://getdesign.md/replicate/design-md) — see `DESIGN.md` in this folder for
the token spec used: warm cream canvas `#f9f7f3`, hot orange `#ea2804` used
sparingly (primary CTA + links), pill-shaped interactive elements, 10px/16px
cards with hairline borders and no shadows, massive tight display type
(Bricolage Grotesque substituting rb-freigeist-neue, Inter for basier-square,
JetBrains Mono for code), dark `#202020` code wells with deep tabs, black footer.

## Run / deploy
Open `index.html`, or serve the folder with any static server:

```sh
python -m http.server 8000
# or: npx serve .
```

Deploy: upload this folder to Cloudflare Pages / Netlify / Vercel / any static host.

## Going live — domain: colourpickerpro.com (chosen)
Canonical, OG/Twitter tags, `robots.txt` sitemap line and every `sitemap.xml`
loc already use `https://colourpickerpro.com`. Remaining steps:
1. Register `colourpickerpro.com`, then point its DNS at your static host
   (Cloudflare Pages / Netlify / Vercel custom domain).
2. Wait for HTTPS to provision, then verify https://colourpickerpro.com loads.
3. Submit `sitemap.xml` in Google Search Console and request indexing.

## Files
| File | Purpose |
|---|---|
| `index.html` | The page: fullscreen photo hero, tool UI, gallery, harmony, contrast checker, code well, FAQ + JSON-LD schema |
| `privacy-policy.html` / `terms-and-conditions.html` / `about-us.html` / `contact-us.html` | MPA subpages (own SEO title/meta/canonical/OG each; shared header/footer/styles; contact form composes a mailto email — no backend). All four listed in `sitemap.xml` and the footer Company column |
| `styles.css` | Replicate design system (no framework) |
| `app.js` | Eyedropper + magnifier, HSV color wheel, k-means palette extraction, harmony generator, WCAG contrast checker + auto-fix, CSS/Tailwind/SCSS/JSON/PNG export, `?color=` share URLs, Sunset photo boot sample (procedural fallback) |
| `images/` | Real photographs (fullscreen hero, tool Sunset/Abstract/Ocean options, gallery) — load directly into the picker; 100% client-side, nothing uploaded |
| `DESIGN.md` | The Replicate design tokens/rules applied here |
| `SEO-CONTENT-PROMPT.md` | Research-backed SEO master prompt + section plan + keyword map (copy-paste ready) |
| `BEAT-IMAGECOLORPICKER.md` | imagecolorpicker.com teardown + feature parity matrix + prioritized roadmap to beat them |
| `KEYWORDS-1K-10K.md` | ~110 diverse 1k–10k-volume keyword targets by intent group (estimated buckets — validate before building pages) |
| `FAQ-SUGGESTIONS.md` | 12 added high-volume FAQs (26 total, schema-synced) + reserve list for future FAQ expansion |
| `robots.txt` / `sitemap.xml` | Crawl hints (placeholder domain — see above) |

## Features
- **Fullscreen hero photo** with content on top — click it to load it into the picker
- **Two picker modes:** image eyedropper (12× magnifier, coordinates, 1×1–9×9 brush, zoom, keyboard nudging, Screen Eyedropper API) and an HSV **color wheel** with brightness slider + presets
- **Tool sample options:** real **Sunset photo / Abstract art / Ocean reef** photos (plus a 6-photo gallery) that load straight into the picker
- **Harmonies:** complementary, split-complementary, analogous, triadic, tetradic, monochromatic — generated live; "Use as palette" loads into the exporter
- **Contrast checker:** fg/bg pair editing, swap, WCAG AA/AAA verdicts, live preview, one-click **Fix to AA**
- **Palette from image:** 2–12 dominant colors (k-means), dominance/light/hue sort, lock swatches, re-extract — plus **build-your-own palettes**: add picked colors, replace slots (⇄ mode), remove swatches; manual palettes persist (localStorage) and are shareable via `?palette=RRGGBB-RRGGBB-…` links
- **Accurate sampling:** picks read from a full-resolution (≤4000px) surface, not the downscaled display canvas; magnifier stays display-based; `Enter` pins the current pixel, ⛶ button opens a fullscreen picker
- **Color-vision simulation:** preview palette + gradient as seen with deuteranopia/protanopia/tritanopia/achromatopsia (HEX values unchanged), and a live **CSS gradient bar** generated from the palette with one-click copy
- **Export:** HEX…CMYK per color; palette as CSS vars / Tailwind / SCSS / JSON (live dark code well) or PNG sheet
- **Shareable URLs:** every pick updates `?color=RRGGBB[AA]`; opening such a link pre-loads that color
- Upload / drag-drop / paste (`Ctrl+V`) / URL; JPG/PNG/WebP/GIF/BMP/AVIF/SVG; random color (`Space`); history in localStorage
- **Dark mode toggle** (header pill, ☾/☀) — warm-charcoal Replicate dark palette, persisted in localStorage, honors `prefers-color-scheme` on first visit, applied before first paint (no flash)
- 100% client-side: images are never uploaded

## Keyword map
- `color picker from image` — title, H1, hero, schema
- `image color picker` — schema alternate name, content
- `hex code from image` — meta, how-to, FAQ
- `get color from image` — meta title lead, formats table
- `color from image` / `color dropper from image` — feature copy, FAQ
- `color wheel` / `color harmony` / `contrast checker` — competitor section terms, now real tools with matching H2s
