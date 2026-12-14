import fs from 'fs';
import path from 'path';
import { DEMO_PRODUCTS } from './demo-data.js';

const BUNDLE_FILE = path.join(process.cwd(), 'src', 'data', 'products.json');

function initProducts() {
  try {
    if (fs.existsSync(BUNDLE_FILE)) {
      const content = fs.readFileSync(BUNDLE_FILE, 'utf-8');
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to read products store:', e.message);
  }

  return [...DEMO_PRODUCTS];
}

export function getProducts() {
  return initProducts();
}

export function addProduct(product) {
  const current = getProducts();
  const updated = [product, ...current.filter((p) => p.id !== product.id && p.sku !== product.sku)];

  try {
    const dir = path.dirname(BUNDLE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to write products store:', e.message);
  }

  return product;
}

export function updateProduct(id, updatedData) {
  const current = getProducts();
  const updated = current.map((p) => {
    if (p.id === id || p.sku === id || p.slug === id) {
      return { ...p, ...updatedData, id: p.id };
    }
    return p;
  });

  try {
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to update products store:', e.message);
  }

  return updated.find((p) => p.id === id || p.sku === id || p.slug === id);
}

export function deleteProduct(id) {
  const current = getProducts();
  const updated = current.filter((p) => p.id !== id && p.sku !== id && p.slug !== id);

  try {
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(updated, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to delete from products store:', e.message);
  }

  return true;
}

/**
 * Decrement stock for purchased items
 */
export function decrementStockAtomic(items) {
  const products = getProducts();

  // Phase 1: Verify all products and quantities
  for (const item of items) {
    const product = products.find((p) => p.id === item.id || p.sku === item.id || p.slug === item.id);
    if (!product) {
      throw new Error(`PRODUCT_NOT_FOUND: ${item.id}`);
    }
    if (product.status !== 'pre_order' && (product.stock === undefined || product.stock < item.quantity)) {
      throw new Error(`INSUFFICIENT_STOCK: ${product.name} (доступно: ${product.stock || 0}, запитано: ${item.quantity})`);
    }
  }

  // Phase 2: Decrement stock
  for (const item of items) {
    const product = products.find((p) => p.id === item.id || p.sku === item.id || p.slug === item.id);
    if (product && product.status !== 'pre_order') {
      product.stock = Math.max(0, (product.stock || 0) - item.quantity);
      if (product.stock === 0) {
        product.status = 'out_of_stock';
      }
    }
  }

  try {
    fs.writeFileSync(BUNDLE_FILE, JSON.stringify(products, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save stock update:', e.message);
  }

  return true;
}
