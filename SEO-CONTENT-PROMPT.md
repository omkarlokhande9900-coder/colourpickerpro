# SEO Content Prompt + Section Plan — PickHex (Color Picker from Image)

Research-backed prompt and section architecture for fully SEO-optimized,
high-value content for this site. Research date basis: live SERP/competitor
pages fetched for this document (imagecolorpicker.com, html-color.codes,
imageresizer.com/color-picker) + keyword volumes supplied by the owner.

---

## 1. Research summary — what actually ranks for our keywords

### Search intent
"Color picker from image" (60,500 US/mo) is a **tool/transactional intent with
an informational layer**: the user wants the tool immediately (above the fold),
then confirmation content below (formats, FAQ). Pages that bury the tool under
text lose; pages with tool-only and no content miss the informational queries
("what is a HEX code", "how to get hex from image") that Google rewards with
FAQ/rich results. Winning format = **tool first, expert explanation below**.

### Competitor patterns (observed on their live pages)
| Competitor | Works for them | Their gaps we exploit |
|---|---|---|
| imagecolorpicker.com | Tool-first H1, sample photo pre-loaded, 3-step how-to, build-a-palette, FAQ (picklefrom image / what is HEX / exact color code / free / formats), satellite tools (contrast, palette, gradient, blindness simulator, converter), shareable `/color-code/<hex>` URLs | Ads + login/signup friction, paywall pricing page, no harmony generator, no WCAG auto-fix, no CSS/Tailwind code-export well |
| imageresizer.com/color-picker | Wheel tab, contrast checker section, harmony explainers (complementary/triadic/tetradic/analogous/monochromatic), `?color=efd243ff` share URLs, multilingual | Ad clutter, generic dated UI, harmony is text-only (no live generator), no palette extraction from image, no dev export |
| html-color.codes | Definitional content ("What is a HTML color code?", 16.7M colors), basic-codes list, **color-family pages** (red/blue/teal/green…) capturing long-tail "X color codes" queries | Dated UX, image tool is secondary, no extraction depth |

### Keyword map (volumes = owner-supplied US monthly; long-tails to validate in GSC/Keyword Planner)
| Keyword | Vol/mo | Page target |
|---|---:|---|
| color picker from image | 60,500 | Title, H1, hero, schema WebApp name |
| image color picker | 12,100 | H2s, features, FAQ ("how do I pick a color from an image") |
| color from image | 5,400 | Tool copy, how-to steps |
| hex code from image | 4,400 | Title/meta, how-to H2, FAQ "how to get HEX from image" |
| get color from image | 2,900 | Meta, definition section |
| color dropper from image | 1,300 | Features, tips |
| what is a hex color code / hex vs rgb | long-tail | Definition section + FAQ |
| color picker iphone/android / online / free | long-tail | FAQ + privacy/free badges |
| complimentary/triadic/tetradic colors | long-tail | Harmony section (live generator beats text) |
| wcag contrast checker / aa vs aaa | long-tail | Contrast section + thresholds table |
| basic/popular color codes chart | long-tail | Clickable swatch table (html-color.codes pattern) |
| pick color from transparent png / screenshot | long-tail | Pro-tips section + FAQ |

