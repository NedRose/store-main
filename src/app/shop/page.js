import Link from 'next/link';
import Pagination from '@/components/Pagination';
import SortSelect from '@/components/SortSelect';
import ProductSearch from '@/components/ProductSearch';
import ShopProductGrid from '@/components/ShopProductGrid';
import ShopCategoriesSidebar from '@/components/ShopCategoriesSidebar';
import { getProducts } from '@/lib/products-store';
import { getCategories } from '@/lib/categories-store';

export const dynamic = 'force-dynamic';

const PER_PAGE = 24;

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const categorySlug = params?.category;
  const type = params?.type || params?.availability;

  let title = 'Каталог одягу та взуття — CLAWSIE ARCHIVE STORE';
  let description = 'Каталог ексклюзивного одягу, світерів, курток та аксесуарів CLAWSIE ARCHIVE. Топ якість 1:1, швидка доставка по Україні.';

  if (type === 'pre_order') {
    title = 'Речі по передзамовленню (Доставка 14 днів) — CLAWSIE ARCHIVE';
    description = 'Каталог речей під передзамовлення з фабрик. Термін доставки 14 днів, найвища якість 1:1.';
  } else if (type === 'on_hand') {
    title = 'Речі на руках (В наявності 1-3 дні) — CLAWSIE ARCHIVE';
    description = 'Речі на руках в Україні, готова відправка Новою Поштою 1-3 дні. Топ якість 1:1.';
  } else if (categorySlug) {
    const cats = getCategories();
    const found = cats.find((c) => c.slug === categorySlug);
    if (found?.name) {
      title = `${found.name} — CLAWSIE ARCHIVE STORE`;
      description = `Каталог «${found.name}» в CLAWSIE. Ексклюзивний архівний одяг та взуття 1:1 в Україні.`;
    }
  }

  const canonicalUrl = categorySlug
    ? `/category/${encodeURIComponent(categorySlug)}`
    : type
    ? `/shop?type=${encodeURIComponent(type)}`
    : '/shop';

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
  };
}

