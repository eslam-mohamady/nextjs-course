# Next.js course materials

JavaScript-only Next.js course, 22 parts. Final source snapshots for the blog, Souq Next, and Hekayatna, each with its Laravel API. Dependency folders, environment secrets, databases, uploaded media, build outputs and git history are excluded. Run npm ci or composer install in each project and follow its README. APIs require PHP 8.3+; web apps use Node22. A course is not a production warranty.

Final Hekayatna verification: PHP48 tests /198 assertions, Vitest8, Playwright10, production build, lint and dependency audits passed locally. Homepage Lighthouse98/100/100/92 is one local measurement. Source zips carry tests and deployment runbooks.

Important limits: no actual deployment to VPS/Vercel, no Docker execution or remote GitHub CI run. CSP is Report-Only. No provider-hosted Paymob test-card checkout ran without keys; intention HTTP was faked in unit/feature testing while signed callbacks and member isolation were tested locally. Fixed-term memberships are not recurring. Localization covers landing/pricing, not the entire app. Presence/typing and production monitoring remain homework.

The scripts folder contains ORIGINAL planning/narration drafts, not verbatim final video transcripts. Corrections applied to later narration override draft claims. Final source and runbooks are the authority for what was built. Script PDFs preserve those drafts with this warning.

No GitHub upload has been performed in this packaging step. Videos are delivered separately in the course Drive folder.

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
