# Atelier Morel

> Site vitrine éditorial pour un atelier d’architecture fictif à Annecy — projet de portfolio, données de démonstration.

Portfolio project for a fictional client. Atelier Morel is an architecture studio of three partners in Annecy. The brief: their old site showed neither the approach nor the work, projects were buried in galleries, and the contact form attracted off-target requests. This site is the answer — a fast editorial showcase with a manifesto homepage, project sheets (plan, key figures, gallery), a four-step approach, filtered projects, and a qualifying “Parler de votre projet” form.

Nothing here is a real practice. People, projects, budgets and the address are invented. No client result is claimed.

![Home, desktop](docs/screenshots/desktop-accueil.png)

![Project sheet, desktop](docs/screenshots/desktop-projet.png)

![Home, mobile](docs/screenshots/mobile-accueil.png)

## Architecture

```mermaid
flowchart LR
  visitor[Visitor]
  next[Next.js App Router]
  adapter{Content adapter}
  local[JSON and MDX in content/]
  sanity[Sanity GROQ]
  form[Qualifying form]
  score[Lead score]
  store{Lead store}
  file[data/leads.json]
  supa[Supabase]
  mail{Notification}
  log[Server log]
  resend[Resend]
  admin[Protected /admin]

  visitor --> next
  next --> adapter
  adapter -->|demo and tests| local
  adapter -->|SANITY_PROJECT_ID| sanity
  sanity -->|webhook| next
  visitor --> form
  form --> score
  score --> store
  store -->|default| file
  store -->|env| supa
  score --> mail
  mail -->|demo| log
  mail -->|RESEND_API_KEY| resend
  admin --> store
```

Demo mode is the default. `npm install && npm run dev` needs no Docker, no account and no paid key.

## Content model

Local files are the source of truth until Sanity env vars are set. Zod parses them at read time, so a broken seed fails tests and the build.

| Kind | Local file | Sanity type | Used on |
| --- | --- | --- | --- |
| Project | `content/projects/*.json` | `project` | Home, index, sheet |
| Journal note | `content/journal/*.mdx` | `journalPost` | Journal |
| Studio | `content/studio.json` | `studio` | Atelier |
| Approach | `content/approach.json` | `approach` | Démarche |

A project carries category (`logement`, `equipement`, `rehabilitation`), place, year, surface, budget range, programme, mission, materials, energy, two paragraphs, a procedural elevation and a plan id. Elevations and plans are generated SVG, not photographs: the client is fictional, the pages stay light, and the drawings match the original art direction.

Journal MDX is rendered as a small markdown subset (headings, paragraphs, lists, emphasis). It is not evaluated as JSX, so a CMS body cannot inject components.

The index filters with a query string (`/projets?type=rehabilitation`), so the filtered page is a real URL and works without client JavaScript.

## Lead qualification

`/contact` asks, in order: project type, works budget, timeline, location, plot status, then name and email. A honeypot field (`company`) is off-screen and ignored by assistive tech. A filled honeypot returns a generic success and stores nothing. The same route also rate-limits by IP (8 requests / 10 minutes, in memory).

The server validates with Zod. The score is a sum of five parts:

| Signal | Points |
| --- | --- |
| Type: maison / réhabilitation / collectif / équipement / autre | 30 / 28 / 18 / 14 / 0 |
| Budget: 400–800 k€ is the sweet spot; under 200 k€ or unknown scores almost nothing | 0–22 |
| Timeline: 12–24 months scores highest; “within 6 months” scores low | 2–16 |
| Place: Haute-Savoie, then Savoie, then Ain, then elsewhere | 25 / 14 / 8 / 0 |
| Plot: owner, under contract, not applicable, still searching | 16 / 14 / 10 / 3 |

A lead is **qualified** when the score is at least 60, the type is a house, a rehabilitation or a small collective, the place is Haute-Savoie or Savoie, and the budget is defined and at least 200 k€. An équipement qualifies only in Haute-Savoie, above 800 k€, with a score of at least 70. Anything else is stored as off-target. The visitor sees a plain sentence, not the number. `/admin` lists qualified leads by default and can show the rest, with the reasons behind each score.

Storage, picked by env:

- `file` (default) — `data/leads.json`. If the disk is read-only, the process falls back to memory for that instance.
- `memory` — used by unit tests.
- `supabase` — when `LEADS_STORE=supabase` plus `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Schema in `supabase/leads.sql`. Row level security is on and has no policies; the service role is the only writer and stays on the server.

Email: with `RESEND_API_KEY` and `LEAD_NOTIFY_EMAIL`, the route calls Resend. Otherwise it logs the message and still stores the lead. A failed send does not fail the request.

`/admin` is a password gate. Locally, with `ADMIN_PASSWORD` unset, the password is `morel-demo` (also written on the login screen). On Vercel production the page stays locked until `ADMIN_PASSWORD` is set. The session cookie is HMAC-signed, httpOnly, and `Secure` only when `VERCEL=1`, so the demo works on `http://localhost`.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Useful paths: `/projets`, `/projets/maison-des-quatre-vents`, `/demarche`, `/atelier`, `/journal`, `/contact`, `/admin`.

