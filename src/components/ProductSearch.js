'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useState } from 'react';

export default function ProductSearch({ currentQuery = '' }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(currentQuery);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set('q', query.trim());
    } else {
      params.delete('q');
    }
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="product-search-form">
      <input
        type="text"
        placeholder="Пошук товарів 🔎"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="product-search-input"
        aria-label="Пошук товарів"
      />
      {query && (
        <button
          type="button"
          onClick={() => {
            setQuery('');
            const params = new URLSearchParams(searchParams.toString());
            params.delete('q');
            params.delete('page');
            router.push(`${pathname}?${params.toString()}`);
          }}
          className="product-search-clear"
          aria-label="Очистити пошук"
        >
          ✕
        </button>
      )}
      <button type="submit" style={{ display: 'none' }}>Шукати</button>
    </form>
  );
}
