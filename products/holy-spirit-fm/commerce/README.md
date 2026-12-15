# 聖靈FM 預購及付款 R01
本分支只部署隔離測試站；不取代現行正式站。不使用 Stripe 外掛或 Stripe API。付款採可配置的 Interac e-Transfer 銀行外部轉帳，管理端核實真正入帳後才記為 paid。預購仍為第一冊十枚一套，截止 2026-12-19 23:59 多倫多時間。售價未經確認，故只接受核價後的訂單；測試頁金額僅為虛構例子。
## 正式啟用門禁
- 建立獨立 Cloudflare D1 資料庫、執行 schema.sql、Pages Functions 綁定 ORDERS_DB。
- 以 Cloudflare Secrets 設定 ORDER_ADMIN_TOKEN（至少 32 字符高熵亂數）、TURNSTILE_SECRET_KEY，前端 TURNSTILE_SITE_KEY 並設定正式域名。
- 配置真實銷售主體 ORDER_SELLER、聯絡方式 ORDER_CONTACT、公開 HTTPS 購買條款 ORDER_TERMS_URL、隱私政策 ORDER_PRIVACY_URL；確認稅費、交付、取消退款及資料保存政策。
- 配置 ORDER_TRANSFER_RECIPIENT、ORDER_TRANSFER_NAME（經授權的銀行收款帳戶），開關 ORDER_PAYMENT_ENABLED=1、ORDER_OPEN=1 僅經批准後啟用。
- 正式部署前驗證 D1 與 Turnstile、實際收款核對、資料訪問權限、備份刪除及容量、管理端受保護存取。建議 Cloudflare Access 作第二層管理保護。
- 無自動郵件；管理員需聯絡客戶告知核價完成，客戶憑私人查詢碼返回；不在公開 URL 或資料庫存明文查詢碼。收款回報不等於付款成功。不能在本站輸入銀行帳密。取消已接受或已付款訂單須按商家退款流程人工處理。
- 信用卡自動收款未接入。第三方收款商戶與密鑰須另行獲得授權。
## 測試
node --experimental-sqlite products/holy-spirit-fm/commerce/test.mjs
node products/holy-spirit-fm/commerce/build.mjs commerce-preview

## R02 留空營運設定
settings.template.json 為非機密配置清單，所有售價、郵箱、收款戶名、帳戶識別、商戶帳號均留空。不得把真實銀行資料、密鑰或管理憑證寫入此公開模板或 Git。正式付款設定只經伺服器安全配置；模板不會自動啟用付款。隔離測試前台與管理端設定欄位不含虛構價格或收款郵箱。管理設定頁為只讀架構，正式持久化設定管理尚未接入。訂單流程演示的金額留空，僅狀態轉移；自動化測試使用的虛構數據不會部署為營運資料。
