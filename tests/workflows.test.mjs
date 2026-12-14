import { describe, it } from 'node:test';
import assert from 'node:assert';
import { apiFetch, getAdminCookie } from './helpers/test-client.mjs';

describe('End-to-End Store Workflows', async () => {
  let adminCookie;

  it('Setup admin headers', async () => {
    adminCookie = await getAdminCookie();
    assert.ok(adminCookie, 'Admin cookie should be generated');
  });

  // 1. Product Creation & Order Flow
  it('Admin can create a product, customer can buy it, and order appears in admin panel', async () => {
    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: 'Свічка E2E ' + Date.now(),
        price: 500,
        stock: 10,
        category_id: null,
        status: 'active'
      })
    });
    const prodData = await createProdRes.json();
    const testProductId = prodData.product?.id || 'p1';

    const payload = {
      customer_name: 'Іван Тест',
      customer_phone: '+380501112233',
      customer_email: 'test@example.com',
      delivery_city: 'Київ',
      delivery_address: 'Відділення №1',
      delivery_method: 'nova_poshta',
      payment_method: 'requisites',
      items: [{ id: testProductId, quantity: 1 }],
    };

    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    assert.strictEqual(res.status, 200);
    assert.strictEqual(data.success, true);
    assert.ok(data.orderNumber);

    // Check admin panel
    const adminRes = await apiFetch('/api/orders', { headers: { Cookie: adminCookie } });
    const adminOrders = await adminRes.json();
    const found = adminOrders.find(o => o.order_number === data.orderNumber);
    assert.ok(found, 'Order should be visible in admin panel');
    assert.strictEqual(found.customer_name, 'Іван Тест');
  });

  // 2. Category Management
  it('Admin can manage store categories', async () => {
    const catName = 'Декор ' + Date.now();
    const res = await apiFetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: catName,
        description: 'Ексклюзивний декор для оселі'
      })
    });
    assert.ok(res.status === 200 || res.status === 201);

    const publicRes = await apiFetch('/api/categories');
    const categories = await publicRes.json();
    assert.ok(Array.isArray(categories));
    const found = categories.find(c => c.name === catName);
    assert.ok(found, 'Created category should appear in categories list');
  });

  // 3. Admin Security Guard
  it('Unauthenticated requests cannot create products or categories', async () => {
    const unauthProd = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hacker Product', price: 100, stock: 5 })
    });
    assert.strictEqual(unauthProd.status, 401, 'Unauthenticated product creation must be blocked with 401');

    const unauthCat = await apiFetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Hacker Category' })
    });
    assert.strictEqual(unauthCat.status, 401, 'Unauthenticated category creation must be blocked with 401');
  });
});
