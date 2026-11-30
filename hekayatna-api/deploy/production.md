# Production checklist, not a deployment record

These files are examples. No VPS, TLS, Docker, Vercel, remote CI, Sentry or uptime service was configured during course production.

- PHP 8.3+, required PHP extensions, Composer, MySQL, nginx, supervisor. Redis is optional here; the demonstrated queue uses database.
- Use real domains and HTTPS. Set APP_ENV=production, APP_DEBUG=false, APP_URL, DB credentials, MAIL provider, Paymob secrets and callback URLs. Keep APP_KEY stable and backed up securely.
- composer install --no-dev --optimize-autoloader; php artisan migrate --force; php artisan config:cache; php artisan route:cache; php artisan view:cache. Back up before migrations. Never migrate:fresh in production.
- Configure nginx from the template, validate nginx -t, then reload. Obtain TLS certificates using the hosting provider or certbot; use actual PHP-FPM socket version. Restrict filesystem writes to storage and bootstrap/cache.
- Supervisor runs queue and Reverb. Add cron as the application user: * * * * * cd /var/www/hekayatna-api && php artisan schedule:run >> /var/log/hekayatna-scheduler.log 2>&1
- REVERB_HOST is the externally reachable websocket hostname; REVERB_SCHEME=https and REVERB_PORT=443. The internal daemon listens on 8080, proxied by nginx with Upgrade headers. Set allowed_origins to your frontend host, not '*'.
- CORS config is empty because the browser uses same-origin Next handlers/actions; server-to-server requests do not require browser CORS. If direct browser API access is later added, allow only the intended origin.
- Set NEXT_URL and revalidation secret consistently on both apps. Restart queue workers and Reverb after deploy. Keep failed-job monitoring, queue lag alerts and deployment rollback procedures.
- /up checks Laravel process boot. Next /api/health checks that route only. Neither proves DB, queue, mail, payments, or websocket health. Add real probes and alerts before launch.
- Store encrypted off-host backups and test restores in isolation. The course runs a local SQLite backup/restore integrity check only, not a production backup service.
