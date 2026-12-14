'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider';
import { useToast } from '@/components/Toast';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, clearCart, isLoaded } = useCart();
  const { showToast } = useToast();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    deliveryMethod: 'nova_poshta',
    warehouse: '',
    paymentMethod: 'requisites',
    comment: '',
  });

  if (!isLoaded) {
    return (
      <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: 'var(--text-muted)' }}>Завантаження...</p>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main>
        <div className="page-header">
          <div className="container">
            <h1 className="page-header__title">Оформлення замовлення</h1>
          </div>
        </div>
        <div className="container">
          <div className="cart-empty" style={{ padding: '80px 20px', textAlign: 'center' }}>
            <div className="cart-empty__icon" style={{ fontSize: 56, marginBottom: 16 }}>🛒</div>
            <h2 className="cart-empty__title" style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>Ваш кошик порожній</h2>
            <p className="cart-empty__text" style={{ color: 'var(--text-muted)', marginBottom: 28 }}>Для оформлення замовлення додайте товари до кошика.</p>
            <Link href="/shop" className="btn btn--primary">
              <span>До каталогу</span>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast("Будь ласка, вкажіть ваше ім'я та телефон", 'error');
      return;
    }

    const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID 
      ? crypto.randomUUID() 
      : `idemp-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

    setLoading(true);

    try {
      const itemsNotes = items.map((i) => `${i.name} (Розмір: ${i.selectedSize || 'Стандарт'}) × ${i.quantity}`).join('; ');
      const combinedNotes = formData.comment ? `${formData.comment} | Позиції: ${itemsNotes}` : `Позиції: ${itemsNotes}`;

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          customer_name: formData.name,
          customer_phone: formData.phone,
          customer_email: formData.email,
          delivery_city: formData.city,
          delivery_address: formData.warehouse,
          delivery_method: formData.deliveryMethod,
          payment_method: formData.paymentMethod,
          notes: combinedNotes,
          items: items.map((item) => ({
            productId: item.id || item.productId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        clearCart();
        showToast('Замовлення оформлено!', 'success');
        router.push(`/order-success?order=${data.orderNumber}`);
      } else {
        showToast(data.error || 'Помилка оформлення', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Помилка надсилання замовлення', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="page-header">
        <div className="container">
          <div className="page-header__breadcrumb">
            <Link href="/">Головна</Link>
            <span>/</span>
            <Link href="/cart">Кошик</Link>
            <span>/</span>
            <span>Оформлення замовлення</span>
          </div>
          <h1 className="page-header__title">Оформлення замовлення</h1>
        </div>
      </div>

      <div className="container">
        <div className="checkout-page">
          <form onSubmit={handleSubmit} className="checkout-grid">
            <div className="checkout-form">
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, marginBottom: 24, color: '#FFFFFF' }}>
                1. Контактні дані
              </h2>

              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  Ім'я та Прізвище <span className="required">*</span>
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Олександр Коваль"
                  className="form-input"
                  value={formData.name}
                  onChange={handleChange}
                />
              </div>

              <div className="checkout-row-2col">
                <div className="form-group">
                  <label className="form-label" htmlFor="phone">
                    Телефон (Telegram / Viber) <span className="required">*</span>
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    placeholder="+380 99 123 4567"
                    className="form-input"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="email">
                    Instagram або Email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="text"
                    placeholder="@username або email@gmail.com"
                    className="form-input"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, margin: '40px 0 24px', color: '#FFFFFF' }}>
                2. Доставка
              </h2>

              <div className="form-group">
                <label className="form-label" htmlFor="deliveryMethod">
                  Спосіб доставки
                </label>
                <select
                  id="deliveryMethod"
                  name="deliveryMethod"
                  className="form-select"
                  value={formData.deliveryMethod}
                  onChange={handleChange}
                >
                  <option value="nova_poshta">Нова Пошта (відділення або поштомат по Україні)</option>
                  <option value="nova_poshta_courier">Курʼєрська доставка Нова Пошта</option>
                  <option value="worldwide">Міжнародна доставка (Worldwide Shipping)</option>
                </select>
              </div>

              <div className="checkout-row-2col">
                <div className="form-group">
                  <label className="form-label" htmlFor="city">
                    Місто / Населений пункт <span className="required">*</span>
                  </label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    required
                    placeholder="Київ / Львів / Одеса"
                    className="form-input"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="warehouse">
                    Номер відділення або адреса <span className="required">*</span>
                  </label>
                  <input
                    id="warehouse"
                    name="warehouse"
                    type="text"
                    required
                    placeholder="Відділення № 15 або Поштомат № 8421"
                    className="form-input"
                    value={formData.warehouse}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22, fontWeight: 700, margin: '40px 0 24px', color: '#FFFFFF' }}>
                3. Оплата та підтвердження
              </h2>

              <div
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid var(--border-2)',
                  borderRadius: 'var(--radius)',
                  padding: '20px',
                  marginBottom: 24,
                  display: 'flex',
                  gap: 16,
                  alignItems: 'flex-start',
                }}
              >
                <div
                  style={{
                    fontSize: 22,
                    lineHeight: 1,
                    background: 'rgba(217, 249, 157, 0.1)',
                    borderRadius: '50%',
                    width: 42,
                    height: 42,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    color: '#FFFFFF',
                  }}
                >
                  ⚡
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: '#FFFFFF', fontSize: 14, marginBottom: 4 }}>
                    Оплата та підтвердження через менеджера CLAWSIE
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Після оформлення заявки наш менеджер зв'яжеться з вами в Telegram або телефоном, звірить виміри та надішле реквізити для оплати (або оформить накладений платіж).
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="comment">
                  Коментар до замовлення
                </label>
                <textarea
                  id="comment"
                  name="comment"
                  rows="3"
                  placeholder="Вкажіть зріст/вагу для точного підбору розміру або інші побажання"
                  className="form-textarea"
                  value={formData.comment}
                  onChange={handleChange}
                />
              </div>
            </div>

            {/* Sidebar Order Summary */}
            <div className="cart-summary" style={{ margin: 0, background: '#131317', border: '1px solid var(--border)' }}>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700, marginBottom: 20, color: '#FFFFFF' }}>
                Ваше замовлення
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 24 }}>
                {items.map((item) => {
                  const itemKey = item.cartItemId || item.id;
                  return (
                    <div key={itemKey} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, gap: 12 }}>
                      <div>
                        <div style={{ color: '#FFFFFF', fontWeight: 600 }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                          {item.selectedSize && <span style={{ color: '#FFFFFF', fontWeight: 700, marginRight: 8 }}>{item.selectedSize}</span>}
                          × {item.quantity} шт.
                        </div>
                      </div>
                      <span style={{ fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap' }}>{item.price * item.quantity} ₴</span>
                    </div>
                  );
                })}
              </div>

              <div className="cart-summary__row" style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                <span>Доставка</span>
                <span>Нова Пошта (за тарифами)</span>
              </div>
              <div className="cart-summary__row cart-summary__row--total" style={{ borderTopColor: 'var(--border-2)' }}>
                <span>До сплати</span>
                <span style={{ color: '#FFFFFF', fontWeight: 800 }}>{totalPrice} ₴</span>
              </div>

              <button
                type="submit"
                className="btn btn--primary"
                disabled={loading}
                style={{ width: '100%', marginTop: 24, justifyContent: 'center', height: 50, fontSize: 13, letterSpacing: '0.02em' }}
              >
                <span>{loading ? 'Оформлення...' : 'ПІДТВЕРДИТИ ЗАМОВЛЕННЯ →'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
