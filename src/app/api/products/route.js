import { NextResponse } from 'next/server';
import { getProducts, addProduct, updateProduct, deleteProduct } from '@/lib/products-store';
import { requireAdmin, getAdminLogin } from '@/lib/auth';
import { validateProductPayload, sanitizeString, slugify } from '@/lib/validation';

export async function GET(request) {
  try {
    const products = getProducts();
    return NextResponse.json(products);
  } catch (err) {
    console.error('Get products error:', err.message);
    return NextResponse.json(
      { error: 'Не вдалося отримати список товарів' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    // 1. Enforce Admin Authorization
    const authError = await requireAdmin(request);
    if (authError) return authError;

    // 2. Parse & Validate Payload
    const body = await request.json();
    const { isValid, errors, sanitized } = validateProductPayload(body);

    if (!isValid) {
      return NextResponse.json({ error: errors[0], errors }, { status: 400 });
    }

    const currentProducts = getProducts();
    const baseSlug = slugify(sanitized.name);
    let slug = baseSlug;
    let suffix = 1;
    while (currentProducts.some((p) => p.slug === slug)) {
      suffix++;
      slug = `${baseSlug}-${suffix}`;
    }

    const sku = sanitized.sku || `SKU-${Date.now().toString().slice(-6)}`;
    const id = `prod-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const newProduct = {
      id,
      sku,
      slug,
      name: sanitized.name,
      price: sanitized.price,
      stock: sanitized.stock,
      category_id: sanitized.category_id || null,
      category_name: sanitized.category_name || null,
      status: sanitized.status || 'active',
      material: sanitized.material || '',
      dimensions: sanitized.dimensions || '',
      production_time: sanitized.production_time || '',
      description: sanitized.description || '',
      images: sanitized.images && sanitized.images.length > 0 ? sanitized.images : ['/hero_products.webp'],
      image: sanitized.images && sanitized.images.length > 0 ? sanitized.images[0] : '/hero_products.webp',
      is_recommended: sanitized.is_recommended || false,
      is_bestseller: sanitized.is_bestseller || false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    addProduct(newProduct);

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} CREATE product ${newProduct.id}`);

    return NextResponse.json({
      success: true,
      product: newProduct,
      message: 'Товар успішно додано!',
    });
  } catch (err) {
    console.error('Add product API error:', err.message);
    return NextResponse.json(
      { error: 'Помилка при збереженні товару' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const id = sanitizeString(body.id, 60);

    if (!id) {
      return NextResponse.json({ error: 'ID товару обов’язковий' }, { status: 400 });
    }

    const { isValid, errors, sanitized } = validateProductPayload(body);
    if (!isValid) {
      return NextResponse.json({ error: errors[0], errors }, { status: 400 });
    }

    const updateData = {
      ...sanitized,
      updated_at: new Date().toISOString(),
    };

    if (sanitized.images && sanitized.images.length > 0) {
      updateData.image = sanitized.images[0];
    }

    const updated = updateProduct(id, updateData);

    if (!updated) {
      return NextResponse.json({ error: 'Товар не знайдено' }, { status: 404 });
    }

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} UPDATE product ${id}`);

    return NextResponse.json({
      success: true,
      product: updated,
      message: 'Товар оновлено!',
    });
  } catch (err) {
    console.error('Update product API error:', err.message);
    return NextResponse.json({ error: 'Помилка оновлення товару' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const id = sanitizeString(searchParams.get('id'), 60);

    if (!id) {
      return NextResponse.json({ error: 'ID товару обов’язковий' }, { status: 400 });
    }

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} DELETE product ${id}`);

    deleteProduct(id);
    return NextResponse.json({ success: true, message: 'Товар видалено!' });
  } catch (err) {
    console.error('Delete product API error:', err.message);
    return NextResponse.json({ error: 'Помилка видалення товару' }, { status: 500 });
  }
}
