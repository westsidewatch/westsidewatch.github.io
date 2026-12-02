# Doré Exploration — print binary transport, 2026-12-02

## Sources and selection

- GitHub official Git Blob API: https://docs.github.com/en/rest/git/blobs
- Git native offline transfer: https://git-scm.com/docs/git-bundle
- Official CLI: https://github.com/cli/cli and https://cli.github.com/manual/gh_api
- Git LFS: https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
- Upstream MCP issue about inline-only large file writes: https://github.com/github/github-mcp-server/issues/3547 (analogous upstream problem, not proof of this connector's implementation).

Retain Git 2.47.3 and Python standard library. No new dependencies. Git LFS adds object storage and cannot solve unavailable network/file handoff. CLI and release uploads also need local network and authentication. Do not inline multi-MB PDF bytes into chat or use public intermediary storage.

## Actual tests

- Git and curl on the file-bearing runtime: github.com and api.github.com DNS resolution failed; git ls-remote returned Could not resolve host.
- Existing GitHub connector successfully created a 23-byte synthetic binary blob: f268d15a6ef667cf6ccd294e8ef6d09d7a3498f5, matching locally computed Git object SHA. Binary readback via fetch_blob failed UnicodeDecodeError, generic fetch rejected non-UTF-8. No PDF bytes were submitted via this test. Connector accepts inline Base64, not a local path.
- All five original PDF SHA256 checks passed. Native Git bundle creation, bundle verify, full Git fsck, clone, local bare remote push, fresh clone and PDF SHA256 readback passed.
- The archive import adapter also passed full local bare-remote push/readback and idempotent re-run with the publication branch's PDF ignore rule reproduced. It stages only explicitly verified archive PDFs; no force push, no main edits. Adapter remote blob: c7a924baed10d8d3f72347592b4eff529e385637.
- Git bundle persisted in private Library and fetched back byte-for-byte identical.

## Archive

Private Library: /聖靈FM/印刷存檔/holy-spirit-fm-print-archive-20261202.bundle
Bytes: 26615786
SHA256: 01c9c79ed66e7d7e1fa7bbb74590aca4867709e0177264d375c933648c386d0b
Bundle commit: 9b75547053edd48218477e823214a752626c55ba
Bundle ref: print-archive
Contents: BM001 V33, BM002 V33, BM008 V42, BM031 V42, BM033 V36; exact PDFs + SHA256SUMS.

## Capability integration

publish-print-bundle.py is the thin Git adapter on this publication branch. Verification-only is default. On a network-enabled authenticated Git runtime, use:

    python3 publish-print-bundle.py /path/to/archive.bundle --publish

Destination: publishing/holy-spirit-fm/print-archive on production/holy-spirit-fm-book. This is a PUBLIC repository; approved PDFs only. The --publish switch is explicit. Existing versions cannot be replaced with different bytes. A fresh remote clone must match the expected checksums before status can be declared published.

## Current status

LOCAL_GIT_BUNDLE_VERIFIED; LIBRARY_ROUNDTRIP_VERIFIED; ADAPTER_LOCAL_PUSH_VERIFIED; LIVE_GITHUB_PDF_UPLOAD_BLOCKED.

Neither GitHub PDF storage nor a live GitHub readback is complete. The GitHub repository contains the adapter and this research record, not the five PDF originals. An authenticated, network-enabled runtime with access to the bundle is the remaining requirement. No changes to main or website deployment.
