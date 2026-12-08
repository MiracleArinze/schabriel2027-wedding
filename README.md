# Schabriel 2027

A custom wedding web experience featuring event information, an interactive guestbook for shared blessings, and serverless visit tracking.

**Live Site:** [https://schabriel-2027.vercel.app/](https://schabriel-2027.vercel.app/)

## Overview

- **Guestbook API (`api/wishes.mjs`):** Supports fetching and submitting guest blessings (`GET` and `POST`) with input validation, same-origin checks, and Redis-backed persistence.
- **Visitor Analytics (`api/visits.mjs`):** Tracks daily page views in `Africa/Lagos` time and serves a Basic-auth-protected visitor dashboard.
- **Storage Client (`lib/redis.mjs`):** Connects serverless endpoints to Redis/KV REST storage via environment variables.
- **Deployment Config (`vercel.json` & `SETUP.md`):** Configures Vercel hosting and environment setup instructions.

## Environment Variables

Configure these variables in your deployment environment before running live endpoints:

- `KV_REST_API_URL` or `UPSTASH_REDIS_REST_URL`
- `KV_REST_API_TOKEN` or `UPSTASH_REDIS_REST_TOKEN`
- `WEDDING_DASHBOARD_PASSWORD` (20+ characters required for dashboard access)
```[cite: 1, 2, 3, 4]

---

Once you commit that `README.md`, `schabriel2027-wedding` is in great shape. Which project are you bringing over next?
