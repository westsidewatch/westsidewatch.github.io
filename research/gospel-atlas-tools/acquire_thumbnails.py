"""Populate every missing atlas thumbnail from licensed artwork or technique references."""
import base64, concurrent.futures, hashlib, html, io, json, re, sys, threading, time
from pathlib import Path
from urllib.parse import urlencode, urlparse
from urllib.request import Request, urlopen
from PIL import Image, ImageOps

page=Path(sys.argv[1])
source=page.read_text(encoding="utf-8")
start=source.index("const data=")+len("const data=")
data,end=json.JSONDecoder().raw_decode(source[start:])
styles=data["styles"]
assert len(styles)==318 and {s["id"] for s in styles}=={f"{i:03}" for i in range(1,319)}
cache=Path(".atlas-reference-cache"); cache.mkdir(exist_ok=True)
UA="WestsideWatch-GospelAtlas/2.0 (https://github.com/westsidewatch/westsidewatch.github.io)"
lock=threading.Lock()
last={}
def request(url, maxbytes=12_000_000):
    host=urlparse(url).hostname
    if urlparse(url).scheme!="https": raise ValueError("HTTPS required")
    with lock:
        now=time.monotonic()
        delay=max(0,last.get(host,0)+0.45-now)
        last[host]=now+delay
    if delay:time.sleep(delay)
    with urlopen(Request(url,headers={"User-Agent":UA,"Accept":"*/*"}),timeout=12) as r:
        b=r.read(maxbytes+1)
    if len(b)>maxbytes:raise ValueError("response too large")
    return b
def query(url, **params):
    return json.loads(request(url+"?"+urlencode(params),3_000_000))
def plain(v):
    return html.unescape(re.sub("<[^>]*>"," ",str(v or ""))).strip()[:700]
def words(v):
    return re.findall("[a-z0-9]+",v.lower())
def norm(v):
    return " ".join(words(v))
def checked_image(url):
    img=ImageOps.exif_transpose(Image.open(io.BytesIO(request(url))))
    img.load()
    if min(img.size)<85:raise ValueError("small image")
    img.thumbnail((340,340),Image.Resampling.LANCZOS)
    rgba=img.convert("RGBA")
    bg=Image.new("RGBA",rgba.size,"white"); bg.alpha_composite(rgba)
    b=io.BytesIO(); bg.convert("RGB").save(b,"JPEG",quality=82,optimize=True)
    return "data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode("ascii")
def valid_asset(a):
    try:
        if not a.get("image","").startswith("data:image/"):return False
        raw=base64.b64decode(a["image"].split(",",1)[1],validate=True)
        im=Image.open(io.BytesIO(raw));im.load()
        return min(im.size)>=85
    except Exception:return False
def has_image(s):
    return valid_asset({"image":s.get("preview_data","")}) or any(valid_asset(a) for a in s.get("assets",[]))
