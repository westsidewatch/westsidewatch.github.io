"""Replace misleading thumbnails using approved crops, curated works, and original technique studies."""
import sys, json, base64, hashlib, io, re, math, random
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.parse import urlencode
from PIL import Image, ImageOps, ImageDraw, ImageFilter
p=Path(sys.argv[1])
source=p.read_text(encoding="utf-8")
start=source.index("const data=")+len("const data=")
data,end=json.JSONDecoder().raw_decode(source[start:])
styles=data["styles"]
assert len(styles)==318
byid={x["id"]:x for x in styles}
UA="WestsideWatch-GospelAtlas/2.6 (https://github.com/westsidewatch/westsidewatch.github.io)"
def fetch(url,limit=26_000_000):
    assert url.startswith("https://")
    with urlopen(Request(url,headers={"User-Agent":UA}),timeout=20) as r:
        b=r.read(limit+1)
    assert len(b)<=limit
    return b
def getj(url,**params):
    return json.loads(fetch(url+("?" + urlencode(params) if params else ""),3_000_000))
def valid(image):
    try:
        if not image.startswith("data:image/"):return False
        im=Image.open(io.BytesIO(base64.b64decode(image.split(",",1)[1],validate=True))); im.load()
        return min(im.size)>=85
    except Exception:return False
def current(st):
    a=next(iter(st.get("assets",[])),{})
    return a.get("image") or st.get("preview_data") or ""
def encode(im,size=340):
    im=ImageOps.exif_transpose(im).convert("RGBA")
    bg=Image.new("RGBA",im.size,"#ffffff");bg.alpha_composite(im)
    im=bg.convert("RGB"); im.thumbnail((size,size),Image.Resampling.LANCZOS)
    out=io.BytesIO();im.save(out,"JPEG",quality=88,optimize=True)
    ans="data:image/jpeg;base64,"+base64.b64encode(out.getvalue()).decode("ascii")
    assert valid(ans)
    return ans
def downloaded(u):
    im=Image.open(io.BytesIO(fetch(u,12_000_000)));im.load();return encode(im)
# Reuse the exact deployed V025 assets, including earlier corrections. Never re-search correct images.
prior=fetch("https://a4e99a0b.westsidewatch-github-io.pages.dev/").decode("utf-8")
old,_=json.JSONDecoder().raw_decode(prior[prior.index("const data=")+len("const data="):])
oldby={x["id"]:x for x in old["styles"]}
assert len(oldby)==318 and all(oldby[i]["name_en"]==byid[i]["name_en"] for i in byid)
for sid,st in byid.items():
    prev=oldby[sid]
    for k in ("assets","preview_data","visual_status","sample_note","technique_note"):
        if k in prev:st[k]=prev[k]
        else:st.pop(k,None)
    if prev.get("generation_review"):st["generation_review"]=prev["generation_review"]
baseline=sum(valid(current(st)) for st in styles)
assert baseline==312,baseline
print("BASELINE",baseline,flush=True)
before={s["id"]:{"author":next(iter(s.get("assets",[])),{}).get("author"),"url":next(iter(s.get("assets",[])),{}).get("url"),"sha256":hashlib.sha256(current(s).encode()).hexdigest()} for s in styles}
changed={};errors={}
def install(sid,a,kind,retain=False):
    assert valid(a["image"])
    st=byid[sid]
    original=st.get("assets",[]) if retain else []
    st["assets"]=[a]+[x for x in original if valid(x.get("image","")) and x.get("image")!=a["image"]]
    if not retain:st.pop("preview_data",None)
    st["visual_status"]=a["type"]
    if kind=="approved_generation":
        st.setdefault("generation_review",{})["image_published"]=True
        st["sample_note"]="詩篇23篇・已認可風格對照圖的縮略裁切，非獨立樣圖。"
    if kind=="technique_study":st["technique_note"]="原創數位技法示意；用於辨識構成與線條，不代表實物製作或生成驗證。"
    changed[sid]={"kind":kind,"previous":before[sid],"replacement":{"author":a.get("author"),"url":a.get("url"),"sha256":hashlib.sha256(a["image"].encode()).hexdigest()}}
