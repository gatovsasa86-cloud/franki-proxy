module.exports = async (req, res) => {
  if (req.method === 'GET') {
    return res.status(200).json({ ok: true, region: process.env.VERCEL_REGION || 'unknown' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  const model = req.query.model || 'gemini-3.5-flash-lite';
  const key = req.headers['x-goog-api-key'] || req.query.key || '';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const bodyStr = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    const upstream = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key
      },
      body: bodyStr
    });
    const text = await upstream.text();
    res.status(upstream.status).setHeader('Content-Type', 'application/json').send(text);
  } catch (err) {
    res.status(500).json({ error: { message: String(err) } });
  }
};