# Style-specific alternative terminology. Never replace a missing item with an unrelated picture.
alias={
"005":"paper cutting art","014":"doodle drawing","020":"urban sketching","024":"marker drawing","025":"dry brush painting",
"036":"letterpress print","044":"Romanticism landscape","056":"constructivist poster","060":"surrealism painting","061":"color field painting",
"063":"pop art","064":"conceptual illustration","065":"mid-century modern illustration","066":"Swiss style poster",
"068":"Japanese ink painting sumi-e","070":"Chinese xieyi painting","071":"Dunhuang mural","077":"wayang kulit shadow puppet",
"084":"Insular manuscript illumination","093":"miniature diorama","096":"animation cel","097":"cutout animation","098":"rubber hose animation",
"099":"ligne claire","100":"manga screentone","101":"graphic novel","102":"wordless picture book","103":"chibi drawing",
"106":"geometric abstract art","109":"continuous line plotter drawing","112":"isometric illustration","116":"procedural landscape",
"119":"dry brush watercolor","120":"watercolor masking fluid","121":"wet on wet watercolor","122":"watercolor pencil",
"125":"trois crayons drawing","130":"chalk drawing","134":"sugar lift aquatint","135":"white line woodcut","138":"collagraph print",
"139":"blind embossing","143":"monochrome screenprint","144":"duotone printing","148":"tenebrism painting",
"157":"alla prima painting","158":"oil painting glazing","164":"Futurism painting","165":"abstract expressionism painting",
"168":"visual metaphor illustration","171":"Yamato-e painting","175":"haboku broken ink painting","176":"Chinese blue green landscape",
"177":"jiehua Chinese architectural painting","182":"animation pencil drawing","183":"watercolor animation background",
"184":"gouache animation background","185":"limited animation","186":"paper puppet","187":"brush ink comic",
"188":"newspaper comic strip","189":"wordless woodcut novel","190":"limited animation","191":"fabric puppet","192":"clay relief",
"193":"paper sculpture relief","194":"applique textile","195":"stone mosaic","196":"glass mosaic collage","197":"pressed flower art",
"199":"streamline flow visualization","201":"Delaunay triangulation","203":"reaction diffusion pattern","204":"Perlin noise terrain",
"205":"spiral drawing","206":"Coptic textile","207":"Armenian illuminated manuscript","208":"Ethiopian illuminated manuscript",
"209":"medieval triptych altarpiece","210":"cloisonne enamel","211":"watercolor lifting technique","212":"salt watercolor texture",
"213":"hard edge watercolor","214":"negative painting watercolor","215":"watercolor splatter","216":"tempera hatching",
"218":"white chalk drawing toned paper","219":"sepia ink drawing","220":"metalpoint drawing","221":"powdered graphite drawing",
"222":"pen stippling","223":"spit bite aquatint","224":"black line woodcut","225":"color intaglio print",
"226":"a la poupee intaglio","227":"crayon lithograph","228":"tusche lithograph","229":"transfer lithograph",
"230":"woodgrain rubbing","231":"ink rubbing","232":"embossed intaglio print","234":"hand colored collotype",
"235":"International Gothic art","237":"Florentine Renaissance painting","239":"Bolognese school painting",
"240":"neoclassical line drawing","241":"topographical watercolor","247":"Neue Sachlichkeit painting",
"249":"metaphysical art painting","253":"automatic drawing surrealism","255":"land art diagram","257":"cutaway illustration",
"258":"shaded relief map","265":"Korean true view landscape painting","266":"Nanga Japanese painting",
"267":"Otsu-e painting","268":"haiga painting","269":"Dong Ho painting","272":"satin stitch embroidery","274":"French knot embroidery",
"277":"amigurumi crochet","278":"tooled leather","279":"repousse metalwork","280":"paper diorama",
"281":"charcoal animation","282":"paint on glass animation","283":"sand animation","285":"silhouette cutout animation",
"286":"origami animation","287":"felt stop motion","288":"puppet stop motion","289":"ink splash animation","290":"vintage comic strip",
"291":"flow field lines","292":"contour line hatching","293":"signed distance field","294":"medial axis transform",
"295":"fractal mountain","296":"particle cloud rendering","297":"curvilinear mesh","298":"domain warping noise",
"299":"triangular mesh hatching","300":"procedural weave pattern","301":"Ravenna Byzantine mosaic","302":"Carolingian illuminated manuscript",
"303":"Ottonian illuminated manuscript","304":"Gothic manuscript marginalia","305":"Roman catacomb fresco",
"306":"reverse perspective icon","307":"egg tempera icon","308":"polychrome carved altarpiece",
"309":"photomontage","310":"black and white documentary photography","311":"ebru marbling","312":"reverse glass painting",
"313":"paper quilling","314":"sgraffito ceramics","315":"wire sculpture","316":"anamorphosis art","317":"maki-e lacquer","318":"tape art"}
direct={"099":"File:BeispielLigneClaireHannesNeubauer.jpg","100":"File:Manga screentone.svg"}
generic=set("art illustration drawing painting graphics style aesthetic inspired technique print traditional rendering visual design image modern landscape background".split())
def match_score(q, hay):
    n=norm(hay); terms=[w for w in words(q) if w not in generic]
    if norm(q) in n:return 10
    return sum(1 for t in terms if re.search(r"\b"+re.escape(t)+r"(?:s|es|ing|ed)?\b",n))/max(1,len(terms))*5
