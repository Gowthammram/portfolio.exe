# Supabase Setup & First Administrator Onboarding Guide

Follow these steps in order when you are ready to connect **GOWTHAM.EXE** to your live Supabase database, authentication, and image storage.

---

## 1. Create a Supabase Project

1. Sign in at [supabase.com](https://supabase.com) and click **New Project**.
2. Choose a strong database password and save it somewhere safe (do **not** put it inside code).
3. Once created, open **Project Settings -> API** and copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **Publishable / anon public key** (`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`) — *optional, server-only, never expose to browser*.

---

## 2. Configure Local Environment Variables

1. Copy `.env.example` to `.env.local` in the `Portfolio` root folder:
   ```powershell
   Copy-Item .env.example .env.local
   ```
2. Fill in your keys and (optionally) your single admin email allowlist:
   ```env
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_or_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   ADMIN_EMAIL=your-admin-email@example.com
   ```
3. Restart `npm run dev` so Next.js loads `.env.local`.

---

## 3. Run the Database & Storage SQL Migrations

Open **Supabase Dashboard -> SQL Editor** and run these two files in order:

1. [supabase/migrations/001_initial_schema.sql](../supabase/migrations/001_initial_schema.sql)
   - Creates `admin_users`, `profiles`, `skills`, `projects`, `experience`, `education`, `achievements`, `social_links`, `website_settings`, and `published_content`.
   - Enables **Row Level Security (RLS)** on every table so visitors can read **only** `stage = 'published'` rows and cannot insert, update, or delete anything.
2. [supabase/migrations/002_storage_and_seed.sql](../supabase/migrations/002_storage_and_seed.sql)
   - Creates the `portfolio-media` Storage bucket (5 MB limit, JPG/PNG/WEBP only) with public read and admin-only upload/delete policies.
   - Seeds the initial honest draft + published baseline content.
3. [supabase/migrations/003_table_grants.sql](../supabase/migrations/003_table_grants.sql) *(if you ever see `permission denied for table profiles`)*
   - Explicitly grants `SELECT` to `anon` and `SELECT, INSERT, UPDATE, DELETE` to `authenticated` on portfolio tables while keeping Row Level Security strictly enforced.

---

## 4. Disable Public Sign-Ups & Create Your First Admin Account

> **Security Requirement:** There is no public sign-up page in GOWTHAM.EXE. You should also disable open sign-ups in Supabase Auth so nobody can register an account via API calls.

1. In **Supabase Dashboard -> Authentication -> Providers -> Email**:
   - Keep **Email** enabled.
   - In **Authentication -> Sign In / Providers** (or **Auth Settings**), **disable "Allow new users to sign up"** (or disable `Enable Signup`) once your admin account is created.
2. Go to **Authentication -> Users -> Add User -> Create new user**:
   - Enter the exact `ADMIN_EMAIL` you put in `.env.local`.
   - Set a strong password.
   - Check **Auto Confirm User**.
3. Copy the newly created user's **UUID** (`User UID`), then run this SQL in **SQL Editor**:
   ```sql
   insert into public.admin_users (user_id, email)
   values ('PASTE_USER_UUID_HERE', 'your-admin-email@example.com');
   ```
4. In **Authentication -> URL Configuration**, configure password recovery redirects:
   - **Site URL**: `http://localhost:3000` (locally) or `https://your-project.vercel.app` (production)
   - **Redirect URLs**:
     - `http://localhost:3000/reset-password`
     - `https://your-project.vercel.app/reset-password`

---

## 5. Verify Security

1. Visit `/admin` while logged out — the server must redirect you to `/login`.
2. Call `/api/admin/health` while logged out — it must return HTTP `401 Unauthorized`.
3. Log in at `/login` with your admin email and password — `/admin` should now load cleanly.
4. Attempting to insert/update/delete rows with the public `anon` key outside `/admin` must be blocked by PostgreSQL RLS.
