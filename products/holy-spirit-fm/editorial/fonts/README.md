# 聖靈 FM 字型庫

## 朱雀仿宋 v0.212

書籤編輯、印刷排版和校樣直接載入本目錄的 [ZhuqueFangsong-Regular.ttf](ZhuqueFangsong-Regular.ttf)。程式請以專案目錄為基準，無需搜尋系統字型或連線下載。

從專案根目錄取得檔案路徑

```sh
node products/holy-spirit-fm/editorial/zhuque.cjs
```

Node.js 編輯工具可從 editorial 目錄使用 `require('./zhuque.cjs').ttf`。Python 工具可用 `Path(__file__).resolve().parent / "fonts" / "ZhuqueFangsong-Regular.ttf"`（腳本位於 editorial 時）。

網站和已定版的書籤合成程式沿用 [zhuque-fangsong.css](zhuque-fangsong.css) 與 fonts/ 中的 187 個 WOFF2 分檔，以維持既有字形、字距與渲染結果。分檔和 TTF 均為 v0.212。建置會核對 SHA-256，缺檔時從 Git 還原對應檔案。若遇缺字，先核對字碼及字型收錄範圍。

- 來源為 [璇璣造字朱雀仿宋 v0.212](https://github.com/TrionesType/zhuque/releases/tag/v0.212) 技術預覽版。TTF 與原廠發行檔一致。
- 網頁分檔來自 [@free-fonts/zhuque-fangsong 1.0.0](https://www.npmjs.com/package/@free-fonts/zhuque-fangsong/v/1.0.0)。
- Copyright 2023 JadeFoci。字型使用 [SIL Open Font License 1.1](Zhuque-LICENSE)。
- [SHA-256 清單](zhuque-sha256.json) 隨字型版本管理。升級時一併核對書籤及網頁校樣。
