'use client';

import { useState } from 'react';

export default function SourcingStudio() {
  const [query, setQuery] = useState('');

  const popularTags = [
    'Rick Owens Ramones',
    'Moncler x Alyx Jacket',
    'Chrome Hearts Zip',
    'Vetements Rammstein',
    'Balenciaga Defender',
    'Burberry Samuel',
    'Margiela Tabi',
  ];

  const handleSelectTag = (tag) => {
    setQuery(tag);
  };

  const telegramUrl = `https://t.me/clawsiestore?text=${encodeURIComponent(
    query.trim()
      ? `Привіт, CLAWSIE! Шукаю під замовлення річ: «${query.trim()}». Підкажіть ціну, розміри та наявність?`
      : `Привіт, CLAWSIE! Хочу замовити пошук рідкісної речі за фото. Підкажіть, як оформити?`
  )}`;

  return (
    <section
      id="sourcing-studio"
      style={{
        padding: 'clamp(60px, 8vw, 100px) 0',
        background: '#040404',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div className="container">
        <div
          style={{
            maxWidth: 960,
            margin: '0 auto',
            background: '#070709',
            border: '1.5px solid rgba(255, 255, 255, 0.25)',
            borderRadius: '24px',
            padding: 'clamp(28px, 5vw, 56px)',
            boxShadow: '0 20px 50px rgba(0, 0, 0, 0.9), 0 0 20px rgba(255, 255, 255, 0.08)',
            position: 'relative',
          }}
        >
          {/* Cyber Header Badge */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: '#FFFFFF',
                boxShadow: '0 0 10px #FFFFFF',
              }}
            />
            <span
              style={{
                fontFamily: 'monospace',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: '#FFFFFF',
              }}
            >
              // SOURCING CONCIERGE ✦ ПІДБІР ЗА ФОТО
            </span>
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(26px, 4vw, 42px)',
              fontWeight: 800,
              color: '#FFFFFF',
              lineHeight: 1.15,
              marginBottom: 16,
              letterSpacing: '-0.01em',
            }}
          >
            НЕ ЗНАЙШОВ ПОТРІБНУ РІЧ НА САЙТІ?
          </h2>

          <p
            style={{
              fontSize: 'clamp(14px, 1.8vw, 16px)',
              color: 'var(--text-2)',
              lineHeight: 1.6,
              marginBottom: 28,
              maxWidth: 720,
            }}
          >
            Маємо прямий доступ до закритих фабрик та каталогів рідкісного архівного стрітвіру. Напиши назву речі або надішли фото — знайдемо найкраще 1:1 виконання, підберемо розмір та надішлемо відео-звіт.
          </p>

          {/* Interactive Sourcing Form */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              marginBottom: 20,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: '1 1 320px', position: 'relative' }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Введіть бренд, модель або вставте посилання..."
                style={{
                  width: '100%',
                  padding: '16px 24px',
                  background: '#040404',
                  border: '1.5px solid rgba(255, 255, 255, 0.25)',
                  borderRadius: '100px',
                  color: '#FFFFFF',
                  fontSize: 14,
                  outline: 'none',
                  transition: 'border-color 0.2s ease',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.5)',
                }}
              />
            </div>

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
              style={{
                padding: '16px 32px',
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: '0.08em',
                flexShrink: 0,
              }}
            >
              <span>ЗНАЙТИ В TELEGRAM →</span>
            </a>
          </div>

          {/* Quick Tag Suggestions */}
          <div style={{ marginBottom: 36 }}>
            <span
              style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                display: 'block',
                marginBottom: 8,
              }}
            >
              Часті запити клієнтів:
            </span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {popularTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleSelectTag(tag)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '100px',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: query === tag ? '#FFFFFF' : 'rgba(255, 255, 255, 0.05)',
                    color: query === tag ? '#000000' : 'rgba(255, 255, 255, 0.8)',
                    border: '1px solid ' + (query === tag ? '#FFFFFF' : 'rgba(255, 255, 255, 0.15)'),
                    transition: 'all 0.2s ease',
                  }}
                >
                  + {tag}
                </button>
              ))}
            </div>
          </div>

          {/* 3 Micro Guarantees */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              paddingTop: 24,
              borderTop: '1px solid rgba(255, 255, 255, 0.12)',
            }}
          >
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: '#FFFFFF' }}>
                45 ХВИЛИН
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Середній час відповіді та пошуку фабрики за фото
              </div>
            </div>

            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: '#FFFFFF' }}>
                ВІДЕО-ЗВІТ
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Повний огляд швів, гравіювань та бірок перед відправкою
              </div>
            </div>

            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800, color: '#FFFFFF' }}>
                БЕЗПЕЧНА ОПЛАТА
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                Накладений платіж у відділенні або курʼєром
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
