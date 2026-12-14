/**
 * Returns the canonical base URL for the site.
 * Prioritizes NEXT_PUBLIC_SITE_URL, then development localhost, and falls back to the production domain.
 * This prevents Vercel preview URLs from leaking into SEO (Sitemaps, canonical tags, robots.txt).
 */
export function getBaseUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/+$/, '');
  }
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000';
  }
  // Hardcode the primary production domain
  return 'https://www.creasphera.com';
}
