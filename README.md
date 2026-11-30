# Alfie Studio

A photography portfolio and studio admin built with Next.js, TypeScript, Tailwind CSS v4 and BoardUI.

## Run locally

```powershell
cd D:\alfie\studio-app
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the portfolio and [http://localhost:3000/admin](http://localhost:3000/admin) for studio administration.

On first run, the server terminal prints a one-time admin setup code. Enter that code at `/admin` to create the studio's email and password. Passwords must be at least 12 characters. The setup code is removed after the admin account is created.

## Studio data

Bookings, orders, packages, gallery metadata and the admin account are stored in `studio-data/studio.json`. Uploaded images are saved in `public/uploads/`. Both locations are excluded from source control. Back up these directories before moving the application to a new machine.

The filesystem backend is intended for a single, persistent Node.js server. Serverless deployments need a persistent database and object storage in place of these local files.

## Production deployment

The included Docker setup runs one persistent Node.js instance and stores studio records, uploaded photographs, and the Next.js cache in separate Docker volumes. It is not designed to scale horizontally: run one app instance until the data backend is migrated to shared storage.

1. Install Docker Engine and the Docker Compose plugin on a Linux host.
2. From this directory, build and start the service. Host port 3002 is published on all interfaces and forwarded to the app's port 3000:

   ```powershell
   docker compose up --build -d
   ```

3. For local-network access, use the host's LAN address on port 3002. For public internet access, configure a TLS-terminating reverse proxy for the domain and send traffic to `127.0.0.1:3002`; allow inbound traffic only through that proxy, and configure request-size limits and rate limits for `/api/admin/login` and public booking submissions there. Direct port 3002 access is plain HTTP and should not be exposed to the internet.
4. Read the one-time setup code from `docker compose logs studio` and create a new admin account at `https://your-domain.example/admin`. Use a unique password of at least 12 characters. Do not copy a development `studio.json` into production without first rotating its admin password and session secret.
5. Back up the `studio-data` and `studio-uploads` Docker volumes regularly. Treat these backups as sensitive because they contain bookings and account data.

Check service health and startup output with `docker compose ps` and `docker compose logs studio`. HSTS should be enabled at the TLS proxy after HTTPS is confirmed.

This deployment target is deliberately a persistent single-host Node.js server, not Vercel/serverless: the current JSON store and local upload directory require durable local storage and single-instance writes. Migrate those to a shared database and object storage before using serverless or multiple app replicas.

## Features

- Public image portfolio with a slow, reduced-motion-aware featured-photo crossfade.
- KES-only package and print pricing.
- Live booking and print-order submissions, stored server-side with server-calculated totals.
- Password-protected admin sign-in using an HttpOnly, SameSite session cookie.
- Admin tools for image uploads, image details, featured photographs, KES prices, and booking/order status.
