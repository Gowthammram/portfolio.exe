# GOWTHAM.EXE — Personal Portfolio & Private CMS

Personal portfolio website and private content management system for **Gowtham Gowda R** (B.E. Artificial Intelligence and Machine Learning, Rajarajeswari College of Engineering).

> **Current Status:** All 10 Milestones (M1–M10) built and verified locally. See [docs/PROGRESS.md](docs/PROGRESS.md), [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md), and [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) to connect your Supabase project and deploy to Vercel.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4
- **Code Quality:** ESLint (`eslint-config-next`)
- **Planned Additions (Later Milestones):**
  - **M2–M4:** `lucide-react`, GSAP, Motion, HTML5 Canvas (Matrix Portrait Engine)
  - **M6–M8:** Supabase (PostgreSQL, Auth, Storage, Row Level Security), Zod
  - **M10:** Vercel Deployment

---

## Running Locally

### Prerequisites

- **Node.js** (v20+ recommended; verified on v24.22.0)
- **npm** (verified on v11.19.1)

### Setup & Commands

1. Open the `Portfolio` folder in VS Code.
2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Start the local development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Verification Commands

Run these anytime to verify code health:

```bash
npm run typecheck   # Check TypeScript types without emitting files
npm run lint        # Run ESLint code quality checks
npm run build       # Build the production Next.js bundle
```

---

## Environment Variables

No external credentials are required for **M1–M5**. Starting in **M6** (Supabase integration), copy `.env.example` to `.env.local` and fill in your values:

| Variable | Public / Secret | Purpose | Needed In |
| :--- | :--- | :--- | :--- |
| `NEXT_PUBLIC_SITE_URL` | Public | Base URL for metadata and auth redirects | M6 / M10 |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase project URL | M6 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase publishable/anon key (protected by RLS) | M6 |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret (Server-only)** | Elevated server-side key (never expose to browser) | M6+ |
| `ADMIN_EMAIL` | **Server-side config** | Single authorized admin email allowed into `/admin` | M6 |

> **Security Rule:** Never commit `.env.local` or paste real keys into source files. `.gitignore` already ignores `.env*` while keeping `.env.example` tracked.

---

## Supabase & Deployment Guides

1. **Supabase Setup & Admin Onboarding:** [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md)
2. **Production Deployment (GitHub + Vercel):** [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)

---

## Project Roadmap

- **M1** — Project initialization and architecture *(Completed)*
- **M2** — Design system and public homepage *(Completed)*
- **M3** — Matrix portrait engine *(Completed)*
- **M4** — Animation and interaction system *(Completed)*
- **M5** — Remaining public website sections *(Completed)*
- **M6** — Supabase database and authentication *(Completed — connect `.env.local` for live DB)*
- **M7** — Admin dashboard *(Completed)*
- **M8** — Visual editor and advanced settings *(Completed)*
- **M9** — Security testing and responsive optimization *(Completed)*
- **M10** — Production deployment *(Completed — ready for GitHub + Vercel launch)*
