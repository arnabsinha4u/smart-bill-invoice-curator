# Smart Bill/Invoice Curator

Smart Bill/Invoice Curator is a responsive bill and invoice scanning workspace. It recreates the core product flow as a Vercel-ready Next.js app with:

- public landing and trust pages
- dashboard overview
- scan and upload intake
- extraction review
- active bills management
- archive history

All monetary values are handled and displayed in EUR.

## What is implemented

### Routes
- `/`: public landing page with product summary, trust content, and access CTA
- `/about`: architecture and operating model
- `/contact`: operations and security contact surface
- `/privacy`: data-handling summary for deployment
- `/login`: session gate for secure workspace access
- `/dashboard`: monthly totals, recent activity, and review insight surfaces
- `/scan`: camera/file intake for JPEG, PNG, and PDF uploads
- `/review`: editable extraction review with line-item validation
- `/bills`: active records with search, category filters, and due-soon metrics
- `/archive`: historical records with search, status filters, and CSV export

### Extraction behavior
- Images are sent to Groq through the OpenAI-compatible chat endpoint using a vision-capable model.
- PDFs are parsed for embedded text first and then sent to Groq using a text model.
- Extracted line items now capture quantity, unit net price, line net total, VAT rate, and line gross total where inferable.
- If VAT is only shown in an invoice-level VAT summary section, the extractor correlates that summary back onto the line items and uses invoice totals as the source of truth.
- If Groq keys are missing or extraction fails, the app generates a safe demo draft so the workflow still works.

### Persistence behavior
- Without a database URL: the app runs in demo mode using seeded mock data plus client-local updates.
- With `DATABASE_URL`: `/api/invoices` reads and writes to Postgres tables defined in [supabase/schema.sql](./supabase/schema.sql).
- With `AUTH_MODE=auth0` plus Auth0 tenant credentials: secure database and extraction actions require an Auth0-backed session before use.
- With `AUTH_MODE=legacy`: the older `APP_USERNAME`, `APP_PASSWORD_HASH`, and `APP_SESSION_SECRET` flow remains available as a local fallback.

### Database security model
- Base tables live in the private `smart_bill_invoice_curator` schema instead of `public`.
- `anon`, `authenticated`, and `service_role` do not receive usage on that schema or DML on its tables.
- The schema bootstrap creates a reusable `smart_bill_invoice_curator_app` database role for least-privilege server access, while also granting the bootstrap executor access for local setup.
- The Next.js server reads and writes through [lib/database.ts](./lib/database.ts) and [lib/invoice-store.ts](./lib/invoice-store.ts) using a server-only Postgres connection string.
- Invoice IDs and line-item IDs are normalized to UUIDs before persistence so the database can enforce UUID primary keys consistently.
- `/api/invoices` and `/api/extract` now enforce same-origin checks, request-size limits, in-memory rate limiting, and optional provider-backed session checks when live services are enabled.

### SEO and public-site posture
- Canonical URLs, Open Graph metadata, Twitter cards, robots, sitemap, manifest, and generated social preview images are included.
- Public informational pages are crawlable.
- Operational routes (`/dashboard`, `/scan`, `/review`, `/bills`, `/archive`) are intentionally blocked in `robots.txt`.
- Security headers are set in [next.config.ts](./next.config.ts), including CSP, frame protection, referrer policy, and permissions policy.

## Functional flow

The screen flow is documented in [specs/000-experience-flow/flow.md](./specs/000-experience-flow/flow.md).

### End-to-end journey
1. Start on `/` or `/dashboard` depending on whether you want public-site context or direct workspace access.
2. Use `/login` when secure extraction or private-schema persistence is enabled.
3. Move to `/scan` and upload a bill or capture it on mobile.
4. The app creates a `DraftExtraction` via `/api/extract`.
5. Review and edit the extraction in `/review`.
6. Save as a working draft into `/bills` or confirm the invoice into `/archive`.

## Spec Kit artifacts

The shared Spec Kit structure lives under:

- [.specify/memory/constitution.md](./.specify/memory/constitution.md)
- [.specify/templates/spec-template.md](./.specify/templates/spec-template.md)
- [.specify/templates/plan-template.md](./.specify/templates/plan-template.md)
- [.specify/templates/tasks-template.md](./.specify/templates/tasks-template.md)

The functional specs are intentionally split by domain rather than forced into one file:

### 001 Dashboard Insights
- [spec.md](./specs/001-dashboard-insights/spec.md)
- [clarifications.md](./specs/001-dashboard-insights/clarifications.md)
- [plan.md](./specs/001-dashboard-insights/plan.md)
- [tasks.md](./specs/001-dashboard-insights/tasks.md)
- [contracts/dashboard-data.md](./specs/001-dashboard-insights/contracts/dashboard-data.md)

### 002 Scan and Intake
- [spec.md](./specs/002-scan-and-intake/spec.md)
- [clarifications.md](./specs/002-scan-and-intake/clarifications.md)
- [plan.md](./specs/002-scan-and-intake/plan.md)
- [tasks.md](./specs/002-scan-and-intake/tasks.md)
- [contracts/extract-api.md](./specs/002-scan-and-intake/contracts/extract-api.md)

### 003 Extraction Review
- [spec.md](./specs/003-extraction-review/spec.md)
- [clarifications.md](./specs/003-extraction-review/clarifications.md)
- [plan.md](./specs/003-extraction-review/plan.md)
- [tasks.md](./specs/003-extraction-review/tasks.md)
- [data-model.md](./specs/003-extraction-review/data-model.md)
- [contracts/review-save.md](./specs/003-extraction-review/contracts/review-save.md)

