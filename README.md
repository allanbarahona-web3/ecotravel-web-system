# Eco Travel R&J

Initial milestone: migrate the existing coming-soon page into this repository without publishing it. The public web application lives in `apps/web`. The official website and private ERP are separate upcoming applications.

## Run the local preview

From the repository root, run:

```bash
python3 -m http.server 8080 --bind 127.0.0.1 --directory apps/web
```

Open http://127.0.0.1:8080. No dependency installation, API, or database is required. The page now uses the public CDN URLs for both videos. The included MP4s are optional local reference copies and are ignored by Git. Do not force-add them.

## DigitalOcean Spaces cutover

The desktop CDN URL is in `apps/web/index.html` and the phone CDN URL is in `apps/web/teaser.js`. Both endpoints serve byte ranges without credentials. If a URL changes, verify that a ranged request returns HTTP 206 with content type `video/mp4`. Test portrait phones, tablets, desktop, reduced motion, and the WhatsApp link before publication. The landing permits search engine indexing.

## Branches

- `landing`: the published WhatsApp landing and its production deployment.
- `dev`: ongoing development using the local environment and local database.
- `qa`: the QA environment, using the Neon QA database.
- `main`: the production environment, with DigitalOcean PostgreSQL planned.

Develop on `dev`, merge `dev` into `qa` for testing, and merge `qa` into `main` when approved for production. The published landing remains on `landing`; changes to the other branches do not update it unless they are merged into `landing` or its deployment configuration changes. `dev` and `landing` are currently synchronized for the existing landing.

Frontend addresses:

- QA official website: https://qa.ecotravelcr.com/es/
- Current published landing: https://ecotravelcr.com/
- Future official production website: https://ecotravelcr.com/ once it is ready
  and the domain cutover is explicitly performed. Until then, the landing
  remains published at that address.


## Application architecture

This repository will contain four independently deployable applications:

- `apps/web`: the existing static WhatsApp landing. Its current path is retained
  to avoid disrupting the existing deployment.
- `apps/site` (planned): the official public website, using Next.js, TypeScript,
  and App Router. Bring in the existing work before creating a new scaffold.
- `apps/admin`: the private mini ERP frontend, using Next.js, TypeScript,
  and App Router.
- `apps/api`: the single NestJS and TypeScript API, with Prisma and PostgreSQL.

The site and ERP are distinct applications with separate deployments and
configuration. The landing and WhatsApp must continue to work if the API or ERP
is unavailable. Only the API accesses the dedicated database; Next.js server
components, route handlers, and browsers must not connect to it directly. NestJS
uses controllers and modules for its routes; App Router applies to the Next.js
applications. Within each API feature, keep controllers, application services,
domain rules and persistence concerns separated, and export only the module's
public interface. Introduce shared packages only when real common code exists.

## Security baseline

