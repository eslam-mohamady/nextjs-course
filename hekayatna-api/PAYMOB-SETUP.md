# Paymob test integration

This lesson implements a real HTTP integration, but no provider-hosted payment was run during course production because no Paymob account credentials were configured. The automated intention test uses Http::fake. Signed webhook, paywall, amount/currency/integration checks, replay, refund, and expiry tests run locally.

1. Create a Paymob merchant test integration in your own dashboard. Use the test secret, public key, integration ID, and HMAC secret. Store them in Laravel .env only. Never commit keys or card details.
2. Set PAYMOB_NOTIFICATION_URL to your HTTPS API callback /api/v1/paymob/webhook, using your deployed server or a temporary tunnel. Set PAYMOB_RETURN_URL to your Next /billing/result page.
3. Create a Plan with its price in EGP cents and duration in days. The browser never chooses the amount. This is a fixed-term membership, not automatic recurring billing.
4. Log in to /pricing, enter the payer's billing name and phone. A server action creates a pending subscription and calls the intention API. Open the returned provider checkout with its intention-specific client secret.
5. Use only test card data supplied by the current Paymob dashboard/docs for your test integration. Do not use a real card in a lesson. A return URL never activates membership.
6. Webhook verifies HMAC SHA-512 against the documented signed fields, then matches stored signed order.id, amount, EGP currency and integration ID. It rejects pending/auth-only payments; the successful standalone payment or capture activates the term once. Refunds and voids revoke it. Duplicate success callbacks do not extend it.
7. Run php artisan schedule:work locally. Production uses cron schedule:run each minute. subscriptions:expire runs hourly; authorization checks ends_at immediately, even before the scheduled task runs.
8. If intention creation times out, inspect your dashboard/order state before retrying. This tutorial does not add provider reconciliation or automatic retry. Add those before production, plus refund business rules and billing support.

Sources inspected Nov 30, 2026:
- https://developers.paymob.com/paymob-docs/developers/intention-apis/create-intention
- https://developers.paymob.com/paymob-docs/developers/webhook-callbacks-and-hmac/hmac/hmac-transaction-callback
- https://developers.paymob.com/paymob-docs/developers/webhook-callbacks-and-hmac/transaction-callbacks

Search uses MySQL full-text with a migration when MySQL is configured. SQLite uses LIKE with bound parameters. Relevance sorting prioritizes title matches, not a search-engine score. UI localization is intentionally limited to /ar, /en and their pricing pages. Existing article/editor/account routes remain Arabic, and the global header/footer remain Arabic. There is no Accept-Language redirect on the existing homepage.
