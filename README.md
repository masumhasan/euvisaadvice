# euvisaadvice: website + Academy

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4. It talks to the `mathias_b` backend through `NEXT_PUBLIC_BACKEND_URL`.

One app, two root layouts:

| Folder | What | Styling |
|---|---|---|
| `src/app/(site)/` | Main site: legal chat, services, dashboard, client chat | Hand-written CSS, Outfit font |
| `src/app/(academy)/` | Academy: `/courses`, `/books`, `/my-learning`, `/learn/...`, `/account`, `/payment/success`, `/studio/...` | Tailwind v4 tokens, Plus Jakarta font |

Do not add a root `app/layout.tsx`, and do not import one group's CSS into the other: the site's global reset would break Tailwind spacing in the academy.

## Run locally

```bash
npm ci
# .env.local (not in git):  NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
npm run dev
```

`NEXT_PUBLIC_BACKEND_URL` is baked in at **build** time: change it, then rebuild.

## Scripts

| Command | What it does |
|---|---|
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint (the old `(site)` pages still have known errors; the academy code is clean) |
| `npm test` | Unit tests (`node --test`) |
| `npm run build` / `npm start` | Production build and server (PM2 runs `next start -p 3000`) |

## Academy data

All academy pages read the backend API (`src/lib/api.ts`, `useApi`, `session.tsx`); there is no mock data. Students sign in at `/login`; admins use the same page and are sent to `/studio`. The session token is kept in `localStorage`, so protected pages fetch on the client.

## Deploying

See `mathias_b/DEPLOY.md`.

For Vercel, deploy the backend first, then set the frontend project's Production environment variable `NEXT_PUBLIC_BACKEND_URL` to the live API origin (`https://euvisa-api.vercel.app` until a custom domain is assigned) before deploying. It is embedded at build time; a changed value requires a new deployment. The frontend build intentionally rejects a missing or localhost URL on Vercel.
