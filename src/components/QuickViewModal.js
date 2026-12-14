'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from './CartProvider';
import { useToast } from './Toast';

export default function QuickViewModal({ product, onClose }) {
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product?.sizes && product.sizes.length > 0 ? product.sizes[0] : ''
  );
  const [added, setAdded] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    if (typeof document !== 'undefined') {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (typeof document !== 'undefined') {
        document.body.style.overflow = '';
      }
    };
  }, [onClose]);

  if (!product) return null;

  const images = product.images && product.images.length > 0
    ? product.images
    : product.image
    ? [product.image]
    : [];

  const inStock = product.status !== 'out_of_stock' && (product.stock > 0 || product.status === 'pre_order' || product.status === 'active' || !product.status);
  const isPreOrder = product.delivery_type === 'pre_order' || product.status === 'pre_order' || product.production_time?.toLowerCase().includes('14');
  const numPrice = Number(product.price || 0);
  const displayPrice = numPrice % 1 === 0 ? numPrice : numPrice.toFixed(2);
  const numOldPrice = product.old_price ? Number(product.old_price) : null;

  const handleAddToCart = () => {
    if (!inStock) return;
    addItem(product, 1, selectedSize);
    setAdded(true);
    showToast(`✦ ${product.name} додано до кошика!`, 'success', {
      href: '/cart',
      label: 'Перейти до кошика →',
    });
    setTimeout(() => setAdded(false), 2000);
  };

  const telegramOrderUrl = `https://t.me/clawsiestore?text=${encodeURIComponent(
    `Привіт! Хочу замовити: ${product.name}${selectedSize ? ` (Розмір: ${selectedSize})` : ''} за ${displayPrice} ₴.`
  )}`;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        background: 'rgba(0, 0, 0, 0.82)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        animation: 'fadeInModal 0.25s ease-out',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '860px',
          maxHeight: '90vh',
          background: '#070709',
          border: '1.5px solid rgba(255, 255, 255, 0.22)',
          borderRadius: '24px',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.95), 0 0 25px rgba(255, 255, 255, 0.1)',
          overflowY: 'auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 28,
          padding: 'clamp(20px, 3.5vw, 36px)',
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#FFFFFF',
            fontSize: 20,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 10,
            transition: 'all 0.2s ease',
          }}
          aria-label="Закрити"
        >
          ✕
        </button>

        {/* Gallery Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Main Photo */}
          <div
            style={{
              position: 'relative',
              aspectRatio: '3/4',
              borderRadius: '16px',
              overflow: 'hidden',
              background: '#040404',
              border: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            {images.length > 0 ? (
              <Image
                src={images[selectedImage] || images[0]}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, 40vw"
                style={{ objectFit: 'cover' }}
                priority
              />
            ) : (
              <div
                style={{
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--text-muted)',
                  fontSize: 13,
                }}
              >
                Немає фото
              </div>
            )}

            {/* Corner Cyber Accent */}
            <span
              style={{
                position: 'absolute',
                top: 10,
                left: 10,
                padding: '4px 10px',
                borderRadius: '100px',
                background: 'rgba(5, 5, 5, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
                color: '#FFFFFF',
                textTransform: 'uppercase',
              }}
            >
              CLAWSIE ARCHIVE
            </span>
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  style={{
                    position: 'relative',
                    width: 60,
                    height: 75,
                    borderRadius: '10px',
                    overflow: 'hidden',
                    background: '#040404',
                    border: selectedImage === idx ? '2px solid #FFFFFF' : '1px solid rgba(255, 255, 255, 0.12)',
                    boxShadow: selectedImage === idx ? '0 0 10px rgba(255, 255, 255, 0.4)' : 'none',
                    cursor: 'pointer',
                    flexShrink: 0,
                    padding: 0,
                  }}
                >
                  <Image src={img} alt="" fill sizes="60px" style={{ objectFit: 'cover' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Column */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            {/* Brand & Category */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8, flexWrap: 'wrap' }}>
              {product.brand && (
                <span
                  style={{
                    fontFamily: 'monospace',
                    fontSize: 11,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: '#FFFFFF',
                    padding: '3px 10px',
                    background: 'rgba(255, 255, 255, 0.08)',
                    borderRadius: '100px',
                    border: '1px solid rgba(255, 255, 255, 0.16)',
                  }}
                >
                  {product.brand}
                </span>
              )}
              {product.category_name && (
                <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.03em' }}>
                  {product.category_name}
                </span>
              )}
            </div>

            {/* Product Title */}
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(20px, 2.5vw, 26px)',
                fontWeight: 800,
                color: '#FFFFFF',
                lineHeight: 1.2,
                marginBottom: 14,
              }}
            >
              {product.name}
            </h2>

            {/* Price Row */}
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 20 }}>
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 26,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  textShadow: '0 0 12px rgba(255, 255, 255, 0.35)',
                }}
              >
                {displayPrice} ₴
              </span>
              {numOldPrice && numOldPrice > numPrice && (
                <span style={{ fontSize: 16, textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                  {numOldPrice} ₴
                </span>
              )}
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: '4px 12px',
                  borderRadius: '100px',
                  background: isPreOrder
                    ? 'rgba(255, 255, 255, 0.08)'
                    : inStock
                    ? '#FFFFFF'
                    : 'rgba(239, 68, 68, 0.15)',
                  color: isPreOrder ? '#FFFFFF' : inStock ? '#000000' : '#EF4444',
                  border: '1px solid ' + (isPreOrder ? 'rgba(255, 255, 255, 0.4)' : inStock ? '#FFFFFF' : 'rgba(239, 68, 68, 0.4)'),
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {isPreOrder ? '⏳ Передзамовлення (14 днів)' : inStock ? '⚡ На руках (1-3 дні)' : '× Немає'}
              </span>
            </div>

            {/* Sizes Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 10 }}>
                  Оберіть розмір:
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {product.sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        style={{
                          padding: '8px 18px',
                          borderRadius: '100px',
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          background: isSelected ? '#FFFFFF' : 'rgba(255, 255, 255, 0.05)',
                          color: isSelected ? '#000000' : '#FFFFFF',
                          border: isSelected ? '1px solid #FFFFFF' : '1px solid rgba(255, 255, 255, 0.2)',
                          boxShadow: isSelected ? '0 0 12px rgba(255, 255, 255, 0.6)' : 'none',
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Specs / Highlights */}
            <div
              style={{
                padding: '16px 18px',
                borderRadius: '14px',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                marginBottom: 24,
                fontSize: 12,
                lineHeight: 1.6,
                color: 'var(--text-2)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <span style={{ color: '#FFFFFF' }}>✦</span>
                <span><strong>Виконання 1:1:</strong> автентичні лекала, фірмові бірки та якісна фурнітура.</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: '#FFFFFF' }}>{isPreOrder ? '⏳' : '⚡'}</span>
                <span>
                  <strong>{isPreOrder ? 'Річ по передзамовленню:' : 'В наявності на руках:'}</strong>{' '}
                  {isPreOrder
                    ? 'доставка 14 днів Новою Поштою або курʼєром з фабрики.'
                    : 'швидка відправка 1-3 дні Новою Поштою по Україні.'}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              onClick={handleAddToCart}
              disabled={!inStock}
              className="btn btn--primary"
              style={{
                width: '100%',
                padding: '16px',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.02em',
                justifyContent: 'center',
                borderRadius: 100,
                background: added ? '#FFFFFF' : undefined,
                color: added ? '#000000' : undefined,
              }}
            >
              <span>{added ? '✓ ДОДАНО В КОШИК' : 'ДОДАТИ В КОШИК'}</span>
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <a
                href={telegramOrderUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--ghost"
                style={{
                  padding: '12px',
                  fontSize: 12,
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderRadius: 100,
                }}
              >
                <span>ЗАМОВИТИ В TELEGRAM</span>
              </a>

              <Link
                href={`/product/${product.slug || product.id}`}
                onClick={onClose}
                className="btn btn--ghost"
                style={{
                  padding: '12px',
                  fontSize: 12,
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderRadius: 100,
                }}
              >
                <span>СТОРІНКА ТОВАРУ →</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
