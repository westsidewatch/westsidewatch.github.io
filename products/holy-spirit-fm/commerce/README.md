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

## R03 多渠道骨架
八種渠道全部預設關閉。Interac 與自取現金為已實作人工核款流程，仍需正式後端綁定及安全設定。其餘六種為第三方託管結帳適配器預留，checkout API 返回 provider_not_connected，不產生付款、跳轉、卡資料或假成功。後續依實際支付商戶接入簽名 webhook、服務端交易核對、退款及重試冪等；未完成不得開啟。ORDER_INTERAC_ENABLED、ORDER_CASH_ENABLED 分別控制人工渠道，現金僅限自取，需 ORDER_PICKUP_INSTRUCTIONS。付款方式寫入訂單，核款必須匹配方式及總額。設定頁只讀，未接入真實帳戶與管理配置。schema.sql 供尚未建立的新資料庫；已有資料庫需另行遷移。所有真實營運資訊留空，隔離預覽始終丟棄正式綁定。

## R04 費率與對帳架構
八渠道各自預留比例費、固定費、承擔方式、顧客比例、比例及金額上限、付款優惠、資格核准證據與開關。正式金額及費率全部 null，附加費停用。管理端獨立試算器採整數 CAD cents/basis points，費用按最終支付金額估算；未知費率不顯示假淨額。缺上限或核准時附加費為零。試算不改正式訂單、不儲存、不自動計稅。正式渠道及稅務核准後才可接入實際結帳報價；現階段 live fee adjustments 禁用。管理端可對已收款/已交付訂單記錄核實後的實際交易費、交易淨額及結算參考號；總額減費用必須等於淨額，拒絕重複記錄。交易淨額不等於合併銀行撥款。新資料庫 schema 已含相關欄位；既有資料庫需另行遷移。第三方託管結帳仍未接入。

## R05 物流、郵資與結算
Canada Post 加拿大境內 consumer 單枚郵票郵資（核對日 2026-12-15）：標準 30/50g 144/175 cents；其他 100/200/300/400/500g 261/429/598/685/736 cents。尺寸限制來源 https://www.canadapost-postescanada.ca/cpc/en/support/articles/lettermail/size-requirements.page 。標準郵件尚需實物符合其他要求；未核准按 Other 計，超過上限不得報普通郵件價。郵資不含可能適用稅。ORDER_SHIPPING_CONFIG 由安全後端設定，須明確啟用、有效 verified_until、實際單套重量、包材重量、已實測最大容量及保守外部尺寸的包裝規格、包裝費設定；全部未設定時不報正式價格。可設定滿額免運（依商品小計）。客戶填地址選服務，郵資預估可查，正式報價由伺服器重新計算及鎖定；自取運費零，其他快遞須管理員核實報價來源。未核定運費不得接受報價或付款；寄件後記錄物流公司、追蹤號（普通郵件可空）、實際運費與日期，對帳比較預收與成本。郵寄訂單未寄出不可標成交付。地址只供授權管理員取得，不由公開狀態 API 返回。國際配送不套加拿大境內郵資，海關與地址真實性仍須人工核實。Canada Post、Shippo、EasyPost、ShipStation 等第三方報價、運單及追蹤尚未接入；providerQuote 明確返回未接通。隔離測試版不接受真實訂單、付款、地址或運單購買。設定模板尚非可儲存後台；正式資料庫及既有庫遷移待配置。

## R06 物流即時報價接口
Canada Post REST Rating、Shippo Starter Shipments、EasyPost Wallet Shipments 已實作伺服器端報價請求與 CAD 金額解析。只限加拿大境內、實測包裝、已核准資料處理。所有渠道預設停用，需供應商帳戶與環境變數 CPC_API_USER/CPC_API_PASSWORD、SHIPPO_API_TOKEN、EASYPOST_API_KEY；禁止把憑證寫入 Git。零月費及每次報價免費均須逐渠道核實，EasyPost 只接受已核准 Wallet carrier account IDs；其 BYOCA 非免費。Shippo Starter 有按量費用，只有確定報價不收費才能啟用。管理員明確請求才查詢，15 分鐘訂單級快取，伺服器保存報價識別碼及金額；管理員核實服務、價格及稅後向顧客鎖價。無憑證時不發出外部請求。UPS/FedEx/Purolator/DHL/Canpar 直連及 ShipStation 保留未實作；聚合平台返回的承運商依實際帳戶支援為準。不自動購買運單或開啟付費追蹤。正式帳戶、實測包裝及真實 Sandbox/production 聯調仍未配置。新 schema 增 carrier_rate_cache，既有庫需遷移。

