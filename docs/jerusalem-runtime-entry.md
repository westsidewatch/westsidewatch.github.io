# Jerusalem3000 runtime entry in the R21 website

The R21 snapshot7ed8a68e links to a relative `/preview/jerusalem-3000/` route. That deployment contains an older city entry module (19,817 bytes) while the independently developed city branch contains the current module (60,229 bytes). A frozen whole-site deployment does not acquire later city commits automatically. PR1271 remains separate and unmerged.

The curation link now points to the existing city engineering branch alias:

https://feat-j3k-water-defense-regis.westsidewatch-github-io.pages.dev/preview/jerusalem-3000/

The expanded gallery preserves that href. Three old city entry forms receive302 redirects in the new site's `_redirects`. No city files are copied into the homepage branch, and no full city PR is merged merely to synchronize an entry point. This is the engineering preview, not a claim of production/historical acceptance.

`tests/j3k-entry-routing.cjs` verifies the generated Hugo link, redirects and expanded-card destination. `tests/j3k-entry-browser.cjs` tests desktop/mobile two-click navigation into the current city runtime and, on a deployed site, all three legacy entry redirects. It recognizes the street-continuity runtime by its road audit API. The homepage's appearance, gallery animation and media sources stay intact.

Cloudflare hash URLs are immutable deployment snapshots. The repair requires a new deployment; the old7ed8a68e URL continues to preserve its original files. Use the updated R21 branch alias for the repaired website, or the city branch alias above for ongoing city development. Any successor homepage research branch must retain this runtime-routing fix rather than restore a relative link to its bundled city copy.
