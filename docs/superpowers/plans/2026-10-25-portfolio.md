# Phú Portfolio Implementation Plan

**Goal:** Deliver a working creative portfolio with real imagery for six education products.
**Architecture:** Buildless static site, independent content and motion modules, native dialog, local-first preview and private Site publication.
**Tech Stack:** HTML, CSS, JavaScript modules, ascii-reveal/core, Three.js, GSAP/ScrollTrigger, Node built-in HTTP server, Playwright CLI.
**Spec:** ../specs/2026-10-25-portfolio-design.md

## Constraints
Use confirmed identity; Vietnamese copy and English headlines; no invented metrics. Keep source projects read-only. All six project images must be sourced from their actual apps. Preserve MIT attribution.

- [x] Collect product summaries and captures in dist/assets/projects; keep provenance in docs/assets.md.
- [x] Implement responsive cobalt hero, gallery, expertise and contact sections.
- [x] Implement progressive filters, details dialog, ASCII reveals, replay and persisted motion toggle.
- [x] Implement Three.js scene, ASCII shader and canvas fallback with pause/reduced-motion behavior.
- [x] Apply user-requested V2: full-image gallery, pinned horizontal projects, scroll hero, elastic cards and contact flaps. See ../specs/2026-10-26-motion-v2.md.
- [x] Verify through Playwright: 33 interaction checks, including filters, keyboard dialog, images, motion controls and desktop/mobile screenshots.
- [x] Prepare source, asset provenance and verification documentation for exact-source packaging.

Publication is tracked by the native Sites deployment result for the project ID in `.openai/hosting.json`.
