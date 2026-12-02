---
name: premium-web-motion
description: Motion direction and implementation for high-end marketing websites — choosing the right animation tool (CSS, scroll-driven CSS, View Transitions, Motion for React, GSAP, Lenis, Three.js/R3F), signature hero/scroll/hover patterns, page transitions, performance budgets and reduced-motion. Use when planning or building animation, smooth scroll, page transitions, micro-interactions or 3D accents for a website. Pairs with the gsap-* skills (API detail) and ui-ux-pro-max (motion rules, GSAP presets).
---

# Premium Web Motion

Motion on a premium site exists to **direct attention, explain hierarchy and make the brand feel crafted**. It is never decoration for its own sake. Every animation must answer: *what does this help the visitor notice or understand?*

## 1. Pick the lightest tool that does the job

| Need | Use | Why |
|------|-----|-----|
| Hover/focus/press states, simple fades | **CSS transitions** | Zero JS, GPU-friendly |
| Reveal-on-scroll, progress bars, parallax tied to scroll | **CSS scroll-driven animations** (`animation-timeline: view()/scroll()`) with `@supports` fallback | Runs off main thread |
| Route/page transitions, shared-element morphs | **View Transitions API** (`document.startViewTransition`, Astro `<ClientRouter/>`, Next.js `unstable_ViewTransition`) | Native, cheap |
| React component enter/exit, layout animations, gestures | **Motion** (`motion/react`: `motion.div`, `AnimatePresence`, `layout`, `whileInView`) | Declarative, spring physics |
| Choreographed sequences, pinned scroll storytelling, text splitting, SVG morph/draw | **GSAP + ScrollTrigger / SplitText / DrawSVG / MorphSVG** (all free since 2025) — see `gsap-*` skills | Most control, best timeline tooling |
| Inertial smooth scroll | **Lenis** (sync with ScrollTrigger: `lenis.on('scroll', ScrollTrigger.update)`; drive with `gsap.ticker`) | Industry standard, keeps native scroll |
| 3D hero / product accent | **Three.js** or **React Three Fiber + drei** | Only if it earns its weight |

Do not mix Motion and GSAP on the same element. Pick one owner per element.

## 2. Motion language (define once, reuse everywhere)

Put these in design tokens / CSS variables:

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);      /* expo-ish: entrances */
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);   /* moves between states */
  --ease-emph: cubic-bezier(0.16, 1, 0.3, 1);      /* hero / signature moments */
  --dur-xs: 120ms;  /* press, toggle */
  --dur-sm: 200ms;  /* hover, focus */
  --dur-md: 400ms;  /* cards, menus */
  --dur-lg: 700ms;  /* section reveals */
  --dur-xl: 1100ms; /* hero intro only */
  --stagger: 60ms;
}
```
GSAP equivalents: `power3.out` / `expo.out` for entrances, `power2.inOut` for transitions. Exits ≈ 70% of entrance duration.

## 3. Signature patterns that read as "expensive"

1. **Hero intro** — headline split by line (SplitText `type: "lines", mask: "lines"`), lines slide up from mask with 80ms stagger, then subhead fade, then CTA. Total ≤ 1.4s. Never block interaction.
2. **Section reveals** — content rises 24–40px + fades, once, at ~80% viewport. Subtle; same everywhere.
3. **Pinned storytelling** — one pinned section where scroll scrubs a sequence (process steps, product features). One per page max.
4. **Image reveals** — `clip-path: inset()` wipe or scale 1.15→1 inside overflow-hidden frame.
5. **Magnetic / tilt CTA** — pointer-follow within ~10px, spring back. Desktop + `(hover: hover)` only.
6. **Marquee** of logos/testimonials — CSS keyframes, pause on hover, duplicate content `aria-hidden`.
7. **Counters** for stats — animate once in view, final value present in DOM for SEO/screen readers.
8. **Custom cursor** — only for creative/portfolio brands; never hide the native cursor on forms.
9. **Page transitions** — View Transitions cross-fade + shared hero image morph.
10. **Smooth scroll** — Lenis `lerp: 0.1`; disable on touch devices' native momentum if it feels off.

## 4. Non-negotiables

- **Reduced motion:** wrap every non-essential animation.
  ```js
  const mm = gsap.matchMedia();
  mm.add("(prefers-reduced-motion: no-preference)", () => { /* animations */ });
  ```
  CSS: `@media (prefers-reduced-motion: reduce) { *,*::before,*::after { animation-duration: .01ms !important; transition-duration: .01ms !important; scroll-behavior: auto !important; } }`. Disable Lenis under reduced motion.
- **Only animate `transform` and `opacity`** (plus `clip-path`/`filter` sparingly). Never width/height/top/left.
- **No content hidden without JS:** initial hidden states set by JS (or `.js` class on `<html>`), so content is visible if scripts fail. Avoid FOUC with `gsap.set` before first paint or `autoAlpha`.
- **Performance budget:** LCP element must not wait on animation; CLS < 0.1; INP < 200ms; animation JS ≤ ~60KB gz (GSAP core+ST ≈ 45KB). Lazy-load Three.js/heavy plugins via dynamic import when in view.
- **Cleanup:** React → `useGSAP()` (scoped, auto-revert); SPA route change → kill ScrollTriggers; `ScrollTrigger.refresh()` after fonts/images load.
- **Mobile:** fewer, shorter animations; no pinning that fights the URL bar (`ScrollTrigger.config({ ignoreMobileResize: true })`, use `svh`/`dvh`).
- **Focus & a11y:** animations never steal focus; menus/modals trap focus; animated text keeps real text in DOM.

## 5. Recommended stack for a premium marketing site

- **Astro** (content-heavy, fastest) or **Next.js App Router** (app-like features) + **Tailwind CSS v4**
- **GSAP + ScrollTrigger + SplitText** for choreography, **Lenis** for scroll, **Motion** for React UI states
- View Transitions for navigation, optional **R3F** for one 3D moment
- Verify with the `webapp-testing` skill (Playwright): screenshot key states, check console errors, emulate `reducedMotion: 'reduce'`.

## 6. Pre-delivery motion checklist

- [ ] Every animation has a purpose; one signature moment per page
- [ ] Consistent easing/duration tokens used
- [ ] `prefers-reduced-motion` respected (tested via Playwright emulation)
- [ ] 60fps on mid-range mobile (DevTools 4× CPU throttle)
- [ ] No layout shift from animations; LCP unaffected
- [ ] Works with JS disabled (content visible)
- [ ] ScrollTriggers refreshed after load; cleaned up on navigation
