# Westside Design OS

Status: canonical umbrella authority.

Westside Design OS is the only management system for visual tokens across the public site and tool layer. Typography, color, material, spacing, composition primitives and motion tokens belong under this authority. Existing typography/color files are compatibility runtimes during migration; they are not independent management systems.

## Scope contract

1. Global tokens are defaults, not mandatory page values.
2. Every public surface and tool receives a `data-ws-scope`.
3. A scope can override approved semantic tokens locally. A local adjustment must not rewrite `:root`.
4. Component overrides live below their owning scope.
5. Tools use the same OS and may have independent scoped values.
6. Raw font families, palette literals and competing type scales outside Design OS are migration debt and will be blocked after migration.
7. Composition-specific geometry may remain local when it is not a reusable design token.
8. Generated SVG/covers must consume exported Design OS values or declare an explicit immutable-art exception.

## Authority

Canonical source data: `design-system/tokens/westside.tokens.json`.
Scope registry: `design-system/scopes.json`.
Runtime entry: `static/css/westside-design-os.css`.

Legacy `typography-sitewide.css` and `westside-color-authority.css` are imported by the runtime entry while their declarations are progressively generated/migrated. New management must not be added to those files independently.

## Geometry diagnostics (built into Design OS)

Precise CSS positioning is verified through the shared OS diagnostic `scripts/design-os-geometry-audit.mjs`, with its usage and measurement contract in `docs/DESIGN-OS-GEOMETRY.md`. The targets JSON is a per-surface measurement configuration, **not** a competing positioning system. This tool is invoked during existing Design OS acceptance for layout changes; it does not introduce a separate CI workflow or independent required check. Record measured viewport bounding boxes, computed styles, overlap and tolerances before accepting positioning changes. Correct the owning surface stylesheet instead of layering new overrides. No new public runtime or CSS cascade layer is introduced.


## Typography size authority and homepage scripture memo (2026-10-14)

**Source of truth.** `design-system/tokens/westside.tokens.json` is the canonical Design OS token source; `static/css/westside-design-os.css` is the current runtime type-scale authority. Semantic type roles are `--ws-type-scale-display-xl/lg/md`, `--ws-type-scale-title-lg/md/sm`, `--ws-type-scale-reading-lg/reading`, `--ws-type-scale-ui`, `--ws-type-scale-meta`, and `--ws-type-scale-micro`. These are responsive `clamp()` values, not one fixed pixel size. Pages and tools must consume approved semantic roles through their own scoped values; do not create a second typography management system or rewrite global `:root` for a local adjustment.

**Typography families and weights.** English display: Bodoni Moda; English small caps: Bodoni Moda SC; Chinese display: Chiron Hei HK WS (昭源黑體); Chinese long-form reading: Noto Serif TC. The standard Chinese weight roles are air 200, standard 400, anchor 600. Never stretch fonts or simulate italic/small caps. Existing family files are migration runtimes, not independent authorities.

**Scripture-reference semantic role.** The Design OS currently defines `--ws-type-scripture-reference-size:clamp(13px,.9vw + 8px,17px)`, and `.ws-scripture-reference` consumes that token. The English scripture quote role is `--ws-type-quote-en-size:clamp(19px,1vw + 13px,27px)`. These are existing shared roles; they do **not** prove that the homepage currently consumes them.

**Sevenfold Dawn homepage — audited current implementation (not a new design specification).** In `static/css/sevenfold-dawn.css`, the Chinese scripture uses `clamp(19px,1.24vw,26px)`; the English scripture uses `clamp(17px,1.1vw,23px)`; its `cite` has `font-size:inherit!important`, overriding the shared `.ws-scripture-reference` font-size so the reference currently inherits the English scripture size. At a 1648px-wide viewport, these CSS formulas yield approximately 20.4px Chinese, 18.1px English and 18.1px reference, before browser verification. This local sizing is **migration debt** against the shared semantic authority, not a second sanctioned scale.

