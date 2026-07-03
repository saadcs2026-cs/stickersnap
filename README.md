# StickerSnap

Turn any photo into a shareable sticker. Free background-removal sticker maker,
with a paid "Anime style" upgrade.

## Stack
- Next.js 14 (App Router) — PWA, hosted on Cloudflare Pages
- Cloudflare Workers (via Next.js edge API routes)
- Cloudflare D1 — database
- Cloudflare R2 — image storage
- Clerk — auth (email + Google)
- Self-hosted `rembg` service (FastAPI, deploy to Railway/Fly.io) — background removal
- Replicate API — anime-style conversion
- Paddle — checkout (Merchant of Record, supports Pakistan-based sellers), payouts to Payoneer

## Project structure
```
app/                      Next.js App Router pages + API routes
  api/upload               receives photo -> rembg -> R2 -> D1
  api/anime/checkout        creates Paddle checkout for anime upgrade
  api/webhooks/paddle       Paddle webhook -> triggers Replicate -> saves anime sticker
  api/stickers/[id]         poll sticker status
  gallery/                  user's sticker collection
  sticker/[id]/             single sticker: share/download/upgrade
  checkout/success|cancel
lib/                       D1, R2, rembg, Replicate, Paddle helpers
components/                UI: SnapFlow, StickerActions, NavBar
migrations/schema.sql      D1 schema
rembg-service/             separate FastAPI microservice (deploy on Railway/Fly.io)
wrangler.toml              Cloudflare bindings config
```

## Setup — step by step

### 1. Install dependencies locally (optional, for local dev only)
```
npm install
cp .env.example .env.local
# fill in .env.local with your real keys
npm run dev
```

### 2. Push to GitHub
Upload this whole folder to a new GitHub repo (drag-and-drop via "Add file → Upload files" works fine).

### 3. Create Cloudflare D1 database
Cloudflare dashboard → Workers & Pages → D1 → Create database → name it `stickersnap-db`.
Open its Console tab, paste the contents of `migrations/schema.sql`, and run it.
Copy the database ID into `wrangler.toml` under `database_id`.

### 4. Create Cloudflare R2 bucket
Cloudflare dashboard → R2 → Create bucket → name it `stickersnap-images`.
Enable public access (R2 → your bucket → Settings → Public Access) and copy the public URL
into `wrangler.toml` under `PUBLIC_R2_URL`.

### 5. Deploy to Cloudflare Pages
Workers & Pages → Create → Pages → Connect to Git → select your repo.
Build command: `npm run pages:build`
Build output directory: `.vercel/output/static`
Then bind D1 and R2 to the Pages project: Settings → Functions → add the `DB` and
`STICKER_BUCKET` bindings (same names as in `wrangler.toml`).

### 6. Deploy the rembg service
Push `rembg-service/` as its own GitHub repo (or point Railway at the subfolder).
Railway.app → New Project → Deploy from GitHub → it builds the Dockerfile automatically.
Copy the generated public URL → set it as `REMBG_SERVICE_URL` in Cloudflare Pages env vars.

### 7. Set up Clerk (auth)
clerk.com → Create application → enable Email + Google.
Copy `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` and `CLERK_SECRET_KEY` into Cloudflare Pages env vars.

### 8. Set up Replicate (anime conversion)
replicate.com → Account → API tokens → copy token into `REPLICATE_API_TOKEN`.
In `lib/replicate.ts`, replace `ANIME_MODEL_VERSION` with a real model version hash from
replicate.com/explore (search "anime style transfer").

### 9. Set up Paddle (payments, Pakistan-friendly)
- Apply at paddle.com as a seller (approval can take a few days — apply early)
- Create a one-time Product + Price for "Anime Sticker Upgrade" (~$1.99)
- Copy the Price ID into `PADDLE_ANIME_PRICE_ID`
- Paddle dashboard → Developer Tools → API Keys → copy into `PADDLE_API_KEY`
- Paddle dashboard → Notifications → add webhook pointing to
  `https://yourdomain.com/api/webhooks/paddle`, subscribe to `transaction.completed`,
  copy the signing secret into `PADDLE_WEBHOOK_SECRET`
- In Paddle payout settings, connect your Payoneer account to receive payouts

### 10. Set all secrets in Cloudflare Pages
Settings → Environment Variables → add every value from `.env.example` as a secret
(production environment).

### 11. Test end-to-end
Visit your `*.pages.dev` URL → sign in → take/upload a photo → see the sticker appear →
check gallery → try "Make it Anime" → confirm the Paddle checkout → confirm the anime
sticker appears in your gallery after the webhook fires.

## Notes
- PWA icons are missing placeholders — see `public/ICONS_TODO.txt`.
- The anime model version in `lib/replicate.ts` is a placeholder — swap it for a real one.
- R2 free tier: 10GB storage, 1M writes/mo, 10M reads/mo, zero egress fees, forever.
