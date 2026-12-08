# Schabriel2027 visitor dashboard

This package updates the existing wedding website and adds a Vercel Function. Extract it and deploy the **whole folder** to the existing `schabriel-2027` project.

1. In the Vercel project, connect an Upstash Redis database from Marketplace Storage. The function reads the injected `KV_REST_API_URL` and `KV_REST_API_TOKEN`, or `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Use the read/write token.
2. In **Settings → Environment Variables**, add `WEDDING_DASHBOARD_PASSWORD` for **Production**. Use a unique random password of at least 20 characters. Store it in Vercel and share it privately with the couple.
3. Deploy the extracted folder. If your original uploader only deploys static files, install the official Vercel CLI and run `vercel link` from this folder, choose the existing `schabriel-2027` project, then run `vercel deploy --prod`.
4. Open the wedding homepage once, then visit `https://schabriel-2027.vercel.app/dashboard`. Sign in with username `wedding` and the shared password. A browser without credentials should get a sign-in prompt.

The dashboard counts page views from the time the tracker and storage are live. Reloads count as additional views. It displays aggregate daily counts for the last 30 days in Nigeria time. The tracking function stores a date and a count in Redis.
