# Deploy Courier-AI to Railway

This project is set up for **Railway** import from Git. Replit created the Dockerfile; the repo is Git-ready.

## 1. Push to GitHub

From the project root (`Courier-AI-main`):

```bash
cd "c:\Users\suhas\Downloads\Courier-AI-main\Courier-AI-main"
git push -u origin main
```

Remote is already set to:  
`https://github.com/suhas883/Courier-AI-Railway-Production.git`

If push fails (proxy/VPN/firewall), run it from your own terminal or fix Git/network settings.

## 2. Import into Railway

1. Open [Railway](https://railway.app) and sign in.
2. **New Project** â†’ → **Deploy from GitHub repo**.
3. Choose **suhas883/Courier-AI-Railway-Production**.
4. Railway will detect the **Dockerfile** and use it for build & run.
5. Add **environment variables** (e.g. `DATABASE_URL`, `PORT` is set by Railway).
6. Deploy. Railway builds the image and runs `node dist/index.js` on the injected `PORT`.

## What's configured

- **`.gitignore`**: `replit_code` and other Replit-specific paths excluded.
- **`Dockerfile`**: Multi-stage build, `npm run build` â†’ `node dist/index.js`, `PORT` from env.
- **Server**: Uses `process.env.PORT || "5000"`, so Railway's `PORT` works.

## How to see the frontend

- The **frontend (React SPA) is served at the root URL**.
- In Railway: **Project** -> **Service** -> **Settings** -> **Networking** -> **Generate Domain** (if needed). Use the **public URL** (e.g. `https://your-app.up.railway.app`).
- Open that URL in a browser. The app serves the UI at `/` and the API at `/api/*` on the same domain.

## If the app keeps crashing

1. **`DATABASE_URL`** - Required. Add it under **Service** -> **Variables**: `DATABASE_URL` = your Postgres connection string (Railway Postgres or Neon).
2. **Logs** - **Deployments** -> latest -> **View Logs**. Check for `DATABASE_URL must be set`, DB connection errors, or `EADDRINUSE`.
3. **Recent fixes** - Removed `reusePort`; stopped re-throwing in the error handler (both could crash the process).

## Optional: Root directory

If you deploy from a **monorepo** and the app lives in a subfolder, set that subfolder as the **Root Directory** for the Railway service (e.g. `Courier-AI-main`). For a repo that contains only this app, leave it blank.
