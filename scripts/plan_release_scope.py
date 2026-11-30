#!/usr/bin/env python3
"""Plan incremental browser acceptance against the last verified public release."""
import json, os, pathlib, re, subprocess, sys, urllib.request
SUNDAY_DATA = "/data/church/current-sunday.json"
ALL = {"sunday", "church", "emmaus", "one", "olive", "dawn", "cinema", "fond"}
def scopes(path):
    p = path.lower().lstrip("/")
    # GLEAN has a dedicated staged and live byte-verification gate.
    if p.startswith("static/calligraphy/"):
        return set()
    if p.startswith(("docs/design/", "docs/research/")) or p in {"readme.md", "license", "license.md"}:
        return set()
    if p == ".github/workflows/one-matthew16-live-maps.yml":
        return set()
    # Explicit non-published producer evidence. These exact report paths are
    # outside Hugo mounts; publication data is classified separately below.
    if p in {
        "dore-core/memory/actions-probe-diagnostic.json",
        "dore-core/memory/sensory-claim-step-diagnostic.json",
        "dore-core/memory/sensory-heartbeat-diagnostic.json",
        "dore-core/memory/sensory-seed-diagnostic.json",
    }:
        return set()
    if p == "reports/shupian-browser-last-outcome.json":
        return {"cinema"}
    # Library discovery/selection data affects Dawn, not Church/Emmaus.
    if p.startswith("reports/dawn-library-"):
        return {"dawn"}
    if p.startswith("static/dawn-library/") and p.endswith(".json"):
        return {"dawn"}
    if p == "scripts/test_plan_release_scope.py":
        return set()
    if p.startswith("tests/") and p != "tests/incremental-release.cjs":
        return set()
    if p in {"static" + SUNDAY_DATA, "static/js/church-schedule-editor.js", "static/tools/church-schedule-editor.html"}:
        return {"sunday"}
    if p.startswith(("static/church/", "content/church/", "layouts/church/", "static/css/church-", "static/js/church-", "static/p2/church-tour", "static/js/p2-church-", "static/css/p2-church-", "static/experiments/church-scripture-", "static/experiments/assets/living-water-")):
        return {"church"}
    if p.startswith(("static/emmaus/", "content/emmaus/", "layouts/emmaus/", "static/css/emmaus-", "static/multiwrite/emmaus-", "static/fonts/os-emmaus/", "static/experiments/seven-realm-r124/r188-", "static/experiments/seven-realm-r124/r190-", "static/experiments/seven-realm-r124/r195-")):
        return {"emmaus"}
    if p.startswith(("static/one/", "one/")):
        return {"one", "emmaus"}
    if p.startswith(("static/olive/", "olive/", "layouts/olive/", "content/olive/", "static/js/olive-", "static/css/olive-")):
        return {"olive"}
    if p.startswith(("static/shupian/", "static/paradiso/", "content/cinema/", "layouts/cinema/")):
        return {"cinema"}
    if p.startswith(("fond/", "static/fond/", "static/multiwrite/books/", "docs/projects/watch-city-vol00/manuscripts/", "data/publishing/")):
        return {"fond"}
    if p.startswith(("static/first-look-editorial/bible",)):
        return {"emmaus"}
    if p.startswith(("static/first-look-editorial/church",)):
        return {"church"}
    # P2, shared design/runtime, unknown paths and build changes: fail conservative.
    return set(ALL)
def route_scopes(route):
    if route.startswith("/calligraphy/"): return set()
    if route in {SUNDAY_DATA, "/js/church-schedule-editor.js", "/tools/church-schedule-editor.html"}: return {"sunday"}
    if route == "/": return set(ALL)
    if route.startswith(("/church/", "/p2/church-tour", "/js/church-", "/js/p2-church-", "/css/church-", "/first-look-editorial/church")): return {"church"}
    if route.startswith(("/emmaus/", "/css/emmaus-", "/multiwrite/emmaus-", "/first-look-editorial/bible")): return {"emmaus"}
    if route.startswith("/one/"): return {"one", "emmaus"}
    if route.startswith("/olive/"): return {"olive"}
    if route.startswith("/shupian/"): return {"cinema"}
    if route.startswith("/fond/"): return {"fond"}
    return set(ALL)
def read_json(url, headers=None):
    with urllib.request.urlopen(urllib.request.Request(url,headers=headers or {}),timeout=12) as r:
        return json.load(r)
def plan(current):
    head=current["commit"]
    selected=set()
    changed=[]
    changed_routes=[]
    baseline=None
    reason="incremental"
    try:
        prior=read_json("https://westsidewatch.github.io/release-proof.json?scope="+head, {"Cache-Control":"no-cache","Accept":"application/json"})
        baseline=prior["commit"]
        if not re.fullmatch(r"[0-9a-f]{40}",baseline): raise ValueError("invalid live source")
        headers={"Accept":"application/vnd.github+json"}
        if os.environ.get("GH_TOKEN"): headers["Authorization"]="Bearer "+os.environ["GH_TOKEN"]
        repo=os.environ["GITHUB_REPOSITORY"]
        runs=read_json("https://api.github.com/repos/"+repo+"/actions/runs?head_sha="+baseline+"&status=success&per_page=100",headers)["workflow_runs"]
        if not any(r["name"]=="Deploy Westside Watch" and r["head_sha"]==baseline and r["conclusion"]=="success" for r in runs):
            raise ValueError("public revision has no completed successful release")
        if baseline != head:
            subprocess.run(["git","fetch","--no-tags","--depth=1","origin",baseline],check=True,timeout=45)
            raw=subprocess.check_output(["git","diff","--name-only","--no-renames","-z",baseline,head],timeout=25)
            changed=raw.decode("utf-8").strip("\0").split("\0") if raw else []
        for p in changed: selected.update(scopes(p))
        prev=prior["routes"]
        for route in sorted(prev.keys() | current["routes"].keys()):
            if prev.get(route)!=current["routes"].get(route):
                changed_routes.append(route)
                selected.update(route_scopes(route))
    except Exception as e:
        selected=set(ALL)
        reason="safe full fallback: "+str(e)
    return {"commit":head,"baseline":baseline,"reason":reason,"scopes":sorted(selected),"changed_paths":changed,"changed_routes":changed_routes,"sunday_sha256":current["routes"][SUNDAY_DATA]["sha256"]}
if __name__=="__main__":
    current=json.loads(pathlib.Path(sys.argv[1]).read_text())
    result=plan(current)
    pathlib.Path(sys.argv[2]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+"\n")
    print("RELEASE_SCOPE",result["reason"],",".join(result["scopes"]) or "fingerprint-only","paths",len(result["changed_paths"]),"routes",len(result["changed_routes"]))
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"],"a") as f: f.write("browser="+("true" if result["scopes"] else "false")+"\n")