Copy `.env.example` to `.env.local` only when connecting a service. No variable is required for the demo.

## Test

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run lhci
```

Vitest covers scoring, the Zod schema, the honeypot, the rate limit, the file store, the MDX reader, contrast of the brand colours, and the Sanity query URL. Playwright walks the homepage, the rehabilitation filter, a project sheet and its lightbox, the approach and the studio, a qualifying submission, and the admin list. Lighthouse CI (mobile, one run) asserts performance ≥ 0.9, accessibility ≥ 0.95, best practices ≥ 0.9 and SEO ≥ 0.95 on the home, the index, a project, the approach and the form.

GitHub Actions (`.github/workflows/ci.yml`) runs the same sequence on Node 22.

## Deploy on Vercel

1. Import the repository. Framework preset: Next.js. No extra install or build command.
2. Leave env empty for a public demo. Leads then live in the instance memory once the filesystem rejects writes, and the admin password must be set or the admin page refuses logins (`VERCEL_ENV=production`).
3. For a durable demo, set `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`, and either accept ephemeral leads or set the Supabase variables and run `supabase/leads.sql`.
4. Set `NEXT_PUBLIC_SITE_URL` to the production origin so canonical URLs, the sitemap and Open Graph resolve.

`/robots.txt` allows crawling and disallows `/admin` and `/api/`. The sitemap lists static pages, projects and journal notes. The home page emits `Organization` JSON-LD. Each project emits `CreativeWork` JSON-LD. Open Graph images are generated by the App Router.

## Plug in Sanity

Schemas live in `studio/` (`project`, `journalPost`, `studio`, `approach`). Typed GROQ queries live in `lib/content/queries.ts`. The Next.js app does not import the Studio.

1. Create a Sanity project and dataset.
2. Set on the Next.js host:

   - `SANITY_PROJECT_ID`
   - `SANITY_DATASET` (usually `production`)
   - `SANITY_API_READ_TOKEN` (viewer; required for draft preview)
   - `SANITY_PREVIEW_SECRET`
   - `SANITY_REVALIDATE_SECRET`

3. Run the studio locally:

   ```bash
   # .env.local
   SANITY_STUDIO_PROJECT_ID=your-project
   SANITY_STUDIO_DATASET=production
   npm run studio
   ```

4. Publish documents whose fields match the Zod schemas (same names as the JSON seeds). When both Sanity env vars are set, the site reads Sanity and ignores `content/`.
5. Draft preview: `/api/draft?secret=SANITY_PREVIEW_SECRET&slug=/projets/maison-des-quatre-vents`. Exit with `/api/disable-draft`.
6. On-demand revalidation: a POST to `/api/revalidate` with header `x-sanity-secret: SANITY_REVALIDATE_SECRET` (or `?secret=`). The route calls `revalidateTag('content', 'max')` and revalidates the layout. Point a Sanity webhook at that URL.

Without those env vars, preview and the webhook refuse the request, and the local adapter stays in use. That is what CI and the demo do.

## Trade-offs

- **Drawings instead of photos.** Procedural SVG keeps the fictional client honest and the pages small. A real studio would replace `hero` / `gallery` with Sanity images; the plan component already takes an id so a CMS can point at another drawing.
- **Markdown subset, not evaluated MDX.** Journal files are `.mdx` with frontmatter, but the renderer does not compile JSX. Safer for CMS input, less flexible if an editor wants embedded components.
- **File store and in-memory rate limit.** Right for a demo and for tests. On several serverless instances the rate limit is per instance, and a read-only disk drops leads into that instance’s memory. Supabase is the durable option and is not required to boot.
- **Demo admin password.** Convenient for review, unacceptable on a public deploy until `ADMIN_PASSWORD` and `ADMIN_SESSION_SECRET` are set. Production on Vercel disables the default password.
- **Accent colour.** The mockup rust `#b45f3c` is used for large numerals. Small text and plan labels use `#9a4e30`, the same hue, so body copy stays at WCAG AA on the paper background.
- **Sanity is optional at build time.** Shipping the Studio schemas without forcing a project id means the portfolio runs offline. The cost is two content shapes to keep aligned; Zod is the contract on both sides.
- **Filters and the form degrade.** Filters are links. Without JavaScript the form shows every step at once and posts to the route, which redirects to a confirmation page. With JavaScript it is a six-step wizard.
