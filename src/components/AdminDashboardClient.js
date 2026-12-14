'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function AdminDashboardClient({
  initialStats,
  initialRecentOrders = [],
}) {
  const [stats, setStats] = useState(initialStats);
  const [recentOrders, setRecentOrders] = useState(initialRecentOrders);

  useEffect(() => {
    const fetchLiveStats = async () => {
      try {
        const [ordersRes, productsRes, categoriesRes] = await Promise.allSettled([
          fetch('/api/orders'),
          fetch('/api/products?limit=1'),
          fetch('/api/categories'),
        ]);

        let ordersCount = stats.ordersCount;
        let totalRevenue = stats.totalRevenue;
        if (ordersRes.status === 'fulfilled' && ordersRes.value.ok) {
          const ordersData = await ordersRes.value.json();
          if (Array.isArray(ordersData)) {
            setRecentOrders(ordersData.slice(0, 10));
            ordersCount = ordersData.length;
            totalRevenue = ordersData.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0);
          }
        }

        let productsCount = stats.productsCount;
        if (productsRes.status === 'fulfilled' && productsRes.value.ok) {
          const pData = await productsRes.value.json();
          if (pData?.total !== undefined) {
            productsCount = pData.total;
          } else if (Array.isArray(pData?.products)) {
            productsCount = pData.products.length;
          }
        }

        let categoriesCount = stats.categoriesCount;
        if (categoriesRes.status === 'fulfilled' && categoriesRes.value.ok) {
          const cData = await categoriesRes.value.json();
          if (Array.isArray(cData)) {
            categoriesCount = cData.length;
          }
        }

        setStats({
          productsCount,
          categoriesCount,
          ordersCount,
          totalRevenue,
        });
      } catch (err) {
        console.warn('Live stats fetch warning:', err);
      }
    };

    fetchLiveStats();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <span className="admin-badge admin-badge--completed">Виконано</span>;
      case 'processing':
        return <span className="admin-badge admin-badge--active">В обробці</span>;
      case 'shipped':
        return <span className="admin-badge admin-badge--active">Відправлено</span>;
      case 'cancelled':
        return <span className="admin-badge admin-badge--out">Скасовано</span>;
      default:
        return <span className="admin-badge admin-badge--pending">Новий</span>;
    }
  };

  return (
    <div>
      {/* ── Metric Cards Grid ── */}
      <div className="admin-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">🛍️</div>
          <div className="admin-stat-card__value">{stats.productsCount}</div>
          <div className="admin-stat-card__label">Товарів у каталозі</div>
          <Link href="/admin/products" style={{ fontSize: 13, color: 'var(--sage, #606c38)', marginTop: 8, display: 'inline-block', fontWeight: 600 }}>
            Керувати товарами →
          </Link>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">📁</div>
          <div className="admin-stat-card__value">{stats.categoriesCount}</div>
          <div className="admin-stat-card__label">Категорій товарів</div>
          <Link href="/admin/categories" style={{ fontSize: 13, color: 'var(--sage, #606c38)', marginTop: 8, display: 'inline-block', fontWeight: 600 }}>
            Керувати категоріями →
          </Link>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">📦</div>
          <div className="admin-stat-card__value">{stats.ordersCount}</div>
          <div className="admin-stat-card__label">Замовлень усього</div>
          <Link href="/admin/orders" style={{ fontSize: 13, color: 'var(--sage, #606c38)', marginTop: 8, display: 'inline-block', fontWeight: 600 }}>
            Всі замовлення →
          </Link>
        </div>

        <div className="admin-stat-card">
          <div className="admin-stat-card__icon">💰</div>
          <div className="admin-stat-card__value">{stats.totalRevenue.toLocaleString('uk-UA')} ₴</div>
          <div className="admin-stat-card__label">Загальна виручка</div>
          <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8, display: 'inline-block' }}>
            Сума оформлених замовлень
          </span>
        </div>
      </div>

      {/* ── Quick Actions ── */}
      <div style={{ marginTop: 28, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <Link href="/admin/products" className="btn btn--primary" style={{ padding: '10px 18px', fontSize: 14 }}>
          + Додати новий товар
        </Link>
        <Link href="/admin/categories" className="btn btn--ghost" style={{ padding: '10px 18px', fontSize: 14 }}>
          + Створити категорію
        </Link>
        <Link href="/admin/orders" className="btn btn--ghost" style={{ padding: '10px 18px', fontSize: 14 }}>
          Перейти до замовлень
        </Link>
        <Link href="/shop" target="_blank" className="btn btn--ghost" style={{ padding: '10px 18px', fontSize: 14 }}>
          Відкрити вітрину магазину ↗
        </Link>
      </div>

      {/* ── Recent Store Orders ── */}
      <div style={{ marginTop: 32, background: '#fff', borderRadius: 16, padding: 24, border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Останні замовлення магазину</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '4px 0 0' }}>
              Керуйте статусами, доставкою та контактами клієнтів
            </p>
          </div>
          <Link href="/admin/orders" className="btn btn--ghost" style={{ fontSize: 13, padding: '8px 14px' }}>
            Всі замовлення ({stats.ordersCount}) →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: 14 }}>
            Поки що замовлень немає. Щойно клієнти почнуть оформлювати покупки, вони з’являться тут.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>№ Замовлення</th>
                  <th>Клієнт</th>
                  <th>Телефон</th>
                  <th>Сума</th>
                  <th>Статус</th>
                  <th>Дата</th>
                  <th>Дії</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const orderNum = order.order_number || (order.id ? String(order.id).substring(0, 8).toUpperCase() : '—');
                  const dateStr = order.created_at ? new Date(order.created_at).toLocaleDateString('uk-UA', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
                  const total = parseFloat(order.total_amount) || 0;

                  return (
                    <tr key={order.id || orderNum}>
                      <td>
                        <strong>{orderNum}</strong>
                      </td>
                      <td>{order.customer_name || 'Не вказано'}</td>
                      <td>
                        {order.customer_phone ? (
                          <a href={`tel:${order.customer_phone}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                            {order.customer_phone}
                          </a>
                        ) : '—'}
                      </td>
                      <td>
                        <strong>{total.toLocaleString('uk-UA')} ₴</strong>
                      </td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: 13 }}>{dateStr}</td>
                      <td>
                        <Link href="/admin/orders" style={{ fontSize: 13, color: 'var(--sage, #606c38)', fontWeight: 600 }}>
                          Деталі →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
