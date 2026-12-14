import fs from 'fs';
import path from 'path';

const BUNDLE_FILE = path.join(process.cwd(), 'src', 'data', 'orders.json');

export function getOrders() {
  if (globalThis.__shop_orders && Array.isArray(globalThis.__shop_orders)) {
    return globalThis.__shop_orders;
  }

  try {
    if (fs.existsSync(BUNDLE_FILE)) {
      const content = fs.readFileSync(BUNDLE_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        globalThis.__shop_orders = parsed;
        return parsed;
      }
    }
  } catch (err) {
    console.error('Failed to read orders store:', err.message);
  }

  globalThis.__shop_orders = [];
  return globalThis.__shop_orders;
}

export function addOrder(order) {
  const list = getOrders();
  const updated = [order, ...list];
  globalThis.__shop_orders = updated;

  try {
    const dir = path.dirname(BUNDLE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to save order to store:', err.message);
  }

  return order;
}

export function updateOrderStatus(id, newStatus) {
  const list = getOrders();
  const updated = list.map((item) =>
    item.id === id || item.order_number === id ? { ...item, status: newStatus } : item
  );
  globalThis.__shop_orders = updated;

  try {
    const dir = path.dirname(BUNDLE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to update order status in store:', err.message);
  }

  return updated.find((item) => item.id === id || item.order_number === id);
}

export function deleteOrder(id) {
  const list = getOrders();
  const updated = list.filter((item) => item.id !== id && item.order_number !== id);
  globalThis.__shop_orders = updated;

  try {
    const dir = path.dirname(BUNDLE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to delete order from store:', err.message);
  }

  return true;
}
