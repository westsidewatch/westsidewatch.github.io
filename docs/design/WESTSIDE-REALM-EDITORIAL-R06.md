# R06｜從可用到可看：七境像素級差距審計
Status: candidate — isolated review only; not main, not award certification.

## 真正問題：不是裝飾不夠，而是版面沒有共同閱讀語法
Evidence: user screenshots 2026-12-27. Coordinates below are measured approximately in the supplied raster pixels, not CSS viewport values. The browser evidence pipeline records real CSS px separately.

| Severity | R05 screenshot/source evidence | OS / comparator mechanism | R06 correction and check |
|---|---|---|---|
| Block | 1493×2048 right-page screenshot: picture ~1010×637 at x281 y130; fake pink brand square ~618×618 at x477 y859; action at y1560; bottom ~400px empty. Different art directions, no relation to calendar; decorative wall cut off at x0. | The Boat: imagery and narrative are authored as one sequence, not a stack of unrelated illustrations; negative space serves reading. | Replace whole pretend poster with a single Holy Spirit FM editorial folio: official published symbol, continuous existing Song-style scroll, title / description / single link. Natural 1600:480 artwork, no clipping or distortion. Full-width aligned rules. |
| Block | 1238×806 cinema screenshot: duplicate Chinese title near x202 y84 and x207 y687; English heading fills ~802×390 and overlaps the visual hierarchy. Sources have multiple competing display clamp rules and an earlier Noto Serif display definition. | OS identity → primary → metadata; real Bodoni roman/italic, Chiron Chinese 200/400/600, Noto Serif only continuous reading. | One h1, EN and ZH spans, OS display-md/title-md; cinema identity on masthead but only one heading on screen, no second kicker. Body text and captions use role fonts, reduced excessive space and letter spacing; keep player reachable. |
| Important | R05 had both square and battlement on menu rows, gallery caption and header; monthly expanded list emitted a wall on every share entry. | Species in Pieces: recognizable shape is a meaningful invariant, not multiple meaningless marks. OS Watch Opening and Watch Ornament: square identifies; wall guides navigation. | Seven icons unchanged; no battlement next to icon; wall on distinct primary text CTAs only; menu still native accessible links. |
| Important | Identical 4×2 image layout was functional but captions competed with the pictures. | Museum of the World: content relationship and chronology give navigation meaning; not a skin. | Retain square full-bleed images, 2-stage selection and exact order; consistent baseline, limited upper labels, quieter caption contrast and meaningful realm icons. |
| Important | Café month data was reliable but utility-grid aesthetics; Georgia fallback introduced an independent typography authority. | Museum of the World: semantic time is the reading index, not a decorative schedule. | Same canonical 2024–30 data; semantic fonts (Bodoni numbers & English, Chiron interface, Noto Serif Scripture), 1px grid lines, 44px month controls, 64px desktop / 54px phone dates. |
| Important | The previous entrance showed a static artwork above a poster with no spatial continuity. | The Boat's image-led passage; original Merci left down/right up. | Same existing landscape split into two vertically opposed leaves, .86s reveal, inert-free: no delay for calendar, reduced-motion bypass and one-time session entrance. |
| Polish | Original masthead was 96px tall, large logo & duplicate identity marks. | OS clear visual priority; initial reading focus. | 76px minimum shared header, 210px cap on original logo, 32–46px authentic realm icon, 1px single rule. |
| Regression gate | Church, magazine iframe, Emmaus, Olive iframe, Dawn and original routes have distinct proven readers / transitions. | Existing approved content cannot be replaced by a visual overlay. | Shared masthead refinement on all seven. Preserve native content and locked transitions; audit actual iframe DOM too. |

