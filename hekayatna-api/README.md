# Hekayatna API

Arabic publishing capstone for the Next.js JavaScript course. Laravel 13, Sanctum bearer tokens kept by Next in HttpOnly cookies, SQLite local database, Reverb public/private channels and database queue.

## Local setup

PHP 8.3+ and Composer are required. Copy .env.example to .env, run composer install, php artisan key:generate, touch database/database.sqlite, then php artisan migrate --seed. Set DB_CONNECTION=sqlite and DB_DATABASE to an absolute path if needed. Seed only an empty development database. Demo: eslam@example.com / password123. Never deploy the demo password or seeded accounts.

Run php artisan serve --port=8000, php artisan reverb:start --port=8090 and php artisan queue:work in separate terminals. Match REVERB_APP_ID/KEY/SECRET and frontend public websocket settings. Run php artisan schedule:work for scheduled publishing, expiry and daily aggregates.

Run php artisan test. Tests use a separate in-memory SQLite database via phpunit.xml, not your development database. Live browser tests run from the sibling hekayatna-web directory. PHP coverage requires an installed Xdebug or PCOV driver; it was not available during production.

## Architecture

Browser -> Next Server Actions / Route Handlers -> Laravel API -> database.
Browser -> Reverb public post channels / authenticated private user channel.
Paymob -> signed processed callback -> subscription state. Browser result redirects never activate subscriptions.

## Scope and design

PostResource gates member content. Public cached article shell never contains a token or member body. Policies protect author edits and comment deletes. Two comment levels, idempotent unique likes, cursor feeds, private notifications, explicit read state, and scheduled publishing are implemented.

See PAYMOB-SETUP.md for real HTTP integration with local fake-provider and signed callback tests, without a hosted payment run. Fixed-term memberships are not automatic renewals. Search uses MySQL full-text when configured; SQLite demo falls back to LIKE. Read deploy/production.md before any deployment. All external deployment configs are templates, not proof of a deployed service.

Known limits: no provider reconciliation worker, no production observability/backup service, aggregate job loads all groups and needs chunking for high volumes, tab/day view IDs are easy to spoof and are not billing analytics, comment deletion does not broadcast, full app localization remains homework.
