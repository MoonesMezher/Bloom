# Bloom — Production deploy checklist

## 1. Supabase

1. Create a Supabase project.
2. Run the full schema in **SQL Editor**: paste [`supabase/BLOOM_FULL_SETUP.sql`](./supabase/BLOOM_FULL_SETUP.sql) and execute.
   - This creates tables, RLS, RPCs, and seeds the system admin (`moonesmezher9@gmail.com`).
3. **Change the admin password** after first login (Authentication → Users, or reset via email).
4. Enable **Email** auth provider if not already on (Authentication → Providers).
5. Add your production site URL to **Authentication → URL configuration** (Site URL + Redirect URLs).

## 2. Environment variables

Set on your host (Vercel, Netlify, etc.):

| Variable | Required | Notes |
|----------|----------|--------|
| `VITE_SUPABASE_URL` | Yes | Project API URL |
| `VITE_SUPABASE_ANON_KEY` | Yes | Anon public key |

See [`.env.example`](./.env.example). Do **not** commit `.env`.

## 3. Build

```bash
npm ci
npm run build
```

Output is in `dist/`. Preview locally with `npm run preview`.

## 4. Host (Vercel / Netlify)

- **Framework:** Vite
- **Build command:** `npm run build`
- **Output directory:** `dist`
- **SPA routing:** add a fallback to `index.html` for client-side routes (`/*` → `/index.html`).

### Vercel

Import the repo; Vercel detects Vite. Add env vars under Project Settings → Environment Variables.

### Netlify

`netlify.toml` (optional):

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

## 5. Admin access

The admin portal lives at **`/admin`** — it is intentionally not linked from the public site. Operators navigate there directly after deploy.

## 6. Smoke test

- [ ] Partner login with credentials from an admin-created Bloom Space
- [ ] Admin login at `/admin` with your admin account (direct URL)
- [ ] Create a new Bloom Space from admin dashboard
- [ ] Dashboard loads data (not localStorage demo)
- [ ] Chat / tasks / flowers persist after refresh

## 7. Regenerate SQL (optional)

If you edit migration sources:

```bash
node scripts/build-bloom-sql.mjs
```
