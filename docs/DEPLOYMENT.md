# Production Deployment Guide (GitHub + Supabase + Vercel)

Follow this step-by-step checklist to deploy **GOWTHAM.EXE** safely to production.

---

## 1. Finish Supabase Setup First

Complete every step in [docs/SUPABASE_SETUP.md](./SUPABASE_SETUP.md):
- Run `supabase/migrations/001_initial_schema.sql` and `supabase/migrations/002_storage_and_seed.sql`.
- Disable public sign-ups in Supabase Auth.
- Create your single administrator account and insert its `user_id` and email into `public.admin_users`.

---

## 2. Commit & Push Code to GitHub

Verify `.env.local` is **NOT** in `git status` (it is ignored by `.gitignore`), then commit and push to a GitHub repository:

```powershell
git add .
git status
git commit -m "Build GOWTHAM.EXE portfolio and private CMS"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

---

## 3. Deploy on Vercel

1. Sign in at [vercel.com](https://vercel.com) and click **Add New -> Project**.
2. Import your GitHub repository (`Framework Preset: Next.js`).
3. Add these **Environment Variables** in Vercel (`Production` and optionally `Preview`):
   - `NEXT_PUBLIC_SITE_URL` = `https://your-project.vercel.app` (or your custom domain)
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or `NEXT_PUBLIC_SUPABASE_ANON_KEY`) = your Supabase publishable / anon public key
   - `SUPABASE_SERVICE_ROLE_KEY` = your Supabase service role key *(optional, server-only)*
   - `ADMIN_EMAIL` = your single authorized administrator email *(optional extra server-side allowlist alongside `public.admin_users`)*
4. Click **Deploy**.

---

## 4. Update Supabase Auth Redirect URLs

In **Supabase Dashboard -> Authentication -> URL Configuration**:
- Set **Site URL** to `https://your-project.vercel.app`.
- Add these exact entries to **Redirect URLs** (for password recovery in both production and local development):
  - `https://your-project.vercel.app/reset-password`
  - `http://localhost:3000/reset-password`
  - `https://your-project.vercel.app/**` (optional wildcard for preview/admin redirects)

---

## 5. Post-Deployment Verification Checklist

1. Open `https://your-project.vercel.app/` and confirm the Matrix portrait, animations, and all public sections render cleanly on desktop and mobile.
2. Visit `/admin` in an incognito window — verify it redirects straight to `/login`.
3. Visit `/login`, sign in with your administrator account, and open `/admin`.
4. Upload your real photograph in **Mode A: Visual -> Home -> Matrix Digital Portrait Photograph**, test **Preview**, and click **Publish**.
5. Refresh the public site in an incognito window and confirm your Matrix portrait now reconstructs your uploaded photograph.
