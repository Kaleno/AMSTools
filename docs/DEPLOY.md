# Deploy (VPS: nginx + PM2 + MySQL)

AMSTools menyimpan logo, foto bukti, dan file import sementara di disk lokal (`uploads/`), jadi hosting yang cocok adalah **satu VPS** (bukan serverless murni seperti Vercel tanpa volume).

## Syarat server

- Node.js **20 LTS**
- MySQL 8 / MariaDB 10.6+ (charset `utf8mb4`)
- User DB khusus app (jangan root di production)
- nginx + TLS (Let's Encrypt)
- PM2 (satu proses, mode fork)

## Environment

Buat `.env` di root app (`chmod 600`, pemilik = user yang menjalankan Node):

| Var | Catatan |
|---|---|
| `DATABASE_URL` | `mysql://amstools:<pw>@127.0.0.1:3306/amstools` |
| `JWT_SECRET` | ≥32 karakter acak. Production menolak secret kosong/pendek/contoh. |
| `APP_URL` | `https://domain-anda` — dipakai metadata, OG, robots, sitemap. **Harus sudah di-set saat `npm run build`.** |
| `NODE_ENV` | `production` |
| `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | Hanya untuk seed pertama. Hapus dari `.env` setelah seed. |
| `TZ` | Opsional. Kode sudah pakai `Asia/Jakarta` secara eksplisit. |

Generate secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

## Langkah deploy pertama

1. `git clone` → `cd` ke repo
2. Salin `.env` (lihat tabel di atas)
3. `npm ci`
4. `npx prisma generate`
5. `npm run db:deploy` (**bukan** `npm run db:migrate` / `prisma migrate dev`)
6. Seed sekali: `npm run db:seed` dengan password kuat, lalu hapus `SEED_*` dari `.env`
7. `npm run build`
8. `mkdir -p uploads && chown <user-app>:<group> uploads`
9. PM2: `pm2 start npm --name amstools -- start` (**1 instance**, fork), lalu `pm2 save` dan `pm2 startup`
10. Login Super Admin → buat tenant → centang **landing primary**

### Update berikutnya

```bash
git pull
npm ci
npx prisma generate
npm run db:deploy
npm run build
pm2 reload amstools
```

## Health check

`GET /api/health` bersifat publik. Respons `{ "ok": true }` jika DB bisa di-query; `503` + `{ "ok": false }` jika tidak. Tidak membocorkan detail error. Pakai untuk uptime monitoring.

## nginx

- TLS, redirect 80 → 443, HSTS.
- `client_max_body_size 13m;` (proof 10MB + overhead; server action 12MB)
- Port Node hanya di `127.0.0.1:3000`; firewall hanya 22/80/443.
- **Jangan** sajikan folder `uploads/` langsung dari nginx. File harus lewat `/api/media` (cek tenant + izin).

Header proxy wajib (timpa XFF, jangan append dari klien):

```nginx
proxy_set_header Host $host;
proxy_set_header X-Real-IP $remote_addr;
proxy_set_header X-Forwarded-For $remote_addr;
proxy_set_header X-Forwarded-Proto $scheme;
proxy_set_header X-Forwarded-Host $host;
```

Throttle login di proxy (defense in depth; app juga throttle di MySQL):

- `limit_req` pada `POST /api/auth/login` — sekitar 20 request / menit / IP

Contoh lokasi (sesuaikan `upstream`):

```nginx
limit_req_zone $binary_remote_addr zone=login:10m rate=20r/m;

location /api/auth/login {
  limit_req zone=login burst=5 nodelay;
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
  proxy_set_header X-Forwarded-For $remote_addr;
  proxy_set_header X-Forwarded-Proto $scheme;
  proxy_set_header X-Forwarded-Host $host;
}
```

## Login rate limiting (app)

Gagal login di-throttle di MySQL (`LoginThrottle`), jadi counter dipakai bersama antar worker/restart:

- 5 gagal / 15 menit per **IP + email**
- 20 gagal / 15 menit per **email** (semua IP)

IP diambil dari `X-Real-IP`, atau hop kanan `X-Forwarded-For`. Karena itu nginx harus **menimpa** header tersebut seperti di atas.

## Secrets

- `JWT_SECRET` harus unik, ≥32 karakter, bukan nilai contoh.
- Jangan seed production dengan `SEED_ADMIN_PASSWORD=ChangeMe123!`.

## Clear-session

`GET /api/auth/clear-session` hanya menghapus cookie bila `t` adalah token berumur pendek yang diterbitkan app (logout paksa setelah inactive / password bump / ganti hari kalender). Link GET kosong dari situs lain tidak lagi menghapus sesi.

## Session day boundary

Sesi memuat klaim `loginDay` WIB. Setelah tengah malam Asia/Jakarta cookie ditolak (middleware + `getCurrentUser`), dan tab terbuka logout lewat timer klien. “Ingat saya” hanya mengingat email di browser; tidak mempertahankan sesi lintas hari.

## Backup & log

- Backup harian DB + `uploads/` — lihat [BACKUP.md](BACKUP.md); uji restore sekali.
- Log: `pm2 logs` + `pm2 install pm2-logrotate`. Error app sudah disensor (`logServerError`).

## Migrasi yang diubah setelah sudah jalan di Laragon (Windows)

File `prisma/migrations/20261201163700_list_query_indexes/migration.sql` memakai nama tabel `Invoice` / `SuratJalan` (case-sensitive di Linux).

Kalau DB **dev Laragon** sudah pernah menjalankan migrasi itu sebelum casing dibetulkan, checksum di `_prisma_migrations` tidak cocok lagi. Pilih salah satu:

1. Reset DB lokal: `npx prisma migrate reset` (hapus data lokal), atau
2. Update checksum (SHA-256 hex dari isi file SQL yang sekarang):

```sql
UPDATE `_prisma_migrations`
SET `checksum` = 'cd73b88f6daeeca21b3762cbe0fde564df6acb6431ccffa52abfff1123937d7f'
WHERE `migration_name` = '20261201163700_list_query_indexes';
```

Production yang belum pernah `migrate deploy` tidak terdampak.

## Money types (post-launch)

Nominal invoice/pembayaran/produk masih Prisma `Float` dengan `Math.round` di app (rupiah). Migrasi lanjutan sebaiknya pindah ke integer sen (atau Prisma `Decimal`) agar laporan tidak menumpuk drift. Kerjakan sebagai perubahan khusus + backfill — jangan digabung ke deploy rutin.