## Verified precedent sources
- The Boat — [SBS project release](https://www.sbs.com.au/aboutus/2015/04/29/sbs-online-releases-first-ever-interactive-graphic-novel/), [creator portfolio with award](https://www.matthuynh.com/stories/theboat-9rw43), [design studio mechanism](https://www.distil.im/projects/the-boat). Transfer: sequential imagery carries the story.
- [In Pieces — original project](https://www.species-in-pieces.com/): geometry and transitions encode subject identity.
- [Museum of the World — Google Arts & Culture](https://artsandculture.google.com/experiment/the-museum-of-the-world/zgGAGPpSNAynjg?hl=en): objects laid out in time, access to deeper meaning.
- [Awwwards mobile excellence rubric](https://www.awwwards.com/mobile-excellence-guidelines.pdf): visible action, responsive content, legibility, contrast, interaction and load behavior.
- Internal authority: WESTSIDE-DESIGN-OS.md, WESTSIDE-EDITORIAL-MANUAL.md §§2–6, 9, original award corpus. These are mechanisms, not permission to clone an external design; no external award score or exact parity claim.

## Evidence gates
Use existing R05 isolated workflow with R06 visual evidence. `tests/ws-editorial-pixel-audit-r06.cjs` captures before (immutable R05), after (local candidate), and 1440/768/390 real page measurements including iframe headings, computed font family/size/weight/line/track, color, rectangle, overflow and loaded faces; screenshot each route. It validates new café portal, actual 1600px art, calendar/font roles, no fake poster, cinema title type roles, single icon hierarchy and reduced motion. Existing native browser and shared calendar tests still apply. Metrics are measurements, not award equivalence; compare actual captures before promoting. 

## First visual review, 1440 CSS px (native browser, run 52200056415)
48 measured route/viewport records across immutable baseline and candidate, with desktop/tablet/mobile photographs. First candidate passed functional tests, but this is not the design approval: actual images disclosed two regressions invisible to the tests (duplicate icons on home captions and black idle player). Both are corrected in the second visual-proof iteration, with explicit test gates.

| Surface | Before → first candidate: wall marks in DOM (desktop) | Measured issue / visual correction |
|---|---:|---|
| Home | 13 → 4 | Existing original icon already carried identity; remove second icon entirely. |
| Church | 9 → 1 | Shared header 96 → 88px; actual image showed church legacy strong rule forced thin masthead; correct header weight only. |
| Journal | 8 → 0 | 96 → 88px; iframe Full Index still contained arrow; correct original button, preserve behaviour. |
| Emmaus | 8 → 0 | 96 → 88px; preserve W and study arrangement; unchanged approved engraved plates. |
| Olive | 8 → 0 | 96 → 88px; preserve adopted olive material/portrait gallery and actual native routes. |
| Dawn | 11 → 3 | Masthead 78px before/after; heavy harvest block visually outweighs artwork; keep Harvest binding and use paper for reading text. |
| Café | 41 → 2 | Header 96 → 88px; month weight 400 → 600, removed square faux identity; after first review, add actual three folio-cover artworks below naturally proportioned scroll to balance the two pages. |
| Cinema | 9 → 1 | Title 91.2 → 62.24px and title field 282 → 122px; section title 100.8 → 47.84px. Actual idle video was black; use the same verified official JESUS still as the home window, with explicit play, mounting original player only at request. Remove rounded redundant one-item rail; preserve timed source and archive. |

No horizontal overflow was measured on the eight routes at desktop in either first pass. Loaded font, family, size, weights, line-height, tracking, color and boxes are in the paired JSON files in workflow artifacts. Actual visual QA identified above issues and overrules green CI. The outstanding requirement is to verify the refined candidate on deployed Cloudflare and continue subjective visual review; no claim that matching individual measurements is proof of award parity.

Second proof (run 52200916507): visual screenshots confirm actual JESUS still rendered, three natural-ratio folio covers, one icon per gallery card and quieter Dawn paper. Functional native player mount passed. Final optical refinement moves playback control out of the actor's face, with a title/label rectangle-overlap test on 1440/768/390.
