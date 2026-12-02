# Pix by Craft

Photography portfolio and studio admin for Pix by Craft, plus the Art by Alfie pop-art collection. Built with Next.js, TypeScript, Tailwind CSS v4 and BoardUI.

## Run locally

```powershell
cd D:\alfie\studio-app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for studio administration.

On first run, the server terminal prints a one-time admin setup code. Enter that code at `/admin` to create the studio's email and password. Passwords must be at least 12 characters. The setup code is removed after the admin account is created.

## Studio data

On a persistent Node.js host, packages, gallery metadata, studio settings and the admin account are stored in `studio-data/studio.json`; uploaded gallery images are saved in `public/uploads/`. On Vercel, those records use Supabase Postgres and photos use the `studio-gallery` Supabase Storage bucket.

New booking and print-order enquiries open WhatsApp with the visitor's details and selections prefilled. The visitor must tap Send in WhatsApp. The app does not save new enquiries; existing historical entries may remain visible in the admin dashboard. The studio's WhatsApp destination is configured in `lib/whatsapp.ts`.

The filesystem backend is intended for a single, persistent Node.js server. Vercel requires a separate Supabase project for persistent admin data and gallery uploads.

### Connect the Vercel backend

1. Create a separate Supabase project for Alfie Studio. Do not reuse the MaryRoyal school project.
2. In the new project's SQL Editor, run [`supabase/migrations/20261202000000_alfie_studio_backend.sql`](supabase/migrations/20261202000000_alfie_studio_backend.sql).
3. In the Vercel `alfie` project, add `SUPABASE_URL` and `SUPABASE_SECRET_KEY` to Production, Preview and Development. Get these from the Alfie Supabase project's API settings. The Supabase secret API key bypasses row-level security and must stay server-side.
4. Redeploy. On first admin visit the server initializes the database and logs a one-time admin setup code. Read it from the Vercel runtime logs, then create the admin account at `/admin` with a unique password of at least 12 characters.

The database table has RLS enabled and no access for anonymous or authenticated browser roles. The Supabase secret API key stays server-side; admin mutations check the existing admin session, while the public API returns only portfolio fields. The public gallery bucket serves gallery images publicly; uploads remain behind the admin session and are restricted to JPEG, PNG, WebP and AVIF files up to 4 MB.

## Production deployment

The included Docker setup runs one persistent Node.js instance and stores studio records, uploaded photographs, and the Next.js cache in separate Docker volumes. It is not designed to scale horizontally: run one app instance until the data backend is migrated to shared storage.

1. Install Docker Engine and the Docker Compose plugin on a Linux host.
2. From this directory, build and start the service. Host port 3002 is published on all interfaces and forwarded to the app's port 3000:

   ```powershell
   docker compose up --build -d
   ```

3. For local-network access, use the host's LAN address on port 3002. For public internet access, configure a TLS-terminating reverse proxy for the domain and send traffic to `127.0.0.1:3002`; allow inbound traffic only through that proxy, and configure request-size limits and rate limits for `/api/admin/login`. Direct port 3002 access is plain HTTP and should not be exposed to the internet.
4. Read the one-time setup code from `docker compose logs studio` and create a new admin account at `https://your-domain.example/admin`. Use a unique password of at least 12 characters. Do not copy a development `studio.json` into production without first rotating its admin password and session secret.
5. Back up the `studio-data` and `studio-uploads` Docker volumes regularly. Treat these backups as sensitive because they contain bookings and account data.

Check service health and startup output with `docker compose ps` and `docker compose logs studio`. HSTS should be enabled at the TLS proxy after HTTPS is confirmed.

The Docker deployment is a persistent single-host Node.js server. Vercel uses Supabase for durable studio settings and gallery data, and public Supabase Storage for the gallery files.

## Features

- Public image portfolio with a slow, reduced-motion-aware featured-photo crossfade.
- KES-only package and print pricing.
- Booking and print-order details prepared as WhatsApp messages; the visitor sends the message from WhatsApp.
- Password-protected admin sign-in using an HttpOnly, SameSite session cookie.
- A floating WhatsApp contact button and direct WhatsApp links for package enquiries.
- Admin tools for image uploads, image details, featured photographs, KES prices, and historical booking/order status.
