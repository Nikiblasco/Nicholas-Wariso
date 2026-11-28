# nicholaswariso.com

Portfolio for Nicholas Wariso-Elvis. Next.js 16 (App Router), TypeScript, Tailwind CSS 4,
Motion, Lenis, next-intl (EN/FR), Resend. Built for Vercel.

## Setup

```bash
npm install
cp .env.example .env.local   # then add your RESEND_API_KEY
npm run dev                  # http://localhost:3000
```

Production check:

```bash
npm run build && npm start
```

Requires Node 20.9 or newer.

### Environment variables (`.env.local`, and in Vercel → Settings → Environment Variables)

| Variable | Required | What it does |
|---|---|---|
| `RESEND_API_KEY` | yes, for the contact form | Server-only. Never sent to the browser. |
| `CONTACT_TO_EMAIL` | no | Defaults to nicholaswariso@gmail.com |
| `CONTACT_FROM_EMAIL` | no | Defaults to `Portfolio <onboarding@resend.dev>`. Once your domain is verified in Resend, use e.g. `Portfolio <hello@nicholaswariso.com>`. |
| `NEXT_PUBLIC_SITE_URL` | no | Defaults to https://nicholaswariso.com. Used for canonical URLs, hreflang, sitemap and OG images. |

Note: with `onboarding@resend.dev` as sender, Resend only delivers to the email address on your Resend account.

## Before you deploy: replace placeholders

Search the project for `REPLACE`, `[PLACEHOLDER`, `[YEAR]`, `[METRIC]`, `[CONFIRM STACK]`, `[FEATURE]`.

- `src/lib/site.ts`: GitHub profile, LinkedIn (or `null` to hide it), Calendly link.
- `src/content/projects/*.ts`: year, real stack, the placeholder paragraphs, and results.
  Results stay as `[METRIC]` until you have real figures. Nothing was invented.
- `messages/en.json` and `messages/fr.json` → `about.story[1]` (your story) and `about.languages` (your French level).
- About photo: replace the placeholder block in `src/app/[locale]/about/page.tsx` with
  `<Image src="/about/portrait.jpg" ... />`.

## Common edits

- **All copy:** `messages/en.json` and `messages/fr.json`.
- **Accent color:** `--accent` and `--accent-rgb` in `src/app/globals.css`. The canvas and charts read these too.
- **Add a project:** copy a file in `src/content/projects/`, edit it, add it to the array in `src/content/projects/index.ts`.
  The home list, case study page, sitemap and "Next project" link update on their own.
- **Project media:** put files in `public/work/<slug>/` and list them in the project's `media` array
  (`image`, `video`, or `placeholder`, each in a `browser` or `phone` frame). Videos are muted, loop, and only play while visible.
- **Testimonials:** add real quotes to `src/content/testimonials.ts`, then set `showTestimonials: true` in `src/lib/site.ts`.
- **Living-data background:** tune it in `src/components/living-data/config.ts` (spotlight radius, density, speed,
  base opacity, reactivity, how calm it gets below the hero), or pass `config` to `<LivingData />` in
  `src/app/[locale]/layout.tsx`.

## How things are put together

```
messages/                  en.json, fr.json (all UI copy)
src/app/[locale]/          pages: home, work/[slug], about, contact, 404
src/app/api/contact/       Resend route handler (validation, honeypot, rate limit)
src/app/sitemap.ts, robots.ts, [locale]/opengraph-image.tsx
src/components/
  layout/                  Nav, Footer, Cursor, SmoothScroll (Lenis), locale switch, Montréal clock
  living-data/             canvas background: config.ts, scene.ts (layout), engine.ts (render loop)
  dashboard/               live demo: mock data generator, SVG line chart, KPI tiles (lazy-loaded)
  sections/                home page sections
  work/                    work list with hover preview, device frames, media, next-project link
  motion/                  line reveal, fade reveal, magnetic, count-up
src/content/projects/      one typed file per case study
src/i18n/                  next-intl routing (EN at /, FR at /fr)
src/proxy.ts               locale detection and routing (Next 16 "proxy", formerly middleware)
```

### Performance and accessibility notes

- One `<canvas>` for the background. It starts after the page is idle, caps devicePixelRatio,
  pauses when the tab is hidden, runs at ~30fps with a lighter scene on touch devices, and draws a single static frame
  with reduced motion. The spotlight only redraws a small square around the cursor.
- The dashboard JavaScript loads only when you scroll near it.
- The hero headline animates with CSS only, so it paints before JavaScript loads.
- `prefers-reduced-motion` turns off smooth scroll, the cursor, the marquee, reveals and chart morphing.
- Custom cursor and magnetic buttons are desktop-only (fine pointer).

Measured locally with Lighthouse 12 (production build, `next start`):

| Page | Mobile perf | Desktop perf | Accessibility | Best practices | SEO |
|---|---|---|---|---|---|
| Home | 93 | 100 | 100 | 100 | 100* |
| Case study | 96 | 100 | 100 | 100 | 100* |
| Contact | 95 | 100 | 100 | 100 | 100* |

\*SEO shows 92 when testing on localhost because canonical URLs point to nicholaswariso.com. It is 100 when the
domain matches. Re-run on the Vercel URL after deploying, since real numbers depend on the network and CDN.

## Deploy to Vercel

1. Push this folder to a private GitHub repo.
2. In Vercel: New Project → import the repo. The defaults are correct for Next.js.
3. Add the environment variables above.
4. Add the domain nicholaswariso.com under Settings → Domains.
5. In Resend, verify the domain, then set `CONTACT_FROM_EMAIL` to an address on it.
