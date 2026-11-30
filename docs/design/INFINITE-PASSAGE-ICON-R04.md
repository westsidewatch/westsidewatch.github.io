# 方塊隧道 R04 · 真實透視與連續壁面
2026-11-29，R03 C+D/D2 深化；未定稿。
## 多雷探索
- [Albers: Homage to the Square: Diffused, Stanford](https://anderson.stanford.edu/collection/homage-to-the-square-diffused-by-josef-albers/)：套嵌色面形成隧道錯覺。ABSORB：取尺度與前後關係，不抄畫面或依賴色彩。
- [Vasarely: Lacerta, Guggenheim Bilbao](https://www.guggenheim-bilbao.eus/en/learn/schools/teachers-guides/victor-vasarely-lacerta-1955-79-2)：幾何線、形、色生成深度。ABSORB：單色中以遮擋、相對大小、收束形成深度；拒絕過密眩目網格。
- [IBM UI icon design](https://www.ibm.com/design/language/iconography/ui-icons/design/)：像素網格、視覺重量。ABSORB：微型圖獨立對齊像素，保留母形而非等比例縮圖。
## 構形
R03 的斜橋改由一致消失點(43,21)、外方(4,4,60,60)向內做相似縮放；C4/D4/CD4 的截面比例1,.73,.59,.40,.31,.18，D5 為1,.70,.54,.28。連續壁面由相鄰截面的對應邊區段生成，不再任意拼貼。以布林合併為單一複合向量路徑，移除抗鋸齒接縫。小尺寸簡化至兩層，校準像素，保持同一母形。
## 實際 CairoSVG 光柵化及自我評審
16px 版本均保留 5×5 完全透明開口；全不透明像素 C4 114、D4 117、CD4 118、D5 141。24px 開口49、32px 開口100像素；非瀏覽器真人辨識實驗。C4 深度成立但似套框；D4 空間最自然，保留；CD4 大章空間方向明確，小章有兩個狹窄接點、稍像迷宮，繼續；D5 雖開口大但粗重且像平面門框，不作主方向，保留對照。下一輪 D4/CD4 研究更細遠壁與更寬近壁之間比例，及16/24/32的精準光學改形，必須保留中央負空間，不在主站提前替換。現行 W 及頁面不動。
