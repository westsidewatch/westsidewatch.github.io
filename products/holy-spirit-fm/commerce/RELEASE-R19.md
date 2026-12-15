# R19 正式環境驗收及復原手冊

## 發布邊界
- 此工程僅屬正式候選包，既有 commerce-r01／commerce-site-r08 隔離預覽繼續使用 build.mjs；該檔剝離全部綁定。
- build-release.mjs 從已整合預覽建立全新本地候選目錄，不發布、不建立 D1、不啟用任何付費服務。正式站仍由原發布分支控制。候選包保留預覽字樣；需另作正式文案驗收。
- 只允許 https://holy-spirit-fm.pages.dev 的 production API；其他主機拒絕。正式綁定前不得把候選包發布至正式站。
- 正式資料庫與測試資料庫必須不同。禁止把真實客戶資料複製進預覽、GitHub、公開附件或 CI log。

## D1 資料庫與備份
1. 核實 Cloudflare 帳戶、Pages 正式環境、D1 資源及額度，建立專用資料庫；不得重用預覽庫。新空庫執行 schema.sql。舊庫先識別已實際安裝的版本，按順序核對遷移 001–009，禁止對未知庫盲目重跑 ALTER TABLE。009 僅標記已安裝 schema 19，不證明其他表完整。
2. 遷移前取得一致備份；使用受限的運營端或 Cloudflare D1 的備份／復原功能。備份含私人聯絡資料，須加密、限制存取及按已核准保留期銷毀。不得上傳 GitHub 或公開 artifact。記錄備份時間、資料庫識別、版本、校驗結果及復原責任人。
3. 在獨立測試資料庫復原，核對表、訂單及退款合計、庫存、收據及外鍵；驗證無真實郵件、付款、運單呼叫。CI 的 VACUUM INTO 僅證明本地 SQLite 模擬可復原，不等於 D1 實測。正式備份週期、保留期限、RPO/RTO、D1 Time Travel 或匯出程序需另核實帳戶實際能力。
4. 只有實際復原演練成功才設定 ORDER_BACKUP_RESTORE_VERIFIED=1。

## 權限及安全
- ORDER_ADMIN_TOKEN 為伺服器生成的 32 bytes 隨機值（64 hex）；不可透過 GitHub、聊天或 URL 傳遞。可選 ORDER_VIEWER_TOKEN 必須不同；只可讀總覽、財務報表、商品、庫存及就緒狀態，不可讀私人訂單或客戶、不可修改。角色仍是共享憑證，不是個別帳戶／MFA。
- 正式管理路徑及 API 配置邊緣存取控制、速率限制、日誌遮蔽、TLS、秘密管理及輪替；只允許必要服務商 webhook。不得把管理頁 noindex 誤當作身份驗證。實際 Cloudflare 設定及併發壓測完成才設定 ORDER_EDGE_SECURITY_VERIFIED=1。
- 同源 POST、請求大小限制、Webhook 原文例外、私人查詢碼驗證、禁止快取。ORDER_RUNTIME_MODE=production 只在正式環境設定。
- 客戶資料收集、保留、刪除、隱私政策、供應商資料處理與稅務保留義務需審查；完成才設定 ORDER_PRIVACY_REVIEWED=1。

## 開店驗收
- 核實法定賣方、聯絡電郵、條款、隱私、退貨政策、各 SKU 價格及銷售模式、實測包裝及郵資、稅務設定；未填資料不以虛構值補足。
- 在獨立測試庫完成：中英文選購、組套、核價、庫存、運費、稅、付款、收據、通知、寄件、退款、退回庫存、財務對帳及跨訂單隔離；檢查拒絕錯誤金額／重複交易／超額退款／超賣。實際支付 Sandbox、物流及發信測試尚待完成。未驗收不得設定 ORDER_E2E_VERIFIED=1。
- 以上門禁均真實核實後才由營運方明確批准 ORDER_LAUNCH_APPROVED=1。各 ORDER_OPEN、ORDER_PAYMENT_ENABLED、ORDER_MAIL_ENABLED、各渠道開關仍獨立。開店後日常暫停新訂單使用 ORDER_OPEN=0，不要隨意撤去總門禁，否則既有支付 webhook 與查詢亦會被鎖定；事故時先停止新交易並人工核實進行中支付。
- 原正式站、歷史分享路徑、圖像及發布流程不得因候選工程而改變。

## 未完成／阻塞
實際 D1、真實備份及復原、Cloudflare Access/WAF、個人帳戶/MFA、正式 Sandbox、商戶帳戶、郵件域名、物流服務商驗證、法定政策、稅務核實、真實資料填寫、發布審批。價格、帳戶及密鑰留空。
