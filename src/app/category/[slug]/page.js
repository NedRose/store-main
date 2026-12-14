import Link from 'next/link';
import { notFound } from 'next/navigation';
import Pagination from '@/components/Pagination';
import ShopProductGrid from '@/components/ShopProductGrid';
import { getCategories } from '@/lib/categories-store';
import { getProducts } from '@/lib/products-store';

export const dynamic = 'force-dynamic';

const PER_PAGE = 24;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug || '');
  const categories = getCategories();
  const category = categories.find((c) => c.slug === decodedSlug || c.slug === slug);

  if (!category) {
    return {
      title: 'Категорію не знайдено',
      robots: { index: false, follow: false },
    };
  }

  const title = `${category.name} — Каталог товарів`;
  const description = category.description || `Товари у розділі «${category.name}».`;

  return {
    title,
    description,
    alternates: {
      canonical: `/category/${encodeURIComponent(category.slug || slug)}`,
    },
  };
}

export default async function CategoryPage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = parseInt(sp?.page) || 1;
  const sort = sp?.sort || 'created_at';
  const offset = (page - 1) * PER_PAGE;

  const decodedSlug = decodeURIComponent(slug || '');
  const categories = getCategories();
  const category = categories.find((c) => c.slug === decodedSlug || c.slug === slug);

  if (!category) {
    notFound();
  }

  const subcategories = categories.filter((c) => c.parent_id === category.id);
  const categoryIds = [String(category.id), ...subcategories.map((s) => String(s.id))];

  let list = getProducts().filter(
    (p) => categoryIds.includes(String(p.category_id)) || p.category_slug === category.slug
  );

  if (sort === 'price_asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === 'name') {
    list.sort((a, b) => (a.name || '').localeCompare(b.name || '', 'uk'));
  } else {
    list.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
  }

  const count = list.length;
  const products = list.slice(offset, offset + PER_PAGE);
  const totalPages = Math.ceil(count / PER_PAGE);

  return (
    <main>
      <div className="page-header">
        <div className="container">
          <div className="page-header__breadcrumb">
            <Link href="/">Головна</Link>
            <span>/</span>
            <Link href="/shop">Каталог</Link>
            <span>/</span>
            <span>{category.name}</span>
          </div>
          <h1 className="page-header__title">{category.name}</h1>
          {category.description && (
            <p style={{ marginTop: 12, color: 'var(--text-2)', fontSize: 15, maxWidth: 600 }}>
              {category.description}
            </p>
          )}
        </div>
      </div>

      <div className="container">
        <div style={{ padding: '60px 0' }}>
          {subcategories.length > 0 && (
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 40 }}>
              {subcategories.map((sub) => (
                <Link
                  key={sub.id}
                  href={`/category/${sub.slug}`}
                  className="btn btn--ghost btn--sm"
                >
                  {sub.name}
                </Link>
              ))}
            </div>
          )}

          <div className="products-toolbar">
            <span className="products-toolbar__count">{count} товарів</span>
          </div>

          <ShopProductGrid
            initialProducts={products}
            currentCategory={category.slug}
          />

          <Pagination
            currentPage={page}
            totalPages={totalPages}
            basePath={`/category/${slug}`}
            searchParams={sort !== 'created_at' ? { sort } : {}}
          />
        </div>
      </div>
    </main>
  );
}
