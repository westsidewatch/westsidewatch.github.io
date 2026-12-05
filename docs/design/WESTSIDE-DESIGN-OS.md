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

## 七重疊 · 雜誌式基準內頁（2026-11-23，隔離驗收）

Westside Watch 所有內頁以《西望》的編輯排版語法為共同母體，並不是把七個版塊做成同色、同卡片、同轉場。正式視覺權限仍唯一屬於本 OS 的 fonts / colors / scales / scopes / materials；新增的是可重用的頁面組件與生產母版，不是另一個 OS。

七版塊必須一次全部包含：**教會、西望、以馬忤斯、橄欖山、黎明書局、天堂電影院、白晝咖啡館**。每一版塊在首輪都擁有可渲染的真實 Hugo 內頁；優先深度評審教會、以馬忤斯、橄欖山、黎明書局，同時對西望、電影、咖啡館做相同的技術和視覺驗收，不能只留下未落地規格。

正式隔離母版、單一內容資料、七路由、組件及驗收契約見 [SEVENFOLD-EDITORIAL-INTERIOR.md](SEVENFOLD-EDITORIAL-INTERIOR.md)。這一版僅用 `.Params.os_editorial` 載入共用樣式與 Hugo 版型，**不得改寫既定首頁、導航、Merci、P2、3D、海報與書局動效**。經文鉛字必須連接既有 V60 母版，不可再創造相似的方塊。

此章記錄候選組件的實施地點與評審門檻，**不代表視覺已定稿**。只有七頁整套經原版比對、Chromium 實測和人工評審通過，才可把規則升格並接入各版塊正式內頁。

## 可執行雜誌編輯語法 · Editorial Grammar v1（2026-11-23）

先前七版塊共用同一張 `folio.html` 固定左右構圖，是被否決的設計候選，不可升格為 OS 標準。已改成**可執行的內容到網頁生產語法**，唯一設計權限仍屬 Westside Design OS。

新的有效生產鏈：`data/editorial/grammar/<id>.json` → `layouts/partials/editorial/grammar/{page,cover,block}.html` → `static/css/westside-editorial-grammar.css`（全部消費 OS Token）→ Hugo 真實頁面。七版塊在同一編譯器中選取七種不同封面構圖，六種可重新排列的內容組件，原有 V60 中文豎排鉛字直接復用；另外提供可生成新增頁面的 `scripts/editorial-grammar-new.mjs`，並在 CI 現場生成一張新文章作工程驗收。

加入正式範例 **The Paris Review**：應研究其期號／分類／完整數位館藏與訪談閱讀秩序；結合 Emergence、Aperture、The Public Domain Review 的文章、藝術出版和史料策展方法。請見 [WESTSIDE-EXECUTABLE-EDITORIAL-GRAMMAR.md](WESTSIDE-EXECUTABLE-EDITORIAL-GRAMMAR.md)。

此語法目前只接管七個隔離 `/folio/` 頁面的預覽，沒有授權覆寫首頁、Merci、P2、虛擬教會、講員海報、書局第二三層。**正式遷移仍須七頁人工視覺與內容審定。**

## Editorial Art Direction R2 · 內頁藝術指導（隔離驗收）

原有「內容 JSON → Hugo 網頁」編輯語法保留，但先前的文字主次、館藏圖版和版塊配色不足以構成成熟的雜誌藝術指導，因此 R1 **不是**授權的視覺定稿。

**此處的內頁標題語法與已批准的 P2 動態開場不同。** 內容內頁以 Chiron Hei HK 的**中文主標為最大字階**，英文採真正 Bodoni Moda SC 的從屬題名。中英主次需要能在桌面、平板、手機實測，中文計算字級至少為英文 1.65 倍；此要求僅適用於 `.ws-grammar` 內頁，不改首頁或 P2 原有英文巨大字標的正式動效。

網站先前 `typography-sitewide.css` 的英文字體強制選擇器，會覆蓋雜誌內頁的 Small Caps。解法是在共用語法中**精準標記 `data-ws-designable` 的印刷標題/頁碼**，並在本語法的唯一擁有者 CSS 針對這些部位使用 OS 正式的 `--ws-type-display-en-sc`；不得關閉全站字體強制層或修改功能 UI。

**色彩秩序：** 紙與墨負責閱讀，七重疊各自 OS 原色只負責藝術身份、刊次、圖版與線；小字不得直接使用低對比的淺金。天堂電影院使用 `--ws-crimson` + `--ws-ink`，不得借西望午夜藍／黎明金充當電影院品牌。內頁玻璃只在教會經文等獲准材質使用；圖書館史料應保持紙張、原件與圖說的資料性。

編譯器與實際 CSS：`layouts/partials/editorial/grammar/*`、`static/css/westside-editorial-grammar.css`。視覺標準、外部研究、七頁分工與人工評審見 [WESTSIDE-EDITORIAL-ART-DIRECTION-R2.md](WESTSIDE-EDITORIAL-ART-DIRECTION-R2.md)。七版塊與新生成的第八頁必須在 Chromium 實際驗收，且不得以 CI 全綠代替人工藝術評審。


## P2 spatial sevenfold — application authority (2026-12-05)

See [P2 spatial sevenfold application map](P2-SPATIAL-SEVENFOLD-APPLICATION.md). Preserve the owner-approved spatial form; exact source recovery and isolated visual verification remain mandatory. Distinct roles: W icon, spatial sevenfold, realm square mothers, Watch Ornament. No competing OS or new public runtime.