### E-E-A-T / quality signals Google expects here
Real working tool (not screenshots), original copy, worked examples with real
hex values, privacy truth (local processing — prove it, don't just claim),
no keyword stuffing (target keyword in title/H1/H2s naturally, semantic
synonyms elsewhere), FAQ schema matching visible FAQ, internal anchors
between tool → harmony → contrast → export.

---

## 2. Recommended sections (this page now; phase-2 pages later)

| # | Section | Target query | Why it earns rankings | Format |
|---|---|---|---|---|
| 1 | Tool (above fold) | color picker from image | Transactional intent; tool-first wins | Working picker (done) |
| 2 | How to pick a color (3 steps) | how to get hex code from image | Featured-snippet shape, mirrors imagecolorpicker | 3 cards (done) |
| 3 | Color harmony generator | color harmony / triadic colors | imageresizer explains in text; live generator outranks text | Interactive (done) |
| 4 | Contrast checker + thresholds table | wcag contrast checker, aa vs aaa ratio | Separate intent cluster; thresholds table targets "4.5:1" queries | Tool + table (done + table added) |
| 5 | Developer export (code well) | palette css variables, tailwind colors | Developer intent competitors miss entirely | Live code tabs (done) |
| 6 | What is a color picker from image? | what is a color picker / image color picker | Definitional intent (html-color.codes pattern) | Text + clickable basic-codes swatches |
| 7 | Use cases (designers, devs, branding, painters, students, photographers) | image color picker for [audience] | Audience long-tails; topical breadth | 6 cards |
| 8 | Picker vs palette generator comparison | image color picker vs palette generator | Comparison intent, People-Also-Ask style | Comparison table |
| 9 | Pro tips & troubleshooting | pick color from transparent png, blurry image color wrong | Problem queries = high satisfaction, low competition | Tip cards |
| 10 | Popular/basic hex codes (click-to-copy) | hex codes chart, basic color codes | html-color.codes traffic pattern, interactive > static list | Swatch grid |
| 11 | FAQ (12 Q) + FAQ schema | People Also Ask cluster | Rich-result eligibility; must match visible text exactly | details/summary + JSON-LD |
| 12 | Phase 2 separate pages | /color-wheel, /contrast-checker, /palette-generator, /color-code/<hex> share pages, color-family pages (teal/blue/…) | imagecolorpicker ranks with satellite URLs; build when traffic data shows demand | One static HTML file per page, same assets |

---

## 3. MASTER PROMPT (copy-paste — fill the [BRACKETS])

```
You are a senior SEO content strategist and UX copywriter who ranks tool
pages in competitive niches (design/dev utilities). Write fully SEO-optimized,
high-value content for the page described below. Output ONLY the copy,
section by section, ready to paste into HTML.

PAGE CONTEXT
- Site: PickHex — a free, browser-based color picker from image.
- Primary keyword: "color picker from image" (60,500 US monthly searches).
- Secondary keywords (use naturally, never stuff): image color picker (12,100),
  color from image (5,400), hex code from image (4,400), get color from image
  (2,900), color dropper from image (1,300).
- Long-tail targets to weave in where genuinely relevant: how to get a HEX
  code from an image, what is a HEX color code, HEX vs RGB, color picker for
  iPhone/Android, pick color from a transparent PNG, WCAG AA vs AAA contrast
  ratios, complementary/triadic/tetradic/monochromatic colors, basic color
  codes chart.
- The tool ABOVE this content already does: image dropper with magnifier,
  HSV color wheel, dominant-palette extraction from photos, 6 live harmony
  generators, WCAG contrast checker with auto-fix, export as CSS/Tailwind/
  SCSS/JSON/PNG, shareable ?color= URLs. Reference these features by name as
  the in-page solution (internal anchors: #tool, #harmony, #contrast, #export).
- Truths to state (differentiators vs ad-heavy competitors): 100% free, no
  signup, no ads, images never leave the browser (Canvas API, works offline).

RULES
1. Search intent first: transactional readers scan for the tool; informational
   readers want definitions, examples and tables. Every H2 must answer a real
   query a person typed. No filler, no fluff intros.
2. Keyword use: primary keyword in the H1/title area and first H2 only.
   Secondary keywords in H2s/H3s where they are the natural phrase. Elsewhere
   use semantic variants (sample a pixel, eyedropper, color code from a photo).
   Density is irrelevant — relevance is. Never list keywords in a sentence.
3. Structure: one H1 (page title supplied), H2 per section, H3 only inside
   cards. Short paragraphs (max ~60 words), tables for comparisons/data,
   lists for steps/benefits. Include at least one real worked example with
   actual values (e.g. "a sunset pixel reads #FF8C42 → rgb(255,140,66) →
   hsl(29, 100%, 63%)").
4. E-E-A-T: state facts a practitioner would verify (16,777,216 24-bit
   colors; WCAG AA = 4.5:1 normal text, 3:1 large text & UI; sRGB vs CMYK
   print warning). Attribute nothing you cannot support. Recommend testing
   paint/print colors from a physical swatch.
5. FAQ: write 10-12 questions in the exact phrasing people search
   ("How do I…?", "Is it free…?", "Can I…on iPhone?"). Answers 2-4 sentences,
   self-contained, no "as mentioned above". I will mirror these 1:1 into
   FAQPage JSON-LD, so wording must be final.
6. Internal links: hyperlink the phrases "color picker", "harmony palettes",
   "contrast checker", "export" to the matching in-page anchors on first use
   in each section. No external links except WebP/WCAG references if needed.
7. Tone: plain, confident, expert. No superlatives ("ultimate", "amazing"),
   no hype, no emoji in body copy. Write for a designer/developer who wants
   the answer in 20 seconds.
8. Length per section: Definition 150-200 words. Use cases 40-60 words per
   card ×6. Comparison table + 80-word explainer. Tips 40-50 words per card.
   FAQ answers 40-70 words each.

DELIVERABLE FORMAT
For each section output:
### SECTION: <name>  [anchor id]
TARGET KEYWORD: <one line>
H2: <exact heading>
<body copy with H3s, lists, tables in markdown>
LINKS: <anchor phrases used>

Sections to write (in page order):
1. What is a color picker from image? (+ popular/basic hex codes intro)
2. Who uses an image color picker? (6 use-case cards)
3. Image color picker vs palette generator (comparison table)
4. WCAG contrast thresholds at a glance (table, feeds the contrast tool)
5. Pro tips & troubleshooting (transparent PNGs, JPEG noise, screenshots,
   color profiles/print, zoom + keyboard, mobile)
6. FAQ (12 questions, final wording for schema)

After the sections, output a 160-character meta description containing the
primary keyword and the top secondary keyword.
```

### Mini-prompts (one section at a time, same rules apply)
- Definition: `"Write a 180-word definition of 'color picker from image' for a
  designer audience. Include the 16,777,216-colors fact, one worked pixel
  example with HEX/RGB/HSL values, and name the in-page tool once with an
  anchor link. No hype."`
- Comparison: `"Make a markdown table comparing 'color picker from image'
  vs 'palette generator from image': rows = job, input, output, best for,
  export formats. 80 words of explainer after it. Target: image color
  picker vs palette generator."`
- Troubleshooting: `"Write 6 troubleshooting tips (40 words each) for picking
  colors from images: JPEG noise, logos vs photos brush choice, transparent
  PNG alpha, sRGB-to-print shifts, blocked image URLs/CORS, phone touch
  picking. Practical, no fluff."`
- FAQ batch: `"Write 12 FAQ Q&As for a free image color picker. Questions in
  exact search phrasing (how do I get hex from image; is it really free;
  works on iPhone; transparent PNG; hex vs rgb; why color differs in print).
  40-70 words per answer, self-contained."`

---

## 4. Pre-publish checklist
- [ ] Title ≤ 60 chars, primary keyword first; H1 unique
- [ ] Every FAQ in schema == visible FAQ text (word for word)
- [ ] All anchor links resolve (#tool #harmony #contrast #export #samples #faq)
- [ ] Tables have headers; images have keyword-descriptive alt text
- [ ] No competitor brand names in body copy; no copied competitor text
- [ ] Canonical + og tags set; sitemap submitted in Search Console
- [ ] Read aloud: no keyword-stuffed sentence survives

---

## 5. Title & meta description options

**Applied (recommended — front-loaded main keyword, CTR hooks, ≤60 / ≤160 chars):**
- Title: `Colour Picker From Image: HEX, RGB & Palette – Free Online`
- Meta: `Free online color picker from image — click any pixel for instant HEX, RGB, HSL & CMYK codes. Plus palette extractor, WCAG contrast checker & CSS export.`
- (Supersedes the earlier applied pair — "Colour Picker From Image: Get HEX Code Online Free" — kept below as an alternative. New pair benchmarks against imagecolorpicker.com's title/meta: adds exact-phrase + palette + contrast/CSS differentiators they lack.)

Alternatives (same rules — rotate only with Search Console CTR evidence):
- `Free Colour Picker From Image – HEX, RGB & Palette Tool`
- `Colour Picker Online Free – Get HEX Code from Image`
- `Pick a Colour From Any Image Free – HEX & RGB Picker`
- Meta alt: `Use this free online color picker to get hex code from image in one click. Plus palette extractor, harmony generator, WCAG contrast checker & CSS export.`
- Meta alt: `Click any pixel in a photo to reveal its HEX, RGB & HSL codes instantly. Free colour picker with palette extractor & contrast checker — no upload, no signup.`