def met(oid,artist="",medium=""):
    o=getj("https://collectionapi.metmuseum.org/public/collection/v1/objects/"+str(oid))
    assert o.get("isPublicDomain") is True
    assert artist.casefold() in (o.get("artistDisplayName") or "").casefold()
    assert medium.casefold() in (o.get("medium") or "").casefold()
    u=o.get("primaryImageSmall") or o.get("primaryImage")
    return {"type":"reference","author":o["title"]+" · "+(o.get("artistDisplayName") or o.get("culture") or "Unknown"),"rights":"Public Domain · The Metropolitan Museum of Art Open Access","url":o["objectURL"],"image":downloaded(u),"source_image":u,"provider":"met","object_id":oid}
def commons(filename,author):
    o=getj("https://commons.wikimedia.org/w/api.php",action="query",format="json",formatversion=2,titles="File:"+filename,prop="imageinfo",iiprop="url|extmetadata",iiurlwidth=400)["query"]["pages"][0]["imageinfo"][0]
    m=o["extmetadata"];lic=re.sub("<[^>]+>","",str(m.get("LicenseShortName",{}).get("value",""))).strip()
    link=m.get("LicenseUrl",{}).get("value","")
    assert ("public domain" in lic.lower() or lic.lower() in {"pd","pdm","cc0","cc0 1.0"} or (re.match(r"CC BY(?:-SA)? [1234]\.[05]",lic,re.I) and str(link).startswith("https://creativecommons.org/"))),lic
    creator=re.sub("<[^>]+>"," ",str(m.get("Artist",{}).get("value",""))).strip()
    assert not lic.upper().startswith("CC BY") or creator
    u=o.get("thumburl") or o["url"]
    return {"type":"reference","author":author+" · "+creator,"rights":lic+" · "+str(link)+" · Wikimedia Commons; resized JPEG","url":o["descriptionurl"],"image":downloaded(u),"source_image":u,"provider":"commons"}
# Object IDs and filenames are individually chosen artworks, not search-result guesses.
curated={
"040":[("met",459016,"Botticelli","")],
"042":[("met",336384,"Boucher","")],
"043":[("met",436105,"Jacques Louis David","oil")],
"141":[("met",36743,"Hiroshige","woodblock")],
"146":[("met",437824,"Titian","oil")],
"153":[("met",11311,"Kensett","oil")],
"154":[("met",11234,"Inness","oil")],
"160":[("commons","Paul Sérusier - The Talisman - Google Art Project.jpg","Paul Sérusier — The Talisman")],
"161":[("commons","Émile Bernard - Les femmes bretonnes à la prière.jpg","Émile Bernard — Breton Women Attending a Pardon")],
"163":[("commons","Theo van Doesburg Composition V.jpg","Theo van Doesburg — Still Life (Composition V)")],
"176":[("met",49149,"Wang Hui","ink"),("met",904048,"Shangrui","ink")],
"226":[("met",421721,"Roussel","poupée"),("met",364548,"Pillement","poupée")],
"229":[("met",372859,"Whistler","transfer lithograph")],
"235":[("met",770595,"Stefano da Verona","tempera")],
"241":[("met",420595,"Paul Sandby","watercolor"),("met",359037,"Paul Sandby","watercolor")],
"246":[("commons","Charles Demuth - My Egypt.jpg","Charles Demuth — My Egypt (1927)"),("commons","Charles Demuth - Red Chimneys - Google Art Project.jpg","Charles Demuth — Red Chimneys")],
"261":[("met",898963,"",""),("commons","Kalighat pictures sep sheets 4.jpg","Kalighat painting, cat with crayfish, late nineteenth century")],
"266":[("met",78153,"Ike no Taiga","")],
"304":[("commons","Marginalia.jpg","Walters Art Museum — early fourteenth-century Psalter, French Flanders")],
"308":[("commons","Qk-Nicolas-Falco-y-otros-retablo-concepcion-detalle-09.jpg","Altarpiece of the Immaculate Conception, carved and polychrome wood (detail)"),("met",633712,"","polychromy")],
"309":[("commons","Photomontage of the Wolkenbugel by El Lissitzky 1925.jpg","El Lissitzky — Wolkenbügel photomontage, 1925")],
"317":[("met",57634,"","maki-e"),("met",57898,"","lacquer")],
}
def curate(item):
    sid,options=item
    for option in options:
        try:
            a=(met if option[0]=="met" else commons)(*option[1:])
            return sid,a,None
        except Exception as ex:err=repr(ex)
    return sid,None,err