### 004 Bills and Archive
- [spec.md](./specs/004-bills-and-archive/spec.md)
- [clarifications.md](./specs/004-bills-and-archive/clarifications.md)
- [plan.md](./specs/004-bills-and-archive/plan.md)
- [tasks.md](./specs/004-bills-and-archive/tasks.md)
- [data-model.md](./specs/004-bills-and-archive/data-model.md)
- [contracts/invoices-api.md](./specs/004-bills-and-archive/contracts/invoices-api.md)

## Technical stack

- **Framework**: Next.js 16.2 App Router
- **UI**: React 19.2 + plain CSS in [app/globals.css](./app/globals.css)
- **Language**: TypeScript
- **LLM extraction**: Groq via OpenAI-compatible API routes in [lib/groq.ts](./lib/groq.ts)
- **Optional database**: Postgres, including Supabase-hosted Postgres, via [lib/database.ts](./lib/database.ts) and [lib/invoice-store.ts](./lib/invoice-store.ts)
- **Deployment target**: Vercel

### Why this stack
- Minimal moving parts
- Native fit for Vercel hosting
- No UI framework dependency
- Groq integration works with plain `fetch`
- Private-schema Postgres remains optional, so local/demo workflows stay simple

## Project structure

```text
app/
  api/
    extract/
    invoices/
  archive/
  bills/
  dashboard/
  review/
  scan/
components/
lib/
.specify/
specs/
supabase/
```

## Setup

### 1. Install dependencies
```bash
pnpm install
```

### 2. Add environment variables
Copy [.env.example](./.env.example) to `.env.local` and fill in the values you want to use:

```bash
AUTH_MODE=legacy
AUTH0_SECRET=
APP_BASE_URL=http://localhost:3000
AUTH0_DOMAIN=
AUTH0_CLIENT_ID=
AUTH0_CLIENT_SECRET=
AUTH0_SCOPE=openid profile email
GROQ_API_KEY=
GROQ_VISION_MODEL=meta-llama/llama-4-scout-17b-16e-instruct
GROQ_TEXT_MODEL=openai/gpt-oss-20b
DATABASE_URL=
SITE_URL=http://localhost:3000
APP_USERNAME=
APP_PASSWORD_HASH=
APP_SESSION_SECRET=
```

Set `SITE_URL` to the exact origin you are running or deploying. If you verify the production build on `http://localhost:3001`, use that origin so sitemap and canonical URLs match the audit target.
Set `APP_BASE_URL` to the same origin when using Auth0 mode.

If you want the legacy local protection mode, generate the password hash with:

```bash
node scripts/generate-password-hash.mjs your-password
```

### 3. Optional: prepare the database
Run the SQL in [supabase/schema.sql](./supabase/schema.sql) against your Supabase project.
The schema bootstraps the private `smart_bill_invoice_curator` schema, removes the legacy `public` invoice tables, creates the `smart_bill_invoice_curator_app` role, and grants only server-side database access.
If you use a dedicated Postgres login for the app, grant it the `smart_bill_invoice_curator_app` role before pointing `DATABASE_URL` at that login.

### 4. Run the app
```bash
pnpm dev
```

### 5. Verify locally
```bash
pnpm typecheck
pnpm build
```

## Implementation notes

### Invoice data model
- `DraftExtraction` is the transient review object.
- `InvoiceRecord` is the persisted/managed record.
- `InvoiceLineItem` is reused in both states and now includes quantity plus per-unit net pricing.

### State flow
- Shared client state lives in [components/invoice-app-provider.tsx](./components/invoice-app-provider.tsx).
- The scan page writes the extracted draft into provider state.
- The review page edits that draft and transforms it into an invoice record.
- Bills and archive read from the same provider-backed dataset.
- Server persistence uses direct SQL against the private `smart_bill_invoice_curator` schema rather than browser-facing PostgREST tables.
- Session state also lives in the provider so the shell, login page, and protected actions stay in sync.
- Auth0 is the primary production login provider; the credential-post flow remains only for `AUTH_MODE=legacy`.

### UI direction
The visual system now follows a pale-blue finance interface rather than a generic utility shell:

- Public Sans-style display hierarchy with Inter-style body copy
- pale blue panels with green, slate, and sky accents for actions and workflow signal
- rectangular controls, icon-led navigation, and a mobile dock with 44px+ touch targets
- public trust pages that support SEO without exposing operational routes

## Deployment on Vercel

1. Push the project to a Git provider.
2. Import the repository into Vercel.
3. Set the same environment variables from `.env.local` in the Vercel project settings.
4. Deploy.

No custom server is required.

## Current limitations

- Scanned PDFs without embedded text fall back to demo extraction instead of full OCR.
- Basic SSO is implemented, but there is still no RBAC or per-invoice authorization model.
- Rate limiting is in-memory and should be replaced with a durable shared store before high-traffic deployment.
- Document files are not permanently stored before or after review.

## Verification status

- `pnpm typecheck` ✅
- `pnpm build` ✅
- `squirrel audit http://localhost:3001 --coverage full --format llm` → `81 / B`

## Security notes

- Threat model: [docs/security/threat-model.md](./docs/security/threat-model.md)
- Review record: [docs/security/review-2026-04-20.md](./docs/security/review-2026-04-20.md)
- Ownership-map status: [docs/security/ownership-map.md](./docs/security/ownership-map.md)
