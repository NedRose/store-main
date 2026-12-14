import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getOrders, addOrder, updateOrderStatus, deleteOrder } from '@/lib/orders-store';
import { getProducts, decrementStockAtomic } from '@/lib/products-store';
import { requireAdmin, getAdminLogin } from '@/lib/auth';
import { applyRateLimit, getClientIp } from '@/lib/rate-limit';
import { validateOrderPayload, sanitizeString } from '@/lib/validation';

export async function GET(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const orders = getOrders();
    return NextResponse.json(orders);
  } catch (err) {
    console.error('Get orders error:', err.message);
    return NextResponse.json({ error: 'Помилка завантаження замовлень' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const ip = getClientIp(request);
    const rateLimitResponse = await applyRateLimit(request, `orders:${ip}`, 30, 10 * 60 * 1000);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await request.json();
    const { isValid, errors, sanitized } = validateOrderPayload(body);
    if (!isValid) {
      return NextResponse.json({ error: errors[0], errors }, { status: 400 });
    }

    const allProducts = getProducts();
    const verifiedItems = [];
    let calculatedTotal = 0;

    for (const item of sanitized.items) {
      const product = allProducts.find((p) => p.id === item.id || p.sku === item.id || p.slug === item.id);

      if (!product) {
        return NextResponse.json(
          { error: `Товар з кодом «${item.id}» не знайдено в каталозі.` },
          { status: 400 }
        );
      }

      if (product.status === 'out_of_stock' || (product.stock <= 0 && product.status !== 'pre_order')) {
        return NextResponse.json(
          { error: `Товар «${product.name}» наразі відсутній на складі.` },
          { status: 400 }
        );
      }

      if (product.status !== 'pre_order' && product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Недостатньо залишку товару «${product.name}». Доступно: ${product.stock} шт.` },
          { status: 400 }
        );
      }

      const serverPrice = parseFloat(product.price) || 0;
      const itemTotal = Math.round(serverPrice * item.quantity * 100) / 100;
      calculatedTotal += itemTotal;

      verifiedItems.push({
        id: product.id,
        name: product.name,
        slug: product.slug,
        sku: product.sku || '',
        price: serverPrice,
        quantity: item.quantity,
        total: itemTotal,
        image: product.images?.[0] || product.image || '/hero_products.webp',
      });
    }

    calculatedTotal = Math.round(calculatedTotal * 100) / 100;

    // Atomically decrement stock in memory / store
    try {
      decrementStockAtomic(sanitized.items);
    } catch (stockErr) {
      return NextResponse.json({ error: stockErr.message }, { status: 400 });
    }

    const year = new Date().getFullYear();
    const randomHex = crypto.randomBytes(4).toString('hex').toUpperCase();
    const orderNumber = `ORD-${year}-${randomHex}`;

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder = {
      id: `ord-${Date.now()}-${crypto.randomBytes(4).toString('hex')}`,
      order_number: orderNumber,
      customer_name: sanitized.customer_name,
      customer_phone: sanitized.customer_phone,
      customer_email: sanitized.customer_email || '',
      delivery_city: sanitized.delivery_city || '',
      delivery_address: sanitized.delivery_address || '',
      delivery_method: sanitized.delivery_method,
      payment_method: sanitized.payment_method,
      notes: sanitized.notes || '',
      items: verifiedItems,
      total_amount: calculatedTotal,
      status: 'pending',
      created_at: formattedDate,
    };

    addOrder(newOrder);

    return NextResponse.json({
      success: true,
      orderNumber,
      message: 'Замовлення успішно створено!',
    });
  } catch (err) {
    console.error('Order creation error:', err.message);
    return NextResponse.json(
      { error: 'Помилка обробки замовлення. Спробуйте пізніше.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const id = sanitizeString(body.id, 60);
    const status = sanitizeString(body.status, 50);

    const validStatuses = ['pending', 'processing', 'completed', 'cancelled'];
    if (!id || !status || !validStatuses.includes(status)) {
      return NextResponse.json({ error: 'Недійсні параметри зміни статусу' }, { status: 400 });
    }

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} UPDATE order ${id}`);

    const updated = updateOrderStatus(id, status);
    return NextResponse.json({ success: true, order: updated });
  } catch (err) {
    console.error('Order patch error:', err.message);
    return NextResponse.json({ error: 'Помилка оновлення замовлення' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const id = sanitizeString(searchParams.get('id'), 60);

    if (!id) {
      return NextResponse.json({ error: 'ID замовлення обов’язковий' }, { status: 400 });
    }

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} DELETE order ${id}`);

    const ok = deleteOrder(id);
    return NextResponse.json({ success: ok });
  } catch (err) {
    console.error('Order delete error:', err.message);
    return NextResponse.json({ error: 'Помилка видалення замовлення' }, { status: 500 });
  }
}
