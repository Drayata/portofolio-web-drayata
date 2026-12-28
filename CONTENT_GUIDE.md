# Portfolio content guide

All content is edited at `/admin`. Saved changes appear on the site right away, without a deploy. Setting up the admin is described in the [README](README.md#setting-up-supabase).

`src/data/portfolio.ts` only holds the starting content. Once Supabase is connected, editing that file changes nothing on the site.

## Before launch

The Dashboard lists what is unfinished under **Perlu dibereskan**, and each item links to the screen that fixes it. With the starting content these are:

| What | Where |
| --- | --- |
| Three example certificates | Sertifikat |
| LinkedIn, Telegram and Instagram links | Profil & situs, Tautan |
| Demo or source link for each project | Proyek |
| Profile photo | Profil & situs, Identitas |
| "PostgreeSQL" should be "PostgreSQL" | Profil & situs, Skill dan timeline |

The Dashboard only checks that a value is filled in and well formed. Read the email address, the domain and the project texts yourself.

## Where to edit what

| Content | Screen |
| --- | --- |
| Email and social links | Profil & situs, Tautan |
| Name, headline, availability, contact sentence, biography, education, photos | Profil & situs, Identitas |
| Skills and timeline | Profil & situs, Skill dan timeline |
| Google title and description, domain, keywords, share image | Profil & situs, SEO |
| Projects and case studies | Proyek |
| Certificates | Sertifikat |

A social link shows on the site only when its address is valid. An unfinished one can be saved and stays hidden.

The menu (Projects, About, Certifications) is the one piece of content that stays in code: `navigation` in `src/data/portfolio.ts`.

## Projects

1. Choose **Tambah proyek** and fill in the form. The card preview changes as you type.
2. Save. A new project starts as a draft: it is not on the site or in the sitemap, and its address gives a 404.
3. Turn on **Tampil** in the project list to publish it.

- **Address.** It is made from the title. It can be changed until the project is first published, and is locked after that so shared links keep working.
- **Order.** The up and down buttons set the order everywhere. The first five published projects are on the home page, the first three also in the hero orbit, and all of them on `/projects`.
- **Category.** Visitors filter by it on `/projects`. Reuse a suggested one where it fits. Without a category the project appears only under "All". The technology filter uses the stack.
- **Links.** Leave the demo or source link empty to hide its button.
- **Images.** Up to 5 per project. The first is the cover: it replaces the illustration on the card, the case study and the orbit. With two or more, the case study shows all of them in a row that visitors swipe through, where 16:9 fits best. The arrow buttons change the order. Without an image, the chosen illustration stays.
- **Deleting** cannot be undone. Switch a project to draft to hide it instead.

## Certificates

Certificates with a missing or example name, issuer or date count as unfinished. **Sembunyikan sertifikat yang belum lengkap dari situs** keeps those off `/certifications`. Leave the verification link empty to hide "Verify credential".

## Images

JPG, PNG, WebP or AVIF, at most 5 MB. Images over 300 KB are resized to at most 2400 px and saved as WebP before the upload (the share image as JPEG). Safari cannot write WebP, so upload large images from Chrome, Edge or Firefox.

| Image | Works best |
| --- | --- |
| Profile photo | Portrait, 4:5. Without it the About page shows the monogram |
| Hero photo | Cut-out with a transparent background. Without it the orbit shows a stone sphere |
| Share image | 1200 × 630, JPG or PNG |

Do not use a generated or stock face as a substitute for Indra's portrait.
