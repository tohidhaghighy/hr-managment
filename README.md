# هم‌مسیر (Hammasir) — HR careers & recruitment app

A Persian (RTL) careers site with an HR admin panel, built with Next.js 16 (App Router), React 19 and Tailwind CSS 4.

> **Full guide:** [PROJECT_GUIDE.md](PROJECT_GUIDE.md) covers running, deploying (PM2, nginx, Docker), backups, the complete project structure and troubleshooting.

## Features

**Public careers site**

- Lists all open positions (published and not yet expired) with search and filters: category, employment type, work mode, experience level.
- Job page with rich-text description, responsibilities, requirements, benefits, salary, openings and deadline.
- Application form with résumé upload (PDF / DOC / DOCX, max 5 MB, drag & drop), server-side validation and a tracking code.
- Light (orange & white) and dark themes with a switch; the choice is remembered.
- All dates and times are shown in the Solar Hijri (Jalali) calendar, Tehran time.

**HR admin panel** (`/admin`)

- Dashboard: open positions, applications, pipeline, positions closing soon.
- Jobs: create / edit / delete, draft–published–closed status, category, location, work mode, type, level, salary range, openings.
- Rich text editor (bold, italic, underline, headings, lists, quotes, links) for the job content.
- Jalali date-time picker for the expiry time; a position closes automatically when it expires.
- Categories: create / rename / delete.
- Applications: search, filter by position and stage, rating, internal notes, stage changes, résumé preview/download, CSV export.

## Run it

Requires Node.js 22.13+ (uses the built-in `node:sqlite` module; developed on Node 24).

```bash
npm install
npm run dev      # http://localhost:3000
```

Production:

```bash
npm run build
npm start
```

## Configuration (`.env.local`, see `.env.example`)

| Variable | Purpose |
| --- | --- |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | The HR admin account. Only a salted scrypt hash is stored; change the values and restart to rotate. |
| `NEXT_PUBLIC_SITE_URL` | Public origin, e.g. `https://careers.example.com`. Used for canonical URLs, sitemap, robots.txt and structured data. **Set this in production.** |
| `GOOGLE_SITE_VERIFICATION` | Optional Search Console token. |
| `DATA_DIR` | Optional folder for the database and uploads (default `./data`). |

## Where data is stored

| What | Where |
| --- | --- |
| Jobs, categories, applications, admin, sessions | SQLite database `data/hr.db` |
| Uploaded résumés | `data/uploads/` (not public; served only to a signed-in admin) |

Back up the whole `data/` folder. On first run the database is created and filled with sample categories and jobs, which you can edit or delete in the admin panel.

## SEO and AI discoverability

- Per-page `<title>`, description, keywords, canonical URL, Open Graph and Twitter card tags (`src/app/layout.tsx`, job page `generateMetadata`).
- schema.org JSON-LD: `Organization`, `WebSite` (with search action) and `ItemList` on the listing; `JobPosting` (Google for Jobs) and `BreadcrumbList` on each open position.
- `/sitemap.xml` (open positions only, generated per request), `/robots.txt` (admin and API disallowed, AI crawlers explicitly allowed), `/manifest.webmanifest`, SVG icon and a default share image.
- `/llms.txt` and `/llms-full.txt`: Markdown summaries of the open positions for language models.
- Closed / expired positions are served with `noindex` and without `JobPosting` markup; the admin area and API send `X-Robots-Tag: noindex`.
- Semantic HTML (`article`, `header`, `nav`, `time`), `lang="fa"`, `dir="rtl"`.

## Project structure

```
src/
  app/                 Routing only: pages, layouts, route handlers, metadata files
    (site)/            Public careers site (listing, job page)
    admin/             Login and the admin panel
    api/               Résumé download, CSV export
    robots.ts, sitemap.ts, manifest.ts, llms.txt/, opengraph-image.tsx, icon.svg
  config/site.ts       Brand, locale, time zone, site URL
  features/            One folder per domain area
    jobs/              constants, types, queries, actions, format, structured-data, components/
    applications/      constants, types, queries, actions, submit-application, components/
    categories/        types, queries, actions, components/
    auth/              session, password, actions, components/
    dashboard/         queries
  components/
    ui/                Generic building blocks (badge, field, buttons, theme toggle, rich text)
    form/              Rich text editor, Jalali date-time picker
    admin/             Admin navigation and page chrome
    seo/               JSON-LD helper
  lib/                 Framework-agnostic helpers (utils, form parsing, jalali, rich-text, seo)
  server/              Server-only infrastructure: db (client, schema, seed), shared mutations
```

Rules of thumb: `app/` stays thin and composes features; a feature never imports from another feature's `components/`; everything that touches the database or the session is `server-only`; every Server Action re-checks the admin session.

## Notes

- Site name and tagline: `src/config/site.ts`. Colours and the dark theme: `src/app/globals.css`.
- The Vazirmatn font (SIL Open Font License) is bundled in `src/app/fonts`, so nothing is fetched from external font services.
- Job content is stored as sanitised HTML (allow-listed tags only); older plain-text content is converted automatically.
