# Full integration CI

The delivered web and API are separate directories. The unit workflow runs lint, Vitest and audit. The API workflow runs PHP 8.3, Composer and feature tests. They are templates until pushed to a repository and run in GitHub.

For a combined E2E job, check out both repositories into sibling hekayatna-api / hekayatna-web paths. Use a dedicated SQLite database under an isolated CI checkout, never a personal or production database. Copy API .env.example, set DB_CONNECTION=sqlite, create database/database.sqlite, generate APP_KEY, and run migrate:fresh --seed only there. Start Laravel on 8000, Reverb on 8090 with matching app ID/key/secret, and queue:work. Set web API_URL and NEXT_PUBLIC_REVERB build values before npm run build. Start Next production on 3100 and wait for /api/health. Install Chrome for Playwright. Run account.spec.js, editor.spec.js, live.spec.js and billing.spec.js in that order with one worker, using the demo seeded user. Upload playwright-report and test-results on failure, excluding secrets. Billing test deliberately verifies the missing-keys message and does not complete a hosted Paymob checkout.

This course does not configure repository protection or claim an actual remote CI run. Configure required checks and protected branches in your own repository after checks have run.
