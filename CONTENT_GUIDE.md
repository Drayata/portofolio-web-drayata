# Portfolio content guide

All personal copy lives in [`src/data/portfolio.ts`](src/data/portfolio.ts). Keeping content there prevents details from drifting across components.

## Required before launch

| Field | Current value | Where to update |
| --- | --- | --- |
| Email | `indra.portfolio@example.com` | `profile.email` |
| GitHub | `https://github.com/USERNAME` | `socialLinks` |
| LinkedIn | `https://www.linkedin.com/in/USERNAME` | `socialLinks` |
| Canonical domain | `https://example.com` | `seo.url` |
| Timezone wording | `Western Indonesia Time (UTC+7)` | `profile.timezone` |
| Project status/details | Starter academic-project content | Each object in `projects` |

Search for `TODO: replace before launch` to find launch-blocking placeholders. Do not publish until the placeholder domain and usernames are replaced.

## Common edits

| Content | Data location |
| --- | --- |
| Hero positioning and availability | `profile` |
| About biography and education | `profile.about`, `profile.education` |
| Email and social links | `profile.email`, `socialLinks` |
| Project cards and case studies | `projects` |
| Skills matrix | `skills` |
| Learning/experience timeline | `timeline` |
| Certificates | `certifications` |
| Site title, description, and domain | `seo` |

## Add a project

1. Duplicate one object in `projects`.
2. Give it a unique URL-safe `slug`.
3. Fill every required field defined by `Project` in `src/types/portfolio.ts`.
4. Use `null` for unavailable `liveUrl` or `sourceUrl`; the interface will hide that action.
5. Select an existing `preview`, or add a new visual in `src/components/projects/project-visual.tsx`, its styles in `src/app/globals.css`, and a matching `public/orbit/<preview>.webp` for the hero ring.
6. Run the quality-gate commands in the README. The route is generated automatically.

## Add project images

Place optimized WebP or AVIF files in `public/projects/<project-slug>/`. Add an optional typed image field to the project data, then render it with `next/image` using explicit dimensions or a stable `fill` container. Write meaningful alt text for informative screenshots; use an empty alt for purely decorative images.

The starter portfolio intentionally uses lightweight, code-built UI compositions because real screenshots were not provided.

## Add your portrait

1. Add an optimized portrait (4:5 works best) under `public/profile/`.
2. Set `profile.imageUrl` to its path, for example `/profile/indra.webp`. The About page then shows it instead of the monogram.

To show yourself inside the hero orbit as well, export a cut-out photo with a transparent background, put it under `public/profile/`, and set `profile.heroImageUrl`. Without it the orbit shows a stone sphere.

Do not use a generated or stock face as a substitute for Indra’s portrait.

## Add certificates

1. Put certificate images in `public/certifications/`.
2. Replace the placeholder entries in `certifications` with real ones: `title`, `issuer`, `issuedAt`, `imageUrl` (for example `/certifications/file.webp`), and `credentialUrl`.
3. Leave `credentialUrl` empty to hide the “Verify credential” link.
