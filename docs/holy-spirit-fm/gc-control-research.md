# GC 歷史案例與控制研究｜FR-R18–R20

2026-12-10 Toronto。研究原始案例為《五福臨門》P03-R9-R15、R16、R19。三張原畫及其附帶生成詞已於研究對話中回讀；本文件保存可復用的研究結論與原文摘錄，不宣稱已在本目錄存入原始圖片、完整母詞或生成器後端紀錄。

## 圖像比較（目視估算，非像素分割）
| 指標 | R15 | R16 | R19 |
|---|---|---|---|
| 鴿子水平佔幅 | 約50% | 約75% | 約52% |
| 中央人頭頂高度（自頂） | 約36% | 約43% | 約34% |
| 中央人物足底 | 約73% | 約69% | 約73% |
| 群像構成 | 成立 | 下移、比例減小 | 主要構圖回復，非原像素鎖定 |

R16 曾用「Keep the large descending Chinese ornamental dove above the congregation...」。large 可能與保護尺度的指令競爭。R19 改用 compact, alive and airborne，並增加 Do not enlarge the dove、優先級及空間錨點。多項變量同時改動，不能由此證明單一詞的因果作用。

## 歷史生成詞摘錄

R15：
```text
Preserve the substantial human scale,
natural overlaps and distinct gestures.

The central disciple's head is around 40%
of the canvas height, his feet around 74%.

Foreground garments extend toward 90–93%.
```

R19：
```text
Preserve these priorities in this exact order:

1. R15-level group composition and figure relations.
2. The successful R18 dove:
   dynamic flight, elegant antiquity,
   compact body, integrated with the star.
3. Miniature figural facial language
   based on the approved A6 and A7 standard.
4. Nine distinct restrained flames.
5. Constructive shell garment craft
   with fine flat gold joins.
```

```text
central standing man crown: y37%
central standing man sandals: y73%
foreground blue robe lower edge: y90%
foreground red robe lower edge: y92%
```

```text
The dove remains compact,
alive and airborne,
with a graceful descending motion.

Its body occupies approximately
x32–82%, y1.5–14.2%.

Its smaller wing curls above and left,
while the larger wing sweeps upward
to the right.
```

後續尺度控制改用 full silhouette including wings and tail，避免 body 只指身軀。版號不能代替零圖輸入可理解的形態描述。

## GC02-GRID 作者確認

作者指出此前將畫幅細分為不同區域格子的精準做法有效，生成器能理解這些數據化位置。將格號、歸一化座標、完整輪廓與空間關係組合，列為跨書籤優先控制方法。過往完整網格實驗尚未全部找回；4×12 是本次標準化候選，並非聲稱歷史使用同一格數。

## 歷史成果保護案例：繁榮昌盛
R01 山水工法；R06 流雲；T01 古典樹法；R13 隔江山水和古井單人；R14 聖光及遠江水光；R15 近中景圍合的小池塘及自然承文空間。F01 獨立花卉試樣不視為定稿。T01 局部成功後全幅退化，說明必須在實際山水尺度驗收，而非以局部試樣代替全幅成功。R15 原畫與完整母詞尚未找回，不聲稱精確測繪或像素保護。

## 後續驗證
保存原圖、原始母詞、版本變更、實際生成圖及驗收。以最小必要修改、單變量對照和實測偏差積累證據。標記作者認可、歷史相關、待驗、實驗支持等證據狀態。每輪先自審，再快速收斂至能生成的程度；不無限延伸理論。

正式入口：[聖靈FM全部書籤生成控制規範](bookmark-generator-control.md)。