## R07 商店命名及永久入口規劃
客戶端正式產品名稱：聖靈FM網上商店 / Holy Spirit FM Online Store。預購是當前銷售模式，原截止日期及收單、付款門禁保持不變。獨立預覽新增 /store/ 及 /en/store/，原 /preorder/ 及 /en/preorder/ 保留相同內容，雙語切換指向商店入口；管理端 /admin/ 與 /en/admin/ 名稱同步。此版只調整品牌命名與路由，不宣稱已實作多商品購物車或常態現貨模式。正式站仍未發布。

## R10 商品管理核心
catalog.mjs 固定登錄現有第一冊十款作品 SKU 及完整套裝 BP-1-SET10（十款各一）。資料分系列、冊、商品及作品 ID，原作品及出版校樣不因商品資料變更而改寫。十款商品及套裝初始 draft、價格及實測重量厚度留空；50×150 mm 單張尺寸已知。管理 API 可在僅配置 D1 與管理憑證後讀寫既有 SKU 的中英文商品名稱、排序、狀態、價格、重量尺寸，revision 防止覆蓋並行修改；listed 必須有正價格。保存至 catalog_overrides；新庫 schema.sql 或既有庫 migrations/001-catalog.sql。公開 catalog API 暫不允許購買；既有套裝預購流程尚未改為 SKU 購物車，也不使用這些價格自動結算。新增系列／冊／SKU 的後台創建、庫存及購物車待後續工程。隔離預覽使用原始種子及頁面本地試編輯，不寫入正式庫；正式 D1 仍未綁定。

## R11 購物車
單張、完整十枚套裝及任選十枚（允許重複款式）可混合加入購物車。任選組套按組內單張價格加總，尚無獨立組套優惠；所有初始價格留空。正式 cart 由 ORDER_CART_ENABLED 獨立控制，預設未啟用；伺服器核實 SKU、數量、狀態、價格，保存不可由客戶改寫的 cart_snapshot，展開單張需求供後續庫存使用；核價不可改寫已鎖定商品小計。原套裝訂單相容。混合訂單不得套用整套包裝；需 ORDER_SHIPPING_CONFIG.mixed_cart 的實測每張保守重量及驗證包裝規格，未配置時不自動報普通郵件／快遞 API 價格。購物車試用不收真實資料或付款；庫存、促銷及正式 D1 尚待完成。既有庫遷移需執行 migrations/002-cart.sql 一次。

## R12 庫存與印刷批次
單張 SKU 為唯一實體庫存單位，完整套裝、自選十枚和單張由 cart_snapshot.components 展開共用。ORDER_INVENTORY_MODE 預設 off；可設 preorder 或 stock，訂單建立時固定模式，需啟用 SKU 購物車。stock 模式在核價同一 SQL UPDATE 原子預留；preorder 先統計尚未配貨需求，待印刷入庫後由管理員分配（核價後至已付款均可）。寄件／自取交付須有預留庫存，寄件扣減一次，後續確認交付不重複扣；未收款前的 requested/quoted 取消釋放預留。已接受／已付款取消退款仍待 R17。印刷批次按 SKU 建立計畫，驗收合格數入庫，瑕疵數不入庫，成本可空；單次結案，未交數需另建批次。盤點調整需理由，扣減不得侵蝕已預留數量。SQLite triggers 保證寫入原子性，負庫存拒絕；inventory_totals view 計算現存、預留、可售、待配貨預購需求。無正式庫時演示只在頁面記憶體；無虛構實際庫存。已有 schema 執行 migrations/003-inventory.sql 一次；新庫直接 schema.sql。正式 D1/併發壓力測試仍待配置，不可直接開賣。

