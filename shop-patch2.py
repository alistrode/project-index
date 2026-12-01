import os, shutil, time
P = '/opt/jinliang/modules/recharge-shop/public/assets/order.js'
ts = time.strftime('%Y%m%dT%H%M%SZ')
shutil.copy2(P, P + '.bak-' + ts)
s = open(P, encoding='utf-8').read()

old = """      const data = await api(`/api/orders/${encodeURIComponent(orderNo)}/pay`, {
        method: 'POST',
        headers: authHeaders(),
        body: { method, password: state.password },
      });"""

new = """      if (method !== 'alipay') { toast('只支持支付宝收款码支付', 'err'); return; }
      if (!state.order || !state.order.payQr) { toast('收款码还在生成，请稍后重试', 'err'); return; }
      window.open(state.order.payQr, '_blank', 'noopener');
      toast('请在支付宝中完成付款', 'ok');
      closeModal($('#payModal'));
      await loadOrder();
      return;"""

if old not in s:
    raise SystemExit('anchor not found')
s = s.replace(old, new, 1)
open(P, 'w', encoding='utf-8').write(s)
print('demo pay removed', ts)
