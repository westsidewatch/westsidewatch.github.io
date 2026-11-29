# R230｜活水堂最後一輪細節與獲獎級對照
2026-11-29。基準 R229b c9af787715587eaadbcdf1295eb480d1204e332f；使用者決志頁截圖明確要求教會名字居中。實圖來源 run 46239732727 artifact 15301298055，已逐一查看四回應頁三尺寸首屏。桌面決志品牌塊偏左，源於舊 body[data-intake-type=decision] .church-form__brand margin 規則；不是把圖檔重畫或移動英文單字。R229b 新版導航及水勢像素變化已通過其隔離驗收，正式發布閘門仍需獨立檢查。
## 多雷探索／獲獎級比較
依編輯手冊 §3–6、9及既有 OS，外部只抽取機制，不拷貝風格、不替換母本。
- Hood Museum / Pentagram https://www.pentagram.com/work/hood-museum-of-art?page=1&rel=search ：建築、印刷、導視同一身份。轉譯為教會天井套嵌方、同一刊頭軸、共同文字版芯；拒絕把名章當普通裝飾。
- Red Dot Best of the Best Nxt Museum https://www.red-dot.org/project/nxt-museum-shifting-perspectives-54627 ：視覺與機構使命一致。轉譯為活水只服務導讀與信仰敘事，不疊加炫技效果。
- Red Dot Best of the Best SMK Open https://www.red-dot.org/project/smk-open-78070 ：以使用目的決定設計。轉譯為決志、代禱、加入與新朋友表單可直接閱讀、操作；不得為方形截斷內容。
- Design Museum London https://www.red-dot.org/project/design-museum-london-13178 ：模組與手機可用性。轉譯為方形身份延伸到不同內容長度；不是把正文做等高卡片。
- The Boat (2016 Webby nominee) https://winners.webbyawards.com/2016/websites-and-mobile-sites/features-design/best-individual-editorial-experience/160726/the-boat ：敘事和互動相互支持；保留獨立水流生命，不令閱讀被動畫阻礙。
- 官方 Red Dot jury https://www.red-dot.org/bcd/red-dot-jury ：創意、表現品質與品牌溝通。內部標準不等於正式獎項。既有原生 CSS/SVG 可滿足此次版面修正，零新增外部執行依賴；不另引入框架或換字體，無需付費。未做第三方工具基準測試。
## 施工與證據
四回應頁品牌中文原稿、英文、地址共同置中；內方文字共同左讀軸；決志雙經文等高同頂、引文出處底軸；表單與方塊共中軸；手機自然換行、直角、可視鍵盤焦點。教會主頁刊頭光學軸與焦點，保留水場、中央白方、兩墨、原名章及所有經文。新增三尺寸八章截圖、四回應頁首屏及表單截圖、實際 DOM 軸線誤差<=2px、字重、雙經文邊界、原導航與像素動效回歸。既有 CI 需實跑；未看到 R230 真實畫面不可評分或宣布最終定稿。仍需完整鍵盤、200%縮放、對比、微中宏同源與發布驗收。P2、3D鏡頭、正式main不改。

## R232｜使用者評審後的水勢修正
R231 原始三尺寸七接縫實圖及 report.json（run 46241327911 / artifact 15301293954）顯示逐點 fittedLeft/fit 與折線拼接造成突變；相鄰線段轉角最大約134°。不能以零遮罩碰撞替代藝術品質。R232 保留R231深墨頁尾及文字安全區、R230對齊、原八方144線。合併接近的閱讀區形成連續河岸，以五次緩動肩部、原方內實際線端及切線、三次貝茲曲線繪製，不在每一行文字處收縮。成長前緣弧長採樣加密。既有實圖、動效、表單、導航驗收保留；另檢查三尺寸實際貝茲曲線的遮罩交集、接點切線偏差及每5px行程方向變化。門檻是工程預警，不能代替使用者藝術驗收。