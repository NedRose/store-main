'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from './CartProvider';

export default function MobileBottomDock() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isSearchOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current?.focus(), 120);
    }
  }, [isSearchOpen]);

  // Close search when path changes
  useEffect(() => {
    setIsSearchOpen(false);
  }, [pathname]);

  if (pathname?.startsWith('/admin')) return null;

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const handleQuickTagClick = (tag) => {
    router.push(`/shop?q=${encodeURIComponent(tag)}`);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <>
      {/* Mobile Search Overlay Modal */}
      {isSearchOpen && (
        <div
          className="mobile-search-overlay"
          onClick={() => setIsSearchOpen(false)}
        >
          <div
            className="mobile-search-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-search-modal__header">
              <span className="mobile-search-modal__title">ПОШУК ПО КАТАЛОГУ</span>
              <button
                type="button"
                className="mobile-search-modal__close-btn"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Закрити пошук"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSearchSubmit} className="mobile-search-modal__form">
              <div className="mobile-search-modal__input-wrap">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mobile-search-modal__icon">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Шукати Vetements, худі, джинси..."
                  className="mobile-search-modal__input"
                  autoComplete="off"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="mobile-search-modal__clear"
                    aria-label="Очистити"
                  >
                    ✕
                  </button>
                )}
              </div>
              <button type="submit" className="mobile-search-modal__submit-btn">
                Шукати
              </button>
            </form>

            <div className="mobile-search-modal__tags">
              <span className="mobile-search-modal__tags-label">Популярні пошуки:</span>
              <div className="mobile-search-modal__tags-row">
                {['Vetements', 'Chrome Hearts', 'Rick Owens', 'Moncler Alyx', 'Zip-худі', 'Джинси'].map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className="mobile-search-modal__tag-btn"
                    onClick={() => handleQuickTagClick(tag)}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Glass Bottom Dock */}
      <nav className="mobile-bottom-dock" aria-label="Мобільна навігація">
        <Link
          href="/"
          className={`mobile-dock-btn ${pathname === '/' ? 'active' : ''}`}
          aria-label="Головна"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
          <span>Головна</span>
          {pathname === '/' && <span className="mobile-dock-active-dot" />}
        </Link>

        <Link
          href="/shop"
          className={`mobile-dock-btn ${pathname === '/shop' ? 'active' : ''}`}
          aria-label="Каталог"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"></rect>
            <rect x="14" y="3" width="7" height="7"></rect>
            <rect x="14" y="14" width="7" height="7"></rect>
            <rect x="3" y="14" width="7" height="7"></rect>
          </svg>
          <span>Каталог</span>
          {pathname === '/shop' && <span className="mobile-dock-active-dot" />}
        </Link>

        <button
          type="button"
          onClick={() => setIsSearchOpen(true)}
          className={`mobile-dock-btn ${isSearchOpen ? 'active' : ''}`}
          aria-label="Пошук товарів"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <span>Пошук</span>
          {isSearchOpen && <span className="mobile-dock-active-dot" />}
        </button>

        <Link
          href="/cart"
          className={`mobile-dock-btn ${pathname === '/cart' ? 'active' : ''}`}
          aria-label="Кошик замовлень"
        >
          <div style={{ position: 'relative' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
            {totalItems > 0 && (
              <span className="mobile-dock-cart-badge">
                {totalItems}
              </span>
            )}
          </div>
          <span>Кошик</span>
          {pathname === '/cart' && <span className="mobile-dock-active-dot" />}
        </Link>

        <a
          href="https://t.me/clawsiestore"
          target="_blank"
          rel="noopener noreferrer"
          className="mobile-dock-btn"
          aria-label="Telegram консьєрж"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
          <span>Консьєрж</span>
        </a>
      </nav>
    </>
  );
}