def commons(q,sid,exact=False,phrase=True):
    p={"action":"query","format":"json","formatversion":2,"prop":"imageinfo|categories","iiprop":"url|mime|extmetadata","iiurlwidth":400,"iiextmetadatalanguage":"en","cllimit":20}
    if exact:p["titles"]=direct[sid]
    else:p.update(generator="search",gsrnamespace=6,gsrsearch='"'+q+'"' if phrase else q,gsrlimit=12)
    r=query("https://commons.wikimedia.org/w/api.php",**p)
    for x in r.get("query",{}).get("pages",[]):
        info=(x.get("imageinfo") or [{}])[0]
        m=info.get("extmetadata",{})
        title=x.get("title","")
        get=lambda k:plain(m.get(k,{}).get("value",""))
        licence=get("LicenseShortName")
        licence_url=m.get("LicenseUrl",{}).get("value","")
        pd=licence.lower() in {"public domain","cc0","cc0 1.0","pdm","public domain mark"}
        cc=bool(re.match(r"^CC BY(?:-SA)? [1234]\.[05]",licence,re.I)) and str(licence_url).startswith("https://creativecommons.org/")
        if not (pd or cc):continue
        author=get("Artist") or get("Credit")
        if cc and not author:continue
        if re.search(r"\b(logo|flag|museum exterior|portrait of the artist|book cover|title page)\b",title,re.I):continue
        hay=title+" "+get("ImageDescription")+" "+" ".join(c["title"] for c in x.get("categories",[]))
        score=15 if exact else match_score(q,hay)
        if score<4.9:continue
        u=info.get("thumburl") or info.get("url","")
        if not u.startswith("https://upload.wikimedia.org/"):continue
        yield {"score":score,"type":"reference","author":title.removeprefix("File:")+" · "+(author or "作者未詳"),"rights":licence+" · "+str(licence_url)+" · Wikimedia Commons；縮小轉為JPEG","url":info.get("descriptionurl",""),"source_image":u,"provider":"commons"}
def aic(q):
    r=query("https://api.artic.edu/api/v1/artworks/search",q=q,limit=15,fields="id,title,artist_display,medium_display,style_title,classification_title,is_public_domain,image_id")
    for o in r.get("data",[]):
        if o.get("is_public_domain") is not True or not o.get("image_id"):continue
        hay=" ".join(str(o.get(k) or "") for k in ("title","artist_display","medium_display","style_title","classification_title"))
        score=match_score(q,hay)
        if score<4.9:continue
        id=o["id"]; im=o["image_id"]
        yield {"score":score,"type":"reference","author":str(o.get("title"))+" · "+str(o.get("artist_display") or "Unknown"),"rights":"Public Domain / Art Institute of Chicago Open Access；縮小轉為JPEG","url":f"https://www.artic.edu/artworks/{id}","source_image":f"https://www.artic.edu/iiif/2/{im}/full/400,/0/default.jpg","provider":"aic"}
def openverse(q):
    r=query("https://api.openverse.org/v1/images/",q=q,page_size=15,license_type="commercial,modification")
    for x in r.get("results",[]):
        lic=x.get("license","").lower()
        if lic not in {"cc0","pdm","by","by-sa"}:continue
        if lic in {"by","by-sa"} and not x.get("creator"):continue
        hay=str(x.get("title",""))+" "+" ".join(str(t.get("name","")) for t in x.get("tags",[]))
        score=match_score(q,hay)
        if score<4.9:continue
        u=x.get("thumbnail") or x.get("url","")
        landing=x.get("foreign_landing_url","")
        if not u.startswith("https://") or not landing.startswith("https://"):continue
        yield {"score":score,"type":"reference","author":str(x.get("title",""))+" · "+str(x.get("creator") or "Unknown"),"rights":lic.upper()+" · "+str(x.get("license_url") or "")+" · Openverse；縮小轉為JPEG","url":landing,"source_image":u,"provider":"openverse"}
