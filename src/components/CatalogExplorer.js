'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import ProductCard from './ProductCard';
import QuickViewModal from './QuickViewModal';

export default function CatalogExplorer({ products = [], categories = [] }) {
  const [deliveryType, setDeliveryType] = useState('all'); // 'all', 'on_hand', 'pre_order'
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  // Counts for availability
  const onHandCount = useMemo(() => {
    return products.filter(
      (p) =>
        p.delivery_type === 'on_hand' ||
        p.status === 'in_stock' ||
        p.production_time?.toLowerCase().includes('руках') ||
        p.production_time?.toLowerCase().includes('1-3')
    ).length;
  }, [products]);

  const preOrderCount = useMemo(() => {
    return products.filter(
      (p) =>
        p.delivery_type === 'pre_order' ||
        p.status === 'pre_order' ||
        p.production_time?.toLowerCase().includes('14')
    ).length;
  }, [products]);

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Delivery / Availability filter
    if (deliveryType === 'on_hand') {
      list = list.filter(
        (p) =>
          p.delivery_type === 'on_hand' ||
          p.status === 'in_stock' ||
          p.production_time?.toLowerCase().includes('руках') ||
          p.production_time?.toLowerCase().includes('1-3')
      );
    } else if (deliveryType === 'pre_order') {
      list = list.filter(
        (p) =>
          p.delivery_type === 'pre_order' ||
          p.status === 'pre_order' ||
          p.production_time?.toLowerCase().includes('14')
      );
    }

    // Category filter
    if (activeCategory !== 'all') {
      list = list.filter((p) => {
        const catSlug = p.category_slug || '';
        const catName = p.category_name || '';
        return (
          catSlug.toLowerCase() === activeCategory.toLowerCase() ||
          catName.toLowerCase() === activeCategory.toLowerCase()
        );
      });
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.category_name?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === 'price_asc') {
      list.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sortBy === 'in_stock') {
      list.sort((a, b) => {
        const aStock = a.status !== 'out_of_stock' && a.stock > 0 ? 1 : 0;
        const bStock = b.status !== 'out_of_stock' && b.stock > 0 ? 1 : 0;
        return bStock - aStock;
      });
    } else {
      // Default: newest or bestsellers first
      list.sort((a, b) => {
        if (a.is_new && !b.is_new) return -1;
        if (!a.is_new && b.is_new) return 1;
        if (a.is_bestseller && !b.is_bestseller) return -1;
        if (!a.is_bestseller && b.is_bestseller) return 1;
        return 0;
      });
    }

    return list;
  }, [products, deliveryType, activeCategory, searchQuery, sortBy]);

  // Categories with counts based on current delivery filter
  const categoryTabs = useMemo(() => {
    const baseList =
      deliveryType === 'on_hand'
        ? products.filter(
            (p) =>
              p.delivery_type === 'on_hand' ||
              p.status === 'in_stock' ||
              p.production_time?.toLowerCase().includes('руках') ||
              p.production_time?.toLowerCase().includes('1-3')
          )
        : deliveryType === 'pre_order'
        ? products.filter(
            (p) =>
              p.delivery_type === 'pre_order' ||
              p.status === 'pre_order' ||
              p.production_time?.toLowerCase().includes('14')
          )
        : products;

    const tabs = [{ slug: 'all', name: 'Всі категорії', count: baseList.length }];

    categories.forEach((cat) => {
      const count = baseList.filter(
        (p) =>
          p.category_slug?.toLowerCase() === cat.slug.toLowerCase() ||
          p.category_name?.toLowerCase() === cat.name.toLowerCase()
      ).length;
      if (count > 0) {
        tabs.push({ slug: cat.slug, name: cat.name, count });
      }
    });

    return tabs;
  }, [categories, products, deliveryType]);

  return (
    <section
      id="catalog-explorer"
      style={{
        padding: 'clamp(60px, 8vw, 100px) 0',
        background: '#050505',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
      }}
    >
      <div className="container">
        {/* Section Header */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: 32,
            flexWrap: 'wrap',
            gap: 20,
          }}
        >
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  boxShadow: '0 0 10px #FFFFFF',
                }}
              />
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                АКТУАЛЬНИЙ ДРОП 2026 // КАТАЛОГ
              </span>
            </div>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 4.5vw, 46px)',
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                lineHeight: 1.1,
              }}
            >
              {deliveryType === 'on_hand'
                ? 'РЕЧІ НА РУКАХ (В НАЯВНОСТІ)'
                : deliveryType === 'pre_order'
                ? 'РЕЧІ ПО ПЕРЕДЗАМОВЛЕННЮ'
                : 'ARCHIVE INVENTORY'}
            </h2>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--text-muted)',
                letterSpacing: '0.04em',
              }}
            >
              Знайдено: <strong style={{ color: '#FFFFFF' }}>{filteredProducts.length}</strong>
            </span>
            <Link
              href={
                deliveryType === 'on_hand'
                  ? '/shop?type=on_hand'
                  : deliveryType === 'pre_order'
                  ? '/shop?type=pre_order'
                  : '/shop'
              }
              prefetch={true}
              className="btn btn--ghost"
              style={{ padding: '10px 20px', fontSize: 12 }}
            >
              <span>Повний магазин →</span>
            </Link>
          </div>
        </div>

        {/* ─── SLEEK ARCHIVAL FILTER BAR (NO CLUNKY NESTED BLOCKS) ─── */}
        <div style={{ marginBottom: 36, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Row 1: Segmented Delivery Switcher + Search & Sort */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              flexWrap: 'wrap',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              paddingBottom: 16,
            }}
          >
            {/* Delivery Switcher (Sleek Segmented Control, No Childish Emojis) */}
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px',
                background: 'rgba(255, 255, 255, 0.04)',
                borderRadius: '100px',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                gap: 4,
              }}
            >
              {[
                { key: 'all', label: 'Всі речі', count: products.length },
                { key: 'on_hand', label: 'В наявності (1-3 дні)', count: onHandCount },
                { key: 'pre_order', label: 'Під замовлення (14 днів)', count: preOrderCount },
              ].map((item) => {
                const isActive = deliveryType === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setDeliveryType(item.key)}
                    style={{
                      padding: '8px 18px',
                      borderRadius: '100px',
                      fontSize: 12,
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      border: 'none',
                      background: isActive ? '#FFFFFF' : 'transparent',
                      color: isActive ? '#000000' : 'rgba(255, 255, 255, 0.7)',
                      boxShadow: isActive ? '0 2px 12px rgba(255, 255, 255, 0.35)' : 'none',
                      transition: 'all 0.2s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span>{item.label}</span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: '10px',
                        background: isActive ? 'rgba(0, 0, 0, 0.12)' : 'rgba(255, 255, 255, 0.08)',
                        color: isActive ? '#000000' : 'rgba(255, 255, 255, 0.5)',
                        fontWeight: 700,
                      }}
                    >
                      {item.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Search & Sort Inline */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: '1 1 auto', justifyContent: 'flex-end' }}>
              {/* Minimalist Search Input */}
              <div style={{ position: 'relative', minWidth: 230, maxWidth: 320, width: '100%' }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Пошук за назвою або брендом..."
                  style={{
                    width: '100%',
                    padding: '8px 34px 8px 14px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '100px',
                    color: '#FFFFFF',
                    fontSize: 12,
                    outline: 'none',
                    transition: 'border-color 0.2s ease, background 0.2s ease',
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.4)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.06)';
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                    e.target.style.background = 'rgba(255, 255, 255, 0.03)';
                  }}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: 10,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'transparent',
                      border: 'none',
                      color: 'rgba(255, 255, 255, 0.6)',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                    aria-label="Очистити пошук"
                  >
                    ✕
                  </button>
                ) : (
                  <span
                    style={{
                      position: 'absolute',
                      right: 12,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      color: 'rgba(255, 255, 255, 0.3)',
                      pointerEvents: 'none',
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                )}
              </div>

              {/* Sort Selector */}
              <div style={{ position: 'relative' }}>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  style={{
                    padding: '8px 30px 8px 14px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '100px',
                    color: 'rgba(255, 255, 255, 0.9)',
                    fontSize: 12,
                    fontWeight: 600,
                    outline: 'none',
                    cursor: 'pointer',
                    appearance: 'none',
                  }}
                >
                  <option value="newest" style={{ background: '#0a0a0c', color: '#fff' }}>Новинки (Drop 2026)</option>
                  <option value="price_asc" style={{ background: '#0a0a0c', color: '#fff' }}>Ціна: від низької</option>
                  <option value="price_desc" style={{ background: '#0a0a0c', color: '#fff' }}>Ціна: від високої</option>
                  <option value="in_stock" style={{ background: '#0a0a0c', color: '#fff' }}>Тільки в наявності</option>
                </select>
                <span
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    color: 'rgba(255, 255, 255, 0.4)',
                    fontSize: 10,
                  }}
                >
                  ▼
                </span>
              </div>
            </div>
          </div>

          {/* Row 2: Category Tabs (Minimalist Horizontal Flow, Zero Bulky Box) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              overflowX: 'auto',
              paddingBottom: 4,
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
            }}
          >
            {categoryTabs.map((tab) => {
              const isActive = activeCategory === tab.slug;
              return (
                <button
                  key={tab.slug}
                  type="button"
                  onClick={() => setActiveCategory(tab.slug)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: '100px',
                    fontSize: 12,
                    fontWeight: 600,
                    letterSpacing: '0.02em',
                    whiteSpace: 'nowrap',
                    cursor: 'pointer',
                    background: isActive ? 'rgba(255, 255, 255, 0.12)' : 'transparent',
                    color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)',
                    border: isActive ? '1px solid rgba(255, 255, 255, 0.35)' : '1px solid transparent',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span>{tab.name}</span>
                  <span
                    style={{
                      fontSize: 10,
                      opacity: isActive ? 0.9 : 0.4,
                      fontWeight: 700,
                    }}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length > 0 ? (
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id || product.slug}
                product={product}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        ) : (
          <div
            style={{
              padding: '60px 20px',
              textAlign: 'center',
              background: '#08080A',
              border: '1px dashed rgba(255, 255, 255, 0.15)',
              borderRadius: '20px',
              maxWidth: 500,
              margin: '0 auto',
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
            <h3 style={{ fontSize: 18, fontWeight: 800, color: '#FFFFFF', marginBottom: 8 }}>
              Товарів не знайдено
            </h3>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
              За вибраними параметрами нічого не знайдено. Спробуйте змінити критерії пошуку.
            </p>
            <button
              type="button"
              onClick={() => {
                setDeliveryType('all');
                setActiveCategory('all');
                setSearchQuery('');
              }}
              className="btn btn--ghost"
              style={{ padding: '10px 20px', fontSize: 12 }}
            >
              <span>Скинути всі фільтри</span>
            </button>
          </div>
        )}
      </div>

      {/* Quick View Modal */}
      {quickViewProduct && (
        <QuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </section>
  );
}
