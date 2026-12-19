# SOLEHAUS — Customer-facing storefront

Next.js 14 · React 18 · TypeScript · Tailwind · Prisma with a local SQLite file.
**No `.env` file, no external services, no third-party APIs.**

## Run it (3 commands)

```bash
npm install
npm run setup     # creates the database, adds your 4 products, prints the admin key
npm run dev       # http://localhost:3000
```

For production: `npm run build && npm start` on any Node host with a persistent disk (VPS, Railway, Render, Fly).
Do not use serverless hosts (e.g. Vercel): the database and receipts are files on disk.

## Where things are configured
- **`src/lib/config.ts`** — bank details (VFD), phone/WhatsApp, site URL, default delivery fee. Plain values, edit and restart.
- **Secrets** are generated automatically on first run into `.data/secrets.json` (git-ignored). Back it up. Deleting it breaks old tracking links and changes the admin key.
- **Database** is `prisma/dev.db`; **receipts** are in `.data/receipts` (private, never under `/public`).
- **Emails** are off by default (no mail service is connected). Order pages still update live. To enable later, fill `smtp` in `config.ts`.

## Before going live
- Seeded sizes (40–45) and stock (3 each) and delivery fees (Lagos ₦3,500, Ikeja ₦3,000, Ogun ₦4,500, FCT ₦5,500, default ₦6,000) are **placeholders**. Change them in the database via your admin dashboard (or `npx prisma studio`).
- Replace the images in `public/products/` and `public/hero.jpg` with your original photo files.
- Set `siteUrl` in `config.ts` to your domain.

## Admin dashboard hook
The admin key is printed by `npm run setup` (also in `.data/secrets.json`). Your dashboard calls
`POST /api/admin/orders/{reference}` with header `x-admin-key`:

| Body | Effect |
|---|---|
| `{"action":"confirm_payment"}` | Confirms payment, pushes it to the open customer page, sends email if enabled |
| `{"action":"reject_payment","note":"..."}` | Payment not verified |
| `{"action":"set_status","status":"PROCESSING"\|"DISPATCHED"\|"DELIVERED","trackingInfo":"..."}` | Forward-only |
| `{"action":"set_delivery_fee","deliveryFee":4500}` | Per-order fee (before payment confirmed) |
| `{"action":"cancel"}` | Cancels an unpaid order and restores stock |

`GET /api/admin/receipts/{receiptId}` returns a receipt file (admin key required).

## Test the full journey
1. Open the site (intro plays) → pick a size → add to cart → guest checkout.
2. Payment page shows VFD details and the exact amount → upload a receipt.
3. Confirm it:
   `curl -X POST http://localhost:3000/api/admin/orders/SH-XXXXXXXX -H "x-admin-key: YOUR_KEY" -H "content-type: application/json" -d '{"action":"confirm_payment"}'`
4. The open customer page switches to the order page by itself and plays the fulfilment animation.
5. `/track` with the reference and phone number shows later status updates.
