# R11｜不是一條導航相同，而是一套刊物設計
使用者 2026-12-27：導航方塊統一在最右；以馬忤斯與電影院從字型到版芯須看起來屬於同一網站。
舊版的實際原因：以馬忤斯有本地 `Chiron Hei HK WS` 字族及 Bodoni 真實字型；影院仍使用 Google/CDN 且 CDN Chiron 並非 WS 同名字族。特別放映 strong 的舊宣告將中文用英文 Bodoni，導致中文字形 fallback；programme.js 又抹掉雙語 H2 的兩個獨立子節點。
修正：Design OS 直接讀取既有本地核定字型（共用，非另一套字體系統）；修復 programme.js 與 cinema.js 動態文字語言，中文標題 Chiron、英文標題 Bodoni SC、中文長讀 Noto Serif、英文長讀 Bodoni，變體使用既有 semantic type scales。
以馬忤斯保留原 94vw/1360 外版芯及本地閱讀母版；刊頭與索引從閱讀選擇列移入全寬同材質的首列，對齊最右。影院改為相同 94vw/1360 版芯、方塊+雙語標題同級，取消覆蓋銀幕的巨大浮動刊頭；16:9 銀幕保留，播放/館藏/本週選片/經文/聖靈FM影片都在同一連續版芯內，不再由一塊塊不同底色或過大標題割裂。影院仍保有自己的深紅色語義和電影內容，非把以馬忤斯九方閱讀版硬套。
驗收：屏蔽外部字型 CDN，Chromium 以實際 glyph platform fonts 檢測兩版 Chiron/Bodoni 與本週放映中文標題，不只取 computed font-family。桌面手機確認導航最右、銀幕16:9、雙語標題、播放入口、無黑 W。既有 R10 跨站斷網讀經及影片封面均持續測試。隔離校樣，正式站不改。
