# Product requirements

What this product is, what it must keep doing, and how to extend it. Describes the state of the `feat/admin-dashboard` branch on 28 December 2026.

| Document | Answers |
| --- | --- |
| `PRD.md` | What must it do, and why? |
| [`DESIGN.md`](DESIGN.md) | What must it look and behave like? |
| [`README.md`](README.md) | How do I set it up, test it and deploy it? |
| [`CONTENT_GUIDE.md`](CONTENT_GUIDE.md) | Where do I edit which text or image? |

If a document and the code disagree, find out which one is wrong and fix it in the same change.

## 1. Product

A personal portfolio for Indra Surya Adinata (Drayata), a web developer and informatics student who is open to internship and junior web development roles. It has two parts:

- **Public site**, in English: projects with full case studies, a profile, certificates and contact details.
- **Admin** at `/admin`, in Indonesian: one owner edits all content and reads traffic without touching code.

### Users

| User | Wants to | The product answers with |
| --- | --- | --- |
| Recruiter or hiring developer | Judge quickly whether the work and the thinking behind it are good, then get in touch | Project cards, case studies, one contact panel |
| Search engine or link preview | Understand who this is and what each page is about | Metadata, sitemap, JSON-LD, share image |
| Owner (one person) | Publish and correct content, see what is unfinished, see whether anyone visits | The admin |

### Goals

1. A visitor reaches a case study in one click from the home page, and the contact panel in one click from any page.
2. The owner can change content at any time, and the change is live right after saving.
3. The site stays honest: no invented numbers, clients, certificates or portraits.
4. Traffic can be measured without cookies, third parties or data that identifies a person.

### Measuring success

- **Main number:** contact clicks in the last 30 days ("Klik kontak" on the Dashboard). A click is not proof that a message was sent.
- **Supporting number:** the share of visitors who open a case study ("Buka studi kasus").

No target is set yet. Set one after about a month of real traffic.

### Out of scope

These were left out on purpose. Adding one is a product decision, not a refactor.

- Public accounts, sign-up, comments, or more than one admin role
- A contact form (contact is by email and external links)
- A blog or CMS for arbitrary pages
- A public dark theme (only the admin has one)
- Translations of the public site
- Third-party analytics and advertising
- Libraries for charts, UI components or animation

## 2. Public site

| Route | Must do |
| --- | --- |
| `/` | Hero with name, headline and orbit; the first five published projects as cards; a button to all projects |
| `/projects` | Every published project, with text search and filters by category and technology |
| `/projects/[slug]` | Case study: context, approach, features, engineering decisions, outcome, next project |
| `/about` | Biography, facts, skills, timeline, contact panel (`#contact`) |
| `/certifications` | Certificates; "Verify credential" only when there is a link |
| `/resume` | Permanent redirect to `/about` |
| `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` | Generated. `/admin` is disallowed and never listed |
| Anything else | 404 page inside the normal header and footer |

Requirements:

- **PUB-1** A draft project appears nowhere: not on a page, in the sitemap, in the orbit, or through the public Supabase API. Its address returns 404.
- **PUB-2** The site is correct with no projects, one project or many. "Next case study" is hidden when there is only one.
- **PUB-3** Project order is the same on the home page (first five), in the orbit (first three), on `/projects` and in "Next case study".
- **PUB-4** A social link that fails `checkLink()` is not shown. Neither is an empty demo, source or verification link.
- **PUB-5** Without an image, a project shows its illustration, the About page shows the monogram, and the orbit shows the stone sphere.
- **PUB-6** Public addresses do not change. A project's address is locked once it has been published.
- **PUB-7** Every page has its own title, description, canonical address and share image, plus JSON-LD where it exists today.
- **PUB-8** Filters on `/projects` live in the address (`q`, `category`, `technology`), so a filtered list can be shared and survives going back. The page is static and lists every project without JavaScript.
- **PUB-9** Categories are typed in the admin and compared without case. A project without one appears only under "All".
- **PUB-10** With two or more images, up to 5, a case study shows them in a showcase, the cover first. Each one opens at full size.

## 3. Admin

Every screen needs a signed-in account that is listed in the `admins` table.

| Route | Purpose |
| --- | --- |
| `/admin/login` | Email and password. One message for every wrong combination. No sign-up |
| `/admin` | Totals, visitor chart, busy hours, sources, top case studies, content completeness, what to fix |
| `/admin/trafik` | Visitors and views, path to contact, per page, per channel, devices, latest five visits |
| `/admin/proyek` | Filter, reorder, publish or unpublish |
| `/admin/proyek/baru`, `/admin/proyek/[id]` | Edit every project field with a live card preview; delete |
| `/admin/sertifikat` | Add, edit, delete, reorder; hide incomplete certificates from the site |
| `/admin/profil?tab=` | `tautan`, `identitas`, `skill`, `seo` |

