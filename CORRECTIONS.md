# Implementation corrections and limits

Parts20-22
- Comments are two levels. Root pagination10, replies20. No comment-like count. Delete isn't broadcast. Reverb demo8090 plus queue worker. Private auth endpoint /api/v1/broadcasting/auth uses auth:sanctum. use cache seconds applies only to public comments.
- Likes use firstOrCreate and uniqueness, not SQL upsert. Cards link to actual article interaction.
- Notifications use cursor pagination; mark-read explicitly syncs unread count. Typing/presence are homework.
- Paymob intention uses special_reference and stores intention_order_id. Webhook matches signed order.id, amount, EGP currency and integration ID; merchant_order_id is not a signed identity. Duplicate success never extends; refund/void revoke. No hosted card checkout demonstrated.
- Premium nonmembers get excerpt only, not30% of body. Member content uses dynamic Suspense/no-store and is excluded from public cache. Guest HTML isolation tested.
- Analytics unique per post/tab-session/day is not fraud-proof. Nightly graph aggregate differs from live cards.
- MySQL fulltext is configured conditionally; SQLite uses LIKE. Title-match priority is not engine relevance ranking.
- /ar,/en and localized pricing are a limited example. Global chrome and other routes stay Arabic. No Accept-Language redirect.
- Final local checks: PHP48/198, Vitest8, Playwright10, lint/build pass. Coverage unavailable. Throttle cache reset between browser test files. Separate CI database is documented, not implemented as global setup.
- CI/Dependabot/nginx/supervisor/Docker are templates. No remote run, branch protection, production deployment, Sentry or uptime configured. CSP Report-Only. Local SQLite restore checked, not offsite backup service.
- Remove original draft claim about a specific November2026 Next security release. Installed Next16.4.6. npm audit fixed two moderate selector-parser issues with compatible override, final npm/composer audits0.

Earlier parts were also corrected during video production. The original scripts are planning notes rather than final transcripts. Use final project code and tested behavior, and do not interpret a draft terminal command as proof of execution.