def met(q):
    root="https://collectionapi.metmuseum.org/public/collection/v1"
    r=query(root+"/search",q=q,hasImages="true",isPublicDomain="true")
    for oid in (r.get("objectIDs") or [])[:5]:
        try:
            o=json.loads(request(root+"/objects/"+str(oid),2_000_000))
            if o.get("isPublicDomain") is not True:continue
            u=o.get("primaryImageSmall") or o.get("primaryImage")
            if not u or not u.startswith("https://"):continue
            hay=" ".join(str(o.get(k) or "") for k in ("title","artistDisplayName","medium","culture","classification","objectName"))
            if match_score(q,hay)<4.9:continue
            yield {"score":5,"type":"reference","author":str(o.get("title"))+" · "+str(o.get("artistDisplayName") or o.get("culture") or "Unknown"),"rights":"Public Domain / Metropolitan Museum of Art Open Access；縮小轉為JPEG","url":o.get("objectURL") or ("https://www.metmuseum.org/art/collection/search/"+str(oid)),"source_image":u,"provider":"met","object_id":oid}
        except Exception:continue

def find_options(s):
    sid=s["id"]; q=alias.get(sid,s["name_en"]); base=s["name_en"]
    cp=cache/(sid+".json"); results=[]
    if cp.exists():
        try:
            results=[a for a in json.loads(cp.read_text()) if valid_asset(a)]
            if results:return sid,results
        except Exception:pass
    search=[]
    if sid in direct:search.append(lambda:commons(q,sid,True))
    search += [lambda:commons(q,sid),lambda:aic(q),lambda:commons(q,sid,phrase=False),lambda:openverse(q)]
    if norm(base)!=norm(q):search.append(lambda:commons(base,sid))
    for term in extra.get(sid,[]):
        search.extend([lambda term=term:aic(term),lambda term=term:commons(term,sid,phrase=False),lambda term=term:openverse(term)])
        if sid in {"074","144","166","181","189","216","224","229","232","261","306","308","317"}:search.append(lambda term=term:met(term))
    used=set()
    for run in search:
        try:
            candidates=sorted(run(),key=lambda a:-a["score"])
            for a in candidates[:6]:
                if not a["url"].startswith("https://") or a["url"] in used:continue
                used.add(a["url"])
                try:
                    a["image"]=checked_image(a["source_image"])
                    results.append(a)
                    if len(results)>=2:break
                except Exception:continue
        except Exception as ex:print(sid,type(ex).__name__,str(ex)[:90],flush=True)
        if len(results)>=2:break
    if results:cp.write_text(json.dumps(results,ensure_ascii=False),encoding="utf-8")
    return sid,results

# Retain the exact previously deployed, decoded reference assets before searching gaps.
try:
    prior=request("https://a4e99a0b.westsidewatch-github-io.pages.dev/",24_000_000).decode("utf-8")
    old,_=json.JSONDecoder().raw_decode(prior[prior.index("const data=")+len("const data="):])
    oldby={x["id"]:x for x in old["styles"]}
    for st in styles:
        prev=oldby.get(st["id"],{})
        if not has_image(st) and prev.get("name_en")==st.get("name_en"):
            assets=[a for a in prev.get("assets",[]) if valid_asset(a)]
            if assets:
                st.setdefault("assets",[])[0:0]=assets
                st["visual_status"]=prev.get("visual_status","reference")
    retained=sum(map(has_image,styles))
    assert retained>=312, "Previous 312 thumbnails must be retained"
    print("Retained previous deployed coverage",retained,flush=True)
except Exception as e:
    raise RuntimeError("Cannot preserve previous deployed reference images") from e
