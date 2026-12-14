import { NextResponse } from 'next/server';
import { getCategories, addCategory, updateCategory, deleteCategory } from '@/lib/categories-store';
import { getProducts } from '@/lib/products-store';
import { requireAdmin, getAdminLogin } from '@/lib/auth';
import { sanitizeString, slugify } from '@/lib/validation';

export async function GET(request) {
  try {
    const categories = getCategories();
    return NextResponse.json(categories);
  } catch (err) {
    console.error('Get categories error:', err.message);
    return NextResponse.json(
      { error: 'Не вдалося отримати список категорій' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const body = await request.json();
    const name = sanitizeString(body.name, 100);
    const description = sanitizeString(body.description, 500) || '';
    const customSlug = body.slug ? sanitizeString(body.slug, 100) : '';

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: 'Назва категорії повинна містити щонайменше 2 символи' },
        { status: 400 }
      );
    }

    const currentCategories = getCategories();
    const baseSlug = customSlug ? slugify(customSlug) : slugify(name);
    let slug = baseSlug;
    let suffix = 1;
    while (currentCategories.some((c) => c.slug === slug)) {
      suffix++;
      slug = `${baseSlug}-${suffix}`;
    }

    const newCategory = {
      id: `cat-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name,
      slug,
      description,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    addCategory(newCategory);

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} CREATE category ${newCategory.id}`);

    return NextResponse.json({
      success: true,
      category: newCategory,
      message: 'Категорію успішно додано!',
    });
  } catch (err) {
    console.error('Add category API error:', err.message);
    return NextResponse.json(
      { error: 'Помилка при додаванні категорії' },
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
      return NextResponse.json({ error: 'ID категорії обов’язковий' }, { status: 400 });
    }

    const name = sanitizeString(body.name, 100);
    const description = sanitizeString(body.description, 500) || '';
    const customSlug = body.slug ? sanitizeString(body.slug, 100) : '';

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: 'Назва категорії повинна містити щонайменше 2 символи' },
        { status: 400 }
      );
    }

    const slug = customSlug ? slugify(customSlug) : slugify(name);
    const updated = updateCategory(id, { name, slug, description, updated_at: new Date().toISOString() });

    if (!updated) {
      return NextResponse.json({ error: 'Категорію не знайдено' }, { status: 404 });
    }

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} UPDATE category ${id}`);

    return NextResponse.json({
      success: true,
      category: updated,
      message: 'Категорію оновлено!',
    });
  } catch (err) {
    console.error('Update category API error:', err.message);
    return NextResponse.json(
      { error: 'Помилка оновлення категорії' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const authError = await requireAdmin(request);
    if (authError) return authError;

    const { searchParams } = new URL(request.url);
    const id = sanitizeString(searchParams.get('id'), 60);

    if (!id) {
      return NextResponse.json({ error: 'ID категорії обов’язковий' }, { status: 400 });
    }

    // Check if any product is using this category
    const products = getProducts();
    const isUsed = products.some((p) => p.category_id === id || p.category_slug === id);
    if (isUsed) {
      return NextResponse.json(
        { error: 'Категорія використовується товарами. Спочатку змініть або видаліть їх.' },
        { status: 400 }
      );
    }

    deleteCategory(id);

    const adminLogin = await getAdminLogin(request);
    console.log(`[ADMIN ACTION] ${adminLogin} DELETE category ${id}`);

    return NextResponse.json({ success: true, message: 'Категорію видалено!' });
  } catch (err) {
    console.error('Delete category API error:', err.message);
    return NextResponse.json(
      { error: 'Помилка видалення категорії' },
      { status: 500 }
    );
  }
}
