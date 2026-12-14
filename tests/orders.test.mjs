import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import { apiFetch, getAdminCookie, isServerOnline } from './helpers/test-client.mjs';

describe('Order Processing & Atomic Stock Protection (orders)', () => {
  let adminCookie = '';

  test('1. Client-side price & total manipulation is rejected / server price enforced', async () => {
    adminCookie = await getAdminCookie();

    // 1. Create a dedicated test product with catalog price 750
    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        name: `Price Guard Test Item ${Date.now()}`,
        price: 750,
        stock: 50,
        category_id: null,
      }),
    });
    const prodData = await createProdRes.json();
    const testProductId = prodData.product?.id || 'p1';

    // 2. Submit order trying to manipulate total to 1.0 UAH and item price to 0.01 UAH
    const res = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customer_name: 'Security Auditor',
        customer_phone: '+380501112233',
        customer_email: 'auditor@example.com',
        delivery_city: 'Павлоград',
        delivery_address: 'Відділення №1',
        delivery_method: 'nova_poshta',
        payment_method: 'requisites',
        total: 1.0,
        items: [{ id: testProductId, price: 0.01, quantity: 2 }],
      }),
    });
    const data = await res.json();
    assert.equal(res.status, 200, 'Order creation must return HTTP 200');
    assert.equal(data.success, true);
    assert.ok(data.orderNumber && typeof data.orderNumber === 'string', 'Valid orderNumber returned');

    // 3. Verify server calculated catalog total (1500 UAH or catalog price * 2), NOT 1.0 UAH
    const adminOrdersRes = await apiFetch('/api/orders', {
      headers: { Cookie: adminCookie },
    });
    const adminOrders = await adminOrdersRes.json();
    const recordedOrder = adminOrders.find((o) => o.order_number === data.orderNumber);

    const expectedTotal = testProductId === 'p1' ? 850 * 2 : 1500;
    assert.ok(
      recordedOrder && recordedOrder.total_amount === expectedTotal,
      `Server calculated catalog total: ${expectedTotal} ₴ instead of client manipulated 1.0 ₴`
    );

    // Cleanup
    if (prodData.product?.id) {
      await apiFetch(`/api/products?id=${prodData.product.id}`, {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      });
    }
  });

  test('2. Atomic stock protection under concurrent orders (Race condition check)', async () => {
    adminCookie = await getAdminCookie();

    // 1. Create a product with stock = 1
    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: adminCookie,
      },
      body: JSON.stringify({
        name: `Limited Race Item ${Date.now()}`,
        price: 100,
        stock: 1,
        category_id: null,
      }),
    });
    const prodData = await createProdRes.json();
    const limitedProductId = prodData.product?.id;

    if (limitedProductId) {
      // 2. Launch 4 concurrent checkout requests competing for that single item
      const concurrentRequests = [1, 2, 3, 4].map((idx) =>
        apiFetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer_name: `Concurrent Buyer ${idx}`,
            customer_phone: '+380501112233',
            items: [{ id: limitedProductId, quantity: 1 }],
          }),
        })
      );

      const responses = await Promise.all(concurrentRequests);
      const statuses = responses.map((r) => r.status);
      const successCount = statuses.filter((s) => s === 200).length;
      const rejectedCount = statuses.filter((s) => s === 400).length;

      assert.equal(
        successCount,
        1,
        `Atomic stock protection: exactly 1 concurrent order succeeded (Successes: ${successCount}, Rejections: ${rejectedCount})`
      );

      // Cleanup
      await apiFetch(`/api/products?id=${limitedProductId}`, {
        method: 'DELETE',
        headers: { Cookie: adminCookie },
      });
    }
  });

  test('3. Standalone products store handles CRUD cleanly', async () => {
    const { getProducts, addProduct, updateProduct, deleteProduct } = await import('../src/lib/products-store.js');
    const testId = `test_prod_${Date.now()}`;
    const newProd = {
      id: testId,
      name: 'Test Product',
      price: 150,
      stock: 10,
      sku: `SKU-${Date.now().toString().slice(-4)}`,
      slug: `test-product-${Date.now()}`,
    };

    addProduct(newProd);
    let all = getProducts();
    assert.ok(all.some((p) => p.id === testId), 'Added product is in store');

    updateProduct(testId, { price: 200 });
    all = getProducts();
    const updated = all.find((p) => p.id === testId);
    assert.equal(updated.price, 200, 'Product price updated');

    deleteProduct(testId);
    all = getProducts();
    assert.ok(!all.some((p) => p.id === testId), 'Product deleted from store');
  });

  test('4. Standalone orders store handles orders cleanly', async () => {
    const { getOrders, addOrder, updateOrderStatus, deleteOrder } = await import('../src/lib/orders-store.js');
    const testOrderId = `test_ord_${Date.now()}`;
    const newOrd = {
      id: testOrderId,
      order_number: `ORD-${Date.now()}`,
      customer_name: 'Test Customer',
      customer_phone: '+380501112233',
      total_amount: 500,
      status: 'pending',
    };

    addOrder(newOrd);
    let all = getOrders();
    assert.ok(all.some((o) => o.id === testOrderId), 'Order added to store');

    updateOrderStatus(testOrderId, 'processing');
    all = getOrders();
    const updated = all.find((o) => o.id === testOrderId);
    assert.equal(updated.status, 'processing', 'Order status updated');

    deleteOrder(testOrderId);
    all = getOrders();
    assert.ok(!all.some((o) => o.id === testOrderId), 'Order deleted from store');
  });

  test('5. Idempotency guarantees single order creation (Sequential)', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();
    adminCookie = await getAdminCookie();

    // Create a product first!
    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Idemp Item ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id || 'p1';

    const idempKey = `test-idemp-${Date.now()}`;
    const payload = {
      customer_name: 'Idempotency Tester',
      customer_phone: '+380509998877',
      delivery_method: 'pickup',
      payment_method: 'cash',
      items: [{ id: pId, quantity: 1 }],
    };

    // First request
    const res1 = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempKey },
      body: JSON.stringify(payload),
    });
    assert.equal(res1.status, 200, 'First request creates order');
    const data1 = await res1.json();
    assert.ok(data1.orderNumber);

    // Second request with SAME payload and SAME key
    const res2 = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempKey },
      body: JSON.stringify(payload),
    });
    assert.equal(res2.status, 200, 'Second identical request returns HTTP 200');
    const data2 = await res2.json();
    assert.equal(data2.orderNumber, data1.orderNumber, 'Returns the exact same orderNumber without recreating');

    // Third request with DIFFERENT payload but SAME key
    const payload2 = { ...payload, customer_name: 'Hacker' };
    const res3 = await apiFetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempKey },
      body: JSON.stringify(payload2),
    });
    assert.equal(res3.status, 409, 'Different payload with same key returns HTTP 409 Conflict');

    // Cleanup
    await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
  });

  test('5.1 Concurrent Idempotency Race Test (10 requests)', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Idemp Concurrent ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id || 'p1';

    const idempKey = `test-race-idemp-${Date.now()}`;
    const payload = {
      customer_name: 'Concurrent Idempotency Tester',
      customer_phone: '+380509998877',
      delivery_method: 'pickup',
      payment_method: 'cash',
      items: [{ id: pId, quantity: 1 }],
    };

    // Fire 10 exact same requests concurrently
    const promises = [];
    for (let i = 0; i < 10; i++) {
      promises.push(apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempKey },
        body: JSON.stringify(payload),
      }));
    }

    const results = await Promise.all(promises);
    const parsedResults = await Promise.all(results.map(r => r.json()));

    // All must be 200
    for (const res of results) {
      assert.equal(res.status, 200, 'Concurrent idempotent requests must return 200');
    }

    // All must have the EXACT SAME orderNumber
    const orderNumbers = new Set(parsedResults.map(data => data.orderNumber));
    assert.equal(orderNumbers.size, 1, 'All 10 concurrent requests must return the exact same orderNumber');

    // Stock must be 9 (only 1 item decremented)
    const getProdRes = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
    const allProds = await getProdRes.json();
    const prod = allProds.find(p => p.id === pId);
    assert.equal(prod.stock, 9, 'Stock must be exactly 9, only decremented ONCE');

    await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
  });

  test('5.2 Concurrent Stock Race Condition Test (10 requests, stock=1)', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Race Stock ${Date.now()}`, price: 100, stock: 1, category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id || 'p1';

    // Fire 10 DIFFERENT orders (no idempotency key) trying to buy the same stock=1 item concurrently
    const promises = [];
    for (let i = 0; i < 10; i++) {
      promises.push(apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: `Race Buyer ${i}`,
          customer_phone: '+380501112233',
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: pId, quantity: 1 }],
        }),
      }));
    }

    const results = await Promise.all(promises);
    
    let successCount = 0;
    let failCount = 0;
    for (const res of results) {
      if (res.status === 200) successCount++;
      else if (res.status === 400 || res.status === 503) failCount++;
    }

    assert.equal(successCount, 1, 'Exactly ONE order must succeed when stock is 1');
    assert.equal(failCount, 9, 'Exactly NINE orders must fail with insufficient stock');

    // Final stock must be 0
    const getProdRes = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
    const allProds = await getProdRes.json();
    const prod = allProds.find(p => p.id === pId);
    assert.equal(prod.stock, 0, 'Stock must be exactly 0 (no negative stock)');

    await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
  });

  test('6. Atomic cancellation restores stock EXACTLY ONCE', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    // 1. Create a product with stock = 10
    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Cancel Test Item ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id;

    if (pId) {
      // 2. Buy 2 items -> stock goes to 8
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customer_name: 'Buyer', 
          customer_phone: '+380509998877', 
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: pId, quantity: 2 }] 
        }),
      });
      const orderData = await orderRes.json();
      assert.equal(orderRes.status, 200);

      // Verify stock is 8
      const getProdRes1 = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      let allProds = await getProdRes1.json();
      let prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 8, 'Stock reduced to 8 after order');
      }

      // 3. Cancel order via admin PATCH
      const cancelRes = await apiFetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
        body: JSON.stringify({ id: orderData.orderNumber, status: 'cancelled' }),
      });
      assert.equal(cancelRes.status, 200, 'Order cancelled');

      // 4. Try cancelling AGAIN (should be idempotent for stock)
      const cancelRes2 = await apiFetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
        body: JSON.stringify({ id: orderData.orderNumber, status: 'cancelled' }),
      });
      assert.equal(cancelRes2.status, 200);

      // Verify stock is 10 (not 12!)
      const getProdRes2 = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      allProds = await getProdRes2.json();
      prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 10, 'Stock restored to 10 ONCE. Secondary cancels do not inflate stock.');
      }

      // Cleanup
      await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });

  test('7. Hidden/Archived products cannot be ordered', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Hidden Item ${Date.now()}`, price: 100, stock: 10, status: 'hidden', category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id;

    if (pId) {
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customer_name: 'Buyer', 
          customer_phone: '+380509998877', 
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: pId, quantity: 1 }] 
        }),
      });
      assert.equal(orderRes.status, 400, 'Ordering a hidden product is rejected');

      // Cleanup
      await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });
  test('8. Pre-order cancellation does not inflate stock', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `PreOrder Item ${Date.now()}`, price: 100, stock: 10, status: 'pre_order', category_id: null }),
    });
    const prodData = await createProdRes.json();
    const pId = prodData.product?.id;

    if (pId) {
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customer_name: 'Buyer', 
          customer_phone: '+380509998877', 
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: pId, quantity: 2 }] 
        }),
      });
      const orderData = await orderRes.json();
      assert.equal(orderRes.status, 200);

      const getProdRes1 = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      let allProds = await getProdRes1.json();
      let prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 10, 'Stock remains 10 after pre_order order');
      }

      const cancelRes = await apiFetch('/api/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
        body: JSON.stringify({ id: orderData.orderNumber, status: 'cancelled' }),
      });
      assert.equal(cancelRes.status, 200, 'Order cancelled');

      const getProdRes2 = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      allProds = await getProdRes2.json();
      prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 10, 'Stock remains 10 after cancellation. pre_order does not inflate stock.');
      }

      await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });

  test('9. Transaction rollback preserves stock if order fails midway', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProd1Res = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Valid Item ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const p1 = (await createProd1Res.json()).product?.id;

    const createProd2Res = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `OOS Item ${Date.now()}`, price: 100, stock: 2, category_id: null }),
    });
    const p2 = (await createProd2Res.json()).product?.id;

    if (p1 && p2) {
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customer_name: 'Buyer', 
          customer_phone: '+380509998877', 
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: p1, quantity: 5 }, { id: p2, quantity: 5 }] 
        }),
      });
      assert.equal(orderRes.status, 400);

      const getProdRes = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      let allProds = await getProdRes.json();
      let prod1 = allProds.find(p => p.id === p1);
      if (prod1) {
        assert.equal(prod1.stock, 10, 'Stock of first item rolled back to 10');
      }

      await apiFetch(`/api/products?id=${p1}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
      await apiFetch(`/api/products?id=${p2}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });

  test('10. Concurrent Cancellation Race Test', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Cancel Race Item ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const pId = (await createProdRes.json()).product?.id;

    if (pId) {
      const orderRes = await apiFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          customer_name: 'Buyer', 
          customer_phone: '+380509998877', 
          delivery_method: 'pickup',
          payment_method: 'cash',
          items: [{ id: pId, quantity: 2 }] 
        }),
      });
      const orderData = await orderRes.json();
      assert.equal(orderRes.status, 200);

      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(apiFetch('/api/orders', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
          body: JSON.stringify({ id: orderData.orderNumber, status: 'cancelled' }),
        }));
      }
      await Promise.all(promises);

      const getProdRes = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      let allProds = await getProdRes.json();
      let prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 10, 'Stock restored EXACTLY once under concurrent cancellations');
      }

      await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });

  test('11. Concurrent Idempotency with DIFFERENT Payloads (same key)', async (t) => {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || !(await isServerOnline())) return t.skip('Requires live server with Supabase');
    adminCookie = await getAdminCookie();

    const createProdRes = await apiFetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ name: `Idemp Diff Payload ${Date.now()}`, price: 100, stock: 10, category_id: null }),
    });
    const pId = (await createProdRes.json()).product?.id;

    if (pId) {
      const idempKey = `diff-payload-${Date.now()}`;
      
      const promises = [];
      for (let i = 0; i < 10; i++) {
        promises.push(apiFetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Idempotency-Key': idempKey },
          body: JSON.stringify({ 
            customer_name: `Buyer ${i}`, 
            customer_phone: '+380509998877', 
            delivery_method: 'pickup',
            payment_method: 'cash',
            items: [{ id: pId, quantity: 1 }] 
          }),
        }));
      }
      
      const results = await Promise.all(promises);
      
      let successCount = 0;
      let conflictCount = 0;
      for (const res of results) {
        if (res.status === 200) successCount++;
        else if (res.status === 409) conflictCount++;
      }

      assert.equal(successCount, 1, 'Only one order succeeds');
      assert.equal(conflictCount, 9, 'All other payloads with same key fail with 409 Conflict');

      const getProdRes = await apiFetch(`/api/products`, { headers: { Cookie: adminCookie } });
      let allProds = await getProdRes.json();
      let prod = allProds.find(p => p.id === pId);
      if (prod) {
        assert.equal(prod.stock, 9, 'Stock decremented only ONCE');
      }

      await apiFetch(`/api/products?id=${pId}`, { method: 'DELETE', headers: { Cookie: adminCookie } });
    }
  });
});