Requirements:

- **ADM-1** A new project starts as a draft. Its address is made from the title, must be unique, and can change until first published.
- **ADM-2** Saving refreshes the affected public pages at once, without a deploy.
- **ADM-3** Leaving a form with unsaved changes asks first: links, back and forward, sign-out and closing the tab.
- **ADM-4** Deleting asks for confirmation and names the item.
- **ADM-5** A failed save keeps what was typed and says what went wrong.
- **ADM-6** Filters, time range and tabs live in the address, so a reload or bookmark keeps them.
- **ADM-7** Uploads accept JPG, PNG, WebP and AVIF up to 5 MB. The server checks the real file type. Images over 300 KB are made smaller in the browser first.
- **ADM-8** Replacing or removing an image deletes the old file from storage after the save succeeds. Deleting a project deletes all of its images.
- **ADM-9** A project holds at most 5 images. The first in the list is the cover.

### Content completeness

`checkContent()` in `src/lib/completeness.ts` is the only place these rules exist. The starting content scores 10 of 21, and a test pins that number.

| Check | Counts as |
| --- | --- |
| Valid email, profile photo, no known skill misspelling, timeline has an entry | 1 each |
| Each social link is valid, and Telegram points to Telegram | 1 per link |
| Each certificate has a real name, issuer and date | 1 per certificate |
| Each project has context, objective, outcome and reflection | 1 per project |
| Each project has a demo or source link | 1 per project |
| SEO title, domain and share image | 3 |

The certificate rule exists twice: in this file and as `certifications.is_complete` in the database, which hides the rows from the public API. Change both together.

## 4. Traffic

- **TRA-1** Record page views, time on screen and contact clicks. Nothing else.
- **TRA-2** No cookies and no third party. Never store an IP address, a raw user agent, a query string or a full referrer.
- **TRA-3** A visitor is a hash that changes daily. "Pengunjung" over several days is therefore the sum of daily unique visitors, and the interface says so. Never call it unique people.
- **TRA-4** Do not record bots, `/admin`, `npm run dev`, browsers with Global Privacy Control, or browsers signed in to the admin.
- **TRA-5** Recording never delays navigation, and a failure on the server never breaks the page.
- **TRA-6** Limits per visitor: 30 events a minute, 300 a day.
- **TRA-7** Days and hours use Asia/Jakarta. Totals are calculated in the database (`traffic_report`), never by loading all rows into the app.
- **TRA-8** Never show sample numbers. With no data, show an empty state; if the read failed, say that instead.

## 5. Qualities that must not regress

| Area | Requirement |
| --- | --- |
| Security | Every admin page calls `requireAdmin()`. Every Server Action goes through `run()`, which checks for an admin and validates with `zod`. Row level security checks again. `proxy.ts` alone is never enough |
| Secrets | `SUPABASE_SECRET_KEY` stays on the server, never has a `NEXT_PUBLIC_` prefix and is never committed |
| Links | Only `http` and `https` addresses are accepted |
| Accessibility | Text contrast of at least 4.5:1, everything works by keyboard, focus is visible, reduced motion is respected |
| Layout | No sideways page scroll from 360px up |
| Speed | Public pages are cached; no database query on every request |
| Failure | With Supabase configured but unreachable, log the error. Never fall back silently to the starting content |
| No database | Without Supabase variables, the public site, build and tests still work and the admin stays closed |
| Dependencies | Runtime packages are the ones in `package.json`. Prefer the platform or a few lines of code to a new one |

## 6. How it fits together

```
visitor ── public page (cached) ── src/lib/content.ts ── Supabase, publishable key + row level security
   └────── POST /api/visit ─────── record_visit / record_time, secret key

owner ──── /admin/* ── requireAdmin() ── content.ts, traffic.ts ── Supabase, the owner's session
   └────── Server Action ── run(): admin, zod, write, refresh cache
```

| Data | Table | Public can read |
| --- | --- | --- |
| Profile, SEO | `site_profile`, `site_seo` (one row each) | Everything |
| Skills, timeline | `skill_groups`, `timeline_items` | Everything |
| Social links | `social_links` | Usable addresses only |
| Projects | `projects` | Published only |
| Certificates | `certifications` | All, or only complete ones when hiding is on |
| Settings, admins, visits | `site_settings`, `admins`, `traffic_events` | Nothing |
| Images | Storage bucket `media` | Everything, by address |

Field types are in `src/types/portfolio.ts`, and limits are in `src/lib/schemas.ts`.

### Decisions and their reasons

