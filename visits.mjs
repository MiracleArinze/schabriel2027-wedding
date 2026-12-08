import { createHash, timingSafeEqual } from 'node:crypto';
import { redis } from '../lib/redis.mjs';

const key = 'schabriel2027:daily-page-views:v1';
const lagosDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
});

function authorized(header, password) {
  if (!header?.startsWith('Basic ') || header.length > 4096) return false;
  const supplied = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const digest = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(supplied), digest(`wedding:${password}`));
}

function dashboard(days) {
  const rows = days.map(([date, count]) => `<tr><th scope="row">${date}</th><td>${count}</td></tr>`).join('');
  const total = days.reduce((sum, [, count]) => sum + count, 0);
  return `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Schabriel2027 · Visitor Dashboard</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f9f5ef;color:#2d1038;font:1rem/1.5 system-ui,sans-serif}main{max-width:42rem;margin:auto;padding:3rem 1.25rem}h1{font:2.4rem/1.1 Georgia,serif;margin:.25rem 0 1rem}h2{font-size:1.15rem}p{margin:.5rem 0 1.2rem}strong{display:block;font-size:2rem}.summary{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem}.summary p{padding:1rem;background:#2d1038;color:#fff;border-radius:.5rem;margin:0}table{width:100%;border-collapse:collapse;background:white}th,td{padding:.65rem .85rem;border-bottom:1px solid #e8ddd5;text-align:left}td,thead th:last-child{text-align:right}tbody th{font-weight:400}
</style><main><p>Schabriel2027</p><h1>Visitor dashboard</h1>
<p>Page views include repeat visits. Dates use Nigeria time.</p>
<div class="summary"><p>Today<strong>${days[0][1]}</strong></p><p>Last 30 days<strong>${total}</strong></p></div>
<h2>Daily page views</h2><table><thead><tr><th scope="col">Date</th><th scope="col">Views</th></tr></thead><tbody>${rows}</tbody></table>
</main></html>`;
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'");
  const password = process.env.WEDDING_DASHBOARD_PASSWORD;
  if (req.method !== 'GET' && req.method !== 'POST') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).send('Method not allowed.');
  }
  if (req.method === 'GET') {
    if (!password || password.length < 20) return res.status(503).send('Dashboard setup is incomplete.');
    if (!authorized(req.headers.authorization, password)) {
      res.setHeader('WWW-Authenticate', 'Basic realm="Schabriel2027 private dashboard", charset="UTF-8"');
      return res.status(401).send('Sign in to view the visitor dashboard.');
    }
  } else {
    const site = req.headers['sec-fetch-site'];
    if (site && site !== 'same-origin') return res.status(403).end();
    if (!password || password.length < 20) return res.status(503).end();
  }

  try {
    const now = Date.now();
    if (req.method === 'POST') {
      await redis(['HINCRBY', key, lagosDate.format(now), 1]);
      return res.status(204).end();
    }
    const dates = Array.from({ length: 30 }, (_, i) => lagosDate.format(now - i * 86_400_000));
    const counts = await redis(['HMGET', key, ...dates]);
    const days = dates.map((date, i) => [date, Number(counts[i]) || 0]);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(dashboard(days));
  } catch {
    return res.status(503).send('Visit storage is unavailable.');
  }
}
