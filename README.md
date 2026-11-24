# Tirumalesh Developers — website

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4.

## Run

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production
```

Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SITE_URL` and `ADMIN_TOKEN`.

## Where to edit content

| What | File |
| --- | --- |
| Phone, WhatsApp, email, address, social links, founder name/title | `src/data/site.ts` |
| Ventures: names, locations, plots, dimensions, images, approvals, map pins | `src/data/ventures.ts` |
| Images | `public/images/` |

- **No prices** are stored or shown anywhere on the site; every venture says "Pricing: On request". Prices printed on supplied brochures have been covered with a "Price on request" panel.
- Empty fields are hidden automatically. Add a WhatsApp number in `site.ts` and every WhatsApp button starts opening WhatsApp. Until then, those buttons lead to the enquiry form.
- A **Google Maps** button appears on a venture only when you add a verified `pin` (`{ lat, lng }` or `{ url }`).
- Each venture has an internal `verify` list of facts still to confirm. It is never shown on the site.

## Enquiries

Forms POST to `/api/enquiries` and are saved in `data/enquiries.json` (git-ignored).
To read them:

```bash
curl -H "Authorization: Bearer $ADMIN_TOKEN" https://your-site/api/enquiries
```

The JSON file store needs a Node server with a writable disk (VPS, `next start`, cPanel Node app).
For serverless hosting (e.g. Vercel), replace the two functions in `src/lib/enquiry-store.ts` with a database.
