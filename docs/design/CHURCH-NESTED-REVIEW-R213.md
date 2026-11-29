# R213｜活水堂二、三層既有藝術評審
2026-11-28。使用者指定下一版塊為活水堂；橄欖山候選暫存，P2待全站統一調整。基準正式 main 1ccb391b2db9648d14460eb4bd229c91678cb382；R117 merge 47cc87c178fb77fcd5ece6b771edb3b3813f64f4。最新設計參照 R211 31078c1cbeceee94ad40bf817ce3598f29f51bf1 的手冊9.18–9.23、R194、R210–211及OS R209。分支基於main而非以馬忤斯/橄欖山實驗，不帶入未批准變更。
## 實際證據
- 原教會發布紀錄 docs/church/CHURCH-RELEASE-R117.md；導覽 static/p2/church-tour.html、p2/church-tour.js、p2-church-ministry.js/css；靜態 static/church/visit/index.html、church-editorial.js/css；四類表單 static/church/forms/index.html、church-forms.js/css；七事工 ministries.json；主日 current-sunday.json。舊路由轉址保持。
- 下載 R117 merge 的實際 WebGL run 45590390991 artifact 15010234631 及二層事工 run 45590391059 artifact 15011470380；看過後者12張畫面。既有二層驗收成功，建築、天井、紅楓、十字架、玻璃及最終定格不可重做。玻璃介面在左上/右下對置，與外方/內方關係偏弱；手機末段日程淡入過程須核對最終完整狀態，不能把過渡截圖誤判為資料缺失。
- 下載原R117 PR head 468024116d13d988f7d295ce667059df5af0b2b1 的 run 45589510313 artifact 15010487216；實際觀看桌面首屏、Contents、history、Sunday、Gathering、Life Together、Prayer、Respond、Contact及手機；第三層已有藍色水紋內方印面、主日左側水色套嵌、禱告凹形、聚會垛口等，必須保留成熟藝術。該次proof失敗，非全頁技術批准。desktop-decision.png實際是Respond決志入口聚焦而非獨立表單；表單僅源碼評審，不能宣稱已看過表單實圖。所有舊圖是發布期證據而非當前即時瀏覽。
## 統一方向（待藝術確認）
01 套嵌不複製03交織。建築外方、天井內方、門及光 → 靜態大外場/內方印面/開口 → 事工功能閱讀。固定原水紋 V10、原名章、雙向 John7:38印面、正式教會中英名原稿、玻璃、3D鏡頭及最後主日完整表；不改教會建築材質及運動。使用者明確修正：活水有自己獨立配色，完全按 Design OS 的 church/water scope 與原已批准教會玻璃配色施工，不引用以馬忤斯的 pale-gold/papyrus 語義。--ws-water #5B8FA8 為身份色，--ws-paper #FAF9F5 與 --ws-ink #252525 為共用紙墨，水色衍生材質/刻線/深色按 OS；原教會玻璃中既有 --ws-first-light #A2872A 暖金邊光仍保留其既有角色，不等同以馬忤斯淡金。建築光照及材質原稿不改。此輪統一的是幾何、構成與功能語法，不是各版塊的色彩。主日及事工文本由原資料權威提供；歷史存檔不能冒充本週。
- 二層：保持純3D可切換與手機全景先行；固定閱讀邊界、七事工索引及主經文玻璃內場共用建築比例和留白規則。先在靜態校樣比較，不把玻璃移至建築正中遮擋主景；最後定格保留完整7段主日及完整Matthew5:14–16。
- 三層：首屏+歷史原兩印與水場保留，以外方內方及開口定位；Contents小章帶領；主日水場轉成實際七段時間軸；每週聚會以真日期跨度；七事工保留Worship重點但依照內容，不做七等卡；禱告頁保留凹形水場，導讀線有源有終點；Respond四QR/決志重點保持掃描白底，城垛僅標重要入口及地址；聯繫深墨收束。原水紋延伸而非另鋪線，不複製Emmaus六線。
- 四表單：現有玻璃雙經文及福音三段、決志禱告、跟隨生活、資料回應；先核實實圖和長短文本，調整外場/內方關係、避免固定方形裁字；保留羅10:9/鴻1:7完整中英、收件fail-closed、同意、隱私、聯絡原流程。
## 多雷輔助評審
重核既有 Hood Museum of Art（https://www.pentagram.com/work/hood-museum-of-art）建築磚模/凹入標識；補 Fort Worth Modern（https://segd.org/projects/content-modern-art-museum-fort-worth/）玻璃、水反射啟發克制導視；Philadelphia Museum（https://www.pentagram.com/work/philadelphia-museum-of-art）建築導視、出版物及網站共一身份。採建築語法轉譯、非外部圖案。公開資料及既有工程研究，未運行獨立Doré引擎。
## 下一輪
先做原頁/候選實頁並排，01構成骨架校正優先：從第三層首屏/歷史與第二層玻璃對接開始，保護已批准圖稿；比較外方、內方、門口、留白與原線錨點，再深化各功能段，三尺寸與鍵盤、縮放、對比、完整資料逐項驗收。此次只有評審及記錄，沒有修改網站或宣稱通過關卡。