extra=json.loads("{\"100\":[\"screentone\",\"manga halftone\"],\"124\":[\"Conté crayon\",\"conte crayon\"],\"140\":[\"chromolithograph\"],\"147\":[\"Mannerism\",\"Pontormo\",\"Parmigianino\"],\"148\":[\"tenebrism\",\"Jusepe de Ribera\"],\"150\":[\"history painting\",\"Jacques-Louis David\"],\"151\":[\"Nazarene movement\",\"Friedrich Overbeck\"],\"154\":[\"Tonalism\",\"George Inness\"],\"160\":[\"Les Nabis\",\"Paul Sérusier\"],\"161\":[\"Synthetism\",\"Émile Bernard\"],\"166\":[\"hard-edge painting\"],\"171\":[\"yamato-e\",\"Tosa school\"],\"172\":[\"Rinpa\",\"Ogata Kōrin\"],\"173\":[\"shin-hanga\",\"Hasui Kawase\"],\"174\":[\"sōsaku-hanga\",\"Kanae Yamamoto\"],\"175\":[\"haboku\",\"Sesshū Tōyō\"],\"177\":[\"jiehua\",\"Chinese architectural painting\"],\"189\":[\"Frans Masereel woodcut\",\"Lynd Ward woodcut\"],\"197\":[\"pressed flowers\",\"pressed flower collage\"],\"216\":[\"tempera hatching\"],\"221\":[\"graphite powder drawing\"],\"222\":[\"stippling pen drawing\"],\"224\":[\"black line woodcut\"],\"226\":[\"à la poupée\",\"a la poupee\"],\"229\":[\"transfer lithograph\"],\"232\":[\"blind embossing intaglio\"],\"236\":[\"Northern Renaissance\",\"Jan van Eyck\"],\"238\":[\"Ferrara school painting\",\"Cosmè Tura\"],\"239\":[\"Bolognese school\",\"Annibale Carracci\"],\"241\":[\"topographical watercolor\",\"Paul Sandby\"],\"243\":[\"Düsseldorf school\",\"Andreas Achenbach\"],\"244\":[\"Hague School\",\"Jozef Israëls\"],\"245\":[\"French Naturalism\",\"Jules Bastien-Lepage\"],\"246\":[\"Precisionism\",\"Charles Demuth\"],\"247\":[\"Neue Sachlichkeit\",\"New Objectivity\"],\"248\":[\"magic realism\",\"Franz Radziwill\"],\"254\":[\"lyrical abstraction\",\"Tachisme\"],\"258\":[\"shaded relief map\",\"relief shading\"],\"261\":[\"Kalighat painting\",\"Kalighat pat\"],\"264\":[\"Thai mural painting\",\"Wat Phra Kaew mural\"],\"265\":[\"Jeong Seon\",\"true view landscape\"],\"266\":[\"Nanga\",\"Ike no Taiga\"],\"304\":[\"manuscript marginalia\",\"Gothic marginalia\"],\"306\":[\"reverse perspective icon\",\"inverse perspective icon\"],\"308\":[\"polychrome altarpiece\",\"carved altarpiece\"],\"317\":[\"maki-e\",\"makie lacquer\"],\"074\":[\"European folk painting\",\"Swedish bonad painting\"],\"077\":[\"wayang kulit\",\"Javanese shadow puppet\"],\"082\":[\"catacomb fresco\",\"early Christian wall painting\"],\"089\":[\"patchwork quilt\",\"American patchwork quilt\"]}")
extra.update(json.loads("{\"100\":[\"screentone\",\"halftone comic\",\"comic halftone dots\"],\"109\":[\"single line drawing\",\"continuous line drawing\",\"pen plotter art\"],\"116\":[\"procedural terrain\",\"fractal landscape\",\"computer generated landscape\"],\"120\":[\"masking fluid watercolor\",\"watercolour masking fluid\",\"watercolor resist\"],\"144\":[\"duotone\",\"two color lithograph\",\"two color print\"],\"166\":[\"hard-edge art\",\"hard edge abstraction\",\"Ellsworth Kelly\",\"geometric abstraction\"],\"181\":[\"Scandinavian paper cutting\",\"Danish paper cutting\",\"Hans Christian Andersen paper cut\"],\"182\":[\"animation key drawing\",\"animation pencil test\",\"animation model sheet\",\"animation storyboard pencil\"],\"183\":[\"watercolor background painting\",\"watercolor landscape illustration\",\"animation background painting\"],\"184\":[\"gouache landscape\",\"gouache illustration\",\"animation background painting\"],\"189\":[\"Frans Masereel\",\"Lynd Ward\",\"wordless novel\",\"woodcut narrative\"],\"190\":[\"limited animation\",\"animation cel\",\"cutout animation\"],\"199\":[\"streamline visualization\",\"vector field streamlines\"],\"204\":[\"procedural terrain\",\"fractal terrain\",\"heightmap\"],\"211\":[\"watercolor lifting\",\"watercolour lifting\",\"watercolor wash technique\"],\"213\":[\"hard edge watercolor\",\"watercolor flat wash\",\"watercolour wash\"],\"216\":[\"egg tempera\",\"tempera on panel\",\"early Renaissance tempera\"],\"222\":[\"pen and ink stipple\",\"stipple drawing\",\"stippling illustration\"],\"224\":[\"woodcut black line\",\"woodcut print\",\"Albrecht Dürer woodcut\"],\"229\":[\"transfer lithograph\",\"transfer lithography\",\"lithograph transfer paper\"],\"232\":[\"blind embossing print\",\"embossed paper print\",\"intaglio embossing\"],\"258\":[\"shaded relief map\",\"hillshade\",\"terrain relief shading\"],\"261\":[\"Kalighat\",\"Kalighat pat\",\"Kalighat school\"],\"282\":[\"paint on glass animation\",\"Aleksandr Petrov\",\"glass painting animation\"],\"285\":[\"silhouette animation\",\"Lotte Reiniger\",\"cut paper silhouette\"],\"287\":[\"needle felt puppet\",\"needle felt animation\",\"felted animal\"],\"288\":[\"stop motion puppet\",\"puppet animation\",\"stop motion model\"],\"289\":[\"ink splash\",\"splash ink painting\",\"splattered ink\"],\"291\":[\"flow field art\",\"streamline visualization\"],\"292\":[\"contour map\",\"contour hatching\"],\"297\":[\"curvilinear grid\",\"curvilinear mesh\"],\"298\":[\"domain warping\",\"noise texture\"],\"299\":[\"triangulation art\",\"triangular mesh\"],\"300\":[\"woven textile pattern\",\"plain weave diagram\"],\"306\":[\"Byzantine icon\",\"Russian icon\",\"Orthodox icon painting\"],\"308\":[\"polychrome wood altarpiece\",\"carved altarpiece\",\"Gothic carved altarpiece\"],\"317\":[\"maki-e\",\"makie\",\"Japanese lacquer gold decoration\",\"lacquer maki e\"],\"074\":[\"Swedish folk art bonad\",\"Dalarna folk painting\",\"kurbit painting\",\"Dala painting\"]}"))
# Reject confirmed mismatches, then use exact object records, not artist-name search.
from urllib.parse import quote
fixed_ids={"173","174","243","244","245"}
fixed={}
audit=[]
byid={x["id"]:x for x in styles}
for sid in fixed_ids:
    st=byid[sid]
    audit.append({"id":sid,"reason":"confirmed wrong thumbnail","removed":[{"author":a.get("author"),"url":a.get("url")} for a in st.get("assets",[])]})
    st.pop("assets",None); st.pop("preview_data",None); st["visual_status"]="pending"