Use [OWASP Top 10:2025](https://owasp.org/Top10/2025/) to guide development and
review. These are requirements for future features, not a claim that the empty
API already implements them:

1. **Access control:** deny by default; authorize every API operation and record
   access, with server-side ownership and role checks. Protect ERP routes.
2. **Configuration:** validate settings at startup, limit CORS to known origins,
   set security headers, disable unnecessary services, and keep secrets outside
   source control. Use separate credentials and environments.
3. **Supply chain:** commit lockfiles once dependencies can be installed, review
   dependency changes and automate vulnerability and build-integrity checks.
4. **Cryptography:** require TLS in deployed environments, protect secrets and
   sensitive data, and use maintained libraries for passwords and sessions.
5. **Injection:** validate and limit inputs; use Prisma's parameterized queries;
   escape output and avoid unsafe dynamic SQL and HTML.
6. **Secure design:** define trust boundaries, threat models, rate limits, and
   abuse controls for authentication and sensitive actions.
7. **Authentication:** implement authentication and authorization in the API
   using vetted libraries, secure session handling, MFA where appropriate, and
   protections against credential attacks. Do not use Neon managed auth.
8. **Integrity:** verify dependencies and build artifacts, protect CI and
   deployment permissions, and validate untrusted data and webhooks.
9. **Logging and alerting:** record security events without credentials or
   sensitive payloads, restrict log access, and configure monitoring and alerts.
10. **Exceptional conditions:** handle failures safely, avoid exposing stack
    traces or secrets, and test denial and failure paths.

Apply these controls when routes, authentication, persistence, CI and hosting
are implemented; verify them with focused tests and security review before
exposing the ERP or API. The local prototype includes initial authentication and authorization, but its
production security configuration and isolation are not complete.

## API and database environments

The current landing in `apps/web` remains independent of the shared API in
`apps/api`. Only the API may access its PostgreSQL database. The API is
an initial NestJS application with a global `/api` prefix and a prototype Prisma
schema; review the prototype before adding independent modules and routes.
The private admin App Router is in `apps/admin`.

- `dev`: local PostgreSQL, configured with `apps/api/.env` from
  `apps/api/.env.example`.
- `qa`: PostgreSQL in the dedicated Neon QA project `green-firefly-17866008`
  in organization `org-delicate-rice-58683719`. Configure its connection string
  as a secret only for the QA API. The project’s default branch is named
  `production` in Neon; that name does not make it the application production
  environment. Verify the project and branch before using its credentials.
- `main`: production PostgreSQL on DigitalOcean is planned; it is not
  configured yet. `apps/api/.env.main.example` documents its variables.

Use Node.js 22.13 or later and pnpm 11.5.2. From the repository root, install
the workspace dependencies, then generate the Prisma client and build the API
(no database needed):

```bash
pnpm install
cd apps/api
pnpm run prisma:generate
pnpm run build
pnpm run dev
```

The API listens on port 3001 by default and provides the local access endpoints.
It uses Prisma for portal sessions and connects when those endpoints are called. Run
`pnpm run dev` from `apps/api` to load the local `.env`. QA and production run
on DigitalOcean and receive their own server-side environment variables and
secrets from their hosting configuration; `pnpm start` reads that process
environment without loading a local file. The example files contain placeholders
only; never commit real connection strings.

Each environment has separate values and credentials. For local work copy
`.env.example` to `.env`; for QA and production configure the corresponding
example's variables as server-side secrets in their DigitalOcean environments.
There is no need to create local `.env.qa` or `.env.main` files.
Do not commit actual `.env` files or copy QA or production credentials into
frontend code, browser bundles, public variables (including `NEXT_PUBLIC_*`),
logs, or chat. API keys and other secrets belong only in server-side environment
configuration. Never put secrets in the landing or either Next.js frontend;
frontend requests requiring a secret must go through the API. Public, non-secret
settings may be exposed only when needed. Root `README.md` is the only Markdown
file allowed in Git; other Markdown files, including local `AGENTS.md`, are
ignored. Git ignore rules do not remove already tracked files; review tracked
files separately before pushing.

### Local database (manual)

Install Docker and the Compose plugin, then from the repository root choose a
local password, set it in your shell, and start PostgreSQL:

```bash
export POSTGRES_PASSWORD='replace-with-a-local-password'
docker compose up -d postgres
cp apps/api/.env.example apps/api/.env
```

Edit `apps/api/.env` to use the same password, URL-encoding any special
characters. Expected result: the PostgreSQL container runs on
`127.0.0.1:5432`, with a persistent `postgres_dev` volume. Starting the API does
not yet connect to it. Do not use `docker compose down -v` unless you intend to
permanently delete that volume and its data. No migrations or application
tables exist yet.

### Neon QA setup (manual)

Neon is exclusively the hosted PostgreSQL provider for QA. Do not use this Neon
project for local development or production. The project is `ECO-TRAVEL-QA`
(`green-firefly-17866008`); its default branch is called `production` in the
Neon console. That branch may be used for QA because the entire project is
reserved for QA. A separate child branch is optional, not a requirement; verify
its expiration and data inheritance before creating one.

Only `apps/api` may use the Neon connection string. Configure `DATABASE_URL` as
a secret in the QA API environment, using the database connection information
from the Neon console and TLS. Do not place credentials in frontend variables,
source control, logs, or chat. Do not use real production data in QA.

Do not enable or integrate Neon Better Auth, object storage, functions, AI
Gateway, Realtime, or other Neon application services. Authentication,
authorization, business logic, and any application integrations belong to the
API and its modules, using established libraries as appropriate. Neon console
monitoring and administration may be used to operate the QA database.

In the [Neon console](https://console.neon.tech/app/projects/green-firefly-17866008/),
confirm the project and branch, then use **Connect** to obtain the PostgreSQL
connection string for the QA API secret. Expected result: the QA API is
configured to use only this QA database; the local environment remains pointed
at local PostgreSQL. Configuring the secret does not create tables or apply
migrations. The Neon CLI `init` workflow can install extra integrations and pull
other service configuration, so do not use it without reviewing its effects and
confirming that only PostgreSQL is configured.

Once the QA API and its secrets are configured on DigitalOcean, Allan must
manually verify the QA database connection. The API does not yet integrate the
Prisma client, and no connection test or deployment has been performed.

Database creation, migrations, SQL, seeding, and deployments are manual only.
No migration has been prepared or applied.

## Local private portal prototype

`apps/admin` is an early local-only Next.js portal. `apps/api` holds its session
and role checks. The API binds to loopback and refuses production startup; do
not expose this prototype or deploy it to QA yet. The portal uses a same-origin
Next.js rewrite to the local API, an HttpOnly session cookie, and a CSRF token.
Tokens are synthetic per session; session storage holds only the CSRF token.
If session storage is lost while a session remains active, sign in again after
the session expires or clear the local site cookie. This initial slice does not
provide recovery, MFA, login rate limiting, RLS policies, or organization access
policies. Super Admin operations use an explicit organization and audit a
successful check, but denied attempts and reads still need an audit design.
Application-level organization checks are not a substitute for independently
verified database isolation. Configure and verify a restricted database runtime
role without BYPASSRLS before any QA deployment. Do not use real accounts or
customer data in this prototype.

Database operations below are manual only and must be performed by Allan. The
migration creates new portal tables and an enum; it has not been applied or
verified against a running database. Review the SQL first. If names conflict,
the migration can fail; never reset an existing database to resolve it. Back up
any existing data before applying schema changes. No tables are dropped by the
prepared migration. From `apps/api`, after confirming `.env` points to local
`ecotravel_dev` and installing the workspace dependencies, generate Prisma and validate:

```bash
pnpm run prisma:generate
pnpm run prisma:validate
```

Expected: client generation and schema validation succeed without connecting to
the database. The migration is an unapproved prototype that conflicts with the current
single-company and RLS requirements. Do not apply it until it has been reviewed
and corrected in a separately authorized task. For reference, when a migration
is approved, Allan applies it manually with:

```bash
pnpm exec prisma migrate deploy
```

Expected: Prisma reports the approved pending migrations applied. The result
must be confirmed by Allan; do not treat a migration as applied beforehand. The
existing fixture script also depends on the prototype schema and must be reviewed
against the approved design before use. For local-only synthetic accounts, after
that review create a strong temporary password without displaying it, then run:

```bash
read -r -s -p 'Synthetic fixture password (14+ characters): ' FIXTURE_PASSWORD
export FIXTURE_PASSWORD
pnpm run fixtures:local
unset FIXTURE_PASSWORD
```

Expected: one synthetic organization and three accounts are created atomically.
Their login identifiers are `support@example.invalid`, `admin@example.invalid`,
and `agent@example.invalid`. The script refuses non-local hosts or a database
other than `ecotravel_dev`, and does not overwrite existing accounts; rerunning
it fails if the fixtures already exist. The same temporary password is used for
all three synthetic accounts and is not for real usage.

Add `PORTAL_ORIGIN="http://localhost:3000"` to the ignored `apps/api/.env`.
Then start `pnpm run dev` from `apps/api` and, in a second terminal, run
`pnpm run dev` from `apps/admin`. Open `http://localhost:3000`.
The API expects the same browser origin and the portal proxies `/api` to
`127.0.0.1:3001`. Run `pnpm test` from `apps/api` for the authorization checks;
the HTTP test uses a synthetic session and no database. These commands do not
prove end-to-end login until Allan applies the migration and fixtures locally.
