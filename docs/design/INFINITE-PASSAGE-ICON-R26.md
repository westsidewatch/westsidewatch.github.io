# R26 · 相望而立
R25 run 46887298955成功：桌面、手機0項，源碼保留原有marquee與repeating-stripes-gradient兩項。保持I2/I3/M2/M3/N6/O4/Q5/Q6不變。本輪研究分離的斜面，不再以接合產生深度。
## 多雷探索
- [A Century of Gestalt Psychology in Visual Perception I](https://pmc.ncbi.nlm.nih.gov/articles/PMC3482144/)：良好延續及圖底組織。
- [Amodal completion in the absence of image tangent discontinuities](https://pubmed.ncbi.nlm.nih.gov/9797923/)：不必依賴T形等交界也可能出現邊界歸屬變化。
- [Perceptual organization and visual awareness: the case of amodal completion](https://pmc.ncbi.nlm.nih.gov/articles/PMC10470034/)：局部與整體的知覺補全。
吸收：以斜向邊界呼應、偏心與相向負形建立空間假設，不照搬原圖；上述研究並不證明本站新稿已具有相同知覺效果。
## Assessment A
單一上下文（無獨立sub-agent）。Shapely兩個獨立有效多邊形，實際最近距離記錄在geometry.json；CairoSVG 6×6×2=72次光柵化，所有樣本alpha>=128四/八鄰域均2域，指定20×20方域完全內部像素透明，16px為5×5；R6非封閉內孔，R2內壁過薄。已目視檢查同色正反校樣。未真人驗證。
- R1 單側斜壁：單側斜壁建立有方向性的負形，內方保持完整方形及均勻壁厚；比角點接觸更簡潔，仍偏平面。 最小向量間距5.918（64格），16px墨量34.37%。
- R2 對角光隙：對角外壁不接合內方，結構乾淨；右下內壁僅2個向量單位，16px半像素，連通不代表壁面清楚，不能直接定稿。 最小向量間距5.657（64格），16px墨量33.22%。
- R3 懸置折面：將斜面從外方轉至內方，呈現切角厚面，仍有文件/鍵帽聯想。 最小向量間距8（64格），16px墨量34.79%。
- R4 雙面呼應：外內平行斜面以連續負形隔開，對應關係最清楚，但仍容易看成套嵌切角框，不足以證明前後可逆。 最小向量間距8（64格），16px墨量36.51%。
- R5 反向浮窗：上下相向斜壁和偏心方孔形成不同方向牽引；保留內外方輪廓，優先與R1、M2/M3比較，尚未超越I3。 最小向量間距4.651（64格），16px墨量40.36%。
- R6 開放內門：內方開口作閉合知覺反例；視覺像U形，不是完整雙方。指定方域透明不等於獨立封閉孔。 最小向量間距4.651（64格），16px墨量36.33%。
結論：R1/R5 保留為獨立斜壁探索，R4 作邊界呼應對照，R2/R3/R6為限制及反例。沒有證據可取代I3或O4。幾何獨立不等於自由出入感；下一個值得驗證的命題是負形方向相反時，能否增加前後可逆性而不新增接合。
## Assessment B
沿用R25成功的Impeccable v4.12.1檢測流程，檢測R26研究頁。未取得結果前不聲稱通過；無正式站導航、真人測試或部署。Questions skipped: 持續研究。
