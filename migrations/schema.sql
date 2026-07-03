-- StickerSnap D1 schema
-- Run this in the Cloudflare dashboard: Workers & Pages -> D1 -> your DB -> Console
-- (paste this whole file and execute), or via `wrangler d1 execute stickersnap-db --file=migrations/schema.sql`

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,               -- Clerk user id
  email TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS stickers (
  id TEXT PRIMARY KEY,               -- uuid
  user_id TEXT NOT NULL,
  original_image_url TEXT NOT NULL,  -- R2 url of the raw upload
  sticker_image_url TEXT NOT NULL,   -- R2 url of the processed sticker (bg removed + border)
  is_anime INTEGER NOT NULL DEFAULT 0, -- 0 = normal sticker, 1 = anime-style
  source_sticker_id TEXT,            -- if this is an anime version, points at the original sticker id
  status TEXT NOT NULL DEFAULT 'ready', -- 'processing' | 'ready' | 'failed'
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,               -- uuid
  user_id TEXT NOT NULL,
  sticker_id TEXT NOT NULL,          -- the ORIGINAL sticker being converted to anime
  amount TEXT NOT NULL,              -- e.g. "1.99"
  currency TEXT NOT NULL DEFAULT 'USD',
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'paid' | 'failed'
  paddle_transaction_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (sticker_id) REFERENCES stickers(id)
);

CREATE INDEX IF NOT EXISTS idx_stickers_user ON stickers(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_sticker ON payments(sticker_id);
