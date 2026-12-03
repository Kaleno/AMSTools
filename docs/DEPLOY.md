# Deploy notes

## Login rate limiting

Failed logins are throttled in MySQL (`LoginThrottle`), so counters are shared across Node workers and restarts.

Still put a reverse-proxy limit in front of production as defense in depth, for example:

- Nginx: `limit_req` on `POST /api/auth/login`
- Cloudflare / similar: rate limit that path per IP

Suggested starting point: about 20 requests / minute / IP on the login endpoint.

## Secrets

- `JWT_SECRET` must be unique, at least 32 characters, and not the example value.
- Do not seed production with `SEED_ADMIN_PASSWORD=ChangeMe123!`.

## Clear-session

`GET /api/auth/clear-session` only clears the cookie when `t` is a short-lived signed token issued by the app (forced logout after inactive / password bump / calendar day change). Bare GET links from other sites no longer wipe sessions.

## Session day boundary

Sessions include a WIB `loginDay` claim. After midnight Asia/Jakarta the cookie is rejected (middleware + `getCurrentUser`), and open tabs logout via a client timer. “Ingat saya” only remembers email in the browser; it does not keep a session across days.

## Money types (post-launch)

Invoice, payment, and product amounts are still Prisma `Float` with app-side `Math.round` (rupiah). A follow-up migration should move monetary fields to integer sen (or Prisma `Decimal`) so reports and exports never accumulate floating-point drift. Do this as a dedicated change with data backfill — not bundled into a routine deploy.
