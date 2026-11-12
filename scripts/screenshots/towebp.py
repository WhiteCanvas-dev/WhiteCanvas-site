# Convert site screenshots (png/jpg) to WebP, max width 1920, and move originals aside.
import sys, os, shutil
from PIL import Image
src_root, orig_root = sys.argv[1], sys.argv[2]
total_in = total_out = 0
for dirpath, _, files in os.walk(src_root):
    for f in files:
        if not f.lower().endswith(('.png', '.jpg', '.jpeg')):
            continue
        p = os.path.join(dirpath, f)
        im = Image.open(p).convert('RGB')
        if im.width > 1920:
            im = im.resize((1920, round(im.height * 1920 / im.width)), Image.LANCZOS)
        out = os.path.splitext(p)[0] + '.webp'
        im.save(out, 'WEBP', quality=84, method=6)
        rel = os.path.relpath(p, src_root)
        dst = os.path.join(orig_root, rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        total_in += os.path.getsize(p); total_out += os.path.getsize(out)
        shutil.move(p, dst)
        print(f'{rel} -> {os.path.basename(out)} {os.path.getsize(out)//1024} KB ({im.width}x{im.height})')
print(f'total {total_in//1024//1024} MB -> {total_out//1024} KB')
