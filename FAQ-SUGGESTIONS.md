# High-Volume FAQ Suggestions — PickHex

12 new FAQs added to the homepage FAQ section (total now 26), each targeting a
**different** search intent — no repeats of the original 14. FAQPage schema in
`index.html` mirrors the visible questions/answers exactly (regenerate with the
sync script whenever FAQs change, then validate with a JSON parser).

## Added (live on the site)
| # | Question | Intent / why it ranks |
|---|---|---|
| 15 | What is the best free color picker from image online? | Comparison intent ("best…") — answer with criteria + this tool's ticks |
| 16 | How do I find the exact color code of an image? | Exact-phrase PAA query (competitor-proven phrasing); practical steps |
| 17 | What does RGB mean in color codes? | Definition intent, huge basic-search volume |
| 18 | How many colors can a HEX code represent? | Factual PAA ("16.7 million") — snippet bait |
| 19 | What is the navy blue hex code? | Your supporting keyword "navy blue hex code" as a direct answer |
| 20 | What is the teal hex code? | Your supporting keyword "teal hex code" as a direct answer |
| 21 | What is a color scheme? | Theory intent feeding the harmony section |
| 22 | How do I create a CSS gradient from an image? | Gradient intent (css gradient generator cluster) via palette → gradient bar |
| 23 | Does this color picker work offline? | Privacy/offline intent, distinct from "is my image uploaded" |
| 24 | How do I match paint colors to a photo? | DIY/painter intent — new audience segment |
| 25 | Can I pick a color from a GIF or video? | New media intent; honest limits (first frame / screenshot) |
| 26 | How do I copy a color palette as CSS variables? | Developer intent; drives code-well usage |

## Reserve list (not yet on the page — add when you want more)
- What is HSL and when should I use it instead of HEX?
- What is CMYK and why do colors change for print?
- What colors are complementary to blue? (apply theory to one hue)
- How do I pick a color in Photoshop without the eyedropper confusion? (brush averaging)
- Can I use this color picker on iPhone without an app? (overlaps mobile FAQ — use only if Search Console shows the query)
- What is the difference between a tint, shade and tone?
- How do I make a color palette from a logo?
- What are the best color combinations for a website? (list-style answer)
- Is HEIC supported? (iPhone photos — explain browser limits + screenshot workaround)
- How do I check if my brand colors pass WCAG AA?
- What is a color palette generator? (definition, distinct from "how does yours work")
- Can I download my palette for Photoshop/Illustrator? (ASE export — roadmap item)

## Rules that keep these ranking
1. Question wording = exact search phrasing (no rewrites like "How does one…").
2. Answer in the first 1–2 sentences, 40–70 words, self-contained.
3. Visible text and FAQPage JSON-LD must match **word for word** (tags stripped).
4. One intent per FAQ — never add a near-duplicate of an existing question.
5. Refresh quarterly from Search Console "Queries" — promote questions real
   users already ask the page; retire/bury ones with no impressions.
