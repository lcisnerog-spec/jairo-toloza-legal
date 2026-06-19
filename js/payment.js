/* ===================================================
   JAIRO TOLOZA — payment.js
   PayU Latam Colombia integration
   =================================================== */

// Simple MD5 (browser-side, for demo/sandbox only)
// ⚠️  In production, compute signature in api/signature.php
function md5(str) {
  function safeAdd(x, y) {
    var lsw = (x & 0xFFFF) + (y & 0xFFFF);
    var msw = (x >> 16) + (y >> 16) + (lsw >> 16);
    return (msw << 16) | (lsw & 0xFFFF);
  }
  function bitRotateLeft(num, cnt) { return (num << cnt) | (num >>> (32 - cnt)); }
  function md5cmn(q, a, b, x, s, t) { return safeAdd(bitRotateLeft(safeAdd(safeAdd(a, q), safeAdd(x, t)), s), b); }
  function md5ff(a, b, c, d, x, s, t) { return md5cmn((b & c) | (~b & d), a, b, x, s, t); }
  function md5gg(a, b, c, d, x, s, t) { return md5cmn((b & d) | (c & ~d), a, b, x, s, t); }
  function md5hh(a, b, c, d, x, s, t) { return md5cmn(b ^ c ^ d, a, b, x, s, t); }
  function md5ii(a, b, c, d, x, s, t) { return md5cmn(c ^ (b | ~d), a, b, x, s, t); }
  function strToUintArray(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code < 128) bytes.push(code);
      else if (code < 2048) { bytes.push(192 | (code >> 6)); bytes.push(128 | (code & 63)); }
      else { bytes.push(224 | (code >> 12)); bytes.push(128 | ((code >> 6) & 63)); bytes.push(128 | (code & 63)); }
    }
    return bytes;
  }
  function wordsToMd5(m, length) {
    m[length >> 5] |= 0x80 << (length % 32);
    m[(((length + 64) >>> 9) << 4) + 14] = length;
    var i; var a = 1732584193; var b = -271733879; var c = -1732584194; var d = 271733878;
    for (i = 0; i < m.length; i += 16) {
      var olda = a; var oldb = b; var oldc = c; var oldd = d;
      a = md5ff(a,b,c,d,m[i],7,-680876936); d = md5ff(d,a,b,c,m[i+1],12,-389564586);
      c = md5ff(c,d,a,b,m[i+2],17,606105819); b = md5ff(b,c,d,a,m[i+3],22,-1044525330);
      a = md5ff(a,b,c,d,m[i+4],7,-176418897); d = md5ff(d,a,b,c,m[i+5],12,1200080426);
      c = md5ff(c,d,a,b,m[i+6],17,-1473231341); b = md5ff(b,c,d,a,m[i+7],22,-45705983);
      a = md5ff(a,b,c,d,m[i+8],7,1770035416); d = md5ff(d,a,b,c,m[i+9],12,-1958414417);
      c = md5ff(c,d,a,b,m[i+10],17,-42063); b = md5ff(b,c,d,a,m[i+11],22,-1990404162);
      a = md5ff(a,b,c,d,m[i+12],7,1804603682); d = md5ff(d,a,b,c,m[i+13],12,-40341101);
      c = md5ff(c,d,a,b,m[i+14],17,-1502002290); b = md5ff(b,c,d,a,m[i+15],22,1236535329);
      a = md5gg(a,b,c,d,m[i+1],5,-165796510); d = md5gg(d,a,b,c,m[i+6],9,-1069501632);
      c = md5gg(c,d,a,b,m[i+11],14,643717713); b = md5gg(b,c,d,a,m[i],20,-373897302);
      a = md5gg(a,b,c,d,m[i+5],5,-701558691); d = md5gg(d,a,b,c,m[i+10],9,38016083);
      c = md5gg(c,d,a,b,m[i+15],14,-660478335); b = md5gg(b,c,d,a,m[i+4],20,-405537848);
      a = md5gg(a,b,c,d,m[i+9],5,568446438); d = md5gg(d,a,b,c,m[i+14],9,-1019803690);
      c = md5gg(c,d,a,b,m[i+3],14,-187363961); b = md5gg(b,c,d,a,m[i+8],20,1163531501);
      a = md5gg(a,b,c,d,m[i+13],5,-1444681467); d = md5gg(d,a,b,c,m[i+2],9,-51403784);
      c = md5gg(c,d,a,b,m[i+7],14,1735328473); b = md5gg(b,c,d,a,m[i+12],20,-1926607734);
      a = md5hh(a,b,c,d,m[i+5],4,-378558); d = md5hh(d,a,b,c,m[i+8],11,-2022574463);
      c = md5hh(c,d,a,b,m[i+11],16,1839030562); b = md5hh(b,c,d,a,m[i+14],23,-35309556);
      a = md5hh(a,b,c,d,m[i+1],4,-1530992060); d = md5hh(d,a,b,c,m[i+4],11,1272893353);
      c = md5hh(c,d,a,b,m[i+7],16,-155497632); b = md5hh(b,c,d,a,m[i+10],23,-1094730640);
      a = md5hh(a,b,c,d,m[i+13],4,681279174); d = md5hh(d,a,b,c,m[i],11,-358537222);
      c = md5hh(c,d,a,b,m[i+3],16,-722521979); b = md5hh(b,c,d,a,m[i+6],23,76029189);
      a = md5hh(a,b,c,d,m[i+9],4,-640364487); d = md5hh(d,a,b,c,m[i+12],11,-421815835);
      c = md5hh(c,d,a,b,m[i+15],16,530742520); b = md5hh(b,c,d,a,m[i+2],23,-995338651);
      a = md5ii(a,b,c,d,m[i],6,-198630844); d = md5ii(d,a,b,c,m[i+7],10,1126891415);
      c = md5ii(c,d,a,b,m[i+14],15,-1416354905); b = md5ii(b,c,d,a,m[i+5],21,-57434055);
      a = md5ii(a,b,c,d,m[i+12],6,1700485571); d = md5ii(d,a,b,c,m[i+3],10,-1894986606);
      c = md5ii(c,d,a,b,m[i+10],15,-1051523); b = md5ii(b,c,d,a,m[i+1],21,-2054922799);
      a = md5ii(a,b,c,d,m[i+8],6,1873313359); d = md5ii(d,a,b,c,m[i+15],10,-30611744);
      c = md5ii(c,d,a,b,m[i+6],15,-1560198380); b = md5ii(b,c,d,a,m[i+13],21,1309151649);
      a = md5ii(a,b,c,d,m[i+4],6,-145523070); d = md5ii(d,a,b,c,m[i+11],10,-1120210379);
      c = md5ii(c,d,a,b,m[i+2],15,718787259); b = md5ii(b,c,d,a,m[i+9],21,-343485551);
      a = safeAdd(a, olda); b = safeAdd(b, oldb); c = safeAdd(c, oldc); d = safeAdd(d, oldd);
    }
    return [a, b, c, d];
  }
  function hexToStr(hex) {
    var s = ''; for (var i = 0; i < hex.length * 4; i += 3) {
      s += String.fromCharCode((hex[i >> 5] >>> (i % 32 + 8)) & 0xFF);
    }
    return s;
  }
  function bytesToWords(bytes) {
    var words = [];
    for (var i = 0; i < bytes.length * 8; i += 8) words[i >> 5] |= bytes[i / 8] << (i % 32);
    return words;
  }
  function uint32ToHex(val) {
    var hex = ''; var s = ''; for (var i = 0; i < 4; i++) {
      var shift = i * 8;
      s = ((val >>> shift) & 0xFF).toString(16);
      hex += s.length === 1 ? '0' + s : s;
    }
    return hex;
  }
  function md5ofArr(bytes) {
    var words = bytesToWords(bytes);
    var result = wordsToMd5(words, bytes.length * 8);
    return result.map(uint32ToHex).join('');
  }
  return md5ofArr(strToUintArray(str));
}

