# Make lighter 1280px-wide copies of the hero coverflow images from the original screenshots.
import sys, os
from PIL import Image
src_root, out_dir = sys.argv[1], sys.argv[2]
names = sys.argv[3:]
for rel in names:
    base = os.path.splitext(os.path.basename(rel))[0]
    p = None
    for ext in ('.png', '.jpg'):
        cand = os.path.join(src_root, rel + ext)
        if os.path.exists(cand): p = cand
    im = Image.open(p).convert('RGB')
    im = im.resize((1280, round(im.height * 1280 / im.width)), Image.LANCZOS)
    out = os.path.join(out_dir, base + '.webp')
    im.save(out, 'WEBP', quality=80, method=6)
    print(base, os.path.getsize(out) // 1024, 'KB')
