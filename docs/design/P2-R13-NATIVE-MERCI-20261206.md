# R13 · Stable entry and native opposed reveal
2026-12-06 · PR #1495 preview only.
- R11 Olive remains untouched. Remove the delayed outer overlay for Magazine and Emmaus as well as Olive and Dawn.
- Dawn R96 uses two independently registered opposing apertures. R13 reveals the actual second-layer reader by lifting the existing opaque first-layer exhibition to the foreground and clipping that source through two independent SVG rectangles. The reader itself is stationary and unclipped; no fake wordmark, screenshot or duplicate publication. Explicit z-index overrides the historical !important realm rule.
- Entry duration 3.6 seconds for a regular click (roughly 1.9 seconds of actual Merci); direct second-layer links start at the reveal phase; catalogue links and reduced-motion preferences skip animation.
- On return, remove the temporary source clip and stacking override. Do not modify Olive, assets, content or production.
- Evidence required: actual browser intermediate left/right rectangle positions, source z-index, settled second layer, return/re-entry. Source check is not a visual acceptance.