// ---- Format COP ----
function formatCOP(amount) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(amount);
}

// ---- Generate unique reference ----
function generateRef() {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `JT-${ts}-${rnd}`;
}

document.addEventListener('DOMContentLoaded', () => {
  const cfg = typeof CONFIG !== 'undefined' ? CONFIG : null;

  // Pre-select service from URL or sessionStorage
  const params = new URLSearchParams(window.location.search);
  const preService = params.get('servicio') || sessionStorage.getItem('jt_servicio') || 'consulta-presencial';
  const radio = document.querySelector(`input[name="servicio"][value="${preService}"]`);
  if (radio) radio.checked = true;

  // ---- Update summary on service change ----
  function updateSummary() {
    const selected = document.querySelector('input[name="servicio"]:checked');
    if (!selected || !cfg) return;
    const svc = cfg.SERVICIOS[selected.value];
    if (!svc) return;

    const el = (id) => document.getElementById(id);
    if (el('resumen-servicio')) el('resumen-servicio').textContent = svc.label;
    if (el('resumen-duracion')) el('resumen-duracion').textContent = svc.duration + ' min';
    if (el('resumen-precio')) el('resumen-precio').textContent = formatCOP(svc.amount);
    if (el('resumen-total')) el('resumen-total').textContent = formatCOP(svc.amount);
  }

  document.querySelectorAll('input[name="servicio"]').forEach(r => {
    r.addEventListener('change', updateSummary);
  });
  updateSummary();

  // ---- Form submission → PayU ----
  const form = document.getElementById('pagoForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      if (!cfg) { alert('Error: CONFIG no cargado'); return; }

      const nombre = document.getElementById('nombre').value.trim();
      const email  = document.getElementById('email').value.trim();
      const tel    = document.getElementById('telefono').value.trim();
      const ciudad = document.getElementById('ciudad').value.trim();
      const selected = document.querySelector('input[name="servicio"]:checked');

      if (!nombre || !email || !tel || !ciudad || !selected) {
        showFormError('Por favor complete todos los campos requeridos.');
        return;
      }

      const svc = cfg.SERVICIOS[selected.value];
      const amount = svc.amount.toFixed(2);
      const currency = cfg.PAYU.CURRENCY;
      const ref = generateRef();
      const merchantId = cfg.PAYU.MERCHANT_ID;
      const apiKey = cfg.PAYU.API_KEY;

      // Compute signature: MD5(apiKey~merchantId~ref~amount~currency)
      const sigStr = `${apiKey}~${merchantId}~${ref}~${amount}~${currency}`;
      const signature = md5(sigStr);

      // Store data for agendar.html
      sessionStorage.setItem('jt_pending', JSON.stringify({
        ref, nombre, email, tel, ciudad, servicio: selected.value,
        servicioLabel: svc.label, amount: svc.amount, signature
      }));

      if (cfg.PAYU.TEST_MODE) {
        // Demo mode: show test mode modal then redirect
        showDemoModal(ref, nombre, email, svc, amount, currency, signature, merchantId, tel, ciudad);
      } else {
        // Production: submit PayU form
        submitPayU({ ref, nombre, email, tel, ciudad, svc, amount, currency, signature, merchantId });
      }
    });
  }

  // ---- Demo modal ----
  function showDemoModal(ref, nombre, email, svc, amount, currency, signature, merchantId, tel, ciudad) {
    const modal = document.getElementById('demoModal');
    if (!modal) {
      submitPayU({ ref, nombre, email, tel, ciudad, svc, amount, currency, signature, merchantId });
      return;
    }
    document.getElementById('demo-ref').textContent = ref;
    document.getElementById('demo-amount').textContent = formatCOP(svc.amount);
    document.getElementById('demo-sig').textContent = signature.substring(0, 20) + '...';
    modal.classList.add('open');

    document.getElementById('demoProceedBtn').onclick = () => {
      modal.classList.remove('open');
      submitPayU({ ref, nombre, email, tel, ciudad, svc, amount, currency, signature, merchantId });
    };
    document.getElementById('demoSimulateBtn').onclick = () => {
      modal.classList.remove('open');
      // Simulate payment success
      const pending = JSON.parse(sessionStorage.getItem('jt_pending') || '{}');
      pending.paymentStatus = 'APPROVED';
      pending.transactionState = '4';
      sessionStorage.setItem('jt_pending', JSON.stringify(pending));
      window.location.href = `agendar.html?ref=${ref}&transactionState=4&lapResponseCode=APPROVED`;
    };
    document.getElementById('demoCloseBtn').onclick = () => modal.classList.remove('open');
  }

  // ---- Submit PayU hosted form ----
  function submitPayU({ ref, nombre, email, tel, ciudad, svc, amount, currency, signature, merchantId }) {
    const cfg2 = cfg;
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = cfg2.PAYU.CHECKOUT_URL;

    const fields = {
      merchantId,
      accountId: cfg2.PAYU.ACCOUNT_ID,
      description: `Consulta Legal - ${svc.label}`,
      referenceCode: ref,
      amount,
      tax: '0',
      taxReturnBase: '0',
      currency,
      signature,
      test: cfg2.PAYU.TEST_MODE ? '1' : '0',
      buyerEmail: email,
      buyerFullName: nombre,
      buyerPhone: tel,
      shippingAddress: 'N/A',
      shippingCity: ciudad,
      shippingCountry: 'CO',
      responseUrl: `${cfg2.SITE.URL}/agendar.html`,
      confirmationUrl: `${cfg2.SITE.URL}/api/confirmation.php`
    };

    for (const [key, value] of Object.entries(fields)) {
      const input = document.createElement('input');
      input.type = 'hidden'; input.name = key; input.value = value;
      form.appendChild(input);
    }
    document.body.appendChild(form);
    form.submit();
  }

  function showFormError(msg) {
    let el = document.getElementById('formError');
    if (!el) {
      el = document.createElement('div');
      el.id = 'formError';
      el.style.cssText = 'background:rgba(192,25,47,0.1);border:1px solid rgba(192,25,47,0.3);border-radius:8px;padding:12px 16px;font-size:0.85rem;color:#e57a7a;margin-bottom:16px;';
      form.prepend(el);
    }
    el.textContent = '⚠ ' + msg;
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
});
