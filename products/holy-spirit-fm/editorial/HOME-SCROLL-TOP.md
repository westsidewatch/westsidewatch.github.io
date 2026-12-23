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
part of the same GitHub build as all other edits. The original scripture
broadcast is retained in source but hidden under the owner's scroll layout.

Site: https://holy-spirit-fm.pages.dev/
