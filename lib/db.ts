import type { Env } from "./cf";

export interface Sticker {
  id: string;
  user_id: string;
  original_image_url: string;
  sticker_image_url: string;
  is_anime: number;
  source_sticker_id: string | null;
  status: "processing" | "ready" | "failed";
  created_at: string;
}

export interface Payment {
  id: string;
  user_id: string;
  sticker_id: string;
  amount: string;
  currency: string;
  status: "pending" | "paid" | "failed";
  paddle_transaction_id: string | null;
  created_at: string;
}

export async function ensureUser(db: D1Database, userId: string, email: string) {
  await db
    .prepare(`INSERT INTO users (id, email) VALUES (?, ?) ON CONFLICT(id) DO NOTHING`)
    .bind(userId, email)
    .run();
}

export async function createSticker(
  db: D1Database,
  sticker: Pick<Sticker, "id" | "user_id" | "original_image_url" | "sticker_image_url"> &
    Partial<Pick<Sticker, "is_anime" | "source_sticker_id" | "status">>
) {
  await db
    .prepare(
      `INSERT INTO stickers
        (id, user_id, original_image_url, sticker_image_url, is_anime, source_sticker_id, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      sticker.id,
      sticker.user_id,
      sticker.original_image_url,
      sticker.sticker_image_url,
      sticker.is_anime ?? 0,
      sticker.source_sticker_id ?? null,
      sticker.status ?? "ready"
    )
    .run();
}

export async function updateStickerStatus(
  db: D1Database,
  id: string,
  status: Sticker["status"],
  stickerImageUrl?: string
) {
  if (stickerImageUrl) {
    await db
      .prepare(`UPDATE stickers SET status = ?, sticker_image_url = ? WHERE id = ?`)
      .bind(status, stickerImageUrl, id)
      .run();
  } else {
    await db.prepare(`UPDATE stickers SET status = ? WHERE id = ?`).bind(status, id).run();
  }
}

export async function getStickersForUser(db: D1Database, userId: string): Promise<Sticker[]> {
  const { results } = await db
    .prepare(`SELECT * FROM stickers WHERE user_id = ? ORDER BY created_at DESC`)
    .bind(userId)
    .all<Sticker>();
  return results ?? [];
}

export async function getStickerById(db: D1Database, id: string): Promise<Sticker | null> {
  const row = await db.prepare(`SELECT * FROM stickers WHERE id = ?`).bind(id).first<Sticker>();
  return row ?? null;
}

export async function createPayment(
  db: D1Database,
  payment: Pick<Payment, "id" | "user_id" | "sticker_id" | "amount"> & Partial<Payment>
) {
  await db
    .prepare(
      `INSERT INTO payments (id, user_id, sticker_id, amount, currency, status)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .bind(
      payment.id,
      payment.user_id,
      payment.sticker_id,
      payment.amount,
      payment.currency ?? "USD",
      payment.status ?? "pending"
    )
    .run();
}

// paymentId = the id WE generated and passed to Paddle as custom_data.payment_id at checkout time.
export async function markPaymentPaid(db: D1Database, paymentId: string, paddleTransactionId: string) {
  await db
    .prepare(`UPDATE payments SET status = 'paid', paddle_transaction_id = ? WHERE id = ?`)
    .bind(paddleTransactionId, paymentId)
    .run();
}

export async function getPaymentById(db: D1Database, paymentId: string) {
  return db.prepare(`SELECT * FROM payments WHERE id = ?`).bind(paymentId).first<Payment>();
}
