/**
 * Input Validation and Sanitization for E-Commerce Store
 */

export function sanitizeString(val, maxLength = 255) {
  if (typeof val !== 'string') return '';
  const cleaned = val
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '')
    .replace(/data:/gi, '')
    .trim();
  return cleaned.slice(0, maxLength);
}

const UK_TO_EN = {
  а: 'a', б: 'b', в: 'v', г: 'h', ґ: 'g', д: 'd', е: 'e', є: 'ye', ж: 'zh',
  з: 'z', и: 'y', і: 'i', ї: 'yi', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n',
  о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts',
  ч: 'ch', ш: 'sh', щ: 'shch', ь: '', ю: 'yu', я: 'ya',
  А: 'a', Б: 'b', В: 'v', Г: 'h', Ґ: 'g', Д: 'd', Е: 'e', Є: 'ye', Ж: 'zh',
  З: 'z', И: 'y', І: 'i', Ї: 'yi', Й: 'y', К: 'k', Л: 'l', М: 'm', Н: 'n',
  О: 'o', П: 'p', Р: 'r', С: 's', Т: 't', У: 'u', Ф: 'f', Х: 'kh', Ц: 'ts',
  Ч: 'ch', Ш: 'sh', Щ: 'shch', Ь: '', Ю: 'yu', Я: 'ya',
  ы: 'y', э: 'e', ъ: '', Ы: 'y', Э: 'e', Ъ: '',
};

export function slugify(text) {
  if (!text) return `item-${Date.now()}`;
  const transliterated = text
    .toString()
    .split('')
    .map((char) => (UK_TO_EN[char] !== undefined ? UK_TO_EN[char] : char))
    .join('');

  return (
    transliterated
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`
  );
}

export function sanitizeImageUrl(val, maxLength = 500000) {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (trimmed.startsWith('data:image/')) {
    if (/^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=\s]+$/.test(trimmed)) {
      return trimmed.slice(0, maxLength);
    }
    return '';
  }
  return sanitizeString(trimmed, maxLength);
}

export function validatePhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const digits = phone.replace(/[^\d+]/g, '');
  return /^\+?[0-9]{9,15}$/.test(digits);
}

export function validateEmail(email) {
  if (!email || typeof email !== 'string') return true;
  const trimmed = email.trim();
  if (!trimmed) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && trimmed.length <= 120;
}

export function validatePositiveInteger(val, min = 1, max = 1000) {
  if (typeof val !== 'number') return null;
  if (!Number.isInteger(val) || !Number.isFinite(val) || isNaN(val) || val < min || val > max) {
    return null;
  }
  return val;
}

export function validatePrice(val, min = 0, max = 1000000) {
  if (typeof val !== 'number') return null;
  if (!Number.isFinite(val) || isNaN(val) || val < min || val > max) {
    return null;
  }
  return Math.round(val * 100) / 100;
}

export function validateProductPayload(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Недійсні дані товару'], sanitized: {} };
  }

  const name = sanitizeString(data.name, 150);
  if (!name || name.length < 2) {
    errors.push('Назва товару обов’язкова (щонайменше 2 символи)');
  }

  const rawPrice = typeof data.price === 'string' ? parseFloat(data.price) : data.price;
  const price = validatePrice(rawPrice, 0.01, 1000000);
  if (price === null) {
    errors.push('Ціна повинна бути додатним числом');
  }

  const rawStock = typeof data.stock === 'string' ? parseInt(data.stock, 10) : data.stock;
  const stock = validatePositiveInteger(rawStock !== undefined && rawStock !== null ? rawStock : 0, 0, 10000);
  if (stock === null) {
    errors.push('Кількість на складі повинна бути невід’ємним числом');
  }

  const category_id = sanitizeString(data.category_id, 60);
  const category_name = sanitizeString(data.category_name, 100);
  const sku = sanitizeString(data.sku, 50);

  const validStatuses = ['active', 'in_stock', 'out_of_stock', 'pre_order', 'archived'];
  const status = validStatuses.includes(data.status) ? data.status : 'active';

  const material = sanitizeString(data.material, 100);
  const dimensions = sanitizeString(data.dimensions, 100);
  const production_time = sanitizeString(data.production_time, 100);
  const description = sanitizeString(data.description, 2000);

  let images = [];
  if (Array.isArray(data.images)) {
    images = data.images
      .map((img) => sanitizeImageUrl(img))
      .filter((img) => img.length > 0)
      .slice(0, 10);
  } else if (typeof data.image === 'string') {
    const sanitized = sanitizeImageUrl(data.image);
    if (sanitized) images = [sanitized];
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      name,
      price,
      stock,
      category_id,
      category_name,
      sku,
      status,
      material,
      dimensions,
      production_time,
      description,
      images,
      is_recommended: Boolean(data.is_recommended),
      is_bestseller: Boolean(data.is_bestseller),
    },
  };
}

export function validateOrderPayload(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Недійсні дані замовлення'], sanitized: {} };
  }

  const customer_name = sanitizeString(data.customer_name, 100);
  if (!customer_name || customer_name.length < 2) {
    errors.push("Вкажіть ваше ім'я та прізвище");
  }

  const customer_phone = sanitizeString(data.customer_phone, 30);
  if (!validatePhone(customer_phone)) {
    errors.push('Вкажіть коректний контактний номер телефону');
  }

  const customer_email = sanitizeString(data.customer_email, 100);
  if (customer_email && !validateEmail(customer_email)) {
    errors.push('Вкажіть коректну адресу електронної пошти');
  }

  const delivery_city = sanitizeString(data.delivery_city, 100);
  const delivery_address = sanitizeString(data.delivery_address, 200);
  const delivery_method = ['nova_poshta', 'ukrposhta', 'pickup'].includes(data.delivery_method)
    ? data.delivery_method
    : 'nova_poshta';
  const payment_method = ['requisites', 'call_requisites', 'card', 'cod', 'cash'].includes(data.payment_method)
    ? data.payment_method
    : 'requisites';
  const notes = sanitizeString(data.notes, 500);

  if (!Array.isArray(data.items) || data.items.length === 0) {
    errors.push('Кошик не може бути порожнім');
  } else if (data.items.length > 50) {
    errors.push('Забагато позицій у замовленні (максимум 50)');
  }

  const sanitizedItems = [];
  if (Array.isArray(data.items)) {
    for (const item of data.items) {
      if (!item || typeof item !== 'object') {
        errors.push('Некоректний елемент товару');
        break;
      }
      const id = sanitizeString(item.id || item.productId, 60);
      const quantity = validatePositiveInteger(item.quantity, 1, 50);
      if (!id || quantity === null) {
        errors.push('Некоректний товар або кількість у кошику');
        break;
      }
      sanitizedItems.push({ id, quantity });
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      customer_name,
      customer_phone,
      customer_email,
      delivery_city,
      delivery_address,
      delivery_method,
      payment_method,
      notes,
      items: sanitizedItems,
    },
  };
}
