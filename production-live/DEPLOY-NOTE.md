# Holy Spirit FM homepage — do not overwrite

The production homepage top (Christmas/daily scroll left + rolling editorial
banner right, original verse banner hidden, scroll click opens HSShare dialog)
lives in production-live/index.html + production-live/en/index.html +
production-live/_worker.js on branch preview/live-base-daily, deployed by
.github/workflows/production-live.yml.

A full-site deploy from products/holy-spirit-fm (assemble-units.cjs) does NOT
contain this homepage top and will overwrite it (happened 2026-12-22 22:53Z
and 23:59Z). Before any full-site production deploy, either:
1. fetch the current live homepage https://holy-spirit-fm.pages.dev/ and
   /en/ as base and preserve the scroll+banner top, or
2. port the scroll+banner top into the build source first.
Never deploy a stored homepage copy over the live one.