export default async function ShopPage({ searchParams }) {
  const params = await searchParams;
  const page = parseInt(params?.page) || 1;
  const sort = params?.sort || 'created_at';
  const category = params?.category || '';
  const type = params?.type || params?.availability || '';
  const q = params?.q || '';
  const inStock = params?.in_stock === '1';
  const minPrice = params?.min_price ? parseFloat(params.min_price) : null;
  const maxPrice = params?.max_price ? parseFloat(params.max_price) : null;

  const offset = (page - 1) * PER_PAGE;

  const categories = getCategories();
  let list = [...getProducts()];

  // Filter by Type (on_hand vs pre_order)
  if (type === 'on_hand') {
    list = list.filter(
      (p) =>
        p.delivery_type === 'on_hand' ||
        p.status === 'in_stock' ||
        p.production_time?.toLowerCase().includes('руках') ||
        p.production_time?.toLowerCase().includes('1-3')
    );
  } else if (type === 'pre_order') {
    list = list.filter(
      (p) =>
        p.delivery_type === 'pre_order' ||
        p.status === 'pre_order' ||
        p.production_time?.toLowerCase().includes('14')
    );
  }

  if (category) {
    const cat = categories.find((c) => c.slug === category);
    if (cat) {
      list = list.filter((p) => String(p.category_id) === String(cat.id) || p.category_slug === category);
    } else {
      list = [];
    }
  }

  if (minPrice !== null) list = list.filter((p) => p.price >= minPrice);
  if (maxPrice !== null) list = list.filter((p) => p.price <= maxPrice);
  if (inStock) list = list.filter((p) => p.status !== 'out_of_stock' && (p.stock > 0 || p.status === 'in_stock' || p.status === 'active' || !p.status));
  if (q) {
    const qLow = q.toLowerCase();
    list = list.filter((p) => 
      p.name?.toLowerCase().includes(qLow) || 
      p.description?.toLowerCase().includes(qLow) ||
      p.brand?.toLowerCase().includes(qLow)
    );
  }

  if (sort === 'recommended') {
    list = list.filter((p) => p.is_recommended);
  } else if (sort === 'bestseller') {
    list = list.filter((p) => p.is_bestseller);
  } else if (sort === 'price_asc') {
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

  const currentParams = {};
  if (type) currentParams.type = type;
  if (category) currentParams.category = category;
  if (inStock) currentParams.in_stock = '1';
  if (sort !== 'created_at') currentParams.sort = sort;
  if (q) currentParams.q = q;
  if (minPrice !== null) currentParams.min_price = minPrice;
  if (maxPrice !== null) currentParams.max_price = maxPrice;

  const currentCatObj = categories.find((c) => c.slug === category);

  // Dynamic header titles
  let pageTitle = 'Каталог товарів';
  let pageDesc = 'Ексклюзивний вибір культового одягу, світерів, курток та аксесуарів.';
  if (type === 'on_hand') {
    pageTitle = 'Речі на руках (В наявності)';
    pageDesc = 'Товари, які вже знаходяться на руках в Україні. Швидка відправка 1-3 дні Новою Поштою.';
  } else if (type === 'pre_order') {
    pageTitle = 'Речі по передзамовленню (Доставка 14 днів)';
    pageDesc = 'Ексклюзивні архівні речі під передзамовлення безпосередньо з фабрик. Термін доставки: 14 днів.';
  } else if (currentCatObj) {
    pageTitle = currentCatObj.name;
    pageDesc = currentCatObj.description || 'Ексклюзивні моделі з нашої колекції.';
  }

  return (
    <main>
      <div className="page-header" style={{ background: '#050505', borderBottom: '1px solid rgba(255, 255, 255, 0.12)' }}>
        <div className="container">
          <div className="page-header__breadcrumb" style={{ marginBottom: 16 }}>
            <Link href="/">Головна</Link>
            <span>/</span>
            <Link href="/shop" style={{ color: (category || type) ? 'var(--text-muted)' : '#FFFFFF' }}>Каталог</Link>
            {type === 'on_hand' && (
              <>
                <span>/</span>
                <span style={{ color: '#FFFFFF' }}>На руках</span>
              </>
            )}
            {type === 'pre_order' && (
              <>
                <span>/</span>
                <span style={{ color: '#FFFFFF' }}>Речі по передзамовленню</span>
              </>
            )}
            {currentCatObj && (
              <>
                <span>/</span>
                <span style={{ color: '#FFFFFF' }}>{currentCatObj.name}</span>
              </>
            )}
          </div>
          <h1 className="page-header__title" style={{ fontFamily: 'var(--font-display)', fontWeight: 800, color: '#FFFFFF' }}>
            {pageTitle}
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, maxWidth: 650, marginTop: 8 }}>
            {pageDesc}
          </p>
        </div>
      </div>

      <div className="container">
        <div className="shop-layout">
          <ShopCategoriesSidebar
            categories={categories}
            currentCategory={category}
            currentType={type}
          />

          <div className="shop-main-content">
            <div className="products-toolbar">
              <div className="products-toolbar__header">
                <span className="products-toolbar__count" style={{ fontWeight: 600, color: 'var(--text-2)' }}>
                  Знайдено {count} {count === 1 ? 'модель' : count >= 2 && count <= 4 ? 'моделі' : 'моделей'}
                </span>
                <Link
                  href={`/shop?${new URLSearchParams({ ...currentParams, in_stock: inStock ? undefined : '1', page: undefined }).toString()}`}
                  className={`filter-instock-chip ${inStock ? 'active' : ''}`}
                >
                  {inStock ? '✓ Тільки в наявності' : '📦 Всі товари'}
                </Link>
              </div>
              <div className="products-toolbar__sort">
                <ProductSearch currentQuery={q} />
                <SortSelect currentSort={sort} />
              </div>
            </div>

            <ShopProductGrid
              initialProducts={products}
              currentCategory={category}
              minPrice={minPrice}
              maxPrice={maxPrice}
            />

            <Pagination
              currentPage={page}
              totalPages={totalPages}
              basePath="/shop"
              searchParams={currentParams}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
