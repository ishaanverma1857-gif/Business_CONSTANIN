# AgroHydro Telemetry — website

Marketing site for AgroHydro Telemetry, an irrigation decision-support service for Tuscan agricultural cooperatives.

## Stack
- [Astro](https://astro.build) (static output, zero JS by default)
- [GSAP](https://gsap.com) + ScrollTrigger, SplitText, DrawSVG, MotionPath for animation
- [Lenis](https://lenis.darkroom.engineering) smooth scrolling
- Self-hosted variable fonts: Fraunces, Inter, JetBrains Mono

## Commands
```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static site in dist/
npm run preview   # serve the build
```

## Structure
- `src/pages/` — `index` (one-page story), `team` and `contact` (to be announced)
- `src/components/` — one component per section; `Logo.astro` is the animatable SVG mark
- `src/scripts/site.js` — loader, hero, scroll reveals, counters, calculator
- `src/scripts/demo.js` — the scroll-driven dashboard → WhatsApp → record story
- `src/data/plots.ts` — fictional demonstration plots (labelled “Demo data” on the site)

## Notes
- All dashboard / WhatsApp content is fictional demonstration data.
- Respects `prefers-reduced-motion` (no loader, final states shown) and works without JavaScript.
- Deploys as a static site to Vercel, Netlify or any static host.
