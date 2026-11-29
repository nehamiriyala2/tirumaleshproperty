# Tirumalesh Developers — website & admin panel

Residential open plots around Tirupati, Renigunta, R. Mallavaram and Srikalahasti.
Public site + password-protected admin panel, with all content stored in MySQL.

- **Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Prisma ORM (MySQL) · `jose` sessions · `sharp` image variants
- **Database:** MySQL / MariaDB — XAMPP + phpMyAdmin locally, any hosted MySQL in production. Only `DATABASE_URL` changes.
- **Uploads:** `STORAGE_DRIVER=local` (files in `public/uploads/<venture-slug>/`) or `STORAGE_DRIVER=cloudinary` (production on Vercel).

---

## 1. Run it on your computer (XAMPP)

1. **Start XAMPP.** Open the XAMPP Control Panel and click **Start** for **Apache** and **MySQL**.
2. **Create the database.** Open <http://localhost/phpmyadmin> → **Import** → *Choose file* →
   `database/tirumalesh_property.sql` → **Go**.
   This creates the `tirumalesh_property` database (utf8mb4), all tables, and the starter content.
   *(Alternative without phpMyAdmin: `npx prisma migrate deploy` and then `npm run db:seed`.)*
3. **Configure.** Copy `.env.example` to `.env` and fill it in:

   | Variable | Local value |
   | --- | --- |
   | `DATABASE_URL` | `mysql://root:@localhost:3306/tirumalesh_property` (XAMPP default: user `root`, empty password) |
   | `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Your admin login (password: 10+ characters) |
   | `AUTH_SECRET` | A long random string. Generate one: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
   | `NEXT_PUBLIC_SITE_URL` | `https://tirumaleshproperty.vercel.app` (your real domain — used in SEO tags, never localhost) |
   | `STORAGE_DRIVER` | `local` |

4. **Install, create the admin, start:**

   ```bash
   npm install
   npm run seed:admin
   npm run dev
   ```

   Site: <http://localhost:3000> · Admin: <http://localhost:3000/admin>

> Prisma reads `.env` (not `.env.local`), so keep `DATABASE_URL` in `.env`.

## 2. Admin user

- **Create:** set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, then `npm run seed:admin`.
- **Reset a forgotten password:** put the same email and a new password in `.env` and run `npm run seed:admin` again — it updates the existing user.
- **Another admin:** change `ADMIN_EMAIL`/`ADMIN_PASSWORD` to the new person's details and run it once more.
- Sessions last 12 hours. 5 wrong passwords for an email (or 20 from one network) lock login for 15 minutes.
- To use it against the live database, run the command with the production `DATABASE_URL` in `.env`.

## 3. Add a new venture, end to end

1. **Admin → Ventures → Add venture.** Fill in the name (the URL slug is generated), location, price text
   (e.g. `₹65,000 per ankanam`), price unit, approval (e.g. `TUDA` + LP number), highlights, amenities.
   *Developer* and *Marketed by* are optional and are shown exactly as typed. Leave **Status = Draft**. Save.
2. **Images tab:** drag in photos and brochures. Pick the type before uploading (Cover, Gallery, Layout plan,
   Brochure, Site photo). Set the cover, fix alt text, drag to reorder. Images are stored exactly as uploaded;
   the site only creates resized WebP copies for fast loading (no cropping or editing).
3. **Plots tab:** add plots one by one, or **Download template** → fill it in Excel → **Import CSV**.
   Statuses: Available / Booked / Sold / Hold. Select several rows to mark them Sold in one go.
4. **Documents tab:** upload approval letters / brochures as PDF with a title.
5. Set **Status = Published** (or use the toggle in the venture list) and save. The public site updates within
   seconds. Use **Ventures → drag** to change its position (the first three appear on the home page).

## 4. Go live (Vercel + hosted MySQL + Cloudinary)

XAMPP only runs on your computer, so the live site needs a MySQL database on the internet.

1. **Create a hosted MySQL database** — e.g. Hostinger / GoDaddy shared hosting (cPanel → MySQL Databases),
   Railway, or Aiven. Note the host, port, database name, user and password.
   - Shared hosting: enable **Remote MySQL** and allow access from anywhere (`%`), because Vercel has no fixed IP.
