# Design reference

How the site and the admin look and behave, and the rules for extending them. For what the product must do, see [`PRD.md`](PRD.md).

The stylesheets are the source of truth: `src/app/globals.css` for the public site and `src/app/admin/admin.css` for the admin. Values here are copied from them, so update this file when they change.

## 1. Character

Black, white and warm gray; large serif titles; generous space; rounded surfaces. The work supplies the interest, and the interface stays quiet.

1. **Monochrome.** The public site has no accent color. In the admin, color only means good, warning or bad.
2. **One voice, two typefaces.** Newsreader speaks, Inter informs.
3. **Two-part titles.** A plain start and an italic end: "Certifications, *earned by studying.*", "Ringkasan, *30 hari terakhir.*"
4. **Contrast through surfaces.** Emphasis comes from a black card among white ones, not from color or a heavier shadow.
5. **Honest content.** No invented metrics, logos, testimonials or stock portraits.

There are two separate systems. They share the typefaces, the character and `--ease-out`, but not a stylesheet.

| | Public site | Admin |
| --- | --- | --- |
| Purpose | Read and be convinced | Scan and edit |
| Language | English | Indonesian, informal "kamu" |
| Theme | Light only | Light and dark |
| Density | Spacious, 16px text | Compact, 14px text |
| Scope | `globals.css`, loaded by `(site)/layout.tsx` | Everything nested under `.ad` |

Never import one side's stylesheet into the other. The admin opens the site in a new tab for the same reason.

Tailwind only supplies its reset and scans files for class names. `globals.css` keeps the Markdown files in the project root out of that scan, because ordinary words such as "outline" would otherwise add rules to the site.

## 2. Color

### Public

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#fafafa` | Page |
| `--surface` | `#ffffff` | Cards, secondary buttons |
| `--surface-2` | `#ececec` | Image backgrounds, icon circles, hover |
| `--text` | `#121212` | Text, primary button |
| `--muted` | `#666666` | Secondary text, 5.5:1 on `--bg` |
| `--border` | `#e2e2e2` | Hairlines |

Dark blocks (every second project card, the skills panel, "What I learned") use `#121212` with `#fafafa` text and `#ababab` for secondary text. A project card does this by redefining the tokens, so its children need no special rules. Prefer that approach for new dark blocks.

### Admin

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--bg` | `#f4f4f3` | `#0d0d0d` | Page, input background |
| `--surface` | `#ffffff` | `#1a1a1a` | Cards |
| `--s2` / `--s3` | `#ececea` / `#d9d9d6` | `#272727` / `#3a3a39` | Quiet fills / stronger fills |
| `--text` | `#121212` | `#fafafa` | Text |
| `--muted` | `#5a5a58` | `#ababa7` | Secondary text |
| `--border` | `#e0e0dd` | `#313130` | Hairlines |
| `--ink` / `--on` | `#121212` / `#fafafa` | `#fafafa` / `#121212` | Strongest fill / text on it |
| `--k1` | `#121212` | `#242423` | Navigation and black cards |
| `--up` / `--ups` | `#1c664b` / `#dcefe6` | `#7fd6b3` / 14% tint | Good: text / background |
| `--warn` / `--warns` | `#7a5000` / `#f6ebd3` | `#e8bf69` / 14% tint | Unfinished or unsaved |
| `--down` / `--downs` | `#a33a24` / `#f8e3dd` | `#f49b86` / 14% tint | Error, falling, delete |
| `--h0` to `--h4` | light to dark gray | dark to light gray | Chart and heatmap steps |

- Use tokens, never a raw color in a component. The few fixed colors sit on surfaces that are black in both themes.
- Status colors always come with a word or icon.
- `--dash` and `--h2` are too light for text. Use them for lines and fills only.
- The theme is stored in the `admin-theme` cookie and set by the server, so the page never flashes.

## 3. Type

Both fonts are local files in `src/fonts`. Only these cuts exist, and they cover Latin characters only:

| Font | Cuts | Use |
| --- | --- | --- |
| Newsreader | 500 roman, 400 italic | Titles, skills, feature lists, admin ranks and takeaways |
| Inter | 400 to 600 | Everything else |

