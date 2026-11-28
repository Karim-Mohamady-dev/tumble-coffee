# Tumble — Coffee Roastery

An original rebuild inspired by SmartDuke Technologies' Facebook reel 18
("Fable 5.2 + one prompt = ☕", 367 views) — "Tumble", a coffee roastery site.

**Honest caveat:** this is a cover-frame-only build. The reel was not watchable
in full behind Facebook's login wall, so this is a faithful interpretation of
a warm, editorial coffee roastery site of this type — not a frame-by-frame
copy. No source code or assets from the seller were copied; all code and
visuals here are original.

## What it is

A bilingual (EN/AR, full RTL) small-batch coffee roastery store in warm
brown / cream / amber with Fraunces serif display type.

- **Hero** with a CSS/SVG coffee bag + steaming cup visual.
- **Roast-level selector** (Light / Medium / Dark) that re-skins the hero
  visual (bag, bean and cup colours) and swaps the tasting notes shown
  (Light: citrus, floral · Medium: caramel, cocoa · Dark: smoky, dark
  chocolate). The same roast colours tint every bean illustration on the page.
- **Coffee beans store:** 6 bags (4 single origins + 2 blends), demo prices
  $15–$24, per-bag grind selector (whole bean / espresso / filter /
  French press), add-to-cart, live search and single-origin/blend filter.
- **Interactive brew guide:** 6 pour-over steps (rinse filter, bloom, first
  pour, second pour, drawdown, swirl & enjoy). Clicking a step highlights it
  and shows its detail and timing, with prev/next navigation and a progress bar.
- **Subscription picker:** frequency (weekly / every 2 weeks / monthly) +
  bag count (1/2/3) with live price calculation and a subscriber discount
  (5% / 10% / 15%), add subscription to cart.
- **Cart drawer:** quantities, remove, subtotal, free shipping over $40
  (otherwise $6), validated demo checkout (name / email / address / city)
  that issues a demo order number. No payment is taken — labelled demo
  throughout. Cart and language preference persist in localStorage.
- Header with EN/عربي switcher, cart badge with pop animation on add, and
  working search. Footer with demo disclaimer.

## Tech

React 19 + TypeScript + Vite + Tailwind CSS v4, `@phosphor-icons/react`.
All visuals are CSS/SVG only — no external photos. Every button and control
works; no literal `{{...}}` placeholders anywhere.

## Run

```bash
npm run build   # tsc + vite
npm run dev     # local dev server
```

## Source

SmartDuke Technologies — https://www.facebook.com/smartduketech
Catalog: `~/workspace/smartduke-copies/CATALOG.md` (reel 18).
