# Gabungkan screenshot jadi satu lembar kontak: python scripts/montage.py out.png cols w img...
import sys
from PIL import Image
out, cols, w, *imgs = sys.argv[1:]
cols, w = int(cols), int(w)
ims = [Image.open(p).convert('RGB') for p in imgs]
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
h = max(im.height for im in ims)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * h + (rows - 1) * 6), (40, 40, 40))
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * (w + 6), (i // cols) * (h + 6)))
sheet.save(out)
