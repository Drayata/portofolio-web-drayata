# Indra Surya Adinata — Portfolio

A production-oriented personal portfolio built with Next.js App Router, strict TypeScript, and Tailwind CSS. The site is designed for quick recruiter scanning while giving each selected project a deeper, reusable case-study page.

## Before deploying

The email, GitHub username, LinkedIn username, timezone, and canonical domain are placeholders. Replace every item marked `TODO: replace before launch` in [`src/data/portfolio.ts`](src/data/portfolio.ts), then follow [`CONTENT_GUIDE.md`](CONTENT_GUIDE.md).

## Local development

Requires Node.js 20.9 or newer (Node.js 24 LTS is recommended) and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

```bash
npm run dev          # development server
npm run lint         # ESLint
npm run typecheck    # strict TypeScript check
npm run test:smoke   # Playwright Chromium smoke tests
npm run build        # production build
npm start            # serve the production build
```

Playwright may require a browser installation on a new machine:

```bash
npx playwright install chromium
```

## Structure

- `src/app` — App Router pages (Projects `/`, About `/about`, Certifications `/certifications`, case studies `/projects/[slug]`), metadata routes, OG image, and global design system
- `src/components/sections` — sections of the Projects (`/`) and About (`/about`) pages
- `src/components/projects` — reusable project cards and code-built previews
- `src/components/ui` — focused client interactions and shared UI
- `src/data/portfolio.ts` — central source of personal, project, skills, timeline, and SEO content
- `tests` — route, interaction, accessibility-surface, and responsive smoke tests

Project detail routes are statically generated from the `projects` array. Unknown slugs render the custom 404 page. Optional live/source actions render only when their URL is non-null.

## Traffic

The public pages report page views, time on screen and contact clicks to `/api/visit`, which stores them in Supabase. There is no third-party service and no cookie. `/admin` and `/admin/trafik` read the totals through the `traffic_report` database function; days and hours are in Asia/Jakarta.

- **What a visitor is.** A hash of the IP address, the browser's user agent and a salt derived from `SUPABASE_SECRET_KEY` and the date. The hash changes every day, so "Pengunjung" over several days is the sum of each day's unique visitors, not the number of different people. Someone who comes back on three days counts three times.
- **What is not stored.** IP addresses, user agents, query strings and full referrers. Only the source group (Google, LinkedIn, GitHub, Langsung, Lainnya) and the device type are kept.
- **What is not counted.** Bots, `/admin`, `npm run dev`, browsers that send Global Privacy Control, and any browser signed in to the admin.

Recording needs `SUPABASE_SECRET_KEY` on the server and `supabase/migrations/20261226000000_traffic.sql` in the database.

## Deployment

1. Complete the pre-launch replacements in `src/data/portfolio.ts`.
2. Run `npm run lint && npm run typecheck && npm run test:smoke && npm run build`.
3. Push the repository to your Git provider and import it into Vercel, or deploy to any platform that supports Next.js Node deployments.
4. Set the production domain in `seo.url`, rebuild, and verify `/sitemap.xml`, `/robots.txt`, and social previews.
