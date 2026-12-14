'use client';

import { createContext, useContext, useState, useCallback } from 'react';
import Link from 'next/link';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'default', action = null) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, action }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3800);
  }, []);

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        style={{
          position: 'fixed',
          bottom: 24,
          right: 24,
          zIndex: 10000,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 'calc(100vw - 32px)',
          pointerEvents: 'none',
        }}
      >
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`cyber-toast cyber-toast--${toast.type}`}
            style={{ pointerEvents: 'auto' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  background: toast.type === 'success' ? '#FFFFFF' : 'rgba(255,255,255,0.1)',
                  color: toast.type === 'success' ? '#000000' : '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 900,
                  flexShrink: 0,
                  boxShadow: toast.type === 'success' ? '0 0 10px rgba(255,255,255,0.7)' : 'none',
                }}
              >
                {toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : '✦'}
              </span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#FFFFFF', lineHeight: 1.4 }}>
                {toast.message}
              </span>
            </div>
            {toast.action && (
              <Link
                href={toast.action.href}
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  textDecoration: 'underline',
                  marginLeft: 8,
                  whiteSpace: 'nowrap',
                }}
              >
                {toast.action.label}
              </Link>
            )}
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'rgba(255,255,255,0.6)',
                cursor: 'pointer',
                fontSize: 18,
                padding: '0 4px',
                marginLeft: 6,
                lineHeight: 1,
              }}
              aria-label="Закрити"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within ToastProvider');
  return context;
}
