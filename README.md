# EasyTo.ME

<p align="center">
  <img src="./public/github-preview.png" alt="EasyTo.ME website preview" width="100%" />
</p>

<p align="center">
  A developer den for building scalable web apps, robust APIs, and clean software with a better developer experience.
</p>

---

## What this is

EasyTo.ME is a single-page marketing site and lead-capture funnel for a software studio that takes on
client builds. It is intentionally small in scope: a cinematic WebGL hero, a clear narrative about how the
studio works, a work and capabilities breakdown, and two conversion paths — a project enquiry form and a
newsletter signup.

The interesting part is not the layout, it is the plumbing. The contact and newsletter flows are backed by
serverless functions, [EmailOctopus](https://emailoctopus.com) for audience management and automated
welcome email, and transactional SMTP for the confirmation messages. Subscribers are split across two
separate lists so outreach and enquiries never contaminate each other.

## Features

- WebGL dither-wave background (Three.js + React Three Fiber) with a static gradient fallback
- Project enquiry form with bot-field honeypot, validation, and duplicate handling
- Newsletter signup with duplicate detection
- Two separate EmailOctopus lists: **Contacts** and **Newsletter**
- Automated newsletter welcome email via an EmailOctopus automation
- Transactional confirmation emails rendered with React Email
- Dedicated `/privacy` and `/terms` legal pages (client-side routes)
- Per-route canonical URLs, Open Graph and Twitter card metadata
- `Organization` + `founder` (`Person`) JSON-LD entity graph with `sameAs` profile links
- `robots.txt` and `sitemap.xml` served as static assets
- Error boundary so a runtime failure can never present as a blank page
- Non-blocking third-party fonts and icons, with an inline dark background to avoid a white flash

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19, Vite 7 |
| Styling | Tailwind CSS 4, component CSS |
| 3D | Three.js, React Three Fiber, postprocessing |
| Email | React Email, Nodemailer |
| Audience | EmailOctopus API |
| Hosting | Vercel (static SPA + Node serverless functions) |

## Project structure

```text
easyto/
├── api/                     # Vercel serverless functions
│   ├── contact.ts           # POST /api/contact
│   └── newsletter.ts        # POST /api/newsletter
├── emails/                  # React Email templates
│   ├── WelcomeEmail.tsx     # Contact confirmation
│   └── NewsletterEmail.tsx  # Newsletter welcome
├── server/                  # Framework-agnostic request handlers
│   ├── contact-handler.mjs
│   ├── newsletter-handler.mjs
│   ├── emailoctopus.mjs
│   └── smtp.mjs
├── src/
│   ├── components/          # UI, including PrivacyPolicy/, TermsOfService/ and Dither
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js           # Dev-only API middleware for local testing
├── vercel.json
└── package.json
```

Note: `vite.config.js` registers the same handlers as dev-only middleware so `/api/contact` and
`/api/newsletter` work under `npm run dev`. In production those routes are served by the functions
in `api/`, not by Vite.

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

The site runs at `http://localhost:5173`.

### Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server with local API middleware |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Environment variables

All variables are documented in [`.env.example`](./.env.example).

| Variable | Required | Description |
| --- | --- | --- |
| `SMTP_HOST` | Yes | SMTP host, e.g. `smtp.larksuite.com` |
| `SMTP_PORT` | Yes | SMTP port, e.g. `465` |
| `SMTP_SECURE` | Yes | `true` for implicit TLS (465), `false` for STARTTLS |
| `SMTP_USER` | Yes | SMTP username |
| `SMTP_PASSWORD` | Yes | SMTP password / app-specific password |
| `EMAIL_OCTOPUS_API_KEY` | Yes | EmailOctopus API key |
| `EMAIL_OCTOPUS_NEWSLETTER_LIST_ID` | Yes | Newsletter audience list ID |
| `EMAIL_OCTOPUS_CONTACT_LIST_ID` | Yes | Contacts audience list ID |
| `EMAIL_OCTOPUS_NEWSLETTER_AUTOMATION_ID` | Recommended | Automation ID for the welcome email |

The sender address is hardcoded as `team@easyto.me` in `server/smtp.mjs`.

## SEO

All SEO is implemented without altering anything visible on the page.

| Asset | Location | Notes |
| --- | --- | --- |
| Title, description, robots, OG, Twitter | `index.html` `<head>` | Rewritten per route at build time by `scripts/prerender.mjs` |
| `canonical` + `og:url` | `src/seo/routes.js` | One source of truth for the build and the client; aliases canonicalise to the primary URL |
| JSON-LD entity graph | `index.html` | `Organization`, `Person` (founder), `WebSite` in one `@graph` |
| `robots.txt` | `public/robots.txt` | Allows all, blocks `/api`, points to the sitemap |
| `sitemap.xml` | `public/sitemap.xml` | Root, `/privacy`, `/terms` |
| Open Graph image | `public/og.png` | 1200x630, replace with a designed asset if you have one |
| Schema logo | `public/logo.png` | Stable, unhashed URL for the `logo` property |

**Per-route metadata.** The SPA has a single `index.html`, so a static canonical would apply to every
route and cause Google to drop `/privacy` and `/terms` as duplicates. `src/seo/routes.js` is therefore
the single source of truth for every route's title, description and canonical. `scripts/prerender.mjs`
renders each route through `react-dom/server` during `npm run build` and writes `dist/index.html`,
`dist/privacy/index.html` and `dist/terms/index.html`, so a crawler receives real content and correct
metadata in the first response instead of an empty `<div id="root">`. `applyRouteMeta()` in
`src/App.jsx` still rewrites the same values at runtime, so both layers cannot drift. Aliases are
normalised so that `/privacy-policy` canonicalises to `/privacy` and `/terms-of-service` to `/terms`,
and `vercel.json` 301s them.

`main.jsx` deliberately still uses `createRoot` rather than `hydrateRoot`. The `Dither` background is a
`@react-three/fiber` `<Canvas>` with no server markup to hydrate against, so browsers continue down the
existing client-rendered path while crawlers and social bots receive the prerendered HTML.

**Canonical host is `www`.** The Vercel project is configured to 308 the apex to `www`, so
`https://easyto.me/` is not the address Google ends up on. Every canonical, `og:url`, JSON-LD `@id`,
sitemap entry and the `robots.txt` sitemap reference therefore use `https://www.easyto.me`. These two
layers must agree: if the Vercel domain redirect is ever removed, the canonicals in
`src/seo/routes.js` and `index.html` have to move back to the apex at the same time, otherwise the
canonical will point at a URL that redirects away from itself.

**Founder entity.** The `Person` node is linked from the `Organization` via
`founder: { "@id": "https://www.easyto.me/#founder" }`, and carries the portfolio, GitHub and Instagram
URLs in `sameAs`. Replace the placeholder `name` value with the founder's real name.

**After deploying**, submit `https://www.easyto.me/sitemap.xml` in Google Search Console and validate the
rich result with the Schema Markup Tester.

## Deploying to Vercel

`vercel.json` pins the framework (`vite`), build command, and output directory, and adds an SPA
rewrite so client-side routes such as `/privacy` and `/terms` resolve on refresh. The rewrite
explicitly excludes `/api` so the serverless functions are never shadowed by `index.html`.

### 1. Push the project to a Git repository

The repository root is the project root.

### 2. Import the project

- Vercel dashboard → **Add New** → **Project** → import the repository
- Framework preset is detected as **Vite**; leave the build command as `npm run build`
- Output directory: `dist`
- Install command: `npm install`

### 3. Add the environment variables

Project → **Settings** → **Environment Variables**, add every key from `.env.example`. Enable them for
**Production**, **Preview**, and **Development** as appropriate. The Node runtime is pinned to
`>=20.19` via `engines` in `package.json`.

### 4. Deploy

Once the build succeeds, verify:

```bash
curl -i -X POST https://<your-domain>/api/newsletter \
  -H 'content-type: application/json' \
  -d '{"email":"test@example.com"}'

curl -i -X POST https://<your-domain>/api/contact \
  -H 'content-type: application/json' \
  -d '{"name":"Test","email":"test@example.com","message":"Hello"}'
```

A correctly configured deployment returns `200` for a valid request and `500` with
`"<service> is not configured."` if the environment variables are missing.

### Deploying from the CLI

```bash
npm i -g vercel
vercel            # preview deployment
vercel --prod     # production deployment
vercel env add SMTP_PASSWORD production
```

## How the email flow works

**Contact** (`POST /api/contact`)

1. Validate the payload and short-circuit if the honeypot field is filled.
2. Render the confirmation email with React Email.
3. Add the address to the EmailOctopus **Contacts** list.
4. Send the confirmation over SMTP.
5. Queue the newsletter automation, unless the address is already on the newsletter list.

**Newsletter** (`POST /api/newsletter`)

1. Validate the address and short-circuit if the honeypot field is filled.
2. Subscribe to the EmailOctopus **Newsletter** list, returning early if already subscribed.
3. Queue the newsletter automation to send the welcome email.

### Automation notes

The newsletter welcome email is delivered by an EmailOctopus automation with the **Started via API**
trigger. Two consequences worth knowing:

- The contact is queued using a lowercase MD5 of the address as the contact ID.
- By default EmailOctopus will not re-run an automation for a contact that has already started it,
  which surfaces as `403 This contact cannot start this automation.` If you need repeat sends, enable
  **Allow contacts to repeat** on the automation, or use a fresh address.

If the automation is not configured, the handlers fall back to sending the newsletter email directly
over SMTP.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `Contact service is not configured.` | Missing `SMTP_*` or `EMAIL_OCTOPUS_*` environment variables |
| `502` with `stage: email_octopus_automation` | Automation rejected the contact; check the repeat setting |
| Emails land in spam | Sender domain not verified in EmailOctopus; complete SPF/DKIM setup |
| Blank page after deploy | Confirm the SPA rewrite in `vercel.json` is present |
| White flash before the page loads | Should not occur; the inline background in `index.html` prevents it |

Debug details such as `stage`, `code`, and `title` are attached to error responses **only** when
`NODE_ENV` is not `production`, so they stay out of production responses.

## Security notes

- `.env.local` is gitignored. Never commit credentials.
- The credentials previously used during development should be **rotated** before deploying, since
  they were present in the working tree.
- Keep the two EmailOctopus lists separate; the API key has write access to both.

## License

MIT