with ThreadPoolExecutor(max_workers=5) as ex:
    for sid,a,err in ex.map(curate,curated.items()):
        if a:install(sid,a,"curated_artwork")
        else:errors[sid]=err
# Reuse actual previously approved generation boards, integrity checked before installing.
strips=[
("approved-comic-100-189.b64","f444cf8178607ed656febb8fe30369b07bf14e9254c3cc53d5c7a2d225f90d79",["100","189"]),
("approved-comic-099-101-187.b64","1e5c6cc709da4ff5c814aad8b5e09baa9fdbd3e71337005ed65d6d505c1075da",["099","101","187"]),
("approved-modern-063-066.b64","b03103206786609d848c80f14c73d34fdbbf9a2c4625d3cacdeb3cb75a42fe11",["063","064","065","066"]),
]
for filename,digest,ids in strips:
    try:
        b=base64.b64decode((Path(__file__).parent/filename).read_text().strip(),validate=True)
        assert hashlib.sha256(b).hexdigest()==digest,"Source crop checksum mismatch"
        im=Image.open(io.BytesIO(b));im.load();assert im.size==(80*len(ids),80)
        for i,sid in enumerate(ids):
            crop=im.crop((80*i,0,80*(i+1),80)).resize((160,160),Image.Resampling.LANCZOS)
            a={"type":"sample","author":"Gospel Illustration Atlas · Psalm 23","rights":"Original generated style comparison, user-approved crop","image":encode(crop),"provider":"atlas-generated","note":"已認可對照圖縮略裁切；保留原始低解析度，不冒充獨立作品。"}
            install(sid,a,"approved_generation",retain=sid not in {"101","066"})
    except Exception as e:
        for sid in ids:errors[sid]=repr(e)
# Actual procedural drawings of difficult technical concepts, not fabricated historical references.
N=340
def blank(c="#f5f0e2"):
    im=Image.new("RGB",(N,N),c);return im,ImageDraw.Draw(im)
