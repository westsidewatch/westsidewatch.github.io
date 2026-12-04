# 零圖研究室 V145
Gospel Illustration Atlas 的隔離預覽增量，保留318種風格及現有縮略圖。固定模型 gpt-image-2-2026-04-21，直接獨立 POST /v1/images/generations；禁止任何圖像及歷史欄位。每次一張。審評在瀏覽器端；原畫逐張下載、JSON匯出，未自動寫回私庫。無固定種子，不能宣稱嚴格單變量因果。第一冊預填詞沿用研究候選，尚未放行。
## 啟用
Cloudflare Pages westsidewatch-github-io 預覽環境的 Settings > Variables and Secrets 設兩個加密 secrets：OPENAI_API_KEY、ATLAS_LAB_ACCESS_TOKEN（隨機至少32字元）。不要提交密鑰或貼至聊天。建議使用獨立 OpenAI API 專案、用量限制及預算警示；API有費用，預算警示不是硬停損。未設定時 API 503 關閉。通行碼只放在瀏覽器當次頁面記憶。正式對外使用前應增設 Cloudflare Access、速率限制及硬性用量門禁。
預覽分支 research/gospel-atlas-zero-input-v1，只部署 gospel-atlas-lab 別名，原 gospel-atlas 不變；實際 URL 須待部署驗收核實。無密鑰不進行付費出圖。mock 測試僅證明本端傳輸與拒絕規則，不證明模型內部行為。