## R13 營運設定與促銷
D1 commerce_settings 版本化保存非機密銷售模式、截止 UTC 時間、收單意向、完整套裝優惠／團購階梯、單一可重用優惠碼（比例或固定金額、最低消費、有效期）及普通郵件滿額免運。正價來源仍是商品 SKU，套裝優惠只降不升；階梯與優惠碼不疊加，取較大折扣，最低商品總額 1 cent。伺服器重算並保存原小計、折扣、淨小計、設定版本與免運門檻，不信任前端金額。免運僅適用經核定 Canada Post Lettermail 的商品折後小計；快遞仍核實實際費用。正式啟用須另設 ORDER_SETTINGS_ENABLED=1、ORDER_OPEN=1、ORDER_CART_ENABLED=1 及原有安全門禁；設定不能啟用付款、寫入機密或繞過庫存。無主開關時原 R12 流程保留。正式 DB/憑證留空；演示儲存限當前頁面。新 DB 用 schema.sql，舊 DB 執行 migrations/004-settings.sql。首頁固定節慶 Banner、收款設定、稅務及進階優惠券使用次數限制仍待後續開發。

## R14 稅務與財務
稅務政策獨立版本化儲存，正式啟用需 ORDER_TAX_ENABLED=1；預設空白，不假定已登記 GST/HST。按自取地或加拿大寄送省份使用管理員核准的稅率、運費課稅規則與登記資料；未知地區或過期政策拒絕核價。此引擎只涵蓋經核准的普通稅外價商品規則，不自動判定登記義務、豁免、原住民特殊規則、跨境或省級法規。報價時伺服器鎖定稅額及賣方資料，實收核實後才提供可列印付款收據／交易明細（不另收款；未配置稅務的歷史訂單不生成稅務收據）。財務報表按 UTC 收款日期，包含實收、稅、運費、已知手續費、已知寄件成本及管理員核實分配的已交付商品成本；未完整成本不顯示貢獻額，非正式利潤或報稅表。印刷批次成本另按驗收入庫日期統計，不與銷貨成本重複扣除。退款、稅款應付／ITC、電子郵件、正式稅務發票合規審查待後續。現有 DB 執行 migrations/005-finance.sql；新庫用 schema.sql。正式帳戶及金額留空。

## R15 客戶與交易通知
客戶資料按訂單 email 聚合，僅供營運聯絡，不代表唯一個人身份。訂購類型預設未分類，管理員依客戶提供資訊標記個人、團體、教會團購或機構，不推斷個人宗教身份，不提供行銷名單。版本化分類。資料庫 trigger 與訂單狀態同一交易建立通知 outbox；一訂單一事件唯一，未寄出的過時通知抑制。付款提醒僅限已接受未付款超過24小時，每單一次，由管理員排入。Resend REST 實作單次明確確認發信，須 ORDER_MAIL_ENABLED/ORDER_MAIL_FREE_PLAN_VERIFIED/ORDER_MAIL_DATA_APPROVED/ORDER_MAIL_DOMAIN_VERIFIED 全為1、ORDER_MAIL_FROM、RESEND_API_KEY。保守限制 UTC 日90次／月2700次本系統嘗試，不代表服務商帳戶整體額度；正式啟用前核實免費方案及獨立額度。無背景排程、無自動重試；不確定結果保留待人工核實，provider accepted 不代表投遞。郵件不含查詢碼、銀行資料、附件或促銷；收據通知指引原有私人查詢碼，非郵件附檔。查詢碼遺失復原、投遞 webhook、排程發信仍待後續。既有 DB 執行 migrations/006-customers.sql；新庫用 schema.sql，不補寄歷史通知。正式預覽無真實資料及發信憑證。

