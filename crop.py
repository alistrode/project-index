from PIL import Image
import zxingcpp
src = r'D:\xxm\alipay-order-bot\login-screen.png'
im = Image.open(src)
box = (1120, 300, 1300, 510)
crop = im.crop(box).resize(((box[2] - box[0]) * 4, (box[3] - box[1]) * 4), Image.LANCZOS)
crop.save(r'D:\xxm\alipay-order-bot\login-qr.png')
rs = zxingcpp.read_barcodes(crop)
print('count', len(rs))
for r in rs:
    print(r.text)
