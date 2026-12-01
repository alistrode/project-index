import sys, glob, os
import zxingcpp
from PIL import Image

files = sys.argv[1:] or sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bill-*.png')), key=os.path.getmtime)[-3:]
for f in files:
    try:
        im = Image.open(f)
        best = ''
        for scale in (1, 2, 3):
            img = im if scale == 1 else im.resize((im.width * scale, im.height * scale), Image.LANCZOS)
            rs = zxingcpp.read_barcodes(img)
            if rs:
                best = rs[0].text
                break
        print(os.path.basename(f), im.size, '->', best or 'NO_QR')
    except Exception as e:
        print(os.path.basename(f), 'ERR', e)
