from pathlib import Path
import json,html,shutil,re
from PIL import Image
p=Path('print-proof')
records=[json.loads((p/f'bp-1-{i:02}-audit.json').read_text()) for i in range(1,11)]
assert len(records)==10
assert all(r['chinese_pt']>=9 and r['english_pt']>=8.22 and r['outside_edit_support_identical'] for r in records)
shutil.copyfile('dist/images/festive/shared-reverse-qr-c.svg',p/'shared-reverse.svg')
(p/'manifest.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
names=['以馬內利','五福臨門','繁榮昌盛','佳偶天成','百年好合','好事將近','凱旋而歸','重生得救','福杯滿溢','奇妙']
cards=[]
for r,name in zip(records,names):
    id=r['id']
    status='英文題名已放大；位置待校對' if r['side_title_box'] else '英文題名尚待原字層定位'
    cards.append(f'<article><h2>{id}｜{name}</h2><a href="bp-1-{id}-front.png"><img src="bp-1-{id}-front.png" alt="{name}"></a><p>成語 {r["chinese_pt"]:.2f}pt · 經文 {r["english_pt"]:.2f}pt</p><p>{status}</p><a href="bp-1-{id}-detail.png">文字區放大</a> · <a href="bp-1-{id}-audit.json">驗收數據</a></article>')
page='<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>斒斕｜統一印刷校樣</title><style>body{margin:0;padding:28px;background:#f1efe7;color:#35463e;font:16px system-ui}h1{font-size:26px;font-weight:500}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:25px}article{min-width:0}h2{font-size:17px;font-weight:500}img{width:100%;height:auto;display:block}a{color:#903d32}p{line-height:1.5;font-size:14px}.reverse{max-width:220px}</style><h1>斒斕｜統一印刷校樣</h1><p>50 × 150 mm。成語至少9pt，英文經文至少8.22pt。所有新版閱讀區均在5mm安全界線內；未驗證的既有書法、題名及落款不得視為已通過印刷安全驗收。</p><main>'+''.join(cards)+'</main><h2>共用背面（原母版，不重做）</h2><a href="shared-reverse.svg"><img class="reverse" src="shared-reverse.svg"></a><p><a href="manifest.json">全部校樣數據</a></p></html>'
(p/'index.html').write_text(page)
