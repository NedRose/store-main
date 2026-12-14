import { getProducts } from '@/lib/products-store';
import { getOrders } from '@/lib/orders-store';
import { getCategories } from '@/lib/categories-store';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Панель керування — Адмінка',
};

export default async function AdminDashboardPage() {
  const allProducts = getProducts();
  const allOrders = getOrders();
  const allCategories = getCategories();

  const productsCount = allProducts.length;
  const categoriesCount = allCategories.length;
  const ordersCount = allOrders.length;
  const totalRevenue = allOrders.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0);
  const recentOrders = allOrders.slice(0, 10);

  const initialStats = {
    productsCount,
    categoriesCount,
    ordersCount,
    totalRevenue,
  };

  return (
    <div>
      <div className="admin-header">
        <div>
          <h1 className="admin-header__title">Панель керування</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginTop: 4 }}>
            Огляд ключових показників інтернет-магазину та замовлень
          </p>
        </div>
      </div>

      <AdminDashboardClient
        initialStats={initialStats}
        initialRecentOrders={recentOrders}
      />
    </div>
  );
}