## R16 託管支付
保留 Interac／現金人工核款；Stripe Checkout 卡／Apple Pay／Google Pay／Alipay／WeChat Pay 及 PayPal Orders API 已編寫適配器。卡及兩種卡錢包共用 card Checkout，實際錢包由 Stripe 依裝置、帳戶及交易資格決定，不保證顯示；實際付款方式由 charge 回傳。啟用需 ORDER_PAYMENT_ENABLED、ORDER_HOSTED_ENABLED、ORDER_HOSTED_TERMS_VERIFIED、ORDER_HOSTED_DATA_APPROVED，以及各渠道開關、真實帳戶及憑證。Stripe 需 ORDER_STRIPE_ENABLED、STRIPE_SECRET_KEY、STRIPE_WEBHOOK_SECRET；其他錢包個別 ORDER_APPLE_PAY_ENABLED 等。PayPal 需 ORDER_PAYPAL_ENABLED、PAYPAL_CLIENT_ID／SECRET／MERCHANT_ID。目前僅實作 live endpoint，隔離預覽剝離所有綁定，測試以 mock fetch，沒有真實 sandbox 或 live 交易。正式啟用前必須以隔離測試資料庫及 provider sandbox 配置另行驗收，不可使用真實扣款試錯。一次訂單只建立一個託管結帳；不確定結果鎖定待人工核實，不自動重試或建立第二筆。Stripe 原文 HMAC webhook 驗證及伺服器重新讀取 session／intent／charge 核實 CAD、金額、訂單與狀態；PayPal 由客戶返回後明確要求 capture，伺服器讀取已批准訂單及核實 merchant ID／CAD／金額／capture，管理員可重新查詢但不主動扣款。未信任瀏覽器成功參數。Stripe 可核實 CAD balance transaction 手續費與淨額（非銀行入帳），PayPal 對帳仍需人工核實；退款、爭議、PayPal webhook、過期結帳恢復與實際錢包可用性需後續。物流沿用 R06 報價適配器及已驗證包裝，不購買運單，未連接真實服務商。舊庫 migrations/007-hosted.sql，新庫 schema.sql。

## R17 售後及退款紀錄
私人查詢碼可提交取消／退款／退貨／換貨申請，一單同時僅一未結案案件。管理端批准或拒絕並保存處理說明；未結案凍結出貨，取消申請阻止新接受／建立託管結帳。已接受或已回報付款的訂單不得直接取消，須先核實實收及外部支付狀態；原 requested/quoted 取消入口保留。退款只記錄已在原付款渠道完成並經管理員核對的 CAD 金額與唯一交易參考，無扣款、退款 API 呼叫；每案一次，分商品、稅、運費限額，累計不得超過原款。未寄出全額退款釋放預留，並禁止後續出貨；原已付款狀態與收據保留，退款另列。實物退回按原 SKU 驗收，只有可售良品回補；每 SKU 累計不得超過已交付量；僅支持已記錄 cart 且實際扣減庫存的訂單。換貨只處理售後案件及回收，不自動寄替換品。財務報表按核實退款日期另列沖銷及淨收款，存在相關退款時不估算貢獻額；稅種級貸項通知、支付爭議、退款費用、成本沖回及自動退款待後續。既有庫 migrations/008-service.sql；新庫 schema.sql。隔離預覽不接入真實帳戶。

## R18 營運總覽
管理員專用 dashboard API，登入後先顯示總覽；所有管理頁共享導覽。UTC 自訂日期區間（最長 367 個曆日），按收款日期與退款核實日期分開統計，現時待辦不受區間影響。按實物 SKU 展開已付款購物車件數排行（未扣退貨，舊套數訂單未納入），實際支付方式統計及每日收退款。庫存預警只對已上架單張生效，門檻可在當前查詢修改，預設 0 不虛構營運值。待辦排除售後凍結與已全額退款的待出貨／待自取；未配置正式 DB 的演示只顯示空值，不合成營業額。支付及物流頁集中顯示配置狀態與原有費率／郵資試算，不新增支付或運單操作。財務仍非正式利潤或稅務申報表；無網站流量或轉化率追蹤。無新增資料表。

## R19 正式候選與門禁
參見 RELEASE-R19.md。正式候選 build-release.mjs 不部署；security.mjs 專用正式 host／環境、獨立批准門禁、管理者與受限只讀者、同源及請求大小限制。開店前只允許私人配置及閉店公開配置／商品查詢；既有隔離預覽不受影響。新庫 schema.sql 含 19 版標記；舊庫先核對前置遷移才執行 009。release-test.mjs 只用虛構 SQLite 資料驗收與本地復原。正式 D1、安全服務、備份排程與真實聯調未配置；未授權正式發布。
