# Hekayatna Web

Next.js App Router JavaScript capstone: Arabic publishing, authoring, optimistic interactions and Reverb notifications. The installed versions are recorded in package-lock.json. Use Node 22 and PHP 8.3+ for the sibling Laravel API.

## Run locally

1. Set up ../hekayatna-api from its README and seed the empty development database.
2. Copy .env.example to .env.local. Set API_URL=http://localhost:8000/api/v1, NEXT_PUBLIC_SITE_URL=http://localhost:3100, websocket host localhost, port 8090 and the same app key as Laravel. Set matching REVALIDATE_SECRET in Next and Laravel REVALIDATE_SECRET.
3. npm ci; npm run dev -- --port 3100. In a separate terminal start Laravel on 8000, Reverb on 8090 and queue:work.
4. Production local verification: npm run build then npm start -- --port 3100. The API must be running during the build because generateStaticParams reads published posts.
5. npm run lint; npm test. See deploy/CI-E2E.md for paired-repo browser test prerequisites. Browser tests write to the development DB; isolate them before using CI.

The API demo user is eslam@example.com / password123. Never use seeded credentials in production.

## Design

Browser -> same-origin Next handlers/actions -> Laravel. Bearer token is kept in an HttpOnly cookie, not localStorage. Public article shell uses Cache Components; member-only content uses dynamic Suspense and no-store fetch with server-side token. Comments use a separate cache tag. Public websocket events carry public data only. Private notification auth is proxied without revealing the token. Paymob processed callback is the source of payment truth; result-page query parameters cannot activate anything.

## Verification during course production

PHP48 tests/198 assertions. Vitest8 tests. Playwright10 tests run in four files, resetting local throttle cache between files. Production build passed. Homepage Lighthouse single run98 performance,100 accessibility,100 best practices,92 SEO. These are local measurements, not guarantees or a deployed-service claim.

## Scope

Paymob HTTP integration is implemented; outbound intention request uses Http::fake in tests. No hosted test-card purchase ran without configured credentials. Fixed-term membership is not recurring billing. Language example covers /ar,/en and pricing, not the global header/footer or every route. CSP is Report-Only. Docker/nginx/supervisor/CI files are templates and were not deployed. No Sentry/uptime service or protected branch was configured. Production needs a reviewed security policy, provider reconciliation, proper observability, backups and a test restore. See API PAYMOB-SETUP.md and deploy/production.md.

## Screenshots

Course materials include verified local screenshots for the editor, live comments, notification bell, dashboard, member content, search and localized pricing. Video delivery lives in the user's Next.js course Drive folder.