**Change control.** Any future normalization must map the homepage scripture's three roles to Design OS semantic tokens, with scoped overrides only if approved. Do not silently change the already accepted composition. The English text was deliberately broken into two lines (`The night is far spent.` / `The day is at hand.`). Keep Chinese, English, citation, navigation, video, slogan and vertical positioning unchanged unless specifically requested. Measure rendered computed font sizes and viewport bounding boxes before/after any typography or geometry change; avoid unrelated CSS overrides. This memo records the rules only and does not authorize a visual change.


## Editorial Manual — award-calibre precedents and UI Skills (2026-10-17)

**Authority and location.** This is a chapter of **Westside Design OS**, not a new or parallel design system. The operational editorial manual lives at [WESTSIDE-EDITORIAL-MANUAL.md](WESTSIDE-EDITORIAL-MANUAL.md). Its evaluations and precedents are guidance for design decisions; normative typography, palette, spacing and motion authority stays with Design OS tokens, scopes and runtime defined above.

**Typography integration verified.** Current Design OS runtime `static/css/westside-design-os.css` already defines Bodoni Moda / Bodoni Moda SC, Chiron Hei HK WS and Noto Serif TC; weight roles 200 / 400 / 600; and responsive `--ws-type-scale-*` semantic sizes. The legacy [WESTSIDE-EDITORIAL-TYPOGRAPHY.md](WESTSIDE-EDITORIAL-TYPOGRAPHY.md) documents additional editorial usage and genuine italic/Small Caps rules but contains a superseded claim that `typography-sitewide.css` is the independent runtime authority. It is a historical/detail reference; any conflict is resolved in favour of Design OS. Never write a second type scale, rewrite global `:root` for local composition, or overwrite approved surface assets.

**Sources incorporated, not discarded.** The OS editorial manual synthesizes the award-calibre precedent corpus, Doré UI Skills explorations R1–R4, Italian editorial grammar and existing magazine typography study. Original research remains in place as an evidence/archive layer. The manual identifies the selection and verification process and links to source-level findings rather than duplicating every case or importing an external visual style.

**Release contract.** Editorial changes must use OS scope tokens, preserve actual copy and approved visual assets, compare relevant variants or prior screenshots, review mobile/desktop/reduced-motion/contrast, and pass existing CI plus visual inspection. Green CI alone does not prove design quality. Do not add another CI job just for the manual.


## SVG exploration research index (2026-10-17)

SVG performance, animation, path geometry, clipping and open-source references are indexed in [SVG-EXPLORATION-LIST.md](SVG-EXPLORATION-LIST.md). This is a research list inside the existing Westside Design OS authority, not a new OS, runtime, or CI. Preserve the approved P2 V75 water and door composition; require measured traces before production performance changes.


## Watch Ornament — 城牆垛／城牆戳記（2026-11-24，使用者指定規範）

**全站強制規範：取消所有用於轉跳、進入、閱讀更多、前往其他頁面或外部連結的裝飾性箭頭。** Do not use ↗, →, ←, ↓, ↑, chevrons or generic arrow icons as ornamental link markers. Replace the ornamental navigation mark with the Westside **Watch Ornament（城牆垛／城牆戳記；Printer’s Mark／守望節奏）**. Keep link text, native link semantics, keyboard focus and accessible names. Directional controls whose direction is actual information (e.g. carousel or pagination) must not be confused with decorative link markers; redesign them with explicit text or an approved non-arrow control, without making the ornament imply a direction. Do not alter scripture, quoted text, maps or diagrams containing meaningful arrows.

