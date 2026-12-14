'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './CartProvider';
import { useToast } from './Toast';

function renderProductDescription(description) {
  if (!description || typeof description !== 'string') return null;

  const hasDoubleBreak = /\r?\n\s*\r?\n/.test(description);
  const rawParagraphs = hasDoubleBreak
    ? description.split(/\r?\n\s*\r?\n/)
    : description.split(/\r?\n/);

  const paragraphs = rawParagraphs
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  if (paragraphs.length === 0) return null;

  return paragraphs.map((para, idx) => (
    <p key={idx} style={{ marginBottom: 12, lineHeight: 1.7, color: 'var(--text-2)' }}>
      {para}
    </p>
  ));
}

export default function ProductDetailClient({ product: initialProduct }) {
  const [product] = useState(initialProduct);
  const [mounted, setMounted] = useState(false);
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(
    initialProduct?.sizes && initialProduct.sizes.length > 0 ? initialProduct.sizes[0] : ''
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!product) {
    if (!mounted) {
      return (
        <div style={{ padding: '80px 0', textAlign: 'center' }}>
          <p>Завантаження інформації про товар...</p>
        </div>
      );
    }
    return (
      <div className="cart-empty" style={{ padding: '80px 0', textAlign: 'center' }}>
        <div className="cart-empty__icon" style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
        <h2 className="cart-empty__title" style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Товар не знайдено</h2>
        <p className="cart-empty__text" style={{ color: 'var(--text-muted)', marginBottom: 24 }}>Можливо, товар було розпродано або посилання застаріло</p>
        <Link href="/shop" className="btn btn--primary">
          <span>Повернутися до каталогу</span>
        </Link>
      </div>
    );
  }

  const images = product.images && product.images.length > 0
    ? product.images
    : (product.image ? [product.image] : ['/brand/hero-editorial.jpg']);

  const inStock = product.status !== 'out_of_stock' && (product.stock > 0 || product.status === 'pre_order' || product.status === 'active' || !product.status);
  const isPreOrder = product.delivery_type === 'pre_order' || product.status === 'pre_order' || product.production_time?.toLowerCase().includes('14');
  const numPrice = Number(product.price || 0);
  const displayPrice = numPrice % 1 === 0 ? numPrice : numPrice.toFixed(2);
  const numOldPrice = product.old_price ? Number(product.old_price) : null;

  const handleAddToCart = () => {
    addItem(product, quantity, selectedSize);
    showToast(`«${product.name}» ${selectedSize ? `(${selectedSize}) ` : ''}додано до кошика!`, 'success');
  };

  const telegramOrderUrl = `https://t.me/clawsiestore?text=${encodeURIComponent(
    `Привіт! Хочу замовити: ${product.name} (Розмір: ${selectedSize || 'Не вказано'}, Ціна: ${displayPrice} ₴)`
  )}`;

  return (
    <div>
      {/* Back button */}
      <div className="product-mobile-back" style={{ marginBottom: 24 }}>
        <Link
          href="/shop"
          className="product-mobile-back__link"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 13,
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
            textDecoration: 'none',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <span>Назад до каталогу</span>
        </Link>
      </div>

      <div
        className="product-page__grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'clamp(28px, 5vw, 64px)',
          alignItems: 'start',
        }}
      >
        {/* Gallery */}
        <div className="product-gallery">
          <div
            className="product-gallery__main neon-rect-frame neon-dots-side"
            style={{
              position: 'relative',
              aspectRatio: '3/4',
              borderRadius: 'var(--radius)',
              overflow: 'hidden',
              background: '#050505',
              border: '1.5px solid rgba(255, 255, 255, 0.95)',
              boxShadow: '0 0 16px rgba(255, 255, 255, 0.65), 0 0 32px rgba(255, 255, 255, 0.25)',
            }}
          >
            <Image
              src={images[selectedImage] || images[0]}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              style={{ objectFit: 'cover' }}
            />
            {product.is_new ? (
              <span className="product-card__badge product-card__badge--new" style={{ position: 'absolute', top: 16, left: 16 }}>
                NEW DROP
              </span>
            ) : null}
          </div>

          {images.length > 1 && (
            <div
              className="product-gallery__thumbs"
              style={{
                display: 'flex',
                gap: 12,
                marginTop: 16,
                overflowX: 'auto',
                paddingBottom: 4,
              }}
            >
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  className={`product-gallery__thumb ${selectedImage === idx ? 'active' : ''}`}
                  onClick={() => setSelectedImage(idx)}
                  style={{
                    position: 'relative',
                    width: 76,
                    height: 98,
                    borderRadius: 'var(--radius-sm)',
                    overflow: 'hidden',
                    border: selectedImage === idx ? '2px solid #FFFFFF' : '1px solid var(--border)',
                    background: '#131317',
                    cursor: 'pointer',
                    flexShrink: 0,
                    opacity: selectedImage === idx ? 1 : 0.6,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <Image
                    src={img}
                    alt={`${product.name} - фото ${idx + 1}`}
                    fill
                    sizes="80px"
                    style={{ objectFit: 'cover' }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Details & Actions */}
        <div className="product-info">
          {product.brand && (
            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
                marginBottom: 8,
              }}
            >
              {product.brand}
            </div>
          )}

          <h1
            className="product-info__title"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(24px, 3.2vw, 38px)',
              fontWeight: 800,
              lineHeight: 1.2,
              letterSpacing: '-0.02em',
              color: '#FFFFFF',
              marginBottom: 16,
            }}
          >
            {product.name}
          </h1>

          {/* Pricing */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 20 }}>
            <span
              className="product-info__price"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(26px, 3vw, 34px)',
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              {displayPrice} ₴
            </span>
            {numOldPrice && numOldPrice > numPrice && (
              <span style={{ fontSize: 18, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                {numOldPrice} ₴
              </span>
            )}
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: '4px 8px',
                borderRadius: 2,
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.3)',
                color: '#FFFFFF',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
              }}
            >
              1:1 Якість
            </span>
          </div>

          {/* Stock & Delivery availability */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 20,
              background: isPreOrder ? 'rgba(255, 255, 255, 0.08)' : '#FFFFFF',
              border: '1px solid ' + (isPreOrder ? 'rgba(255, 255, 255, 0.3)' : '#FFFFFF'),
              color: isPreOrder ? '#FFFFFF' : '#000000',
              fontSize: 12,
              fontWeight: 700,
              marginBottom: 28,
              boxShadow: !isPreOrder ? '0 0 12px rgba(255,255,255,0.4)' : 'none',
            }}
          >
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: isPreOrder ? '#FFFFFF' : '#000000' }}></span>
            <span>
              {isPreOrder
                ? '⏳ Речі по передзамовленню • Доставка 14 днів'
                : inStock
                ? '⚡ На руках в Україні • Відправка 1-3 дні'
                : 'Очікується поставка'}
            </span>
          </div>

          {/* Size Selector */}
          {product.sizes && product.sizes.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#FFFFFF' }}>
                  Розмір: <strong style={{ color: '#FFFFFF', textShadow: '0 0 6px rgba(255,255,255,0.6)' }}>{selectedSize}</strong>
                </span>
                <a
                  href="https://t.me/clawsiestore"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'underline' }}
                >
                  Підібрати розмір
                </a>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    style={{
                      minWidth: 48,
                      height: 44,
                      padding: '0 16px',
                      borderRadius: 'var(--radius-sm)',
                      background: selectedSize === s ? '#FFFFFF' : 'rgba(255,255,255,0.05)',
                      color: selectedSize === s ? '#0A0A0C' : '#FFFFFF',
                      border: selectedSize === s ? '1px solid #FFFFFF' : '1px solid var(--border-2)',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxShadow: selectedSize === s ? '0 4px 14px rgba(255,255,255,0.2)' : 'none',
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 14, marginBottom: 24, flexWrap: 'wrap' }}>
            {/* Quantity */}
            {inStock && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid var(--border-2)',
                  borderRadius: 'var(--radius)',
                  height: 52,
                }}
              >
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  style={{ width: 44, height: '100%', background: 'none', border: 'none', color: '#FFFFFF', fontSize: 18, cursor: 'pointer' }}
                  aria-label="Зменшити"
                >
                  -
                </button>
                <span style={{ minWidth: 32, textAlign: 'center', fontSize: 14, fontWeight: 700, color: '#FFFFFF' }}>
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity(quantity + 1)}
                  style={{ width: 44, height: '100%', background: 'none', border: 'none', color: '#FFFFFF', fontSize: 18, cursor: 'pointer' }}
                  aria-label="Збільшити"
                >
                  +
                </button>
              </div>
            )}

            {/* Add to Cart */}
            <button
              type="button"
              className="btn btn--primary"
              disabled={!inStock}
              onClick={handleAddToCart}
              style={{
                flex: '1 1 200px',
                height: 52,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: '0.08em',
                justifyContent: 'center',
              }}
            >
              <span>{inStock ? 'ДОДАТИ В КОШИК' : 'НЕМАЄ В НАЯВНОСТІ'}</span>
            </button>
          </div>

          {/* 1-Click Order via Telegram */}
          <a
            href={telegramOrderUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              width: '100%',
              padding: '14px 20px',
              borderRadius: 'var(--radius)',
              background: 'rgba(255, 255, 255, 0.08)',
              border: '1.5px solid rgba(255, 255, 255, 0.65)',
              boxShadow: '0 0 14px rgba(255, 255, 255, 0.25)',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: '0.04em',
              textDecoration: 'none',
              marginBottom: 36,
              transition: 'all 0.2s ease',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.75-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
            </svg>
            <span>ШВИДКЕ ЗАМОВЛЕННЯ В 1 КЛІК В TELEGRAM</span>
          </a>

          {/* Guarantees Box */}
          <div
            style={{
              padding: '20px',
              borderRadius: 'var(--radius)',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border)',
              display: 'grid',
              gap: 16,
              marginBottom: 36,
            }}
          >
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20 }}>{isPreOrder ? '⏳' : '🚚'}</span>
              <div>
                <strong style={{ fontSize: 13, color: '#FFFFFF', display: 'block', marginBottom: 2 }}>
                  {isPreOrder ? 'Доставка 14 днів під передзамовлення' : 'В наявності на руках (відправка 1-3 дні)'}
                </strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  {isPreOrder
                    ? 'Товар доставляється безпосередньо з фабрики за 14 днів з перевіркою якості перед відправкою.'
                    : 'Відправка Новою Поштою по всій Україні за 1-3 дні з накладеним платежем.'}
                </span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20 }}>💎</span>
              <div>
                <strong style={{ fontSize: 13, color: '#FFFFFF', display: 'block', marginBottom: 2 }}>Автентичність та якість 1:1</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Оригінальні матеріали, точні лекала, фірмові бірки та пакування.</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 20 }}>💳</span>
              <div>
                <strong style={{ fontSize: 13, color: '#FFFFFF', display: 'block', marginBottom: 2 }}>Зручна оплата</strong>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Оплата онлайн, передоплата на розрахунковий рахунок або накладений платіж.</span>
              </div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div style={{ marginBottom: 36 }}>
              <h3 style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#FFFFFF', marginBottom: 12 }}>
                Опис товару
              </h3>
              <div className="product-info__desc">
                {renderProductDescription(product.description)}
              </div>
            </div>
          )}

          {/* Specs Table */}
          <div className="product-info__specs">
            <h3 style={{ fontSize: 13, fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#FFFFFF', marginBottom: 14 }}>
              Деталі та характеристики
            </h3>
            <table className="product-info__specs-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <tbody>
                {product.brand && (
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: 13 }}>Бренд</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', color: '#FFFFFF', fontWeight: 600, fontSize: 13 }}>{product.brand}</td>
                  </tr>
                )}
                {product.category_name && (
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: 13 }}>Категорія</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', color: '#FFFFFF', fontWeight: 600, fontSize: 13 }}>{product.category_name}</td>
                  </tr>
                )}
                {product.material && (
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: 13 }}>Матеріал</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', color: '#FFFFFF', fontWeight: 600, fontSize: 13 }}>{product.material}</td>
                  </tr>
                )}
                {product.dimensions && (
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: 13 }}>Посадка / Розміри</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', color: '#FFFFFF', fontWeight: 600, fontSize: 13 }}>{product.dimensions}</td>
                  </tr>
                )}
                {product.origin && (
                  <tr style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 0', color: 'var(--text-muted)', fontSize: 13 }}>Комплектація</td>
                    <td style={{ padding: '10px 0', textAlign: 'right', color: '#FFFFFF', fontWeight: 600, fontSize: 13 }}>{product.origin}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
