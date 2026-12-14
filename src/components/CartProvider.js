'use client';

import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('shop_cart');
      if (saved) {
        setItems(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Failed to load cart:', e);
    }
    setIsLoaded(true);
  }, []);

  // Save cart to localStorage on change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('shop_cart', JSON.stringify(items));
    }
  }, [items, isLoaded]);

  const addItem = useCallback((product, quantity = 1, selectedSize = null) => {
    setItems(prev => {
      const size = selectedSize || (product.sizes && product.sizes.length > 0 ? product.sizes[0] : null);
      const cartItemId = size ? `${product.id}-${size}` : `${product.id}`;
      const existing = prev.find(item => item.cartItemId === cartItemId || (item.id === product.id && item.selectedSize === size));

      if (existing) {
        return prev.map(item =>
          (item.cartItemId === cartItemId || (item.id === product.id && item.selectedSize === size))
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }

      return [...prev, {
        id: product.id,
        cartItemId,
        name: product.name,
        slug: product.slug,
        price: product.price,
        sku: product.sku,
        image: product.images?.[0] || product.image || null,
        quantity,
        stock: product.stock,
        selectedSize: size,
      }];
    });
  }, []);

  const removeItem = useCallback((identifier) => {
    setItems(prev => prev.filter(item => item.cartItemId !== identifier && item.id !== identifier));
  }, []);

  const updateQuantity = useCallback((identifier, quantity) => {
    if (quantity <= 0) {
      setItems(prev => prev.filter(item => item.cartItemId !== identifier && item.id !== identifier));
      return;
    }
    setItems(prev =>
      prev.map(item =>
        (item.cartItemId === identifier || item.id === identifier) ? { ...item, quantity } : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{
      items,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      totalItems,
      totalPrice,
      isLoaded,
    }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
