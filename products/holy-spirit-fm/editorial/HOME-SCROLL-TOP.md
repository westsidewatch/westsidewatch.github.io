# Holy Spirit FM｜共同維護源頭（正式規範）

The sole deployable source of the standalone site is the GitHub branch
**release/holy-spirit-fm** in `westsidewatch/westsidewatch.github.io`.
The repository's `main` branch is the unrelated Westside Watch main-site tree.
Do not rebuild the standalone site from main or the live site's HTML as a base.

## For every collaborating AI / editor

1. Fetch the latest head of `release/holy-spirit-fm` before any edit. Use a
   narrow diff; do not replace the whole site with an old checkout or patch
   Cloudflare output directly. For simultaneous changes, create a feature
   branch based on the release branch and merge after validation.
2. Standalone sources: `products/holy-spirit-fm/`. The final build entry is
   `products/holy-spirit-fm/editorial/assemble-units.cjs`, invoked after
   the existing static and bilingual assemblies.
3. The author-approved Christmas scroll and editorial banner source is
   `editorial/home-scroll-top.html` and its build module
   `editorial/home-scroll-top.cjs`. Every full build calls it last.
   The prior copy in main is a historical import; edit **this release branch's
   source** from now on. No live overlay is authoritative.
4. Preserve the approved masthead and faded mustard-seed/radio-wave Logo,
   publication assets (no print masters on public site), all share operations,
   and the bilingual Gospel offering footer. Existing approved items are not
   replaced by a publication change.
5. Publish using the existing Holy Spirit FM independent product preview
   workflow on the release branch. Verify Chinese/English and desktop/mobile,
   exact commit and remote site. Do not report a deploy as done until it passes.

Imported the author-approved homepage artwork byte-for-byte from main,
where the initial source was documented after overlays were overwritten on
2026-12-22 (22:53Z, 23:59Z). This integration makes the approved scroll
part of the same GitHub build as all other edits. The original scripture broadcast remains the calendar source; its visible daily Scripture scroll is connected through home-daily-scroll.js. Never hide or replace this live publication with a fixed artwork. The approved S01 background is a web-sized derivative recovered from the earlier E03 design. Christmas uses the approved Christmas artwork only when the date/verse matches. Shared links pin the date and verse, and the homepage prologue Cross opens HSShare.

Site: https://holy-spirit-fm.pages.dev/

## 2026-12-27 daily Scripture repair
- Keep both Chinese and English homepages connected to the existing product scripture calendar v1 (Toronto time, fixed/movable holidays). The original seven-year central R09 artifact (run 50282609445, artifact 17219658452) was recovered during this repair. The home page now reads editorial/daily-calendar-r09/YYYY.json (2,557 dates). Calendar references are from the authoritative archive; each displayed complete verse is independently selected from identified public-domain CUV and KJV text sources, rather than redistributing the archive’s pending-review digital edition. Preserve pinned verse IDs and strings, including the earlier v1 pool. Outside 2024–2030 or on data failure, use the existing calendar v1 rather than a fabricated reading.
- Daily publication updates only its image and date, never the homepage masthead or editorial banner. Date-specific image sharing and the Lingxi prologue Cross must open the existing HSShare dialog. The homepage carries the bilingual notice. Regression-test the dates, share file, pinned URL and language on desktop and mobile.

The central archive remains private; only the compact single-verse publication derivatives are public. Source/CC BY attribution is in the linked daily-calendar-r09 manifest. Christmas Day stays the original Luke 2:11 special edition. Linked date and verse ID are immutable.
