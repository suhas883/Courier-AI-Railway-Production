# Deploy LiveTrackings to Vercel

LiveTrackings.com — package tracking with **TrackingMore API** + **OpenRouter (Gemini)**. Deploy on Vercel (no Replit).

## 1. Create repo and push

```bash
cd "path/to/Courier-AI-main"   # project root (where package.json, api/, server/, client/ live)
git init
git add -A
git commit -m "LiveTrackings Vercel-ready"
git remote add origin https://github.com/YOUR_USER/live-trackings-vercel.git
git branch -M main
git push -u origin main
```

Create the GitHub repo `live-trackings-vercel` first (empty, no README).

## 2. Import in Vercel

1. Open [vercel.com](https://vercel.com) → **Add New** → **Project**.
2. Import **live-trackings-vercel** from GitHub.
3. **Build Command:** `npm run build` (default)  
   **Output Directory:** `dist/public`  
   **Install Command:** `npm install`
4. Add **Environment Variables** (Project or Production):
   - `TRACKINGMORE_API_KEY` — [TrackingMore API](https://www.trackingmore.com/) key (required for tracking).
   - `OPENROUTER_API_KEY` — [OpenRouter](https://openrouter.ai/) key (required for AI chat + enhancements).
   - `DATABASE_URL` — Postgres connection string (optional). If omitted, tracking works but **history** and **license** are disabled.

5. Deploy. Vercel builds the frontend, runs the API as serverless.

## 3. URLs

- **Frontend:** `https://your-project.vercel.app/`
- **API:** `https://your-project.vercel.app/api/health`, `/api/track`, `/api/chat`, etc.

## 4. Local dev

```bash
npm install
npm run dev
```

Runs Vite dev server + Express. Set `TRACKINGMORE_API_KEY` and `OPENROUTER_API_KEY` in `.env` (or env).

## 5. Notes

- **Publish / n8n:** `/api/save-page` and `/api/publish` are disabled on Vercel (read-only filesystem).
- **DB:** Use Neon, Vercel Postgres, or any Postgres. Run `drizzle-kit push` with `DATABASE_URL` set to create tables.
