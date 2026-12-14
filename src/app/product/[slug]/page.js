import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import ProductDetailClient from '@/components/ProductDetailClient';
import ProductCard from '@/components/ProductCard';
import { getProducts } from '@/lib/products-store';
import { getBaseUrl } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

function fetchProduct(slugParam) {
  if (!slugParam) return null;

  let decodedSlug = slugParam;
  try {
    decodedSlug = decodeURIComponent(slugParam);
  } catch {}

  const all = getProducts();
  const product = all.find(
    (p) =>
      p.slug === decodedSlug ||
      p.slug === slugParam ||
      p.id === decodedSlug ||
      p.id === slugParam ||
      p.sku === decodedSlug ||
      p.sku === slugParam
  );

  return product || null;
}

function fetchRelatedProducts(categoryId, currentProductId) {
  const all = getProducts();
  const sameCat = all.filter(
    (p) =>
      categoryId &&
      (String(p.category_id) === String(categoryId) || p.category_slug === categoryId) &&
      p.id !== currentProductId &&
      p.slug !== currentProductId
  );
  const other = all.filter(
    (p) =>
      p.id !== currentProductId &&
      p.slug !== currentProductId &&
      !sameCat.some((sc) => sc.id === p.id)
  );
  return [...sameCat, ...other].slice(0, 4);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = fetchProduct(slug);

  if (!product || product.status === 'archived' || product.status === 'hidden') {
    return {
      title: 'Товар не знайдено',
      robots: { index: false, follow: false },
    };
  }

  const title = `${product.name} — купити в магазині`;
  const description = product.description?.slice(0, 160) || `Купити ${product.name} за ціною ${product.price} ₴.`;
  const canonicalPath = `/product/${product.slug ? encodeURIComponent(product.slug) : product.id}`;
  const imageUrl = product.images?.[0] || product.image || '/hero_products.webp';

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: 'website',
      images: [
        {
          url: imageUrl,
          width: 800,
          height: 800,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = fetchProduct(slug);

  if (!product || product.status === 'archived' || product.status === 'hidden') {
    notFound();
  }

  const canonicalSlug = product.slug ? product.slug : product.id;
  if (slug !== canonicalSlug && decodeURIComponent(slug) !== canonicalSlug) {
    permanentRedirect(`/product/${encodeURIComponent(canonicalSlug)}`);
  }

  const relatedProducts = fetchRelatedProducts(product.category_id, product.id);

  return (
    <main>
      <div className="page-header">
        <div className="container">
          <div className="page-header__breadcrumb">
            <Link href="/">Головна</Link>
            <span>/</span>
            <Link href="/shop">Каталог</Link>
            {product?.category_name && (
              <>
                <span>/</span>
                {product.category_slug ? (
                  <Link href={`/category/${encodeURIComponent(product.category_slug)}`}>
                    {product.category_name}
                  </Link>
                ) : (
                  <span>{product.category_name}</span>
                )}
              </>
            )}
            {product?.name && (
              <>
                <span>/</span>
                <span>{product.name}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="container">
        <div className="product-page">
          <ProductDetailClient product={product} slug={slug} />
        </div>

        {relatedProducts && relatedProducts.length > 0 && (
          <div className="related-products" style={{ marginTop: '64px', marginBottom: '60px' }}>
            <h2
              style={{
                fontSize: '24px',
                fontWeight: 700,
                marginBottom: '24px',
                color: 'var(--text)',
              }}
            >
              Схожі товари
            </h2>
            <div className="products-grid">
              {relatedProducts.map((relProduct) => (
                <ProductCard key={relProduct.id} product={relProduct} />
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
