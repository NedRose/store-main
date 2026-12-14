import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { apiFetch, getAdminCookie } from './helpers/test-client.mjs';

describe('Input Validation & Integrity (validation)', () => {
  let adminCookie = '';

  test('1. Negative quantity returns HTTP 400', async () => {
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Security Auditor',
        customer_phone: '+380501112233',
        items: [{ id: 'p1', quantity: -3 }],
      }),
    });
    assert.equal(res.status, 400, `Negative quantity must return HTTP 400 (Got ${res.status})`);
  });

  test('2. Huge quantity returns HTTP 400', async () => {
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Security Auditor',
        customer_phone: '+380501112233',
        items: [{ id: 'p1', quantity: 99999999 }],
      }),
    });
    assert.equal(res.status, 400, `Huge quantity must return HTTP 400 (Got ${res.status})`);
  });

  test('3. Nonexistent product returns HTTP 400', async () => {
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Security Auditor',
        customer_phone: '+380501112233',
        items: [{ id: 'nonexistent_prod_9999', quantity: 1 }],
      }),
    });
    assert.equal(res.status, 400, `Nonexistent product must return HTTP 400 (Got ${res.status})`);
  });

  test('4. Insufficient stock returns HTTP 400', async () => {
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Security Auditor',
        customer_phone: '+380501112233',
        items: [{ id: 'p4', quantity: 500 }],
      }),
    });
    assert.equal(res.status, 400, `Insufficient stock must return HTTP 400 (Got ${res.status})`);
  });

  test('5. Mass assignment is denied (status stays pending, internal fields stripped)', async () => {
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: 'Mass Assign Product ' + Date.now(),
        price: 150,
        stock: 10,
        category_id: null,
      })
    });
    const prodData = await createProdRes.json();
    const testProductId = prodData.product?.id || 'p1';

    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Mass Assign Tester',
        customer_phone: '+380501112233',
        is_admin: true,
        role: 'superadmin',
        status: 'completed',
        payment_status: 'paid',
        payment_method: 'requisites',
        items: [{ id: testProductId, quantity: 1 }],
      }),
    });
    const data = await res.json();
    if (res.status !== 200) console.log('Mass assignment error:', data);
    assert.equal(res.status, 200, 'Order created with whitelisted schema');

    const adminOrdersRes = await apiFetch('/api/orders', {
      headers: { Cookie: adminCookie },
    });
    const adminOrders = await adminOrdersRes.json();
    const order = adminOrders.find((o) => o.order_number === data.orderNumber);

    assert.ok(order && order.status === 'pending', 'Status was NOT mass-assigned to completed (stays pending)');
    assert.ok(order && order.is_admin === undefined, 'is_admin field was stripped and discarded');
  });

  test('6. Product validation rejects missing stock, negative stock, and invalid category_id', async () => {
    adminCookie = await getAdminCookie();

    const noStockRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'No Stock Item', price: 100 }),
    });
    assert.equal(noStockRes.status, 400, 'Product creation with missing stock must return HTTP 400');

    const negStockRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'Neg Stock Item', price: 100, stock: -5 }),
    });
    assert.equal(negStockRes.status, 400, 'Product creation with negative stock must return HTTP 400');

    const badCatRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: 'Bad Cat Item', price: 100, stock: 10, category_id: 'invalid-non-uuid-123' }),
    });
    assert.equal(badCatRes.status, 400, 'Product creation with invalid non-UUID category_id must return HTTP 400');
  });

  test('7. Categories API allows admin creation and lists categories', async () => {
    adminCookie = await getAdminCookie();

    const catName = 'Test Cat ' + Date.now();
    const createCatRes = await apiFetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        name: catName,
        description: 'Test category description',
      }),
    });
    assert.ok(createCatRes.status === 200 || createCatRes.status === 201, 'Admin can create category');

    const getCatsRes = await apiFetch('/api/categories');
    assert.equal(getCatsRes.status, 200, 'Public GET /api/categories returns 200');
    const cats = await getCatsRes.json();
    assert.ok(Array.isArray(cats), 'Categories should be an array');
  });
});
