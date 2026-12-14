'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function ShopCategoriesSidebar({ categories = [], currentCategory = '', currentType = '' }) {
  const [isOpen, setIsOpen] = useState(false);

  // Find active category display name
  const activeCategory = (categories || []).find((c) => c.slug === currentCategory);
  let activeLabel = 'Усі товари';
  if (currentType === 'on_hand') activeLabel = '⚡ На руках';
  else if (currentType === 'pre_order') activeLabel = '⏳ Передзамовлення';
  else if (activeCategory) activeLabel = activeCategory.name;

  const rootCategories = (categories || []).filter((c) => !c.parent_id);

  return (
    <aside className="shop-sidebar">
      {/* ─── MOBILE: Single Collapsible Categories Bar (Hidden on Desktop) ─── */}
      <div className="shop-mobile-category-bar">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className={`shop-mobile-category-trigger ${isOpen ? 'is-open' : ''} ${(currentCategory || currentType) ? 'has-filter' : ''}`}
          aria-expanded={isOpen}
          aria-label="Обрати категорію або розділ"
        >
          <div className="shop-mobile-category-trigger__left">
            <span className="shop-mobile-category-trigger__icon">🏷️</span>
            <div className="shop-mobile-category-trigger__text">
              <span className="shop-mobile-category-trigger__title">Розділ:</span>
              <span className="shop-mobile-category-trigger__val">{activeLabel}</span>
            </div>
          </div>
          <div className="shop-mobile-category-trigger__right">
            {(currentCategory || currentType) && (
              <span className="shop-mobile-cat-badge">Фільтр</span>
            )}
            <span className={`shop-mobile-category-trigger__arrow ${isOpen ? 'open' : ''}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </span>
          </div>
        </button>

        {/* Collapsible Category Drawer */}
        {isOpen && (
          <div className="shop-mobile-category-dropdown">
            <div className="shop-mobile-category-header">
              <span className="shop-mobile-category-header__title">Оберіть розділ</span>
              {(currentCategory || currentType) && (
                <Link
                  href="/shop"
                  className="shop-mobile-category-reset"
                  onClick={() => setIsOpen(false)}
                >
                  Скинути всі ✕
                </Link>
              )}
            </div>

            <div className="shop-mobile-category-list">
              <Link
                href="/shop"
                className={`shop-mobile-category-item ${(!currentCategory && !currentType) ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <span className="shop-mobile-category-item__name">Усі товари дропу</span>
                {(!currentCategory && !currentType) && <span className="shop-mobile-category-item__check">✓</span>}
              </Link>

              {/* Availability Filter Items */}
              <Link
                href="/shop?type=on_hand"
                className={`shop-mobile-category-item ${currentType === 'on_hand' ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <span className="shop-mobile-category-item__name">⚡ На руках (В наявності 1-3 дні)</span>
                {currentType === 'on_hand' && <span className="shop-mobile-category-item__check">✓</span>}
              </Link>

              <Link
                href="/shop?type=pre_order"
                className={`shop-mobile-category-item ${currentType === 'pre_order' ? 'active' : ''}`}
                onClick={() => setIsOpen(false)}
              >
                <span className="shop-mobile-category-item__name">⏳ Речі по передзамовленню (14 днів)</span>
                {currentType === 'pre_order' && <span className="shop-mobile-category-item__check">✓</span>}
              </Link>

              <div style={{ height: 1, background: 'rgba(255,255,255,0.1)', margin: '8px 12px' }} />

              {rootCategories.map((cat) => {
                const isActive = currentCategory === cat.slug;
                return (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.slug}${currentType ? `&type=${currentType}` : ''}`}
                    className={`shop-mobile-category-item ${isActive ? 'active' : ''}`}
                    onClick={() => setIsOpen(false)}
                  >
                    <span className="shop-mobile-category-item__name">{cat.name}</span>
                    {isActive && <span className="shop-mobile-category-item__check">✓</span>}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ─── DESKTOP: Static Sidebar (Hidden on Mobile/Tablet) ─── */}
      <div className="shop-desktop-sidebar">
        {/* Availability Section */}
        <div className="shop-sidebar__section" style={{ background: '#0a0a0d', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid rgba(255,255,255,0.14)', marginBottom: 20 }}>
          <h3 className="shop-sidebar__title" style={{ color: '#FFFFFF', letterSpacing: '0.12em', fontSize: 12, textTransform: 'uppercase', marginBottom: 14 }}>
            Наявність та доставка
          </h3>
          <ul className="shop-sidebar__list" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <li>
              <Link
                href="/shop"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: (!currentType && !currentCategory) ? '#FFFFFF' : 'transparent',
                  color: (!currentType && !currentCategory) ? '#000000' : 'var(--text-2)',
                  fontWeight: (!currentType && !currentCategory) ? 800 : 500,
                  fontSize: 13,
                  transition: 'all 0.2s ease',
                }}
              >
                <span>Всі товари</span>
              </Link>
            </li>
            <li>
              <Link
                href="/shop?type=on_hand"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: currentType === 'on_hand' ? '#FFFFFF' : 'transparent',
                  color: currentType === 'on_hand' ? '#000000' : '#FFFFFF',
                  fontWeight: currentType === 'on_hand' ? 800 : 600,
                  fontSize: 13,
                  transition: 'all 0.2s ease',
                  border: currentType === 'on_hand' ? 'none' : '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <span>⚡ На руках</span>
                <span style={{ fontSize: 10, opacity: currentType === 'on_hand' ? 0.8 : 0.6 }}>1-3 дні</span>
              </Link>
            </li>
            <li>
              <Link
                href="/shop?type=pre_order"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 'var(--radius-sm)',
                  background: currentType === 'pre_order' ? '#FFFFFF' : 'transparent',
                  color: currentType === 'pre_order' ? '#000000' : '#FFFFFF',
                  fontWeight: currentType === 'pre_order' ? 800 : 600,
                  fontSize: 13,
                  transition: 'all 0.2s ease',
                  border: currentType === 'pre_order' ? 'none' : '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <span>⏳ Передзамовлення</span>
                <span style={{ fontSize: 10, opacity: currentType === 'pre_order' ? 0.8 : 0.6 }}>14 днів</span>
              </Link>
            </li>
          </ul>
        </div>

        {/* Categories Section */}
        <div className="shop-sidebar__section" style={{ background: '#0a0a0d', padding: '20px', borderRadius: 'var(--radius)', border: '1px solid rgba(255,255,255,0.14)' }}>
          <h3 className="shop-sidebar__title" style={{ color: '#FFFFFF', letterSpacing: '0.12em', fontSize: 12, textTransform: 'uppercase', marginBottom: 14 }}>
            Категорії одягу
          </h3>
          <ul className="shop-sidebar__list" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {rootCategories.map((cat) => {
              const isActive = currentCategory === cat.slug;
              return (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.slug}${currentType ? `&type=${currentType}` : ''}`}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '9px 12px',
                      borderRadius: 'var(--radius-sm)',
                      background: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
                      color: isActive ? '#FFFFFF' : 'var(--text-2)',
                      fontWeight: isActive ? 700 : 500,
                      fontSize: 13,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span>{cat.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Sourcing Banner in Sidebar */}
        <div
          style={{
            marginTop: 20,
            background: '#050505',
            padding: '22px 18px',
            borderRadius: 'var(--radius)',
            border: '1.5px solid rgba(255, 255, 255, 0.25)',
            boxShadow: '0 0 16px rgba(255, 255, 255, 0.08)',
          }}
        >
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', color: '#FFFFFF', textTransform: 'uppercase', marginBottom: 6 }}>
            // SOURCING CONCIERGE
          </div>
          <h4 style={{ fontSize: 14, fontWeight: 700, color: '#FFFFFF', marginBottom: 8 }}>
            Шукаєш конкретну річ?
          </h4>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 16 }}>
            Надішли фото потрібної пари або одягу — знайдемо будь-яку модель за запитом за 45 хв.
          </p>
          <a
            href="https://t.me/clawsiestore"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--primary"
            style={{ width: '100%', padding: '10px 16px', fontSize: 12, justifyContent: 'center' }}
          >
            <span>Написати в Telegram →</span>
          </a>
        </div>
      </div>
    </aside>
  );
}
