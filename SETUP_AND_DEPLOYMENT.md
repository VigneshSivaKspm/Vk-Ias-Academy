# VK IAS ACADEMY — Setup & Deployment Guide

## Architecture Overview

- **Frontend:** React 19 + Vite + TypeScript (strict) + Tailwind CSS v4 + Motion + React Hook Form + Zod
- **Backend API:** Express 5 + Node.js built-in SQLite (`node:sqlite` `DatabaseSync`), mounted automatically in Vite (`dev` & `preview`) and standalone via `server/index.ts`
- **Integrity Controls:** Preview vs Production publication mode (`website_settings`), hidden unconfirmed contact slots, verification gates for Faculty/Results/Testimonials, automatic IST filtering of past batches.

## Local Development

1. Copy `.env.example` to `.env` and adjust secrets/admin credentials:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the Vite application (includes the embedded Express + SQLite API at `/api/*` on `http://localhost:5173`):
   ```bash
   npm run dev
   ```
   *(Or preview the production build locally with embedded API via `npm run build && npm run preview` on `http://localhost:4173`.)*

## Verification Commands

- **TypeScript Strict Check:** `npm run typecheck`
- **ESLint:** `npm run lint`
- **API & Integrity Integration Tests:** `npm test`
- **Production Frontend Build (`dist/`):** `npm run build`

## Production Deployment

1. Set environment variables (`NODE_ENV=production`, strong 32+ char `SESSION_SECRET`, `SITE_URL`, `CORS_ORIGIN`, `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD`).
2. Build the Vite SPA bundle:
   ```bash
   npm run build
   ```
3. Start the production Express server (serves both `/api/*` endpoints and static `dist/`):
   ```bash
   npm start
   ```
   *(On Windows CMD/PowerShell without POSIX env prefixing, run `npm run start:win` or set `$env:NODE_ENV="production"; npx tsx server/index.ts`.)*

## SEO & Sitemap

- `npm run build` generates `sitemap.xml`, `sitemap.html` (tree view) and `robots.txt`, then writes a prerendered `index.html` with its own title, description, canonical URL and structured data for every page.
- The page list lives in `shared/sitePages.ts`. When you add a route in `src/App.tsx`, add it there too.
- On Vercel these come from `shared/catalogData.ts`; rebuild after changing content. On the Node server `sitemap.xml` and `sitemap.html` follow the database.
- After the first deploy, verify `vkiasacademy.com` in [Google Search Console](https://search.google.com/search-console) and submit `https://vkiasacademy.com/sitemap.xml`.

## Chat Assistant (Groq)

- Set `GROQ_API_KEY` (and optionally `GROQ_MODEL`) in `.env` locally. Restart the dev server after changing it.
- **Vercel:** `.env` is not uploaded. Add `GROQ_API_KEY` under Project Settings → Environment Variables, then redeploy. `api/chat.ts` serves `/api/chat` there.
- On the Node server the assistant answers from the database, including admin edits. On Vercel it answers from `shared/catalogData.ts`.
- Never expose the key through a `VITE_` variable.

## Publishing Confirmed Academy Data

1. Visit `/admin` and sign in using the administrator credentials configured via `.env` (or `.env.example` defaults during initial local setup — **change immediately in production**).
2. Under **Settings & Flags**, populate verified phone, WhatsApp number, email, campus address, and office hours.
3. Under **Courses**, **Batches**, and **Resources**, switch approved blueprints from `preview` to `published`.
4. Switch **Publication Mode** from `preview` to `production` to hide all unconfirmed demonstration blueprints.
