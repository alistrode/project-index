import os, re, shutil, sqlite3, time

ROOT = '/opt/jinliang/modules/recharge-shop'
IDX = os.path.join(ROOT, 'server', 'index.js')
ORDJS = os.path.join(ROOT, 'public', 'assets', 'order.js')
DB = os.path.join(ROOT, 'data', 'shop.db')
ts = time.strftime('%Y%m%dT%H%M%SZ')

def backup(p):
    if os.path.exists(p):
        shutil.copy2(p, p + '.bak-' + ts)

backup(IDX); backup(ORDJS); backup(DB)

con = sqlite3.connect(DB)
cols = [r[1] for r in con.execute("PRAGMA table_info(orders)").fetchall()]
if 'pay_qr' not in cols:
    con.execute("ALTER TABLE orders ADD COLUMN pay_qr TEXT")
if 'pay_trade_no' not in cols:
    con.execute("ALTER TABLE orders ADD COLUMN pay_trade_no TEXT")
con.commit(); con.close()

s = open(IDX, encoding='utf-8').read()
if 'payQr:' not in s:
    s2 = s.replace("      payMethod: order.pay_method,", "      payMethod: order.pay_method,\n      payQr: order.pay_qr || '',\n      payTradeNo: order.pay_trade_no || '',", 1)
    if s2 == s:
        s2 = s.replace("payMethod: order.pay_method,", "payMethod: order.pay_method, payQr: order.pay_qr || '', payTradeNo: order.pay_trade_no || '',", 1)
    if s2 == s:
        raise SystemExit('index.js patch anchor not found')
    open(IDX, 'w', encoding='utf-8').write(s2)

j = open(ORDJS, encoding='utf-8').read()
if 'payQr' not in j:
    anchor = "if (o.status === 'pending') {"
    add = "if (o.status === 'pending' && o.payQr) {\n      actions.push('<a class=\"btn btn-primary\" href=\"' + o.payQr + '\" target=\"_blank\" rel=\"noopener\">支付宝付款</a>');\n    }\n    " + anchor
    if anchor not in j:
        raise SystemExit('order.js anchor not found')
    j2 = j.replace(anchor, add, 1)
    open(ORDJS, 'w', encoding='utf-8').write(j2)

print('patched ok', ts)
