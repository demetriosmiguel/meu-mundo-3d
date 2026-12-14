const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');

const MELHOR_ENVIO_TOKEN = defineSecret('MELHOR_ENVIO_TOKEN');

const ALLOWED_ORIGINS = new Set([
  'https://3demix.com.br',
  'https://www.3demix.com.br',
  'https://meumundo3d.web.app',
  'https://meumundo3d.firebaseapp.com',
  'https://meumundo3dpainel.web.app',
  'https://meumundo3dpainel.firebaseapp.com',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
]);

function cleanCep(v) {
  return String(v || '').replace(/\D/g, '').slice(0, 8);
}

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

exports.calcularFreteMelhorEnvio = onRequest(
  {
    region: 'southamerica-east1',
    secrets: [MELHOR_ENVIO_TOKEN],
    timeoutSeconds: 15,
    memory: '256MiB',
    maxInstances: 10,
  },
  async (req, res) => {
    const origin = req.headers.origin || '';
    if (ALLOWED_ORIGINS.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Vary', 'Origin');
    }
    res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.status(204).send('');
      return;
    }

    if (req.method !== 'POST') {
      res.status(405).json({ ok: false, error: 'Use POST para calcular o frete.' });
      return;
    }

    const token = String(MELHOR_ENVIO_TOKEN.value() || '').trim();
    if (!token) {
      res.status(503).json({
        ok: false,
        error: 'Token do Melhor Envio ainda não configurado no Firebase Secrets.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fromCep = cleanCep(body.fromCep || '31525020');
    const toCep = cleanCep(body.toCep);

    if (fromCep.length !== 8 || toCep.length !== 8) {
      res.status(400).json({ ok: false, error: 'Informe um CEP válido com 8 dígitos.' });
      return;
    }

    const pkg = body.package && typeof body.package === 'object' ? body.package : {};
    const weightKg = Math.round(clampNum(pkg.weightKg, 0.05, 30, 0.3) * 1000) / 1000;
    const heightCm = Math.round(clampNum(pkg.heightCm, 2, 100, 8));
    const widthCm = Math.round(clampNum(pkg.widthCm, 11, 100, 12));
    const lengthCm = Math.round(clampNum(pkg.lengthCm, 16, 100, 17));
    const insuranceValue = Math.round(clampNum(body.insuranceValue, 0, 10000, 0) * 100) / 100;

    const useSandbox = String(process.env.MELHOR_ENVIO_SANDBOX || '').toLowerCase() === 'true';
    const apiUrl = useSandbox
      ? 'https://sandbox.melhorenvio.com.br/api/v2/me/shipment/calculate'
      : 'https://melhorenvio.com.br/api/v2/me/shipment/calculate';

    const payload = {
      from: { postal_code: fromCep },
      to: { postal_code: toCep },
      package: {
        height: heightCm,
        width: widthCm,
        length: lengthCm,
        weight: weightKg,
      },
      options: {
        insurance_value: insuranceValue,
        receipt: false,
        own_hand: false,
      },
    };

    try {
      const resp = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'User-Agent': '3DEMIX Vitrine (contato@3demix.com.br)',
        },
        body: JSON.stringify(payload),
      });

      const raw = await resp.json().catch(() => null);
      if (!resp.ok || !Array.isArray(raw)) {
        const errDetail = (raw && (raw.message || raw.error)) || `HTTP ${resp.status}`;
        res.status(502).json({ ok: false, error: `Falha na cotação do Melhor Envio: ${errDetail}` });
        return;
      }

      const options = raw
        .filter((item) => item && !item.error)
        .map((item) => {
          const price = Number(item.custom_price ?? item.price);
          const days = Number(item.custom_delivery_time ?? item.delivery_time) || 0;
          return {
            id: `me_${item.id}`,
            serviceId: Number(item.id) || 0,
            name: String(item.name || 'Envio').trim(),
            company: String((item.company && item.company.name) || 'Transportadora').trim(),
            price: Number.isFinite(price) ? Math.round(price * 100) / 100 : 0,
            days,
          };
        })
        .filter((opt) => opt.price > 0)
        .sort((a, b) => a.price - b.price);

      res.status(200).json({
        ok: true,
        fromCep,
        toCep,
        package: { weightKg, heightCm, widthCm, lengthCm },
        options,
      });
    } catch (err) {
      res.status(502).json({
        ok: false,
        error: `Erro de comunicação com o Melhor Envio: ${err.message || err}`,
      });
    }
  }
);
