# Bharti Dental Clinic & Implant Centre | Orofit

Production React, Vite, Tailwind CSS, and Three.js web application for **Bharti Dental Clinic & Implant Centre (भारती दातांचा दवाखाना) | Orofit Dental Experts**, complete with interactive 3D dental visualizations, Supabase appointment storage, and a protected `/admin` clinic desk dashboard.

## Deploying to Netlify via GitHub

This repository is pre-configured with `netlify.toml`, `.nvmrc` (Node 22), and a serverless backend function (`netlify/functions/api.ts`) so both the React site (`/`, `/admin`) and all `/api/*` backend routes run automatically on Netlify with zero extra setup.

### 1. Push Code to GitHub
Create a new **private** repository on GitHub (or use AI Studio's **Export to GitHub** button), then push this project:

```bash
git init
git add .
git commit -m "Initial commit: Bharti Dental Clinic website & admin panel"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

*(Never commit a `.env` file with real keys — `.env*` is already ignored in `.gitignore`.)*

### 2. Initialize Supabase Database
In your **Supabase Dashboard → SQL Editor → New Query**, paste and run `supabase/schema.sql` once. This creates:
- `public.appointments` (with insert-only Row Level Security for public website visitors)
- `public.admin_credentials` (locked down strictly for server-side admin verification)

### 3. Connect GitHub Repo in Netlify
1. Log in to [Netlify](https://app.netlify.com) and click **Add new site → Import an existing project → GitHub**.
2. Select your repository. Netlify will automatically read `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Functions directory:** `netlify/functions`
   - **Node version:** `22`

### 4. Add Environment Variables in Netlify
Go to **Site configuration → Environment variables → Add a variable** and set these **server-side** values (do **not** prefix with `VITE_`):

| Variable | Description |
| --- | --- |
| `SUPABASE_URL` | Your Supabase project URL (`https://<project-id>.supabase.co`) |
| `SUPABASE_PUBLISHABLE_KEY` | Supabase **Publishable** (`sb_publishable_...`) key for saving public bookings |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase **Secret / `service_role`** key for the protected `/admin` panel |
| `ADMIN_USERNAME` | Your chosen Admin ID (e.g. `drbalaji.gimekar98@gmail.com`) |
| `ADMIN_PASSWORD` | Strong password (12+ characters recommended) for `/admin` sign-in |
| `SESSION_SECRET` | Random 32+ character string so admin sessions stay valid across serverless function instances |

> Generate a strong `SESSION_SECRET` locally with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### 5. Trigger Deploy
Click **Deploy site** (or **Trigger deploy → Clear cache and deploy site** after adding environment variables).

- **Public website:** `https://<your-site>.netlify.app/`
- **Doctor Admin Panel:** `https://<your-site>.netlify.app/admin`

## Local Development

```bash
npm install
npm run dev
```

The Express + Vite dev server runs on `http://localhost:3000`.