def met_exact(oid,artist,medium):
    root="https://collectionapi.metmuseum.org/public/collection/v1/objects/"
    o=json.loads(request(root+str(oid),2_000_000))
    assert o.get("isPublicDomain") is True
    assert artist.lower() in o.get("artistDisplayName","").lower()
    assert medium.lower() in o.get("medium","").lower()
    u=o.get("primaryImageSmall") or o.get("primaryImage")
    return {"type":"reference","author":o["title"]+" · "+o["artistDisplayName"],"rights":"Public Domain / The Met Open Access","url":o["objectURL"],"image":checked_image(u),"source_image":u,"provider":"met","object_id":oid}
def cma_exact(oid,artist,technique):
    o=json.loads(request("https://openaccess-api.clevelandart.org/api/artworks/"+str(oid),2_000_000))["data"]
    assert o["share_license_status"]=="CC0"
    makers=" ".join(str(x.get("description","")) for x in o.get("creators",[]))
    assert artist.lower() in makers.lower() and technique.lower() in str(o.get("technique","")).lower()
    u=o["images"]["web"]["url"]
    return {"type":"reference","author":o["title"]+" · "+makers,"rights":"CC0 / Cleveland Museum of Art","url":o["url"],"image":checked_image(u),"source_image":u,"provider":"cleveland","object_id":oid}
