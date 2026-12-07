"""Copy every photo listed in photos.txt from the old WordPress site into media/,
as WebP in four viewing widths plus one high-quality detail version."""
import io, json, os, sys, time, urllib.request
from PIL import Image

SRC = os.environ.get("PHOTO_SRC", "https://pelvanarchitects.wordpress.com/wp-content/uploads/")
WIDTHS = [480, 800, 1200, 1800]
FULL_EDGE = 3200
os.makedirs("media", exist_ok=True)
manifest_path = "media/manifest.json"
manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
paths = [l.strip() for l in open("photos.txt") if l.strip()]
done = failed = 0
for p in paths:
    stem = os.path.splitext(p)[0]
    if p in manifest and os.path.exists(f"media/{stem}-full.webp"):
        continue
    data = None
    for attempt in range(3):
        try:
            req = urllib.request.Request(SRC + p + "?w=4000", headers={"User-Agent": "Mozilla/5.0 pelvan-site-build"})
            with urllib.request.urlopen(req, timeout=120) as r:
                if "image" not in r.headers.get("Content-Type", ""):
                    raise RuntimeError("not an image: " + r.headers.get("Content-Type", ""))
                data = r.read()
            break
        except Exception as e:
            print("retry", p, e); time.sleep(3)
    if not data:
        failed += 1; print("FAILED", p); continue
    im = Image.open(io.BytesIO(data)); im.load()
    alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    im = im.convert("RGBA" if alpha else "RGB")
    W, H = im.size
    os.makedirs(os.path.dirname(f"media/{stem}"), exist_ok=True)
    for w in WIDTHS:
        tw = min(w, W)
        out = im if tw == W else im.resize((tw, round(H * tw / W)), Image.LANCZOS)
        out.save(f"media/{stem}-{w}.webp", "WEBP", quality=80, method=6)
    s = min(1, FULL_EDGE / max(W, H))
    full = im if s == 1 else im.resize((round(W * s), round(H * s)), Image.LANCZOS)
    full.save(f"media/{stem}-full.webp", "WEBP", quality=90, method=6)
    manifest[p] = [W, H]
    done += 1
    print("ok", p, W, H)
json.dump(manifest, open(manifest_path, "w"), separators=(",", ":"))
print(f"done {done}, failed {failed}, total {len(manifest)}/{len(paths)}")
if failed and not done:
    sys.exit(1)
