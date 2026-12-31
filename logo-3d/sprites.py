"""Packs frames/ into the sprite sheets the site uses. Needs Pillow. Usage: sprites.py OUTDIR"""
import sys
from pathlib import Path
from PIL import Image
src, out = Path(__file__).parent / "frames", Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
def sheet(name, frames, cols, size, q):
    ims = [Image.open(f).convert("RGBA").resize(size, Image.LANCZOS) for f in sorted(src.glob(frames + "-*.png"))]
    s = Image.new("RGBA", (size[0] * cols, size[1] * -(-len(ims) // cols)))
    for i, im in enumerate(ims): s.paste(im, (i % cols * size[0], i // cols * size[1]))
    s.save(out / name, quality=q, method=6); print(name, s.size, (out / name).stat().st_size // 1024, "KB")
sheet("digger-lift.webp", "lift", 6, (720, 540), 82)
sheet("digger-logo.webp", "lift", 6, (224, 168), 86)
sheet("digger-drive.webp", "drive", 4, (640, 480), 84)
im = Image.open(src / "lift-29.png").convert("RGBA"); im = im.crop(im.getbbox()); im.save(out / "logo-3d.png"); print("logo", im.size)
