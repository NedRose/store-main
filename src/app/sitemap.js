import { getBaseUrl } from '@/lib/site-url';
import { getProducts } from '@/lib/products-store';
import { getCategories } from '@/lib/categories-store';

export const revalidate = 3600;

export default async function sitemap() {
  const baseUrl = getBaseUrl();
  const now = new Date().toISOString();

  const staticRoutes = [
    {
      url: `${baseUrl}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/shop`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
  ];

  const categories = getCategories();
  const categoryRoutes = categories
    .filter((cat) => cat && cat.slug)
    .map((cat) => ({
      url: `${baseUrl}/category/${encodeURIComponent(cat.slug)}`,
      lastModified: cat.updated_at || cat.created_at || now,
      changeFrequency: 'weekly',
      priority: 0.8,
    }));

  const products = getProducts().filter(
    (p) => p.status === 'active' || p.status === 'in_stock' || p.status === 'pre_order' || !p.status
  );

  const productRoutes = products
    .filter((p) => p && (p.slug || p.id))
    .map((p) => {
      const pathParam = p.slug ? encodeURIComponent(p.slug) : p.id;
      return {
        url: `${baseUrl}/product/${pathParam}`,
        lastModified: p.updated_at || p.created_at || now,
        changeFrequency: 'daily',
        priority: 0.9,
      };
    });

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