| Decision | Reason |
| --- | --- |
| Supabase for database, sign-in and images | One service covers all three, and access rules live next to the data |
| `content.ts` is the only module that reads content | Caching, fallback and access rules stay in one place |
| Public reads use the publishable key without a session | A draft cannot enter the shared cache, even through a bug in the app |
| `src/data/portfolio.ts` is kept | It seeds an empty database and lets the project run without one |
| Own traffic recording | No cookies, no third party, and only the numbers the owner needs |
| Images go from the browser straight to storage | Hosts such as Vercel limit request bodies below 5 MB |
| Admin previews skip the Next.js image optimizer | It gives up after 7 seconds, which a slow connection can exceed |
| Admin CSS is separate and nested under `.ad` | Neither side can change how the other looks |

## 7. Changing things safely

Migrations that have already been run are never edited. Add a new dated file in `supabase/migrations/`, and run it before deploying the code that needs it.

**Add a field to a project** (other content works the same way)
1. New migration that adds the column with a default.
2. `src/types/portfolio.ts`, then `src/lib/schemas.ts`, then `COLUMNS` in `src/lib/content.ts`.
3. A value for each project in `src/data/portfolio.ts`, unless the field is optional, and the blank project in `proyek/baru/page.tsx`.
4. The field in `src/components/admin/project-editor.tsx`, and wherever the site shows it.
5. `checkContent()` if it should count as required.

**Add a public page**
1. Route in `src/app/(site)/` with its own metadata and `<main id="main-content">`.
2. `navigation` in `src/data/portfolio.ts` if it belongs in the menu.
3. `staticRoutes` in `src/app/sitemap.ts`.
4. `FIXED_PATHS` in `src/app/api/visit/route.ts` and `FIXED_PAGES` in `src/app/admin/(panel)/trafik/page.tsx`. Without these its visits are not recorded or shown.
5. `pages` in `tests/portfolio.spec.ts`.

**Add a social link or contact channel.** The admin edits addresses and order, but cannot add or remove a channel.
1. New migration: insert the row in `social_links`, and extend the `channel` check on `traffic_events`.
2. `socialLinks` in `src/data/portfolio.ts`. This also changes the 10-of-21 test.
3. `CHANNELS` in `src/lib/visits.ts`, with exactly the same label.

**Add a project illustration**
1. New migration that extends the `preview` check on `projects`.
2. `preview` in `src/types/portfolio.ts` and `src/lib/schemas.ts`, and `PREVIEWS` in `project-editor.tsx`.
3. The drawing in `project-visual.tsx` and `project-visual.css`, and `/public/orbit/<name>.webp`.

**Add a Server Action.** Export it from `src/app/admin/(panel)/actions.ts` and wrap it in `run()`. The protection test finds it automatically and fails if it answers someone who is not signed in.

### Done means

- `npm run lint`, `npm run typecheck`, `npm run test:smoke` and `npm run build` pass.
- New rules have a test. Existing tests are not weakened to make a change pass.
- Changed screens are checked at 360px and 1440px, and admin screens in both themes.
- Screens follow the checklist in `DESIGN.md`.
- Documents that the change makes wrong are updated in the same commit.

## 8. Known limits

| Limit | Effect | When to act |
| --- | --- | --- |
| Visits are never deleted, on purpose | `traffic_events` keeps growing | When storage or `traffic_report` becomes slow. Reports compare 12 weeks with the 12 before, so keep at least 168 days |
| An image that is uploaded but never saved stays in storage | Wasted space | When storage fills up |
| The browser compresses images | Safari cannot write WebP, so large files may stay large there | If the owner starts editing from Safari |
| Some public text is in code, on purpose | Contact heading, page titles such as "Curiosity, made concrete.", section headings and the footer line need a deploy to change | If they start to change often |
| Some JSON-LD is in code | `knowsAbout`, the university and "Indra Surya" in `(site)/layout.tsx` do not follow the admin | When the profile changes |
| Each server keeps its own content cache | Edits made directly in Supabase, or through another local server, take up to an hour to appear | Use the admin of the server you are looking at |
| The protection test reads internal Next.js files | It may break on a Next.js upgrade | On every major upgrade |

Not yet run against the real Supabase project: the five tests that need test accounts.

## 9. Owner decisions

Decided on 28 December 2026.

| Question | Decision |
| --- | --- |
| How long are visits kept? | Without a limit, until size becomes a problem |
| Which number shows that the portfolio works? | Contact clicks per 30 days, supported by the share of visitors who open a case study |
| Does the text in code move to the admin? | Only the sentence in the contact panel, because it goes out of date when availability changes |
| Do tests get their own Supabase project? | No. They use the one in `.env.local`, where the draft test adds one draft and deletes it again |
