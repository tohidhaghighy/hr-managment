# هم‌مسیر (Hammasir) — Run, Deploy & Project Structure

A practical guide to running the app locally, deploying it to a server, and finding your way around the code.

- [1. Requirements](#1-requirements)
- [2. Configuration](#2-configuration)
- [3. Run locally](#3-run-locally)
- [4. Deploy to production](#4-deploy-to-production)
- [5. Operating the app](#5-operating-the-app)
- [6. Project structure](#6-project-structure)
- [7. Where to change things](#7-where-to-change-things)
- [8. Troubleshooting](#8-troubleshooting)

---

## 1. Requirements

| Tool | Version | Why |
| --- | --- | --- |
| Node.js | **22.13 or newer** (developed on 24) | The app uses Node's built-in `node:sqlite` module. Older versions fail at startup. |
| npm | Comes with Node | Installs dependencies and runs the scripts. |

No database server, Redis or other service is needed. Data lives in one SQLite file plus a folder of uploaded résumés.

Check your version:

```bash
node -v
```

---

## 2. Configuration

All settings are environment variables. For local work and simple servers, put them in a file named **`.env.local`** in the project root (copy `.env.example` to start). This file is ignored by git.

| Variable | Required | Read at | Purpose |
| --- | --- | --- | --- |
| `ADMIN_USERNAME` | Yes | Server start | Username of the HR admin account. |
| `ADMIN_PASSWORD` | Yes | Server start | Password of the HR admin. Only a salted hash is stored in the database. Change it here and restart to rotate it (existing sessions are signed out). |
| `NEXT_PUBLIC_SITE_URL` | Yes in production | **Build time and server start** | Public address of the site, e.g. `https://careers.example.com`. Used in canonical links, `sitemap.xml`, `robots.txt`, `llms.txt` and structured data. Its host is also trusted for form submissions behind a reverse proxy. No trailing slash. |
| `ALLOWED_ORIGINS` | No | Server start | Extra hosts allowed to submit forms, comma-separated (a second domain, or `*.example.com`). |
| `DATA_DIR` | No | Server start | Folder for the database and uploads. Default: `./data` inside the project. |
| `GOOGLE_SITE_VERIFICATION` | No | Build time | Google Search Console verification token. |
| `PORT` | No | Server start | Port for `npm start` (default 3000). |

Two things to remember:

- `NEXT_PUBLIC_SITE_URL` is baked into pages when you run `npm run build`, and read again when the server starts (to decide which domain may submit forms). If you change it, **build again and restart**.
- `.env.local` is not in git. Every machine (your PC, the server) has its own copy, so pulling new code never changes these values.
- When the server starts, the log prints `Form submissions accepted from: …`. Your public domain must appear there.
- If no admin variables are set, nobody can sign in to `/admin`.

---

## 3. Run locally

```bash
npm install
npm run dev
```

Then open:

| Address | What |
| --- | --- |
| http://localhost:3000 | Public careers site |
| http://localhost:3000/admin | HR admin panel (sign in with the account from `.env.local`) |

On first start the app creates `data/hr.db` and fills it with sample categories and jobs. Edit or delete them from the admin panel.

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload. |
| `npm run build` | Production build into `.next/`. |
| `npm start` | Serves the production build. Run `npm run build` first. |
| `npm run lint` | ESLint. |
| `npx tsc --noEmit` | Type-check. |
| `npx next typegen` | Regenerates route types (run after adding or renaming routes if the type-check complains about `PageProps`). |

To start again with a clean database, stop the server and delete the `data` folder.

---

## 4. Deploy to production

### 4.1 What kind of hosting fits

The app writes to the local disk (SQLite file and résumé files), so it needs:

- a **long-running Node.js server** (VPS, dedicated server, or a container), and
- a **persistent disk** for the data folder.

It is **not suited to serverless platforms with read-only or temporary disks** (for example Vercel or Netlify functions): the database and uploads would be lost. Run **one instance** only; SQLite and the login rate-limiter are not shared between processes.

### 4.2 Build and start

On the server:

```bash
git clone <your-repository> hammasir      # or copy the project folder
cd hammasir
npm ci                                   # exact versions from package-lock.json
cp .env.example .env.local               # then edit the values
npm run build
npm start                                # listens on port 3000
```

Use another port with `PORT=8080 npm start` (PowerShell: `$env:PORT=8080; npm start`).

> The examples in 4.3–4.5 are standard setups written for this app. They were not executed on the development machine, so treat them as starting points.

### 4.3 Keep it running (PM2)

```bash
npm install -g pm2
pm2 start npm --name hammasir -- start
pm2 save
pm2 startup        # prints a command that makes PM2 start on boot
```

Useful commands: `pm2 logs hammasir`, `pm2 restart hammasir`, `pm2 status`.

On Linux you can use a systemd service instead; on Windows, PM2 or a service wrapper such as NSSM works.

### 4.4 Reverse proxy and HTTPS (nginx)

Serve the app behind nginx (or Caddy, Traefik, IIS) with a TLS certificate.

```nginx
server {
    listen 443 ssl http2;
    server_name careers.example.com;

    ssl_certificate     /etc/letsencrypt/live/careers.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/careers.example.com/privkey.pem;

    # Résumé uploads are up to 5 MB; the app accepts request bodies up to 6 MB.
    client_max_body_size 6m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        # Pages stream their content; do not buffer it.
        proxy_buffering off;
    }
}

server {
    listen 80;
    server_name careers.example.com;
    return 301 https://$host$request_uri;
}
```

Why each header matters for this app:

| Header | Effect |
| --- | --- |
| `Host` / `X-Forwarded-Host` | Form submissions are checked against the address the browser shows. The host of `NEXT_PUBLIC_SITE_URL` is always accepted, so forms keep working even if the proxy forwards its own host; forwarding the real host is still the cleaner setup. |
| `X-Forwarded-Proto` | When it is `https`, the admin session cookie is marked `Secure`. |
| `X-Forwarded-For` | The login rate limit (5 failed attempts per 15 minutes) is counted per visitor IP. |

#### IIS (Windows Server)

IIS with Application Request Routing replaces the `Host` header with the backend address (for example `localhost:3031`) by default. The app handles this as long as `NEXT_PUBLIC_SITE_URL` is your public address. To make IIS forward the original host as well, run once in an elevated PowerShell:

```powershell
& "$env:windir\system32\inetsrv\appcmd.exe" set config -section:system.webServer/proxy /preserveHostHeader:"True" /commit:apphost
```

Also raise the upload limit to at least 6 MB (`maxAllowedContentLength` in request filtering) so résumé uploads are not blocked.

### 4.5 Docker (optional)

`Dockerfile`:

```dockerfile
FROM node:24-slim
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
# Baked into the build: pass your real address with --build-arg.
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
RUN npm run build

ENV NODE_ENV=production
ENV DATA_DIR=/data
VOLUME /data
EXPOSE 3000
CMD ["npm", "start"]
```

Add a `.dockerignore` containing `node_modules`, `.next`, `data` and `.env*`.

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://careers.example.com -t hammasir .

docker run -d --name hammasir -p 3000:3000 \
  -v hammasir-data:/data \
  -e ADMIN_USERNAME=your-admin \
  -e ADMIN_PASSWORD='your-strong-password' \
  hammasir
```

The named volume `hammasir-data` keeps the database and résumés across container updates.

### 4.6 Checklist before going live

- [ ] `NEXT_PUBLIC_SITE_URL` is the real `https://` address, and the app was built after setting it.
- [ ] `ADMIN_PASSWORD` is a strong, unique password (not the development one).
- [ ] The site is served over HTTPS and the proxy sends the headers from 4.4.
- [ ] The `data` folder is on a persistent disk and included in backups.
- [ ] Sample jobs and categories are edited or removed.
- [ ] `https://your-domain/sitemap.xml`, `/robots.txt` and `/llms.txt` show your real domain.
- [ ] Site name, description and keywords in `src/config/site.ts` are final.

---

## 5. Operating the app

### Where data is stored

| What | Location |
| --- | --- |
| Jobs, categories, applications, admin account, sessions | `data/hr.db` (SQLite; `hr.db-wal` and `hr.db-shm` sit next to it while running) |
| Uploaded résumés | `data/uploads/` — outside the public folder; only a signed-in admin can download them |

### Backup and restore

Back up the **whole `data` folder**. The safest way is to stop the app, copy the folder, and start it again. To restore, stop the app, put the folder back, and start it.

### Updating to a new version

```bash
git pull
npm ci
npm run build
pm2 restart hammasir
```

The database schema is created automatically on start, and the `data` folder is never touched by a build.

### Changing the admin password

Edit `ADMIN_PASSWORD` in `.env.local` (or the container's environment) and restart the app.

---

## 6. Project structure

```
hr-app/
├── .env.example            Template for .env.local
├── next.config.ts          Next.js config: upload size limit, security and noindex headers
├── package.json            Scripts and dependencies
├── data/                   Created at runtime: hr.db + uploads/ (not in git)
├── public/                 Static files served as-is
└── src/
    ├── app/                ROUTING ONLY — pages, layouts, route handlers, metadata files
    │   ├── layout.tsx              Root layout: font, RTL, theme script, default SEO metadata
    │   ├── globals.css             Tailwind theme, colours, dark theme, rich-text styles
    │   ├── not-found.tsx           404 page
    │   ├── icon.svg                Favicon / app icon (the logo mark)
    │   ├── opengraph-image.tsx     Default social share image
    │   ├── robots.ts               /robots.txt
    │   ├── sitemap.ts              /sitemap.xml (open positions)
    │   ├── manifest.ts             /manifest.webmanifest
    │   ├── llms.txt/route.ts       /llms.txt (summary for AI assistants)
    │   ├── llms-full.txt/route.ts  /llms-full.txt (full text of all positions)
    │   ├── (site)/                 Public site (shared header and footer)
    │   │   ├── layout.tsx
    │   │   ├── page.tsx                    Home: hero, filters, list of open positions
    │   │   └── jobs/[slug]/page.tsx        Job page + application form
    │   ├── admin/
    │   │   ├── login/page.tsx              Admin sign-in
    │   │   └── (panel)/                    Everything behind sign-in (shared sidebar)
    │   │       ├── layout.tsx
    │   │       ├── page.tsx                        Dashboard
    │   │       ├── jobs/page.tsx                   Job list
    │   │       ├── jobs/new/page.tsx               Create job
    │   │       ├── jobs/[id]/edit/page.tsx         Edit job
    │   │       ├── categories/page.tsx             Categories
    │   │       ├── applications/page.tsx           Application list
    │   │       └── applications/[id]/page.tsx      Application detail and review
    │   └── api/
    │       ├── resumes/[id]/route.ts       Résumé download (admin only)
    │       └── applications/export/route.ts  CSV export (admin only)
    │
    ├── config/
    │   └── site.ts                 Brand name, tagline, description, keywords, time zone, site URL
    │
    ├── features/               ONE FOLDER PER DOMAIN AREA
    │   ├── jobs/
    │   │   ├── constants.ts            Employment types, work modes, levels, statuses, currencies
    │   │   ├── types.ts                Job types
    │   │   ├── queries.ts              Database reads
    │   │   ├── actions.ts              Server Actions: save, publish/close, delete
    │   │   ├── format.ts               Salary formatting
    │   │   ├── structured-data.ts      JobPosting / ItemList schema, "is open" rule
    │   │   ├── llms.ts                 Builds llms.txt content
    │   │   └── components/             job-card, job-filters, job-form, job-status-badge
    │   ├── applications/
    │   │   ├── constants.ts            Stages, referral sources, résumé limits
    │   │   ├── types.ts, queries.ts
    │   │   ├── submit-application.ts   Public Server Action: validate + store an application
    │   │   ├── actions.ts              Admin Server Actions: review, delete
    │   │   └── components/             apply-form, review-form, application-status-badge
    │   ├── categories/             types, queries, actions, components/category-forms
    │   ├── auth/
    │   │   ├── session.ts              Login, logout, session cookie, requireAdmin, rate limit
    │   │   ├── password.ts             Password hashing (scrypt)
    │   │   ├── actions.ts              Login / logout Server Actions
    │   │   └── components/login-form.tsx
    │   └── dashboard/queries.ts    Dashboard statistics
    │
    ├── components/             SHARED, DOMAIN-FREE UI
    │   ├── ui/                     index (Badge, Field, EmptyState), logo, submit-button,
    │   │                           theme-toggle, rich-text
    │   ├── form/                   rich-editor (Tiptap), jalali-datetime-picker
    │   ├── admin/                  admin-nav, page-parts (page header, tabs, notices)
    │   └── seo/json-ld.tsx         Renders schema.org structured data
    │
    ├── lib/                    FRAMEWORK-AGNOSTIC HELPERS
    │   ├── utils.ts                Class names, Persian digits, date and time formatting
    │   ├── jalali.ts               Solar Hijri calendar conversion
    │   ├── form.ts                 Form parsing and the shared form-state type
    │   ├── rich-text.ts            HTML sanitising for editor content (server only)
    │   ├── request-time.ts         "Now" for the current request
    │   └── seo.ts                  Organization / WebSite / Breadcrumb schema
    │
    └── server/                 SERVER-ONLY INFRASTRUCTURE
        ├── db/index.ts             SQLite connection and query helpers
        ├── db/schema.ts            Table definitions
        ├── db/seed.ts              Sample data for the first run
        └── mutations.ts            Helpers shared by Server Actions
```

### How the layers depend on each other

```
app  →  features  →  components / lib / server / config
```

- `app/` stays thin: a page reads data through a feature's `queries.ts` and renders the feature's components.
- A feature may use `components/`, `lib/`, `server/` and `config/`, but not another feature's `components/`.
- Anything that touches the database or the session imports `server-only`, so it can never end up in browser code.
- Every admin Server Action and private route calls `requireAdmin()` / `getAdmin()` itself; hiding a button is never the only protection.

### How a request flows

1. **Reading:** page (`app/`) → `features/*/queries.ts` → `server/db`.
2. **Writing:** form component → Server Action in `features/*/actions.ts` → validation → `server/db` → the page refreshes.
3. **Résumé upload:** `submit-application.ts` checks the type, size and file signature, then saves the file under `data/uploads/` with a random name.

---

## 7. Where to change things

| I want to change… | Edit |
| --- | --- |
| Site name, tagline, description, keywords | `src/config/site.ts` |
| Time zone for all dates | `TIME_ZONE` in `src/config/site.ts` |
| Colours, dark theme | `src/app/globals.css` |
| Logo | `src/components/ui/logo.tsx` and `src/app/icon.svg` |
| Home page texts (hero, benefits, hiring steps) | `src/app/(site)/page.tsx` |
| Header and footer | `src/app/(site)/layout.tsx` |
| Application form fields | `src/features/applications/components/apply-form.tsx` and `submit-application.ts` |
| Job form fields | `src/features/jobs/components/job-form.tsx` and `features/jobs/actions.ts` |
| Employment types, levels, currencies | `src/features/jobs/constants.ts` |
| Application stages | `src/features/applications/constants.ts` |
| Résumé size or allowed formats | `src/features/applications/constants.ts` (and `bodySizeLimit` in `next.config.ts`, and the proxy's upload limit) |
| Database tables | `src/server/db/schema.ts` |
| Sample data | `src/server/db/seed.ts` |
| SEO defaults, robots, sitemap | `src/app/layout.tsx`, `src/app/robots.ts`, `src/app/sitemap.ts` |

Adding a column to an existing database: `schema.ts` only creates missing tables, so for a database that already has data, add the column with an `ALTER TABLE` statement as well.

---

## 8. Troubleshooting

| Problem | Likely cause and fix |
| --- | --- |
| `Cannot find module 'node:sqlite'` or a similar startup error | Node is older than 22.13. Upgrade Node. |
| Cannot sign in; message says no admin account is configured | `ADMIN_USERNAME` / `ADMIN_PASSWORD` are missing. Add them and restart. |
| "Too many attempts" on the login page | Five failed logins in 15 minutes. Wait, or restart the app to clear the counter. |
| Signed out right after signing in (behind a proxy) | The proxy is not sending `X-Forwarded-Proto`, or the site is opened over a different scheme than the proxy reports. See 4.4. |
| Forms fail in production; the log says `Invalid Server Actions request` and `x-forwarded-host ... does not match origin` | The proxy forwards its own host and the public domain is not trusted. In the **server's** `.env.local`, set `NEXT_PUBLIC_SITE_URL` to the public address (or add the domain to `ALLOWED_ORIGINS`), run `npm run build` and restart. Then check the startup log line `Form submissions accepted from: …` shows your domain. See 4.4. |
| `ExperimentalWarning: SQLite is an experimental feature` in the log | Harmless notice from Node about the built-in database module. |
| Résumé upload fails with a 413 error | The proxy's body-size limit is below 6 MB (`client_max_body_size` in nginx). |
| Sitemap or canonical links show `localhost` | `NEXT_PUBLIC_SITE_URL` was not set when building. Set it and run `npm run build` again. |
| Data disappeared after a redeploy | The `data` folder is not on a persistent disk or volume. See 4.1 and 4.5. |
| Port 3000 already in use | Start on another port: `PORT=3001 npm start`. |
| Type errors about `PageProps` or `LayoutProps` after adding a route | Run `npx next typegen`. |
