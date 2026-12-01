import shutil, time, re
P = '/opt/jinliang/modules/recharge-shop/public/order.html'
ts = time.strftime('%Y%m%dT%H%M%SZ')
shutil.copy2(P, P + '.bak-' + ts)
s = open(P, encoding='utf-8').read()
old = '演示环境不会产生真实扣款，点击「确认支付」即模拟支付成功并自动发货。'
new = '点击「确认支付」会打开支付宝收款码，请扫码完成真实付款；到账后自动发货。'
if old in s:
    s = s.replace(old, new)
    open(P, 'w', encoding='utf-8').write(s)
    print('note updated', ts)
else:
    print('note not found (skipped)', ts)
