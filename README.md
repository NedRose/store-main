# CreaSphere

CreaSphere is a premium e-commerce platform and creative workshop space located in Pavlohrad, Ukraine. This web application serves as the main storefront, booking system, and administration panel for managing handmade products, workshops, custom orders, and creative space rentals.

## Features

- **E-Commerce Storefront**: Browsing, filtering, and purchasing of handmade art, jewelry, toys, and decor.
- **Workshop Booking**: System for browsing available creative workshops and booking participation.
- **Space Rental**: Reserving creative space/studio for personal projects or events.
- **Custom Orders**: Submitting requests for personalized, made-to-order crafts.
- **Master Applications**: Portal for artisans and creators to apply for collaboration.
- **Admin Panel**: Secure dashboard for managing products, categories, orders, bookings, and site content.
- **SEO Optimized**: Advanced meta tags, schema.org structured data, dynamic sitemap, and robots.txt.
- **Security Hardened**: Advanced rate limiting, idempotency keys, robust input validation, and secure authentication.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router, Server Components)
- **Styling**: Vanilla CSS (modular structure, custom properties)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Authentication**: Custom Secure Cookie-based Session Architecture (via Supabase)
- **Validation**: Strict server-side payload validation and sanitization.

## Architecture

- **Client/Server Separation**: Strong boundary between public client-side components and secure server-side logic.
- **Fail-closed Principles**: In production, security and order systems fail closed (return 503) if backend services are unreachable, preventing data inconsistency.
- **Atomic Operations**: Stock decrement and order creation utilize atomic SQL procedures to prevent race conditions.
- **Role-Level Security (RLS)**: Database enforces strict boundaries between public unauthenticated access and admin service roles.

## Environment Variables

Copy `.env.example` to `.env.local` and populate:

```env
# URL Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3015

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# SECURITY CRITICAL: Server-side ONLY! Never expose to client!
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Admin Authentication
ADMIN_LOGIN=your_admin_username
ADMIN_PASSWORD=your_secure_admin_password
SESSION_SECRET=your_32_character_cryptographically_secure_random_string

# Redis Rate Limiting (Optional, falls back to memory/file in dev)
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
```

## Current Payment Status
**Online payment gateway is NOT integrated.**
Orders can be created with the configured non-gateway payment methods (e.g. cash, transfer). Payment statuses exist to track these manual transfers but do not imply automated integration.

## Database Schema & Migrations

The full database schema is located in `supabase/schema.sql`. It includes:
- Tables: `products`, `categories`, `orders`, `order_items`, `workshop_bookings`, `space_bookings`, `custom_orders`, `collaboration_requests`.
- Row Level Security (RLS) policies.
- Stored Procedures (e.g., `create_order_atomic` for race-condition-free checkout).

To apply migrations, run the SQL script in your Supabase SQL Editor.

## Admin Setup

1. Configure `ADMIN_LOGIN` and `ADMIN_PASSWORD` in your `.env.local` or production environment variables.
2. Navigate to `/admin` to log in.
3. The session is protected by a secure, HTTP-only cookie using AES-256-GCM encryption.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3015](http://localhost:3015) with your browser.

## Production Deployment

This project is optimized for deployment on Vercel, Netlify, or any standard Node.js server.

```bash
npm run build
npm start
```

**Security Check Before Launch:**
- Ensure `SUPABASE_SERVICE_ROLE_KEY` is completely isolated and strictly server-side.
- Ensure `SESSION_SECRET` is strong.
- Verify that Redis (Upstash) is configured to enforce distributed rate limits.

## Testing

The project includes an End-to-End and Security test suite.

```bash
npm test
```

Tests verify:
- Admin authorization and session persistence.
- Rate limiting and IP spoofing prevention.
- Atomic stock protection (race conditions).
- Payload validation and mass-assignment prevention.
- Database RLS and PII protection.
- E2E workflows (Checkout, Bookings).

## Security Architecture

1. **Authentication**: Admin panel uses custom HTTP-only, secure, encrypted cookies. No JWTs in localStorage.
2. **Rate Limiting**: Distributed rate limiting blocks brute-force and DDoS attempts based on trusted edge headers (Netlify/Cloudflare).
3. **Idempotency**: Order creation relies on payload hashing and time windows to prevent duplicate charges/orders.
4. **Data Isolation**: Customer PII is strictly protected by database RLS and never returned in public APIs.

## SEO Architecture

- **Sitemap**: `/sitemap.xml` dynamically generates canonical links for active products, categories, and core pages. Archived products are automatically excluded.
- **Robots.txt**: Excludes `/admin`, `/api`, `/checkout`, and `/cart` from indexing.
- **Structured Data (JSON-LD)**: Includes `Product`, `BreadcrumbList`, and `Organization` schemas to enhance rich snippets in search engines.

## Backup Recommendations

Configure automated daily backups within your Supabase project settings. For complete disaster recovery, export storage buckets periodically.
