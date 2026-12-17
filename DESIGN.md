---
version: alpha
name: Replicate-design-analysis
description: |
  Replicate's marketing surfaces pair the warm-cream developer-tools aesthetic
  of an indie ML playground with a confident hot-orange brand accent and a
  signature display typeface sized aggressively large. Cream and bone surfaces,
  dark ink type, monospace code wells, hot orange used scarcely.
  Source: https://getdesign.md/replicate/design-md (independent analysis,
  not affiliated with Replicate)
colors:
  primary: "#ea2804"
  primary-deep: "#c01f00"
  on-primary: "#ffffff"
  ink: "#202020"
  body: "#3a3a3a"
  charcoal: "#575757"
  mute: "#646464"
  ash: "#8d8d8d"
  stone: "#bbbbbb"
  on-dark: "#fcfcfc"
  on-dark-mute: "rgba(252,252,252,0.72)"
  canvas: "#f9f7f3"
  surface-bone: "#f3f0e8"
  surface-card: "#ffffff"
  surface-dark: "#202020"
  surface-deep: "#000000"
  hairline: "rgba(32,32,32,0.12)"
  hairline-strong: "#202020"
  divider-dark: "rgba(255,255,255,0.2)"
  hero-glow: "#ff6a3d"
  hero-pink: "#f4a8a0"
  badge-success: "#2b9a66"
  link: "#ea2804"
  ring-focus: "rgba(59,130,246,0.5)"
typography:
  display-xxl: "128px/1.0 -3px rb-freigeist-neue 700 (substitute: Bricolage Grotesque)"
  display-xl: "72px/1.0 -1.8px display"
  display-lg: "48px/1.0 -1px display"
  display-md: "30px/1.2 -0.5px display 600"
  body-lg: "18px/1.56 basier-square 400 (substitute: Inter)"
  body-md: "16px/1.5 UI"
  body-sm: "14px/1.43 UI"
  button-md: "16px/1.0 600"
  button-sm: "14px/1.0 600"
  code-md: "14px/1.43 JetBrains Mono"
  code-sm: "11px/1.5 JetBrains Mono"
rounded:
  xs: 4px
  sm: 6px
  md: 10px
  lg: 16px
  full: 9999px
spacing:
  section: 96px
  band: 160px
components:
  button-primary: "bg primary, on-primary, pill, 12px 24px, h44"
  button-dark: "bg surface-dark, on-dark, pill, h44"
  button-outline: "bg surface-card, ink, 1px hairline-strong, pill, h44"
  button-ghost: "bg canvas, ink, pill"
  button-icon: "bg surface-card, pill 36px"
  text-input: "bg surface-card, pill, h44, focus ring-focus 3px"
  model-card: "bg surface-card, radius md, padding 16"
  code-block: "bg surface-dark, on-dark, radius md, padding 24, mono"
  code-tab: "bg surface-deep, on-dark-mute, radius xs; active on-dark + 2px primary underline"
  badge-status: "bg badge-success, pill, 4px 10px"
  badge-tag: "bg canvas, hairline border, pill"
  nav-bar: "bg canvas, h60, hairline bottom"
  sub-nav-pill: "bg surface-card, pill, 6px 14px"
  footer: "bg surface-deep, on-dark, padding 64px 32px"
---

## Rules applied in this project

### Do
- Cream (`#f9f7f3`) is the page background. White only on individual cards/inputs.
- Hot orange (`#ea2804`) reserved for the primary CTA, inline links, active states. One orange element per viewport — it is a stamp, not decoration.
- Every interactive element fully rounded (buttons, inputs, badges, pills). Cards 10px, large cards 16px. No sharp corners.
- Display type massive, `lineHeight: 1.0`, negative letter-spacing scaling with size. Substitute "Bricolage Grotesque" for rb-freigeist-neue; "Inter" for basier-square; JetBrains Mono always for code.
- Code rendered in dark wells (`#202020`) with deep code-tabs — never a light grey box.
- Elevation is colour-blocking + hairlines. No drop shadows on cream.
- Section rhythm 96px; hero/bands 160px where editorial.

### Don't
- No pure-white page background, no secondary brand colour, no orange body text, no pill-shaped cards, no loosened display line-height, no 500-weight body emphasis (change family instead).

### Rhythm
cream → bone inset band → cream → dark code-story band → black footer.
