import Link from 'next/link';
import { getProducts } from '@/lib/products-store';
import SearchProductGrid from '@/components/SearchProductGrid';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Пошук товарів — Інтернет-магазин',
  description: 'Пошук товарів у каталозі магазину.',
  robots: {
    index: false,
    follow: true,
  },
};

export default async function SearchPage({ searchParams }) {
  const params = await searchParams;
  const q = (params?.q || '').trim();

  let products = [];
  if (q) {
    const qLower = q.toLowerCase();
    const all = getProducts();
    products = all.filter(
      (p) =>
        p.name?.toLowerCase().includes(qLower) ||
        p.description?.toLowerCase().includes(qLower) ||
        p.sku?.toLowerCase().includes(qLower) ||
        p.category_name?.toLowerCase().includes(qLower) ||
        p.material?.toLowerCase().includes(qLower)
    );
  }

  return (
    <main>
      <div className="page-header">
        <div className="container">
          <div className="page-header__breadcrumb">
            <Link href="/">Головна</Link>
            <span>/</span>
            <Link href="/shop">Каталог</Link>
            <span>/</span>
            <span>Пошук</span>
          </div>
          <h1 className="page-header__title">
            {q ? `Пошук за запитом: «${q}»` : 'Пошук товарів'}
          </h1>
        </div>
      </div>

      <div className="container">
        <div style={{ padding: '40px 0 80px' }}>
          <SearchProductGrid initialProducts={products} query={q} />
        </div>
      </div>
    </main>
  );
}
