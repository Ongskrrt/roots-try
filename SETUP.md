# Roots: GitHub, server, then Android APK

Changes made to the Figma Make export:
- `src/payload.config.ts` now uses a standard Payload config with Postgres (the Figma backend is gone).
- Removed `@payloadcms/figma` and `@payloadcms/plugin-mcp`, the Figma image loader and the custom logout route.
- `pnpm-lock.yaml` was deleted because it no longer matched. It is regenerated on first install.
- Added `mobile/` (Capacitor Android wrapper) and `.github/workflows/android-apk.yml`.

Nothing here was built or run when these files were prepared, so expect to fix a few errors on the first build.

## 1. Put it on GitHub
Create a repo, upload everything in this folder, then open it in a Codespace (green Code button, Codespaces).

## 2. One-time commands (in the Codespace terminal)
```
corepack enable
pnpm install
cp .env.example .env     # fill in DATABASE_URL and PAYLOAD_SECRET
pnpm generate:importmap
pnpm generate:types
pnpm migrate:create initial
git add -A && git commit -m "Standalone Payload + migrations" && git push
```
Committing the new `pnpm-lock.yaml` and `src/migrations/` is required.

## 2b. Load the demo content (optional)
```
pnpm seed
```
Inserts the "Programming Fundamentals" pack (1 root, 1 topic, 2 subtopics, 8 lessons), all Published. Safe to re-run: it updates existing nodes instead of duplicating them. Needs `DATABASE_URL` and `PAYLOAD_SECRET` set, and the database migrated (`pnpm migrate`). On Railway, run it from the service shell or locally against the Railway `DATABASE_URL`.

## 3. Deploy the server (Railway suggested)
- New project, Deploy from GitHub repo, then add a PostgreSQL database.
- Variables: `DATABASE_URL` (reference the Postgres one), `PAYLOAD_SECRET` (any long random string), `NEXT_PUBLIC_SITE_URL` (the public https URL Railway gives you).
- Start command: `pnpm start:prod`
- Open `https://YOUR-URL/admin` and create the first admin account. Then open Users there and set your own account's role to `admin` if you want the in-app admin view.
- Uploaded diagrams are stored on the server disk. Add a Railway volume or they vanish on redeploy.

## 4. Build the APK
- Repo, Settings, Secrets and variables, Actions, Variables tab: add `APP_URL` = your https server URL.
- Actions tab, Build Android APK, Run workflow.
- Download `roots-debug-apk` from the run's Artifacts, unzip it, and install `app-debug.apk` on your phone (allow installs from unknown sources).

The APK is a shell around your hosted app, so it needs internet and always shows the latest deployed version.