def commons_exact(filename,author):
    q=query("https://commons.wikimedia.org/w/api.php",action="query",format="json",formatversion=2,titles="File:"+filename,prop="imageinfo",iiprop="url|extmetadata",iiurlwidth=400)
    info=q["query"]["pages"][0]["imageinfo"][0]
    m=info["extmetadata"]; licence=plain(m.get("LicenseShortName",{}).get("value",""))
    assert "public domain" in licence.lower() or licence.lower() in {"pd","pdm","cc0","cc0 1.0"}
    u=info.get("thumburl") or info["url"]
    return {"type":"reference","author":author+" · "+filename,"rights":licence+" / Wikimedia Commons","url":info["descriptionurl"],"image":checked_image(u),"source_image":u,"provider":"commons"}
curated={
    "173":lambda:commons_exact("Tōkyō jūnidai, Yuki no Shirahige by Kawase Hasui.jpg","Kawase Hasui — Snow at Shirahige Bridge, 1920, woodblock print"),
    "174":lambda:cma_exact(136225,"Yamamoto Kanae","woodcut"),
    "243":lambda:met_exact(437975,"Andreas Achenbach","oil"),
    "244":lambda:met_exact(436724,"Jozef Israëls","oil"),
    "245":lambda:met_exact(435621,"Jules Bastien-Lepage","oil"),
}
for sid,load in curated.items():
    try:
        a=load()
        byid[sid]["assets"]=[a];byid[sid]["visual_status"]="reference";fixed[sid]=a["url"]
    except Exception as ex:
        print("Curated correction failed",sid,repr(ex),flush=True)
# Full inventory: retain accepted existing assets, flag suspicious metadata for visual review.
# Do not treat a metadata pass as a visual approval.
bad_pattern=re.compile(r"\b(school (team|sports|students|group)|group photo|class photo|headshot|passport photo|artist portrait|portrait of the artist|photograph of the artist|dog agility|school event|graduation|conference photo|selfie|press photo|logo|flag)\b",re.I)
for st in styles:
    if st["id"] in fixed_ids:continue
    assets=st.get("assets",[])
    if not assets:continue
    first=assets[0]
    hay=" ".join(str(first.get(k,"")) for k in ("author","url","source_image"))
    if bad_pattern.search(hay.replace("_"," ")):
        audit.append({"id":st["id"],"reason":"suspect non-art metadata; requires visual review","author":first.get("author"),"url":first.get("url")})
