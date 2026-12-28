# Indra Surya Adinata — Portfolio

A personal portfolio built with Next.js App Router, strict TypeScript and Tailwind CSS, with a private admin at `/admin` for its content and traffic. Content, sign-in and images live in Supabase. Without Supabase the site serves the starting content in `src/data/portfolio.ts` and the admin stays closed.

To change what the site says, see [`CONTENT_GUIDE.md`](CONTENT_GUIDE.md). Before changing the code, read [`PRD.md`](PRD.md) for what it must do and [`DESIGN.md`](DESIGN.md) for how it must look.

## Local development

Requires Node.js 22.18 or newer and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Setting up Supabase

Menu names in Supabase may differ slightly.

1. Create a project at [supabase.com](https://supabase.com). Under **Authentication**, turn off new user sign-ups.
2. In the **SQL Editor**, run each file in `supabase/migrations/` once, oldest first.
3. Copy `.env.example` to `.env.local` and fill in the three Supabase values from **Settings > API Keys** and the **Connect** dialog. `SUPABASE_SECRET_KEY` bypasses all access rules: keep it on the server and out of Git.
4. Under **Authentication > Users**, add your account with a confirmed email address and a password.
5. In the SQL Editor, make that account an admin:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

6. Run `npm run seed`. It copies `src/data/portfolio.ts` into the empty database, and running it again never changes existing content.
7. Run `npm run dev` and sign in at [http://localhost:3000/admin](http://localhost:3000/admin).

## Scripts

```bash
npm run dev          # development server
npm run lint         # ESLint
npm run typecheck    # strict TypeScript check
npm run test:smoke   # Playwright Chromium smoke tests
npm run build        # production build
npm run seed         # fill an empty database with the starting content
npm start            # serve the production build
```

Playwright may require a browser installation on a new machine:

```bash
npx playwright install chromium
```

### Tests that need a database

`npm run test:smoke` starts the development server, which uses the Supabase project in `.env.local`. Stop `npm start` first: the tests reuse whatever runs on port 3000, and some need the development server. Tests that need more than you have configured are skipped, and their names say what is missing:

| Variables in `.env.local` | What they add |
| --- | --- |
| The Supabase variables | Every Server Action refuses visitors who are not signed in |
| `TEST_ADMIN_EMAIL`, `TEST_ADMIN_PASSWORD` | Drafts stay private, and the admin screens fit 360px and 1440px |
| `TEST_USER_EMAIL`, `TEST_USER_PASSWORD` | Every Server Action refuses an account that is not in `admins` |

The draft test creates one draft project named `test-draft-…` and deletes it afterwards. It is never published. A separate Supabase project for testing is still the safer choice.

## Structure

- `src/app/(site)` — public pages: home `/`, all projects `/projects`, About `/about`, Certifications `/certifications`, case studies `/projects/[slug]`
- `src/app/admin` — the admin, its Server Actions (`(panel)/actions.ts`) and its own stylesheet, scoped to `.ad`
- `src/app/api/visit` — records visits
- `src/components` — `sections`, `projects`, `layout` and `ui` for the public site, `admin` for the admin
- `src/lib/content.ts` — the only module that reads content, from Supabase or from `src/data/portfolio.ts`
- `src/lib/schemas.ts` — what the admin may save
- `src/lib/completeness.ts` — the rules behind "Kelengkapan konten"
- `src/proxy.ts` — refreshes the session and sends signed-out visitors to the login page
- `supabase/migrations` — tables, access rules and database functions
- `scripts/seed.ts` — fills an empty database
- `tests` — Playwright tests

Public pages are cached, and saving in the admin refreshes the pages it affects. Changes made directly in Supabase appear within about an hour. If the database cannot be read, the error is logged and the site does not fall back to the starting content.

Every admin page and every Server Action checks for an admin on the server, and row level security checks again in the database.

## Traffic

The public pages report page views, time on screen and contact clicks to `/api/visit`, which stores them in Supabase. There is no third-party service and no cookie. `/admin` and `/admin/trafik` read the totals through the `traffic_report` database function; days and hours are in Asia/Jakarta.

- **What a visitor is.** A hash of the IP address, the browser's user agent and a salt derived from `SUPABASE_SECRET_KEY` and the date. The hash changes every day, so "Pengunjung" over several days is the sum of each day's unique visitors, not the number of different people. Someone who comes back on three days counts three times.
- **What is not stored.** IP addresses, user agents, query strings and full referrers. Only the source group (Google, LinkedIn, GitHub, Langsung, Lainnya) and the device type are kept.
- **What is not counted.** Bots, `/admin`, `npm run dev`, browsers that send Global Privacy Control, and any browser signed in to the admin. To see a visit locally, run `npm run build && npm start` and open the site in a private window.

Recording needs `SUPABASE_SECRET_KEY` on the server. Replacing that key also changes the salt, so visitors on that day can be counted twice.

## Deployment

1. Finish the list under "Perlu dibereskan" in the admin, including **Domain utama** in the SEO tab.
2. Run `npm run lint && npm run typecheck && npm run test:smoke && npm run build`.
3. Import the repository into Vercel, or deploy to any platform that supports Next.js Node deployments. Off Vercel, make sure the proxy in front of the app overwrites `X-Forwarded-For`, because visitors are told apart by it.
4. Set the three Supabase variables there **before** building: the build reads content from the database. Leave the `TEST_` variables out.
5. Check `/sitemap.xml`, `/robots.txt` and a social preview on the live domain.
