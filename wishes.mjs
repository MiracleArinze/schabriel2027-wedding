import { redis } from '../lib/redis.mjs';

const key = 'schabriel2027:guestbook:v1';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).end();
  }

  try {
    if (req.method === 'GET') {
      const entries = await redis(['LRANGE', key, 0, -1]);
      return res.status(200).json(entries.map(entry => JSON.parse(entry)));
    }

    const site = req.headers['sec-fetch-site'];
    if (site && site !== 'same-origin') return res.status(403).end();
    const { author, message } = req.body ?? {};
    if (typeof author !== 'string' || typeof message !== 'string' ||
        !author.trim() || !message.trim() || author.length > 120 || message.length > 1000) {
      return res.status(400).json({ error: 'Enter a name and a blessing.' });
    }
    await redis(['LPUSH', key, JSON.stringify({ author: author.trim(), message: message.trim() })]);
    return res.status(201).end();
  } catch {
    return res.status(503).json({ error: 'Guestbook storage is unavailable.' });
  }
}