Do not ask for bold Newsreader or Inter above 600: the browser would fake it.

| Public role | Size | Line height |
| --- | --- | --- |
| Hero | `min(11.6vw, 6.3rem)` | 0.9 |
| Page title | `clamp(3rem, 7vw, 6.2rem)` | 0.95 |
| Section title | `clamp(2.5rem, 5vw, 4.4rem)` | 1 |
| Card title | `clamp(2.3rem, 4.4vw, 4rem)` | 0.98 |
| Lead paragraph | 1.05 to 1.3rem | 1.5 |
| Body | 1rem | 1.6 |
| Label, meta | 0.88 to 0.92rem | inherits |

| Admin role | Size |
| --- | --- |
| Page title | `clamp(36px, 4.2vw, 56px)`, Newsreader |
| Key number | 32px, weight 600 |
| Card title | 15.5px, weight 600 |
| Body | 14px / 1.5, weight 500 |
| Small, chip | 12 to 12.5px. Chart labels 11.5px |

- Serif titles use letter spacing of about `-0.045em` and `text-wrap: balance`.
- Keep running text to 34 to 44em.
- Sentence case everywhere. No uppercase labels above titles.
- Numbers in tables and charts use `tabular-nums`. Format them with `src/lib/format.ts`: `1.234`, `5,0%`.
- Inputs are 16px on touch screens, because iOS zooms the page for anything smaller.

## 4. Space, shape and depth

| | Public | Admin |
| --- | --- | --- |
| Width | 1240px, 24px side margin (16px on phones) | 1440px, 108px on the left for the navigation |
| Grid | Per section | 12 columns: `.g` with `.c3 .c4 .c5 .c7 .c8`, 16px gap |
| Section space | `clamp(90px, 11vw, 150px)` | 16px between cards |
| Card radius | 32px, 26px on phones | 26px, 22px on phones |
| Inner radius | 22px, 20px on phones | 14 to 20px |
| Buttons | Full pill, 48px high | Full pill, 44px high, 36px small |

- **Nested corners.** A card with 12px padding holds an image with a smaller radius: 32 outside, 22 inside.
- **Edges.** Use a 1px ring, `box-shadow: 0 0 0 1px var(--border)`, instead of a border. Dashed lines separate parts inside an admin card or mark an empty drop area.
- **Shadows.** Soft and rare: floating hero cards, tooltips, dialogs and admin cards in the light theme.

### Breakpoints

| Width | Public | Admin |
| --- | --- | --- |
| 1260px | – | Key numbers in two columns, other cards full width |
| 1099px | Hero links leave the orbit and sit below it | – |
| 860px | – | Navigation moves to the bottom, theme button to the header |
| 767px | One column, mobile menu | – |
| 680px / 560px | – | Forms in one column / small charts in key numbers hidden |

Design from 360px up. Only tables may scroll sideways, inside their own container (`.tw`).

## 5. Public components

| Component | File | Rules |
| --- | --- | --- |
| Header | `layout/site-header.tsx` | Sticky and clear, blurred after scrolling. Pill menu with a black active item. Full-screen menu on phones, closed with Escape |
| Hero | `sections/hero.tsx` | Name, then italic headline. Exactly two actions |
| Orbit | `ui/orbit-scene.tsx` | The one signature effect. First three projects and skill groups. Decorative, so never the only place for information |
| Project card | `projects/project-card.tsx` | The whole card opens the case study, while other links stay clickable above it. Even cards are black on the home page |
| Project browser | `projects/project-browser.tsx` | Search, technology menu and category pills above a grid of `compact` cards, two per row. All cards are white here, because filtering would shuffle the black ones. No reveal effect while filtering |
| Illustration | `projects/project-visual.tsx` | Drawn in CSS and sized in `em`, so one drawing fits every size. Used while there is no image |
| Project showcase | `projects/project-showcase.tsx` | Replaces the single image on a case study once a project has two or more. Shows one image at a time in a row that scrolls and snaps. Arrows sit on the image, the counter below it. Each image opens at full size |
| Section heading | `ui/section-heading.tsx` | Title and an optional short line |
| Reveal | `ui/reveal.tsx` | Fades content in once. Never for the hero or anything needed at once |
| Contact panel | `sections/contact.tsx` | The only contact block. Other pages link to `/about#contact` |
| Footer | `layout/site-footer.tsx` | Name, menu, year |