**Historical identity and provenance.** Recover the existing flat, readily recognisable battlement rhythm rather than inventing a new castle, W favicon, generic icon or abstract decoration. The prior brand standard named this motif Watch Ornament; earlier studies included `▇▆▇▅▇`, `▇▆▇▅▇▆▇▆▇▅` and `▇▆▇▅▇▆▇▅`. The verified original repository implementation is **`▆▇▅▇▆▅`**, in `layouts/index.html` as `.watch-rhythm`, with accessible name “End of section”, in [commit 2f9404e](https://github.com/westsidewatch/westsidewatch.github.io/commit/2f9404e669a452b0f8a6a46ec160379ad70aefec). The same commit also introduced `static/images/jerusalem-wall.png`, a separate wall image, NOT the small mark asset. Preserve the six-part rhythm as the recovered reference geometry; do not equate it with the W icon or morning star. A dedicated SVG master and its optical-size proof are pending visual approval; no new artwork is approved by this memo.

**One visual family, seven scoped forms, two roles.** The Watch Ornament is a family of seven distinct battlement silhouettes, not one identical shape recolored seven times. Each realm must have its own recognizable variation of the same flat, stepped wall rhythm. The canonical six-part historical rhythm is the starting reference, not an instruction to use identical geometry for every realm. Navigation uses the form and OS identity color of the destination realm; links within a realm use that realm's form and color. Cross-realm navigation must not silently inherit the source realm's color. Non-realm links inherit the owning realm unless an approved scope specifies otherwise. Keep the ornament small, flat, non-directional and adjacent to actionable text; no extra box, shadow, rotation or animation. The magazine article endmark (終止符／結字符) uses the journal-specific form and journal identity color, non-interactive, at the actual article conclusion only. All variants belong to one centrally managed SVG family; no independent per-page glyphs, arbitrary geometry, synthetic castle pictograms or font-dependent final marks. Preserve native link semantics, accessible names and keyboard focus. Final silhouettes require visual approval; none of the seven new forms is approved merely by this specification.

| Realm / OS scope | Navigation mark identity color (existing OS token) |
| --- | --- |
| 教會 / church | `--ws-water` |
| 西望 / journal | `--ws-first-light` |
| 以馬忤斯 / one | `--ws-pale-gold` |
| 橄欖山 / olive | `--ws-olive` |
| 黎明書局 / dawn-library | `--ws-harvest` |
| 天堂電影院 / cinema | `--ws-crimson` |
| 日光咖啡館 / daylight-cafe | `--ws-daylight-mauve` |

These are bindings to existing OS identity tokens, not new palette definitions. Shape assignments will be recovered from historical assets where available, then presented for approval as one family.

**Workchain acceptance.** New or revised public designs must be audited for visible decorative navigation arrows, including markup, SVG icon use, CSS pseudo-elements and generated components. Any visible decorative navigation arrow is an immediate workchain FAIL, independent of artistic quality or other green checks. Do not submit such a candidate for review. A missing or wrong realm silhouette/color also fails once the approved family is available. Reject a design that introduces or retains decorative arrows in the revised surface; verify the actual rendered Watch Ornament, its visual restraint and link usability on desktop and mobile. Historical surfaces are migration debt, not an exception to the rule. Do not disturb already approved P2 geometry or motion merely to record this policy; migrate the affected links in controlled implementation after the common artwork is confirmed. This entry records the mandatory policy and recovered reference, not a claim of completed sitewide replacement.


### The Living Wall / Watch Opening — 城牆與守望口（2026-11-24，使用者確立）

**方塊，就是城牆上的守望口。** A square or rectangular editorial field is an opening in the continuous wall through which the reader watches, reads, encounters Scripture or enters a realm; it is not an isolated UI card, decorative tile or generic container. This gives the existing Brick · Battlement · Flow grammar a unified architectural and editorial meaning: bricks carry content, battlements identify the seven realms, watch openings reveal content, and flow joins them into one living wall.

The seven realm-specific battlement forms must join edge to edge along a common baseline to create a continuous wall silhouette. The current realm alone is lit in its own existing OS identity color; the other six retain their distinct silhouettes in a quiet neutral wall tone. This active state is different from an isolated destination navigation mark, which still bears the destination identity color. Keep all seven realm links accessible and expose the current realm semantically (aria-current). Do not animate, illuminate or color all seven simply for decoration. No literal fortress illustration, faux masonry texture or ornamental borders are required.

The wall is a compositional system, not an additional navigation bar. Develop the seven related forms and the openings together: the wall's rhythm establishes alignment, interruptions, proportional differences and continuity across page sections; scripture, architecture, editorial imagery and actual content may occupy openings. Preserve the established 5:8 editorial gravity and other approved proportions; do not force every opening into an identical square, an equal-sized card grid or a fixed frame. An opening can be a window for reading or viewing without being a clickable link. Use genuine destination marks only where navigation exists.

First application: develop the user-identified visual direction in church static V04 B. Keep actual church content, approved OS typography, existing scripture and architectural assets. Compare the new wall/opening composition against V04 B, not just against the technical checklist. Do not alter P2 or promote production geometry without separate approval. A working preview and human visual review remain required; this rule is not approval of any unreviewed silhouette or composition.


### Original artwork recovery and rejection of V06 (2026-11-24)

The authoritative historical shape source is **Westside Watch Brand Standards.pdf, page 8 of 26 — Watch Rhythm / 守望節奏**, not an AI-generated array of heights. The actual original artwork is low-profile, tightly joined, with unequal lengths; retain its original optical proportions and baseline. The page explicitly labels the following four forms:

| Original label | Source rhythm |
| --- | --- |
| Living Water | `▇▆▇▅▇▆` |
| Olive Branch | `▅▆▇▆▅` |
| Harvest | `▆▅▅▆▇` |
| Crimson | `▇▇▆▅▅` |

The separately documented editorial ending `▆▇▅▇▆▅` is not the Living Water navigation mark. Page 8 also specifies unequal bookmark lengths: First Light longest, permanent columns medium, features shorter, seasonal Crimson Robe shortest. The unlabeled rhythms in that historical artwork must not be arbitrarily reassigned to the seven present-day realms. Recover any additional approved realm mapping from historical records before implementation; unresolved geometry is not authorization to invent. The V06 experiment's seven equal-width, invented six-part forms are **rejected**, and must not be used as canonical assets or as the starting artwork for subsequent designs. V04 B remains the user-identified direction; visual development must use the recovered original art, not repeat the rejected V06 shape system. Browser checks of merely unique SVG IDs or equal baselines do not establish source-art fidelity.


## Seven-realm visual materials — 七章 × 鉛字 × 底紋（2026-11-26）

The confirmed working grammar and research inventory are resolved through [`design-system/realm-visual-materials.json`](../../design-system/realm-visual-materials.json) and [Editorial Manual §9.7](WESTSIDE-EDITORIAL-MANUAL.md#97-七版塊整體識別大章小章鉛字經文--底紋2026-11-26使用者確立). This registry is a scoped design/workchain input, not generated CSS, a second palette, or a public runtime. It binds the seven existing OS scopes and identity tokens to the R114/R115 fine/small/crest provenance, existing Scripture Studio impressions, material territory and artwork truth state. No unapproved graphic is promoted. The approved working direction and actual artwork acceptance are distinct. Existing OS typography/color/geometry and original protected P2 surfaces continue to own runtime. Do not change tokens merely to register candidates. Resolve registry, source artwork, selected chapter and material before creating or reviewing any realm page; a missing or rejected master triggers conditional Doré Exploration, not new formula-generated decoration. Ordinary page design resolves and reuses the existing accepted realm master without searching again. Use [SVG Exploration](SVG-EXPLORATION-LIST.md) as discovery index and the registry as its seven-realm ownership/status record. New asset promotion requires user visual acceptance and the established workchain gates; no new public stylesheet or CI workflow.

### Fixed material lifecycle — 底紋定稿後直接調用

User decision (2026-11-26): material exploration is a one-time establishment or expressly reopened selection phase, not a required step on each design task. After the existing SVG is selected, locally refined, verified and accepted, freeze the resulting realm master as a versioned local asset; record source, rights, original and derivative digests, acceptance evidence and permitted placement. The routine design chain resolves and uses the fixed master along with large/small seal, crest, Scripture Studio impression, typography and semantic color; then composes actual content and verifies the rendered page. No replacement search or re-generation. Existing Living Water protected field is the precedent. Only missing, rejected, actively supplemented or explicitly reopened material, or a confirmed defect requiring replacement, enters selection. Ordinary responsive crops and layout-specific treatment within accepted constraints do not reopen selection. A replacement must be separately accepted; retain the previous fixed master. No automatic runtime change.


### Small-seal impression rule (user decision, 2026-11-26)
See Editorial Manual §9.8. Every realm small seal must support an independently usable yang impression (raised ink geometry with a complete four-sided border) and yin impression (paper-cut geometry in an ink field). Optical compensation and proof at 64/48/32/24px are required; preserve locked core artwork and do not promote provisional artwork or alter runtime tokens. The R132 isolated proof is an experiment, not a production release.


R133 authority correction: journal is the exact R128 bold silhouette, not R129. Do not modify its path in the core or either impression. Water is the family reference for stepped incision, rhythm and negative space, not a universal shape template. Olive remains protected. See Editorial Manual §9.8 and its R133 correction.


R134: Water and Olive are the paired, immutable family references. R126 fine/small/crest originals and R132 yin/yang plates are byte-locked. The bold journal R133 remains a separate locked exception. Only Emmaus, Library, Cinema and Daylight are open for seal redesign. See Editorial Manual §9.8 correction.


### Independent small-seal identity
Editorial Manual §9.9: MIT Media Lab is the primary methodological reference for small-seal family identity. All seven marks must support unlabelled monochrome identification in realistic digital and proposed physical contexts. Test first-impression associations separately from learned recognition; preserve accessible names. Existing locked marks remain protected. Other §9.6 references chiefly inform editorial composition. No new runtime tokens or geometry changes.


Editorial Manual §9.10: square-derived geometry and contrasting thick/thin lines are mandatory for the six ordinary small seals. Bold Faith is the only exception. Library square-core is reopened for study at user direction; preserve exact R135 reference in the archive. Water, Olive and Faith remain locked. No production adoption until review.


Editorial Manual §9.11: the six ordinary marks and material fields share geometric behaviour at different scales; do not enlarge/repeat a mark as a background. Journal/Faith is an editorial exception; its former starfield texture is retired at user direction. Preserve historical originals, protected Water and Olive and P2. Compare actual field, crop, small seal and content before promotion.


Editorial Manual §9.12 — Architectural origin of the two-square language (user-confirmed): the church's overhead nested-square form, outer building and central courtyard, grounds the site's paired squares, including horizontal and vertical scripture compositions. Treat nested and horizontal/vertical relationships as a common spatial grammar, not generic cards. Preserve existing church architecture, Water/Olive/Faith marks, protected fields, scripture motherforms and P2 motion. No new runtime tokens, no geometry replacement authorized by this clarification.


Editorial Manual §9.13 — Theological foundation (user-confirmed): the inaugural Westside Journal special issue is 《守望城》. The city guarded by the LORD and the New Jerusalem are the theological horizon (Psalm 127:1; Isaiah 26:1, 62:6; Revelation 21:1–3,16). The two squares symbolize New Heaven and New Earth; the church's nested square plan symbolizes the New Jerusalem. These are the project's artistic interpretations, not a biblical prescription that heaven and earth are squares. Do not invent a fixed positional/color mapping or alter accepted artwork, scripture or architecture.


Editorial Manual §9.14 — Paired-square planar/spatial exploration: explore partial overlap as distinct from concentric nesting, preserving recognition of both squares; also explore projection and connection into a cube, in dialogue with Revelation 21:16. Mastercard is a reference for relational geometry, not a source for copied artwork or colors. Horizontal/vertical arrangements remain. No existing logo, protected marks, Scripture forms, architecture or motion replacement without acceptance.


Editorial Manual §9.15 — Light arriving: user affirms spatial projection and its symbolism of arriving light. Relate geometric projection and directional cast shadow without conflating them; light, lit/unlit planes and shadow are meaningful spatial expressions of Watch for the Dawn (Romans 13:12; Revelation 21:23). Explore continuity with paired squares, marks, fields and architecture. No mandatory shadow effect, new palette, fixed light direction or replacement of accepted artwork.


Editorial Manual §9.16 — User-confirmed seven-stage narrative: nested (Water), horizontal (Journal), vertical (Emmaus), overlap (Olive), volume (Library), illumination (Daylight Café), projection (Cinema). Daylight sixth and Cinema seventh. Presentation order changes, stable realm IDs, scripture section bindings, scope names and URLs do not. Preview the ordered geometric sequence without replacing accepted artwork. Main-site rollout requires integration and acceptance.


Editorial Manual §9.17 — One origin: seven stages are the process of light falling on the church. 01–04 planar relations, 05 volume, 06 illumination and 07 projection are planar graphic results of volume and light, not additional cube illustrations. This is the shared rationale for seals, fields (Journal exception), main masthead and favicon. Keep existing W R1 authority, masthead, protected art and scripture unchanged pending specific visual approval. No new palette or fixed lighting direction.


Editorial Manual §9.18 supersedes the third/fourth geometry assignments in §9.16: nested, horizontal, interweave, vertical, volume, illumination, projection. Realm order remains Water, Journal, Emmaus, Olive, Library, Daylight, Cinema. The horizontal-to-vertical transition passes through interweaving. Interweave and projection express the square through actual negative space, not filled squares or white overlays. Preserve existing realm IDs, routes, Scripture, accepted artwork and motion until explicit review.


Editorial Manual §9.19: R153 interweave geometry rejected; derive stage 03 from the two squares transitioning horizontal to vertical, not an independent line grid. Stage 06 also has a truly uninked central square. Stages 03,06,07 share negative-square principle but differ in origin. R154 study only; preserve approved artwork and realm order.


Editorial Manual §9.20 — User-directed mandatory change control (2026-11-27): read existing project records, Design OS, Editorial Manual and visual workchain before any design change. Preserve user-confirmed artwork and current comparison baselines; new geometric rationale does not authorize replacement. Develop alternatives separately, compare original and candidate in full editorial context, and require explicit user art approval before replacing existing seals, textures, layout, masthead or icon. Technical tests do not constitute art approval. Daylight and Cinema remain at R154; do not redesign without explicit user direction. No unilateral substitution or removal of existing material.


## R209 — 蒲草紙 / Papyrus material authority (2026-11-28)
使用者指定 The Gate 已確認的淡金＋聖殿石為全站、工具中所有「蒲草紙色」的唯一材質權威，不等同紙白或任意暖米色。參照既有 2026-10-02 共用材質提交 [81c30a0](https://github.com/westsidewatch/westsidewatch.github.io/commit/81c30a0dd964ef399a3c266d86205c1fe5373649)：淡金 #CEBD74 76% 覆色，SITE-TEMPLE-STONE-LIGHT，520px auto。此為既有歷史共同配方；The Gate 現行獨立畫面尚未直接比對，須以實圖確認。原 #EEE4C9 保留為無圖 fallback / 色彩運算，不再代表完整紙面。OS 提供 --ws-papyrus-surface 與 --ws-papyrus-image，使用同一石紋來源與尺度。保留 repo 本地 temple-stone-light.png 作 API 不可用時的備援，尚需核對兩來源實際雜湊。紙白 #FAF9F5、使用者筆記及獨立印面、七版塊身份色、刻線及圖版原稿不可因統一而改色。已在隔離分支修正以馬忤斯、ONE、多寫、Join、多雷搜索、集字工作台及 P2 主要紙面13個來源檔；既有 OS guard 掃描 static/assets/layouts 的候選用法，餘下獨立紙面及藝術材質需逐項核對，不把所有金色或石紋強制替換。未完成全站實際畫面驗收，不宣稱全站已統一。
