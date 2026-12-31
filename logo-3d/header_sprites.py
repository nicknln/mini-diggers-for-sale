"""Packs the machine frames into the header's sprite sheets. Usage: header_sprites.py OUTDIR"""
import sys
from pathlib import Path
from PIL import Image, ImageChops
src, out = Path(__file__).parent / "frames", Path(sys.argv[1])
for name in ("digger", "loader", "tractor", "forklift", "bucket"):
    ims = [Image.open(f).convert("RGBA") for f in sorted(src.glob(name + "-??.png"))]
    boxes = [i.getbbox() for i in ims]
    l, t, r, b = min(x[0] for x in boxes), min(x[1] for x in boxes), max(x[2] for x in boxes), max(x[3] for x in boxes)
    w = max(r - l, (b - t) * 4 / 3) * 1.03
    h = w * 0.75
    cx, cy = (l + r) / 2, (t + b) / 2
    box = tuple(round(v) for v in (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2))
    if name == "bucket":  # closer in, with the arm fading out at the top
        box = (330, 350, 1130, 950)
        fade = Image.new("L", (1, 600)); fade.putdata([min(255, y * 2) for y in range(600)]); fade = fade.resize((800, 600))
    cols, rows, file = (6, 5, "digger-logo") if name == "digger" else (5, 4, f"logo-{name}")
    sheet = Image.new("RGBA", (224 * cols, 168 * rows))
    for i, im in enumerate(ims):
        im = im.crop(box)
        if name == "bucket":
            im.putalpha(ImageChops.multiply(im.getchannel("A"), fade))
        sheet.paste(im.resize((224, 168), Image.LANCZOS), (i % cols * 224, i // cols * 168))
    sheet.save(out / f"{file}.webp", quality=84, method=6)
    print(name, len(ims), box, (out / f"{file}.webp").stat().st_size // 1024, "KB")
    if name == "digger":
        im = ims[-1].crop(ims[-1].getbbox()); im.thumbnail((640, 640)); im.save(out / "logo-3d.png")
for frame, still in (("digger", "digging"), ("blue", "digging-blue"), ("loader", "loader"), ("tractor", "tractor"), ("forklift", "forklift"), ("bucket", "bucket")):
    im = Image.open(src / f"still{frame}-00.png").convert("RGBA").resize((1200, 900), Image.LANCZOS)
    im.save(out / f"{still}-still.webp", quality=86, method=6); print(still, (out / f"{still}-still.webp").stat().st_size // 1024, "KB")