Buttons: `.button-primary` (black, one per group), `.button-secondary` (white with ring), `.button-quiet` (text only), and `.text-link` for back and verify links.

Images are grayscale until hovered or focused, except on the case study page, where the project image is in color. The portrait and hero photo stay grayscale. Certificates are never cropped.

## 6. Admin components

Reuse these before writing a new one. All are in `src/components/admin/`.

| Need | Use |
| --- | --- |
| Page title, card title, time range, tabs or filters | `PageHead`, `CardHead`, `RangeBar`, `Segments` in `ui.tsx` |
| Text input or area | `Field` |
| Short words such as skills or stack | `Chips` |
| List that can be added to, removed from and reordered | `ListEditor`, `OrderButtons` |
| Setting that saves on click | `Switch`: moves at once, returns if the save fails |
| Image | `ImageField` |
| All images of a project | `ProjectImages` |
| Form state and saving | `useDraft`, `SaveStatus`, `UnsavedGuard` |
| Result of an action | `toast()`: 2.6 seconds, 6 for a failure |
| Something that cannot be undone | `ConfirmDialog`: focus starts on "Batal" |
| No traffic data | `NoTraffic`: tells "no visits yet" from "could not load" |

Class names: `.btn` (`.ink` primary, `.danger`, `.small`, `.icon`, `.flat`), `.chip` (`.ok`, `.wa`, `.ba`), `.card` (`.dk` black, `.g1` and `.g2` gray), `.note`, `.empty`, `.li`, `.t`, `.mu` (muted), `.sm` (small), `.sr` (screen readers only), `.only-wide` and `.only-phone`.

- **Navigation** is one black pill of icons: vertical on the left, horizontal at the bottom on phones with the five main items. Names appear as tooltips on hover and keyboard focus. No sidebar with text and no second menu.
- **Black cards** mark the most important block. Use one per row at most.
- **One primary button** (`.ink`) per screen, normally "Simpan".
- **Order** changes with up and down buttons, not only by dragging, so it works by keyboard.
- **Statuses** are chips in the header of the card they belong to.

### Screens

Widths are columns of 12 on a wide screen. Below 1260px, key numbers go two per row and every other card is full width.

| Screen | Order from top to bottom |
| --- | --- |
| Every screen | Header with wordmark, "Lihat situs" and the "ISA" account menu; then the two-part title with its main action on the right |
| Dashboard | Time range. Four key numbers (3 each: black, white, light gray, darker gray). Completeness gauge (4, black) and visitor bars (8). Busy hours (7) and sources (5). What to fix (7) and top case studies (5) |
| Trafik | Time range. Visitors and views (8) and path to contact (4, black). Pages table (8) and clicks per channel (4, gray). Devices (4) and latest visits (8) |
| Proyek | Status filter. One wide row per project: picture, text, then views, switch, order and edit |
| Edit proyek | Form sections that open and close (7), the first two open; live card preview with a checklist (5) |
| Sertifikat | Note with the hide switch. Certificate cards with an "add" tile (7) and the form for the selected one (5) |
| Profil & situs | Tabs. Tautan: links (7), contact preview (5, black). Identitas: form (8), photos (4). Skill dan timeline: skills (7), timeline (5). SEO: form (7), search and share previews (5) |
| Login | One narrow column, centered in height: wordmark, title, form, link back to the site |

## 7. Charts

Plain SVG and CSS, no library.

| Question | Form |
| --- | --- |
| How many per day or week? | Hatched bars with the active one solid, plus a dashed average line |
| Two measures over time | Two lines on **one** axis, with a legend |
| Which are largest? | Ranked horizontal bars with number and share |
| When is it busy? | Heatmap, 7 days by 4 time slots, with the number in each cell |
| How many continue? | Funnel with number and share |
| How complete is it? | Half-circle gauge |