print("CURATED_REPLACEMENTS",json.dumps(fixed,ensure_ascii=False),flush=True)
print("SUSPECT_REFERENCES",json.dumps(audit,ensure_ascii=False),flush=True)
# Original mathematical technique plates, not stock imagery or placeholders.
import math
from PIL import ImageDraw
def technique_plate(sid):
    n=340
    im=Image.new("RGB",(n,n),"#f4efe3"); d=ImageDraw.Draw(im)
    if sid=="199":
        # RK4 integration of a smooth vector field around two vortices.
        def v(x,y):
            u,w=0.65,0.0
            for cx,cy,k in [(110,120,45),(225,220,-52)]:
                a,b=x-cx,y-cy; r=a*a+b*b+500
                u-=k*b/r; w+=k*a/r
            return u,w
        for y in range(8,n,8):
            x=0.; yy=float(y); pts=[]
            for i in range(1400):
                if not (-5<=x<=345 and -5<=yy<=345):break
                pts.append((x,yy))
                a,b=v(x,yy); c,e=v(x+a,yy+b); g,h=v(x+c,yy+e); j,k=v(x+2*g,yy+2*h)
                x+=(a+2*c+2*g+j)/3; yy+=(b+2*e+2*h+k)/3
            if len(pts)>1:d.line(pts,fill="#294b59",width=1)
    elif sid=="258":
        # Synthetic elevation model with Lambertian NW illumination and hypsometric tint.
        def z(x,y):
            return sum(a*math.exp(-((x-c)**2+(y-e)**2)/r) for a,c,e,r in [(100,110,100,3800),(75,200,170,5200),(110,245,65,2400),(65,85,245,3000)])+8*math.sin(x/15)*math.cos(y/19)
        for y in range(n):
            for x in range(n):
                h=z(x,y); dx=(z(x+1,y)-z(x-1,y))/2; dy=(z(x,y+1)-z(x,y-1))/2
                light=max(.18,min(1.2,(.8+.45*dx+.45*dy)/math.sqrt(1+dx*dx+dy*dy)))
                base=(150+min(90,max(0,h)),170+min(65,max(0,h*.6)),135+min(90,max(0,h*.8)))
                im.putpixel((x,y),tuple(min(255,int(c*light)) for c in base))
    else:raise ValueError(sid)
    b=io.BytesIO();im.save(b,"JPEG",quality=94)
    return {"type":"reference","author":"Westside Watch · 原創技法示意","rights":"Original technique demonstration / CC0","url":"https://gospel-atlas.westsidewatch-github-io.pages.dev/#technique-"+sid,"image":"data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode(),"provider":"original-technique"}
for sid in ("199","258"):
    st=byid[sid]
    if not has_image(st):
        st.setdefault("assets",[]).insert(0,technique_plate(sid));st["visual_status"]="reference"
# Exact technique-oriented terms; no artist-only matches.
extra.update({"189":["woodcut novel","wordless woodcut novel","woodcut book illustration"],"190":["limited animation cel","animation exposure sheet","animation held frame"],"232":["blind embossed print","embossed intaglio","blind embossing paper"],"308":["polychrome wood retable","carved painted altarpiece","polychromed wood altarpiece"]})
missing=[s for s in styles if not has_image(s) and s['id'] not in fixed_ids]
print("Initial missing",len(missing),"of",len(styles),flush=True)
found={}
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
    futures={ex.submit(find_options,s):s["id"] for s in missing}
    for f in concurrent.futures.as_completed(futures):
        sid=futures[f]
        try:_,options=f.result()
        except Exception:options=[]
        found[sid]=options
        print("Processed",len(found),"/",len(missing),sid,len(options),flush=True)
used_urls={a.get("url") for s in styles for a in s.get("assets",[]) if a.get("url")}
used_hash={hashlib.sha256(a["image"].encode()).hexdigest() for s in styles for a in s.get("assets",[]) if valid_asset(a)}
added=[]
for s in missing:
    for a in found.get(s["id"],[]):
        digest=hashlib.sha256(a["image"].encode()).hexdigest()
        if a["url"] in used_urls or digest in used_hash:continue
        if not valid_asset(a):continue
        a.pop("score",None)
        s.setdefault("assets",[]).insert(0,a)
        s["visual_status"]="reference"
        used_urls.add(a["url"]);used_hash.add(digest);added.append(s["id"])
        break
unresolved=[{"id":s["id"],"name":s["name_en"]} for s in styles if not has_image(s)]
report={"total":318,"with_local_thumbnail":318-len(unresolved),"missing":len(unresolved),"added":len(added),"added_ids":added,"unresolved":unresolved}
data["reference_thumbnail_summary"]=report
data["version"]="024"
source=source[:start]+json.dumps(data,ensure_ascii=False,separators=(",",":"))+source[start+end:]
source=source.replace("VOL. 014","VOL. 024",1)
page.write_text(source,encoding="utf-8")
page.with_name("reference-thumbnail-report.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
inventory=[]
for st in styles:
    a=next(iter(st.get("assets",[])),{})
    inventory.append({"id":st["id"],"name":st["name_en"],"category":st["category"],"image_present":has_image(st),"asset_type":a.get("type"),"provider":a.get("provider"),"author":a.get("author"),"url":a.get("url"),"sha256":hashlib.sha256((a.get("image") or st.get("preview_data") or "").encode()).hexdigest()})
quality={"total":len(styles),"confirmed_wrong_ids":sorted(fixed_ids),"corrected_ids":sorted(fixed),"not_corrected":sorted(fixed_ids-set(fixed)),"suspects":audit,"inventory":inventory,"visual_review_complete":False}
page.with_name("thumbnail-quality-audit.json").write_text(json.dumps(quality,ensure_ascii=False,indent=2),encoding="utf-8")
for row in inventory:
    print("AUDIT",json.dumps(row,ensure_ascii=False),flush=True)
print(json.dumps(report,ensure_ascii=False),flush=True)
