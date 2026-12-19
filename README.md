# Mobix Tech — موبيكس تك

Online shop + back office for Mobix Tech, live at **https://mobix-tech.shop** (phone chargers, cases, audio, power banks, car accessories).

- **Storefront in Arabic (RTL):** home, shop with filters and sorting, category pages, product pages with
  variants, search, cart, cash-on-delivery checkout, order tracking, contact page, WhatsApp ordering.
- **Back office (`/admin`, in Arabic):** products and variants, categories,
  stock, orders and sales (website, WhatsApp, phone, in-store), clients, contact messages, dashboard with sales
  figures, best sellers and low-stock alerts, CSV export (opens in Excel).
- **Stack:** [Payload CMS 3](https://payloadcms.com) ecommerce template on Next.js, Postgres (Neon free tier),
  images on Vercel Blob, hosted on Vercel. Prices are in Moroccan dirhams (MAD).

## Deploy on Vercel (first time)

1. **Database:** in the Vercel project, Storage → Neon (Postgres) → connect it to the project.
   This adds `DATABASE_URL`.
2. **Images:** Storage → Blob → create a store and connect it to the project. This adds `BLOB_READ_WRITE_TOKEN`.
   Without it, uploaded pictures cannot be saved on Vercel.
3. **Environment variables** (Settings → Environment Variables):
   - `PAYLOAD_SECRET` — a long random string (`openssl rand -hex 32`).
   - `PREVIEW_SECRET` — another random string.
   - `NEXT_PUBLIC_SERVER_URL` — optional: on Vercel the production domain (`https://mobix-tech.shop`) is used automatically.
4. **Deploy.** The build runs `payload migrate` first, which creates the database tables.
5. Open `https://<site>/admin` and create the first admin account.
6. On the dashboard, click **"تحميل المنتجات التجريبية"** to load the 29 starter products and 5 categories
   (prices, stock and photos are placeholders: edit them in the admin).
7. In **إعدادات المتجر** (Store settings), fill in the phone, WhatsApp number, address, opening hours,
   social links and delivery fees. The WhatsApp buttons appear once a number is set.

> **Vercel plan:** the free Hobby plan is for non-commercial use only. When the shop starts selling,
> move to Vercel Pro or another host.

## Daily use (admin)

| Task | Where |
| --- | --- |
| Add / edit a product, price, photos, stock | الكتالوج → المنتجات |
| Product with options (colour, model, power) | Product → "السعر والمخزون" tab → enable variants |
| Record a sale (shop, WhatsApp, phone) | المبيعات → الطلبات / المبيعات → إنشاء جديد |
| Confirm / ship / cancel an order | Open the order → change الحالة |
| Clients and what they bought | المبيعات → الزبائن |
| Messages from the contact page | المبيعات → رسائل التواصل |

Stock is deducted automatically when an order is created (any status except cancelled/returned) and put back
when an order is cancelled, returned or deleted. Clients are created and linked automatically from the phone
number.

## Local development

Needs Node 20+, pnpm and a Postgres database.

```bash
cp .env.example .env      # then edit DATABASE_URL and PAYLOAD_SECRET
pnpm install
pnpm dev                  # http://localhost:3000 and /admin
pnpm seed                 # optional: load the demo products from the command line
```

In development the database schema is synced automatically. After changing collections or fields, create a
migration before deploying:

```bash
pnpm migrate:create <name>
```

Other useful commands: `pnpm generate:types` (after schema changes), `pnpm build` (migrate + production build).