2. **Load the database:** open that host's phpMyAdmin → select the database → **Import** →
   `database/tirumalesh_property.sql`. (If the host does not let you create databases from SQL, delete the
   `CREATE DATABASE` and `USE` lines at the top of a copy of the file first.)
   Or run `npx prisma migrate deploy && npm run db:seed` with `DATABASE_URL` pointing at it.
3. **Create a free Cloudinary account** (<https://cloudinary.com>) and copy the Cloud name, API key and API secret.
   Vercel's disk is temporary, so uploads must go to Cloudinary in production.
4. **Vercel → Project → Settings → Environment Variables:**

   | Variable | Value |
   | --- | --- |
   | `DATABASE_URL` | `mysql://USER:PASSWORD@HOST:3306/DBNAME` (add `?connection_limit=5` on shared hosting) |
   | `AUTH_SECRET` | a new long random string |
   | `NEXT_PUBLIC_SITE_URL` | `https://tirumaleshproperty.vercel.app` (or your domain) |
   | `STORAGE_DRIVER` | `cloudinary` |
   | `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | from Cloudinary |

5. **Deploy** (push to GitHub or `vercel --prod`). The build runs `prisma generate` automatically.
6. **Create the live admin user:** on your computer, temporarily set `.env` `DATABASE_URL` to the hosted
   database and run `npm run seed:admin`. Then switch `.env` back to the local database.

On Cloudinary, files are uploaded from the browser straight to Cloudinary with a signed request (so the
15 MB limit works despite Vercel's 4.5 MB request limit), and the resized WebP copies are produced by
Cloudinary (`c_limit` — resize to fit, never crop). With the local driver they are produced by `sharp`.

## 5. Back up the database

- **phpMyAdmin:** select `tirumalesh_property` → **Export** → *Quick*, format **SQL** → **Go**. Keep the `.sql` file safe.
  Restore by importing it into an empty database.
- **Command line (XAMPP):** `C:\xampp\mysql\bin\mysqldump -u root --default-character-set=utf8mb4 tirumalesh_property > backup.sql`
- Uploaded files: back up `public/uploads/` (local driver) — on Cloudinary they stay in your Cloudinary account.

## 6. Changing the database structure (developers)

1. Edit `prisma/schema.prisma`.
2. `npm run db:migrate -- --name what-changed` (creates a migration and applies it to your local DB).
3. `npm run db:sql` — regenerates `database/tirumalesh_property.sql` so the phpMyAdmin file stays in sync
   with the migrations. Starter content lives in `prisma/seed-data.ts` and feeds both the SQL file and `npm run db:seed`.
4. In production: `npx prisma migrate deploy` with the live `DATABASE_URL`.
5. **Restart `npm run dev`** after a schema change. A dev server that was already running keeps the old
   database client in memory and fails with errors like ``Unknown field `stats` ``. On Windows, stop the
   dev server before `npx prisma generate`, otherwise it fails with `EPERM … query_engine-windows.dll.node`.

## 7. Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run lint` · `npm run typecheck` | ESLint · TypeScript checks |
| `npm run seed:admin` | Create the admin user, or reset its password |
| `npm run db:seed` | Insert starter content that is missing (never overwrites edits) |
| `npm run db:sql` | Regenerate `database/tirumalesh_property.sql` |
| `npm run db:migrate` · `npm run db:deploy` | Prisma migrations (dev · production) |
| `npm run db:studio` | Browse the database in Prisma Studio |

## 8. How it fits together

```
prisma/schema.prisma          database schema (MySQL, utf8mb4, InnoDB)
prisma/migrations/            SQL migrations
prisma/seed-data.ts           starter content (feeds seed + .sql file)
database/tirumalesh_property.sql   phpMyAdmin import file (generated)
src/middleware.ts             guards /admin and /api/admin
src/lib/auth/                 JWT session cookie + requireAdmin()
src/lib/queries.ts            cached public queries (published rows only)
src/lib/storage/              local + Cloudinary storage drivers
src/lib/images.ts             sharp variants (thumb 480 / medium 1280 / large 2400 px WebP)
src/actions/                  server actions used by the admin panel (each verifies the session)
src/app/(site)/               public pages
src/app/admin/                admin panel
src/app/api/                  enquiry form, uploads, CSV import/export
```

- Every admin save calls `revalidateTag`/`revalidatePath`, so public pages update within seconds.
- Public pages only ever read `status = PUBLISHED` ventures. All database access is server-side.
- Labels switch between English and తెలుగు with the header toggle; admin-entered text is shown as entered.
- Secrets (`DATABASE_URL`, `AUTH_SECRET`, Cloudinary secret) are only read on the server and never sent to the browser.

### Starter content (seed)

| Order | Venture | Status |
| --- | --- | --- |
| 1 | Sri Sai Satya Puram — ₹65,000 per ankanam | Published |
| 2 | E-City | Published |
| 3 | R. Mallavaram Venture | Published |
| 4 | Venture 4 (draft) — to be filled from uploaded images | Draft |
| 5–8 | Divene City, Science City, White Field Layout, Opp. Amaraja Hospital (earlier content kept) | Draft |
| 9–10 | Venture 9 / 10 (draft) | Draft |
| — | R. Agraharam Layout (old entry) | Draft, hidden |

## 9. Manual test checklist

- [ ] **Login:** `/admin` redirects to `/admin/login`; wrong password shows an error; 6 quick wrong attempts are blocked; correct login opens the dashboard; Logout returns to the login page.
- [ ] **Protection:** while logged out, `/admin/ventures` redirects to login and `POST /api/admin/uploads` returns 401.
- [ ] **Add venture:** create "Test Venture" as Draft → it does **not** appear on `/ventures`, and `/ventures/test-venture` is a 404.
- [ ] **Upload images:** drag 3 images (one over 15 MB should be refused; a PDF should be refused) → progress bars → set one as cover → edit alt text → reorder.
- [ ] **Add plots:** add one plot by hand; import the CSV template; a CSV with a bad status shows row errors and imports nothing.
- [ ] **Mark sold:** select two plots → *Mark Sold* → summary counts change.
- [ ] **Publish:** set Published → within seconds it appears on `/ventures` and its detail page shows images, layout zoom, plot table with status chips and filters.
- [ ] **Enquiry:** submit the form on the venture page → it appears in *Admin → Enquiries* as New → change to Contacted, add a note → Export CSV opens in Excel with Telugu intact.
- [ ] **Settings:** change the WhatsApp number → WhatsApp buttons on the site use the new number.
- [ ] **Language:** switch to తెలుగు → labels change, venture text stays as entered.
- [ ] **Mobile view** (phone or DevTools 360 px): menu, sticky Call/WhatsApp bar, venture cards, plot cards instead of table, lightbox pinch-zoom, no sideways scrolling.
- [ ] **SEO:** `/sitemap.xml` lists only published ventures; page source shows `og:image` on your real domain (not localhost); `/robots.txt` blocks `/admin`.
- [ ] **Open a venture** (e.g. `/ventures/e-city-renigunta`): the section bar (Overview · Brochure · Location · Amenities · Plots · Enquire) sticks under the header and highlights the section you scroll to; the hero slider swipes and opens the full-screen zoom.
- [ ] **Draw hotspots:** Admin → venture → *Phases & Layout* → *Edit hotspots* → draw 3 rectangles over plots, *Auto-number*, *Save*. Reload the public page: the shapes appear on the layout, coloured by status.
- [ ] **Click a plot hotspot:** tooltip on hover; click/tap opens the plot panel; *Enquire about this plot* pre-fills the plot number; *WhatsApp* opens with venture + plot in the message.
- [ ] **Filter by Available:** click the *Available* status card → the table shows only orange (Available) plots; *Show all plots* clears it.
- [ ] **Download brochure with the lead form:** *Download Brochure* → name + phone → the file downloads; Admin → Enquiries shows the lead with source *Brochure*.
- [ ] **Send an enquiry** with a site-visit date → it appears in Admin → Enquiries with the date.
- [ ] **Edit a plot status in admin:** Admin → venture → *Plots* → change a plot to *Sold* → reload the venture page within a few seconds: the counts, the table chip and the hotspot turn red.
- [ ] **Status colours:** Admin → Settings → change *Available* colour → chips, legend and hotspots use the new colour.
- [ ] **Cleanup:** delete "Test Venture" → its uploaded files are removed from `public/uploads/test-venture/` (or Cloudinary).
