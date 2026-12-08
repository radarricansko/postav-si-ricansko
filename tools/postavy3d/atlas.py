# Složí snímky chůze (fNN.png) do atlasu pro web: python3 atlas.py /tmp/bf web/postavy3d/bigfoot-chuze.png [cols] [šířka buňky]
import sys, glob
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6; cw = int(sys.argv[4]) if len(sys.argv) > 4 else 390
fs = sorted(glob.glob(src + "/f[0-9][0-9].png")); ims = [Image.open(f).convert("RGBA") for f in fs]
ch = round(cw * ims[0].height / ims[0].width); rows = (len(ims) + cols - 1) // cols
A = Image.new("RGBA", (cols * cw, rows * ch), (0, 0, 0, 0))
for i, im in enumerate(ims): A.paste(im.resize((cw, ch), Image.LANCZOS), ((i % cols) * cw, (i // cols) * ch))
A.save(out, optimize=True); print(len(ims), A.size, cw / ch)