def flow(ribbon=False):
    im,d=blank("#f4f0e5")
    colors=["#173d40","#4c7771","#aa8352","#8e4d3e"]
    for j in range(40):
        x,y=-1.65,-1.45+j*2.9/39;pts=[]
        for k in range(360):
            if abs(x)>1.9 or abs(y)>1.9:break
            pts.append((170+90*x,170+90*y))
            def v(x,y):return (1.05+.28*math.cos(3*y+2*x),.62*math.sin(2.4*x+1.5*y)-.16*y)
            dt=.015;vx,vy=v(x,y);mx,my=x+vx*dt/2,y+vy*dt/2;vx,vy=v(mx,my);x+=dt*vx;y+=dt*vy
        if len(pts)>1:d.line(pts,fill=colors[(j//10)%4] if ribbon else "#274d4a",width=3 if ribbon else 1)
    return im
def plotter():
    im,d=blank(); pts=[]
    for i in range(7000):
        t=i*math.pi*24/6999;r=105+26*math.sin(5*t/12)+18*math.sin(17*t/12)
        pts.append((170+r*math.cos(t),170+.79*r*math.sin(t)))
    d.line(pts,fill="#243c34",width=1)
    return im
def terrain():
    im,d=blank();pix=im.load()
    def z(x,y):
        return sum(a*math.exp(-((x-cx)**2+(y-cy)**2)/s) for a,cx,cy,s in [(1.3,.22,.32,.027),(.91,.72,.58,.031),(.6,.52,.20,.04),(.5,.16,.8,.024)])+.08*math.sin(30*x+10*y)*math.cos(21*y)
    for y in range(N):
        for x in range(N):
            u,v=x/N,y/N;h=z(u,v);dx=(z(u+.004,v)-z(u-.004,v))*20;dy=(z(u,v+.004)-z(u,v-.004))*20
            light=max(.35,min(1.25,.91+(-dx+dy)*.8))
            base=(113+int(80*h),154+int(45*h),121+int(60*h))
            if h<.04:base=(90,151,162)
            pix[x,y]=tuple(max(0,min(255,int(c*light))) for c in base)
    # sparse contour overlays and a tiny cartographic scale with no text.
    d=ImageDraw.Draw(im)
    for y in range(1,N-1):
        for x in range(1,N-1):
            h=z(x/N,y/N)
            if int(h*15)!=int(z((x+1)/N,y/N)*15):pix[x,y]=tuple(int(c*.76) for c in pix[x,y])
    d.rectangle((18,315,88,320),fill="#2e3934");d.rectangle((53,315,88,320),fill="#efead8",outline="#2e3934")
    return im
def emboss():
    im,d=blank("#efe8d8")
    mask=Image.new("L",(N,N),0);m=ImageDraw.Draw(mask)
    m.rounded_rectangle((40,36,300,304),radius=4,outline=255,width=4)
    m.ellipse((83,75,257,248),outline=255,width=5)
    for i in range(13):
        m.arc((89+i*4,83+i*4,252-i*4,241-i*4),20,160,fill=210,width=2)
    m.line([(170,94),(170,225)],fill=240,width=5);m.line([(129,137),(211,137)],fill=240,width=5)
    soft=mask.filter(ImageFilter.GaussianBlur(1.2));px=im.load();a=soft.load()
    rng=random.Random(232)
    for y in range(2,N-2):
        for x in range(2,N-2):
            g=(int(a[x-1,y-1])-int(a[x+1,y+1]))*.24+rng.randrange(-3,4)
            px[x,y]=tuple(max(0,min(255,int(c+g))) for c in (239,232,216))
    return im
def animation(cutout=False,silhouette=False,charcoal=False):
    im,d=blank("#e9e0c9" if charcoal else "#f1e9d9")
    for i in range(3):
        l=8+112*i;r=l+100
        d.rectangle((l,30,r,310),fill="#ebe5d5" if charcoal else "#d6e2d5",outline="#635b4f",width=1)
        d.ellipse((l+12,50,l+48,86),fill="#d8ad68")
        d.polygon([(l,181),(l+31,132),(l+61,180),(r,140),(r,310),(l,310)],fill="#b5b7a4" if charcoal else "#8b9a74")
        x=l+39+i*5;y=137
        ink="#30302e" if silhouette or charcoal else "#69503e"
        robe="#272823" if silhouette else ("#77736b" if charcoal else "#b75c3c")
        d.ellipse((x-11,y-24,x+11,y-2),fill=ink)
        d.polygon([(x-10,y),(x+11,y),(x+24,y+79),(x-24,y+79)],fill=robe)
        d.line((x+8,y+15,x+25,y+28+i*4),fill=ink,width=5)
        d.line((x+25,y+5,x+25,y+101),fill=ink,width=2)
        for k in range(2):
            xx=l+22+40*k;yy=251+8*k
            d.ellipse((xx-14,yy-7,xx+12,yy+7),fill="#33332e" if silhouette else "#fffdf4")
            d.ellipse((xx+8,yy-9,xx+18,yy),fill=ink)
        if cutout:
            d.ellipse((x+6,y+14,x+10,y+18),fill="#ddbd7d")
        if charcoal:
            rng=random.Random(281+i)
            for k in range(160):
                xx=rng.randrange(l+5,r-5);yy=rng.randrange(85,300)
                d.line((xx,yy,xx+rng.randrange(-5,6),yy+3),fill="#928d80",width=1)
    return im
def graphite():
    im,d=blank("#eee8df");rng=random.Random(221)
    for y in range(25,315):
        for x in range(25,315):
            xx=(x-167)/100;yy=(y-173)/110
            val=max(0,1-abs(xx*xx+yy*yy-.8))*math.exp(-((xx+.3)**2+(yy-.3)**2)/1.3)
            if rng.random()<val*.8:
                q=int(100+110*(1-val)+rng.random()*25);d.point((x,y),fill=(q,q,q))
    d.arc((78,61,257,271),35,240,fill="#5e5a55",width=2)
    return im
def purism():
    im,d=blank("#eee8db")
    d.rectangle((26,244,314,292),fill="#bd9778")
    d.ellipse((36,79,168,275),fill="#ddc7a3",outline="#4c4b40",width=3)
    d.rectangle((82,43,120,124),fill="#ddc7a3",outline="#4c4b40",width=3)
    d.rounded_rectangle((160,85,237,266),radius=20,fill="#778f8c",outline="#4c4b40",width=3)
    d.rectangle((182,45,216,105),fill="#778f8c",outline="#4c4b40",width=3)
    d.ellipse((207,190,306,275),fill="#ac5841",outline="#4c4b40",width=3)
    d.rectangle((245,70,263,230),fill="#ac5841",outline="#4c4b40",width=3)
    return im
def paperrelief():
    im,d=blank("#dcd6c5")
    for j in range(9):
        x=24+j*10;y=35+j*15
        coords=[(x,y+145),(x+43,y+68),(x+87,y+115),(x+124,y+25),(N-x,y+145),(N-x,N-26),(x,N-26)]
        d.polygon([(a+2,b+4) for a,b in coords],fill="#9f9b8c")
        c=236-j*5;d.polygon(coords,fill=(c,c-2,c-8))
    return im
procedural={
"097":lambda:animation(cutout=True),
"109":plotter,
"190":animation,
"193":paperrelief,
"199":flow,
"221":graphite,
"232":emboss,
"251":purism,
"258":terrain,
"281":lambda:animation(charcoal=True),
"285":lambda:animation(silhouette=True),
"291":lambda:flow(ribbon=True),
}
for sid,fn in procedural.items():
    try:
        a={"type":"technique","author":"Gospel Illustration Atlas · "+byid[sid]["name_en"],"rights":"Original programmatic technique study; digital illustration, not a physical artwork","image":encode(fn()),"provider":"atlas-technique"}
        install(sid,a,"technique_study")
    except Exception as ex:errors[sid]=repr(ex)
# Clear definite wrong images if a replacement failed. Uncertain metadata is flagged, not silently judged.
confirmed=set(curated)|{"097","101","109","193","221","251","281","285","291","066"}
# 42 is quality improvement, not necessarily wrong; 308 was empty rather than wrong.
confirmed-={"042","308"}
old_confirmed={"173","174","243","244","245"}
confirmed |=old_confirmed
for sid in confirmed:
    if sid in old_confirmed or sid in changed:continue
    st=byid[sid];st.pop("assets",None);st.pop("preview_data",None);st["visual_status"]="pending"
suspect={
"014":"doodle listing appears promotional", "035":"workshop photograph; verify actual screenprint",
"038":"rubber stamp advertisement rather than illustration", "044":"unclear photograph or artwork",
"045":"gallery photograph; inspect artwork crop", "054":"stairway rather than graphic illustration",
"056":"uncertain constructivist composition", "058":"source title Accident; inspect image",
"059":"digital reinterpretation; inspect visual language", "061":"street event photo; inspect painting",
"074":"paint-your-own-horse reference", "077":"performance photograph; inspect puppet visibility",
"081":"mural exposed structure; inspect image", "083":"mosaic rather than painted panel",
"093":"tilt-shift illusion, not physical diorama", "098":"game-derived visual; inspect style",
"102":"woodcut graphic novel rather than picture book", "112":"infographic; inspect isometry",
"119":"uncertain medium", "130":"chalk pavement rather than smudging",
"138":"uncertain actual collograph", "139":"stamp rather than blind relief",
"148":"tenebrism title only", "150":"modern history painting; inspect academic style",
"158":"glazing title ambiguous", "159":"exhibition view rather than artwork",
"165":"literature and press title", "166":"museum photo; inspect work",
"172":"exhibition photo; inspect actual art", "183":"flower painting, not animated background",
"184":"gouache landscape, not animation production art",
"185":"animation GIF; inspect actual style", "186":"performance photo; inspect puppet",
"191":"travel photo; inspect fabric puppet", "196":"environment title ambiguous",
"212":"texture title does not confirm salt technique", "214":"watercolor title only",
"216":"tempera medium present but hatching not established", "222":"stipple engraving rather than pen drawing",
"225":"postage stamp; intaglio technique not established", "230":"skateboard cover; inspect wood rubbing",
"233":"postcard; collotype medium not established", "240":"architectural drawing; inspect contour",
"247":"title only", "249":"uncertain metaphysical painting", "252":"Vorticism title only",
"253":"automatic writing rather than drawing", "255":"land-use map, not necessarily land art diagram",
"270":"postage stamp reproduction; prefer artwork", "275":"digital filter sample; inspect actual brocade",
"282":"possible animator interview/portrait rather than animation still", "284":"manuscript depiction of theater; inspect",
"289":"ink splatter texture rather than animated still", "292":"contour map rather than hatching",
"297":"grid diagram rather than finished illustration", "298":"dissolve noise rather than domain warping",
"299":"triangulation diagram rather than hatching", "300":"woven pattern image; inspect procedural quality",
"301":"basilica photograph; inspect mosaic detail", "318":"children's tape art; inspect work"
}
# 318-item source audit. This is a metadata review, NOT a claim of full visual inspection.
inventory=[]
for st in styles:
    sid=st["id"];a=next(iter(st.get("assets",[])),{})
    state="replaced" if sid in changed else ("previously_corrected" if sid in old_confirmed else ("needs_visual_review" if sid in suspect else ("missing" if not valid(current(st)) else "retained_unreviewed_visually")))
    inventory.append({"id":sid,"name":st["name_en"],"category":st["category"],"image_present":valid(current(st)),"state":state,"reason":suspect.get(sid),"asset_type":a.get("type"),"provider":a.get("provider"),"author":a.get("author"),"url":a.get("url"),"sha256":hashlib.sha256(current(st).encode()).hexdigest()})
unresolved=[{"id":s["id"],"name":s["name_en"]} for s in styles if not valid(current(s))]
report={"total":318,"with_local_thumbnail":318-len(unresolved),"missing":len(unresolved),"added":sum(1 for sid in changed if not valid(current(oldby[sid]))),"added_ids":[sid for sid in changed if not valid(current(oldby[sid]))],"unresolved":unresolved}
quality={"total":318,"baseline":baseline,"confirmed_wrong_ids":sorted(confirmed),"corrected_ids":sorted(set(changed)&confirmed|old_confirmed),"not_corrected":sorted(confirmed-set(changed)-old_confirmed),"replacements":changed,"errors":errors,"suspects":[{"id":i,"reason":v} for i,v in suspect.items() if i not in changed],"inventory":inventory,"visual_review_complete":False}
data["reference_thumbnail_summary"]=report
data["version"]="026"
out=source[:start]+json.dumps(data,ensure_ascii=False,separators=(",",":"))+source[start+end:]
out=out.replace("VOL. 014","VOL. 026",1)
out=out.replace("對照圖版已評審 · 指令可複製 · 獨立樣圖尚未回存","風格對照已評審 · 指令可複製")
out=out.replace("圖版尚未回存，單獨提示詞尚未完成生成驗證。","獨立提示詞生成驗證尚未完成。")
p.write_text(out,encoding="utf-8")
p.with_name("reference-thumbnail-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
p.with_name("thumbnail-quality-audit.json").write_text(json.dumps(quality,ensure_ascii=False,indent=2),encoding="utf-8")
print("QUALITY_REPLACEMENTS",json.dumps({k:v["kind"] for k,v in changed.items()},ensure_ascii=False),flush=True)
print("QUALITY_ERRORS",json.dumps(errors,ensure_ascii=False),flush=True)
print("QUALITY_SUSPECTS",json.dumps(quality["suspects"],ensure_ascii=False),flush=True)
print("ACTUAL_COVERAGE",json.dumps(report,ensure_ascii=False),flush=True)
