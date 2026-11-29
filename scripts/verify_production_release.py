#!/usr/bin/env python3
"""Validate staged routes and confirm their exact bytes on the canonical host.
The manifest is machine-readable evidence, not visible page copy."""
import argparse, concurrent.futures, hashlib, json, pathlib, time, urllib.request

ROUTES = {
    "/": "index.html",
    "/church/": "church/index.html",
    "/first-look-editorial/bible.html": "first-look-editorial/bible.html",
    "/first-look-editorial/church.html": "first-look-editorial/church.html",
    "/css/emmaus-release-os.css": "css/emmaus-release-os.css",
    "/css/church-folded-r223.css": "css/church-folded-r223.css",
    "/js/p2-church-ministry.js": "js/p2-church-ministry.js",
    "/church/visit/": "church/visit/index.html",
    "/p2/living-water.html": "p2/living-water.html",
    "/p2/church-tour.js": "p2/church-tour.js",
    "/experiments/p2-0104-olive-continuation.html": "experiments/p2-0104-olive-continuation.html",
    "/js/p2-0103-release.js": "js/p2-0103-release.js",
    "/css/p2-0103-release.css": "css/p2-0103-release.css",
    "/multiwrite/emmaus-verse-notes.js": "multiwrite/emmaus-verse-notes.js",
    "/emmaus/r195-mother-art.js": "emmaus/r195-mother-art.js",
    "/one/scripture-text/40.json": "one/scripture-text/40.json",
    "/church/forms/": "church/forms/index.html",
    "/p2/church-tour.html": "p2/church-tour.html",
    "/js/church-water-r225.js": "js/church-water-r225.js",
    "/emmaus/": "emmaus/index.html",
    "/emmaus/r190-canon-reader.js": "emmaus/r190-canon-reader.js",
    "/css/emmaus-mother-art-r195.css": "css/emmaus-mother-art-r195.css",
    "/one/scripture-text/42.json": "one/scripture-text/42.json",
    "/one/": "one/index.html",
    "/olive/": "olive/index.html",
    "/shupian/": "shupian/index.html",
    "/dawn-library/": "dawn-library/index.html",
    "/fond/": "fond/index.html",
    "/church/about/": "church/about/index.html",
    "/church/contact/": "church/contact/index.html",
    "/church/bible-study/": "church/bible-study/index.html",
    "/church/prayer-meeting/": "church/prayer-meeting/index.html",
    "/church/sunday-worship/": "church/sunday-worship/index.html",
    "/church/watch-prayer/": "church/watch-prayer/index.html",
    "/church/westside-nights/": "church/westside-nights/index.html",
    "/experiments/p2-0103-release.html": "experiments/p2-0103-release.html",
}
TOKENS = {
    "/church/": ["url=/church/visit/"],
    "/first-look-editorial/bible.html": ["url=/emmaus/"],
    "/first-look-editorial/church.html": ["url=/church/visit/"],
    "/church/visit/": ["folded-full", "church-water-r225.js?v=r234", "r234-release-20261129"],
    "/church/forms/": ["folded-full", "church-forms.js"],
    "/p2/church-tour.html": ["folded-full", "church-tour.js"],
    "/emmaus/": ["EMMAUS_CANON_READER", "r195-mother-art.js", "r190-canon-reader.js", "r210-release-20261129"],
    "/experiments/p2-0103-release.html": ["em-reader-open", "/emmaus/"],
    "/one/": ["cover-books", "one-app.js"],
}
def sha(b):
    return hashlib.sha256(b).hexdigest()
def stage(root, revision):
    result = {"commit": revision, "routes": {}}
    for route, file in ROUTES.items():
        p = root / file
        b = p.read_bytes()
        assert b, f"Empty production route {route}"
        for token in TOKENS.get(route, []):
            assert token.encode() in b, f"{route} lost {token}"
        if route.startswith("/church/") and route not in ("/church/", "/church/visit/", "/church/forms/"):
            assert b"/church/visit/" in b and b"folded-full" in b, f"Legacy route {route} not retired"
        result["routes"][route] = {"sha256": sha(b), "bytes": len(b)}
    (root / "release-proof.json").write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n")
    print("PRODUCTION_ARTIFACT_VERIFIED", revision, len(result["routes"]))
def get(base, path, revision):
    req = urllib.request.Request(base.rstrip("/") + path + "?release_verify=" + revision, headers={"Cache-Control":"no-cache", "Accept-Encoding":"identity", "User-Agent":"WestsideReleaseVerifier/1.0"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()
def live(manifest, base):
    expected = json.loads(manifest.read_text())
    revision = expected["commit"]
    def verify(item):
        route, spec = item
        try:
            return route, sha(get(base, route, revision)) == spec["sha256"]
        except Exception as e:
            print(route, str(e), flush=True)
            return route, False
    for attempt in range(12):
        try:
            published = json.loads(get(base, "/release-proof.json", revision))
            if published != expected:
                raise ValueError("Live manifest does not match the exact staged commit")
            with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
                failed = [route for route, ok in pool.map(verify, expected["routes"].items()) if not ok]
            if not failed:
                print("PRODUCTION_DOMAIN_VERIFIED", base, revision, len(expected["routes"]))
                return
            print("Routes not yet matching:", failed, flush=True)
        except Exception as e:
            print("Verification attempt", attempt+1, str(e), flush=True)
        time.sleep(15)
    raise SystemExit("Canonical production domain does not match staged release.")
if __name__ == "__main__":
    p = argparse.ArgumentParser()
    s = p.add_subparsers(dest="command", required=True)
    a = s.add_parser("stage")
    a.add_argument("--root", type=pathlib.Path, required=True)
    a.add_argument("--sha", required=True)
    b = s.add_parser("live")
    b.add_argument("--manifest", type=pathlib.Path, required=True)
    b.add_argument("--base", required=True)
    args = p.parse_args()
    if args.command == "stage":
        stage(args.root, args.sha)
    else:
        live(args.manifest, args.base)
