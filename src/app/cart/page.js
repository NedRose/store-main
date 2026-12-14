'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/components/CartProvider';

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, isLoaded } = useCart();

  if (!isLoaded) {
    return (
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Завантаження кошика...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main>
        <div className="page-header">
          <div className="container">
            <div className="page-header__breadcrumb">
              <Link href="/">Головна</Link>
              <span>/</span>
              <span>Кошик</span>
            </div>
            <h1 className="page-header__title">Кошик покупок</h1>
          </div>
        </div>

        <div className="container">
          <div className="cart-empty" style={{ padding: '80px 20px', textAlign: 'center' }}>
            <div className="cart-empty__icon" style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
            <h2 className="cart-empty__title" style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Ваш кошик порожній</h2>
            <p className="cart-empty__text" style={{ color: 'var(--text-muted)', marginBottom: 28, maxWidth: 440, margin: '0 auto 28px' }}>
              Оберіть ексклюзивні речі з нашого каталогу, щоб оформити замовлення.
            </p>
            <Link href="/shop" className="btn btn--primary">
              <span>Перейти до каталогу →</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      <div className="page-header">
        <div className="container">
          <div className="page-header__breadcrumb">
            <Link href="/">Головна</Link>
            <span>/</span>
            <span>Кошик</span>
          </div>
          <h1 className="page-header__title">Кошик покупок</h1>
        </div>
      </div>

      <div className="container">
        <div className="cart-page">
          {/* Desktop Table View */}
          <table className="cart-table cart-table--desktop">
            <thead>
              <tr>
                <th>Товар</th>
                <th>Ціна</th>
                <th>Кількість</th>
                <th>Разом</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const itemKey = item.cartItemId || item.id;
                return (
                  <tr key={itemKey}>
                    <td>
                      <div className="cart-item">
                        <div className="cart-item__img" style={{ position: 'relative', width: 72, height: 96, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                          <Image
                            src={item.image || '/brand/hero-editorial.jpg'}
                            alt={item.name}
                            fill
                            sizes="80px"
                            style={{ objectFit: 'cover' }}
                          />
                        </div>
                        <div>
                          <Link href={`/product/${item.slug || item.id}`} className="cart-item__name" style={{ fontWeight: 600 }}>
                            {item.name}
                          </Link>
                          {item.selectedSize && (
                            <div style={{ marginTop: 4 }}>
                              <span style={{ fontSize: 11, fontWeight: 700, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.25)', padding: '2px 8px', borderRadius: 2, color: '#FFFFFF', textTransform: 'uppercase' }}>
                                Розмір: {item.selectedSize}
                              </span>
                            </div>
                          )}
                          {item.sku && <div className="cart-item__sku" style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 4 }}>АРТ: {item.sku}</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="cart-item__price">{item.price} ₴</span>
                    </td>
                    <td>
                      <div className="quantity-selector">
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                          aria-label="Зменшити"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => {
                            const val = parseInt(e.target.value) || 1;
                            updateQuantity(itemKey, val);
                          }}
                          min="1"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                          aria-label="Збільшити"
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td>
                      <span className="cart-item__price" style={{ fontWeight: 700, color: '#FFFFFF' }}>
                        {item.price * item.quantity} ₴
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => removeItem(itemKey)}
                        title="Видалити"
                        aria-label="Видалити"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Dedicated Mobile Card List */}
          <div className="cart-mobile-list">
            {items.map((item) => {
              const itemKey = item.cartItemId || item.id;
              return (
                <div key={itemKey} className="cart-mobile-card">
                  <div className="cart-mobile-card__top">
                    <div className="cart-mobile-card__img" style={{ position: 'relative', width: 68, height: 90, borderRadius: 'var(--radius-sm)', overflow: 'hidden' }}>
                      <Image
                        src={item.image || '/brand/hero-editorial.jpg'}
                        alt={item.name}
                        fill
                        sizes="80px"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className="cart-mobile-card__info">
                      <Link href={`/product/${item.slug || item.id}`} className="cart-mobile-card__name">
                        {item.name}
                      </Link>
                      {item.selectedSize && (
                        <div style={{ marginTop: 2, marginBottom: 4 }}>
                          <span style={{ fontSize: 10, fontWeight: 700, background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.25)', padding: '2px 6px', borderRadius: 2, color: '#FFFFFF' }}>
                            {item.selectedSize}
                          </span>
                        </div>
                      )}
                      <div className="cart-mobile-card__price">{item.price} ₴</div>
                    </div>
                    <button
                      type="button"
                      className="cart-mobile-card__remove"
                      onClick={() => removeItem(itemKey)}
                      aria-label="Видалити товар"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="cart-mobile-card__bottom">
                    <div className="quantity-selector">
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, item.quantity - 1)}
                        aria-label="Зменшити"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value) || 1;
                          updateQuantity(itemKey, val);
                        }}
                        min="1"
                      />
                      <button
                        type="button"
                        onClick={() => updateQuantity(itemKey, item.quantity + 1)}
                        aria-label="Збільшити"
                      >
                        +
                      </button>
                    </div>
                    <div className="cart-mobile-card__subtotal">
                      <span className="cart-mobile-card__subtotal-label">Разом:</span>
                      <span className="cart-mobile-card__subtotal-val">{item.price * item.quantity} ₴</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="cart-summary" style={{ background: '#131317', border: '1px solid var(--border)' }}>
            <div className="cart-summary__row">
              <span>Кількість позицій</span>
              <span style={{ color: '#FFFFFF', fontWeight: 600 }}>{items.reduce((s, i) => s + i.quantity, 0)} шт.</span>
            </div>
            <div className="cart-summary__row">
              <span>Доставка по Україні</span>
              <span style={{ color: 'var(--text-muted)' }}>Нова Пошта (1-3 дні)</span>
            </div>
            <div className="cart-summary__row cart-summary__row--total" style={{ borderTopColor: 'var(--border-2)' }}>
              <span>Загалом</span>
              <span style={{ color: '#FFFFFF', fontWeight: 800 }}>{totalPrice} ₴</span>
            </div>
            <Link
              href="/checkout"
              className="btn btn--primary"
              style={{ width: '100%', marginTop: 24, textAlign: 'center', minHeight: 48, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              <span>ОФОРМИТИ ЗАМОВЛЕННЯ →</span>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
