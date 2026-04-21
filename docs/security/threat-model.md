# Threat Model

## Assumptions
- The app is deployed as a single Next.js service on Vercel or an equivalent platform.
- Postgres credentials are server-only and are not exposed to the browser.
- Public content pages are indexable; operational routes are not intended for search indexing.
- The app is used by a small trusted team, not by a large multi-tenant user base.

## Assets
- Stored invoice records and line items
- uploaded document content during extraction and review
- session secret and password hash
- `DATABASE_URL` and Groq API key
- application availability for finance operations

## Trust Boundaries
- Browser to Next.js route handlers
- Next.js route handlers to Groq
- Next.js route handlers to Postgres
- Public informational pages to protected operational routes

## Primary Threats
- Unauthenticated caller attempts to read or write invoice data
- Cross-origin site attempts to drive protected POST routes from a victim browser
- Oversized or malformed payload attempts to exhaust memory or reach downstream services
- Browser compromise or future refactor accidentally re-exposes base tables
- Secret leakage or weak session secret enables forged sessions
- Crawlers or public previews expose operational routes or sensitive data accidentally

## Mitigations in Repo
- Private-schema storage in `smart_bill_invoice_curator`
- direct server-side SQL access instead of browser-facing table APIs
- same-origin checks on mutating routes
- request-size limits and payload validation before extraction or persistence
- app-level session gate for live extraction and private database access
- HMAC-signed, same-site, HTTP-only session cookie
- CSP, frame denial, referrer policy, and permissions policy
- robots, sitemap, and metadata split between public trust pages and private workflow routes
- preview blobs excluded from persisted invoice rows

## Highest-Risk Abuse Paths
- Session credential sharing between team members
  - Impact: weak accountability and hard revocation
  - Next step: replace shared app auth with per-user identity
- Single-node rate limiting bypass in horizontally scaled deployments
  - Impact: brute-force and request flooding protections become inconsistent
  - Next step: move rate limiting to a shared store
- Third-party document extraction exposure
  - Impact: invoice content leaves the app boundary when Groq is enabled
  - Next step: align deployment with vendor review, retention policy, and legal disclosure

## Residual Recommendations
- Add real identity and authorization if the app will hold non-demo finance data
- Add central audit logging for sign-in, save, and extraction actions
- Validate HTTPS, HSTS, and cookie security on the real deployed domain
- Add durable rate limiting and optional CSRF nonce/state if the app becomes multi-user