- Never use two vertical axes, a pie chart or 3D.
- Series differ by lightness, so a legend or label must always name them.
- Details open on hover, focus and tap. Left and right arrows move through the points.
- Each point has a text label for screen readers.
- With an earlier period of zero, show "Baru", not a percentage.
- State time zone and unit next to the chart when they are not obvious.

## 8. Motion

| What | Timing |
| --- | --- |
| Button press | `scale(0.97)`, 140ms on the site |
| Hover color | 200ms |
| Tooltip, account menu, dialog | 150 to 200ms, from `scale(0.97)` at the smallest |
| Toast | 300ms |
| Reveal on scroll | 600ms, 16px up, once |
| Hero entrance | 800ms, 80ms apart |
| Orbit | One turn in 60 seconds |

- Use `--ease-out`, `cubic-bezier(0.23, 1, 0.32, 1)`, for things that enter or move. Animate only `transform` and `opacity`; colors and shadows may fade.
- Hover effects sit inside `@media (hover: hover) and (pointer: fine)`.
- Overlays enter with `@starting-style`, so no script is needed.
- Under `prefers-reduced-motion` the orbit stops, scrolling is not smooth and content is visible at once.
- The orbit and the "live" dot are the only endless animations. Do not add a third.

## 9. Icons and images

- Icons come from `lucide-react`. Common sizes are 14 to 19px. The admin uses `strokeWidth={1.8}`, the site the default.
- An icon beside text is `aria-hidden`. A button with only an icon needs a name.
- Arrows have a meaning: right for a page here, up-right for another site or a separate destination, down for further on this page.

| Image | Shape |
| --- | --- |
| Project | 2:1, 4:3 on phones; cropped to fill, so keep the subject in the middle. In the showcase: shown whole, in a 16:9 frame, 4:3 on phones |
| Portrait | 4:5 |
| Hero cut-out | Transparent background, stands on the bottom edge |
| Certificate | Shown whole in a 4:3 frame |
| Share image | 1200 × 630, JPG or PNG |

Public images use `next/image` with a correct `sizes`. Admin previews use `unoptimized` (see `PRD.md`, decisions).

## 10. Accessibility

- Text contrast of at least 4.5:1, in both admin themes. Check with a tool, not by eye.
- Visible focus: a 2px outline with an offset. Never remove it without a replacement that is just as clear.
- Aim for touch targets of 44px. Dense admin controls go down to 36px, and small remove and info buttons to 24 to 28px.
- One `h1` per page, headings in order, one `main`, and a skip link first.
- Use native elements: `button`, `a`, `details`, `dialog`, `popover`.
- After removing or moving an item, focus stays near it.
- Messages that appear later use `role="status"` or `role="alert"`, in an element that already exists.
- Mark language changes: the admin is `lang="id"`, and previews of public text inside it are `lang="en"`.

## 11. Writing

**Public:** plain, specific first person. Say what was built and why. Describe status truthfully, for example "Academic Project" or "In development".

**Admin:** short, informal Indonesian.

| Case | Pattern | Example |
| --- | --- | --- |
| Button | Verb first | "Simpan", "Tambah proyek" |
| Error | What is wrong, then what to do | "Gagal menyimpan. Periksa koneksi lalu coba lagi." |
| Empty | What is missing, then when it appears | "Belum ada kunjungan yang tercatat." |
| Confirmation | Name the item and the result | "Buang perubahan" instead of "OK" |

No exclamation marks, no blame, no technical terms in messages. Technical detail goes to the server log.

## 12. Before a UI change is finished

- [ ] Uses existing tokens and components, with no new color, font or library
- [ ] Checked at 360, 768, 1100 and 1440px with no sideways page scroll
- [ ] Admin: checked in light and dark
- [ ] Works with the keyboard alone, and focus stays visible
- [ ] Works with reduced motion
- [ ] Tried with a very long title, no content, one item and many items
- [ ] Loading, empty, error and unsaved states exist where they can happen
- [ ] No errors in the browser console
- [ ] This file still matches the code
