# Sanjana Chinta — Portfolio & Admin CMS

Portfolio website for **Sanjana Chinta** (*Software Developer & Multi-Skilled Digital Creator — "Turning Ideas Into Digital Experiences."*), built with **React, TypeScript, Tailwind CSS**, and **Supabase** (PostgreSQL, Authentication, Storage, Row Level Security) plus a local Express API fallback for immediate preview.

---

## Features

- **Public Portfolio**: Hero, About Me, Technical & Creative Skills, Filterable Project Gallery with Image Carousel & Video Previews, Zilla Parishad Internship Experience, Education, Certifications, Freelance Services with Inquiry Prefill, and Contact Form.
- **Protected Admin Dashboard (`/admin`)**:
  - Add, edit, publish/unpublish, and delete projects (including confirmation prompts and storage cleanup).
  - Upload multiple project images and video demonstrations (or paste external links).
  - Add, edit, and delete technical & creative skills, freelance services, experiences, education, and certifications.
  - Toggle personal phone visibility, upload a replaceable profile photo, and upload a downloadable Resume PDF.
  - View, mark read/archived, and delete contact form submissions.
- **ZIP Export**: Download the complete runnable project source directly from the footer or `/api/export-zip`.

---

## 1. Prerequisites

- **Node.js** v18+ (`npm` v9+)
- A free **Supabase** account ([supabase.com](https://supabase.com)) for production database, auth, and media storage.
- A **Vercel** account ([vercel.com](https://vercel.com)) for deployment.

---

## 2. Local Installation

```bash
# 1. Unzip the project folder and enter it
cd sanjana-chinta-portfolio

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Start the development server
npm run dev
```

Visit `http://localhost:3000`.

> **Public Website vs. Private Admin Portal:**
> - The public portfolio (`http://localhost:3000/`) contains zero admin links or password setup forms.
> - The private Admin Login is at `http://localhost:3000/admin/login` and the protected dashboard is at `http://localhost:3000/admin/dashboard`.
> - If `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env` are left blank, the app runs in **Local Express Mode** (storing data in `data/portfolio-db.json` and uploads in `uploads/`), and `/admin/login` verifies `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` / server secrets.
> - Once `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured, the frontend seamlessly switches to **Supabase Mode** (PostgreSQL + Supabase Auth + Supabase Storage).

---

## 3. Configuring Supabase (Database, Auth, Storage & RLS)

1. Create a new project in [Supabase](https://supabase.com/dashboard).
2. Open **SQL Editor** in your Supabase project:
   - Paste the contents of `supabase/schema.sql` and click **Run**. This creates all tables, strict Row Level Security (RLS) policies, and the `portfolio-media` storage bucket.
   - Paste the contents of `supabase/seed.sql` and click **Run** to populate your initial projects, skills, experience, education, certifications, and services.
3. Create your Admin Account:
   - Go to **Authentication → Users → Add user** and create your admin login (e.g. `sanjanachinta127@gmail.com` with a strong password).
   - Copy the newly created **User UID**.
   - In **SQL Editor**, run:
     ```sql
     INSERT INTO public.admin_users (user_id, email)
     VALUES ('PASTE-YOUR-USER-UID-HERE', 'sanjanachinta127@gmail.com');
     ```
   - Only users listed in `public.admin_users` can modify portfolio data or read contact submissions.
4. Retrieve your public keys:
   - Go to **Project Settings → API**.
   - Copy **Project URL** → paste into `VITE_SUPABASE_URL` in `.env`.
   - Copy **anon / public key** → paste into `VITE_SUPABASE_ANON_KEY` in `.env`.
   - **Never** use or expose the `service_role` secret key in frontend code or `.env` `VITE_*` variables.

---

## 4. Deploying to Vercel

1. Push the project folder to a GitHub repository (make sure `.env` is NOT committed — `.gitignore` already excludes it).
2. Import the repository in **Vercel → Add New Project**.
3. Framework Preset: **Vite** (Build Command: `npm run build`, Output Directory: `dist`).
4. Add Environment Variables in Vercel Project Settings:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase `anon` public key
5. Click **Deploy**. `vercel.json` handles SPA routing for `/admin` and all routes.

---

## 5. Exporting a Fresh ZIP Archive

Run:
```bash
npm run export-zip
```
This generates `public/downloads/sanjana-chinta-portfolio.zip` containing all source files, SQL scripts, and configuration without `node_modules` or `.env` secrets.
