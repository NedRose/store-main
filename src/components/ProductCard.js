'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartProvider';
import { useToast } from './Toast';

export default function ProductCard({ product, onQuickView }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [isAdded, setIsAdded] = useState(false);
  const [addedSize, setAddedSize] = useState(null);

  const inStock = product.status !== 'out_of_stock' && (product.stock > 0 || product.status === 'pre_order' || product.status === 'active' || !product.status);
  const imageUrl = product.images?.[0] || product.image || null;
  const numPrice = Number(product.price || 0);
  const displayPrice = numPrice % 1 === 0 ? numPrice : numPrice.toFixed(2);
  const numOldPrice = product.old_price ? Number(product.old_price) : null;
  const discountPercent = numOldPrice && numOldPrice > numPrice
    ? Math.round(((numOldPrice - numPrice) / numOldPrice) * 100)
    : null;
  const isPreOrder = product.delivery_type === 'pre_order' || product.status === 'pre_order' || product.production_time?.toLowerCase().includes('14');

  const rawSizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ['One Size'];
  const [selectedMobileSize, setSelectedMobileSize] = useState(rawSizes[0] || null);

  const handleQuickAddSize = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;

    addItem(product, 1, size);
    setAddedSize(size);
    setIsAdded(true);
    setSelectedMobileSize(size);

    showToast(`✦ ${product.name} (Розмір: ${size}) додано до кошика!`, 'success', {
      href: '/cart',
      label: 'Перейти до кошика →',
    });

    setTimeout(() => {
      setAddedSize(null);
      setIsAdded(false);
    }, 1500);
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!inStock) return;

    const sizeToUse = selectedMobileSize || rawSizes[0] || null;
    addItem(product, 1, sizeToUse);
    setIsAdded(true);
    showToast(
      sizeToUse && sizeToUse !== 'One Size'
        ? `✦ ${product.name} (${sizeToUse}) додано!`
        : `✦ ${product.name} додано до кошика!`,
      'success',
      {
        href: '/cart',
        label: 'Перейти до кошика →',
      }
    );

    setTimeout(() => {
      setIsAdded(false);
    }, 1500);
  };

  const handleQuickViewClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onQuickView) {
      onQuickView(product);
    }
  };

  return (
    <div className="product-card">
      <div className="product-card__image-wrap" style={{ position: 'relative', overflow: 'hidden' }}>
        <Link href={`/product/${product.slug || product.id}`} className="product-card__image">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              style={{ objectFit: 'cover' }}
            />
          ) : (
            <div className="no-image">Немає фото</div>
          )}

          {/* Badges Container (Non-overlapping clean layout) */}
          <div
            style={{
              position: 'absolute',
              top: 10,
              left: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: 6,
              zIndex: 4,
              pointerEvents: 'none',
              maxWidth: 'calc(100% - 36px)',
            }}
          >
            {/* Discount Badge */}
            {discountPercent && (
              <span
                style={{
                  background: '#FFFFFF',
                  color: '#000000',
                  fontWeight: 900,
                  fontSize: 10,
                  letterSpacing: '0.04em',
                  padding: '3px 8px',
                  borderRadius: '100px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.45), 0 0 10px rgba(255, 255, 255, 0.6)',
                  lineHeight: 1.2,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                -{discountPercent}%
              </span>
            )}

            {/* Delivery / Availability Badge */}
            {!inStock ? (
              <span
                style={{
                  background: 'rgba(20, 20, 24, 0.88)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  color: 'rgba(255, 255, 255, 0.55)',
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: '100px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  lineHeight: 1.2,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                Немає
              </span>
            ) : isPreOrder ? (
              <span
                style={{
                  background: 'rgba(8, 8, 10, 0.85)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.22)',
                  color: 'rgba(255, 255, 255, 0.85)',
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: '100px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.6)',
                  lineHeight: 1.2,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: 'rgba(255, 255, 255, 0.6)',
                  }}
                />
                <span>14 Днів</span>
              </span>
            ) : (
              <span
                style={{
                  background: 'rgba(8, 8, 10, 0.88)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  color: '#FFFFFF',
                  fontSize: 9,
                  fontWeight: 800,
                  padding: '3px 9px',
                  borderRadius: '100px',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.6), 0 0 8px rgba(255, 255, 255, 0.15)',
                  lineHeight: 1.2,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  whiteSpace: 'nowrap',
                }}
              >
                <span
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: '50%',
                    background: '#FFFFFF',
                    boxShadow: '0 0 6px #FFFFFF',
                  }}
                />
                <span>На руках</span>
              </span>
            )}

            {/* Optional New Drop Badge (only if no discount to prevent clutter) */}
            {product.is_new && !discountPercent && (
              <span
                style={{
                  background: 'rgba(255, 255, 255, 0.08)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.35)',
                  color: '#FFFFFF',
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '3px 8px',
                  borderRadius: '100px',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  lineHeight: 1.2,
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
              >
                New
              </span>
            )}
          </div>
        </Link>

        {/* Quick View Button (Top-Right discreet glass pill on hover) */}
        {onQuickView && (
          <button
            type="button"
            onClick={handleQuickViewClick}
            className="product-card__quickview-btn"
            aria-label="Швидкий перегляд товару"
            title="Швидкий перегляд"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
              <circle cx="12" cy="12" r="3"></circle>
            </svg>
            <span className="product-card__quickview-text">Огляд</span>
          </button>
        )}

        {/* Quick Size Selector Bar (Desktop Hover Reveal - inspired by OGP luxury edition) */}
        {inStock && (
          <div
            className="product-card__quick-sizes"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <div className="product-card__quick-sizes-head">
              <span className="product-card__quick-sizes-title">ШВИДКИЙ РОЗМІР</span>
            </div>
            <div className="product-card__quick-sizes-row">
              {rawSizes.map((size) => {
                const isThisAdded = addedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    className={`product-card__quick-size-btn ${isThisAdded ? 'is-added' : ''}`}
                    onClick={(e) => handleQuickAddSize(e, size)}
                    aria-label={`Додати розмір ${size}`}
                    title={`Швидко додати ${size} у кошик`}
                  >
                    {isThisAdded ? '✓' : size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="product-card__body">
        {product.category_name && (
          <span className="product-card__category">{product.category_name}</span>
        )}
        <Link href={`/product/${product.slug || product.id}`} className="product-card__title-link">
          <h3 className="product-card__name">{product.name}</h3>
        </Link>
        {product.brand && (
          <span className="product-card__sku" style={{ textTransform: 'uppercase', letterSpacing: '0.03em', fontWeight: 600, color: 'var(--text-muted)' }}>
            {product.brand}
          </span>
        )}

        {/* Mobile Quick Size Selector Bar (always accessible on touch devices) */}
        {inStock && rawSizes.length > 0 && (
          <div
            className="product-card__mobile-sizes"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            <span className="product-card__mobile-sizes-tag">Розмір:</span>
            <div className="product-card__mobile-sizes-pills">
              {rawSizes.map((size) => {
                const isThisAdded = addedSize === size;
                const isCurrent = selectedMobileSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    className={`product-card__mobile-size-pill ${isCurrent ? 'is-selected' : ''} ${isThisAdded ? 'is-added' : ''}`}
                    onClick={(e) => handleQuickAddSize(e, size)}
                    aria-label={`Розмір ${size}`}
                    title={`Обрати та додати ${size}`}
                  >
                    {isThisAdded ? '✓' : size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="product-card__bottom">
          <div className="product-card__price-box">
            <span className="product-card__price">{displayPrice} ₴</span>
            {numOldPrice && numOldPrice > numPrice && (
              <span style={{ fontSize: 13, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                {numOldPrice} ₴
              </span>
            )}
          </div>
          <button
            type="button"
            className={`product-card__add-btn ${isAdded ? 'is-added' : ''}`}
            onClick={handleAddToCart}
            disabled={!inStock}
            aria-label={isAdded ? "Додано" : "Додати в кошик"}
            title={inStock ? (isAdded ? "Додано!" : "Додати в кошик") : "Немає в наявності"}
            style={{
              background: isAdded ? '#FFFFFF' : undefined,
              color: isAdded ? '#000000' : undefined,
              borderColor: isAdded ? '#FFFFFF' : undefined,
              boxShadow: isAdded ? '0 0 12px rgba(255,255,255,0.7)' : undefined,
              transform: isAdded ? 'scale(1.08)' : undefined,
            }}
          >
            {isAdded ? (
              <span style={{ fontWeight: 900, fontSize: 14 }}>✓</span>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"/>
                <line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
