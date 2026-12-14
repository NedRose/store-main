'use client';

import { useState } from 'react';

export default function CyberFAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      q: 'Чому речі CLAWSIE 1:1 не відрізнити від бутікових?',
      a: 'Ми замовляємо речі виключно з перевірених фабрик, які працюють за оригінальними лекалами та використовують автентичні матеріали: важку бавовну щільністю 400–600 gsm, фірмову металеву фурнітуру (Raccagni, Cobrax, YKK), правильне гравіювання та повний комплект навісних та внутрішніх бірок.',
    },
    {
      q: 'Як правильно підібрати розмір під зріст і вагу?',
      a: 'При оформленні замовлення або в Telegram просто вкажіть ваш зріст та вагу. Наш менеджер звірить параметри з реальними замірами виробу (довжина, ширина в грудях, довжина рукава), щоб посадка була саме такою, як ви очікуєте (oversized або regular fit).',
    },
    {
      q: 'Чим відрізняються розділи «На руках» та «Передзамовлення»?',
      a: 'У розділі «На руках» зібрані речі, які вже є в нас в наявності в Україні — їх відправляємо Новою Поштою за 1-3 дні. У розділі «Речі по передзамовленню» представлені ексклюзивні позиції, які доставляються під замовлення безпосередньо з фабрик — термін доставки становить 14 днів із обовʼязковою перевіркою якості 1:1 перед передачею вам.',
    },
    {
      q: 'Як працює доставка Новою Поштою та оплата?',
      a: 'Усі замовлення по Україні відправляються Новою Поштою протягом 1–3 днів. Доступна оплата при отриманні (накладений платіж після повного огляду товару у відділенні), а також оплата на картку або розрахунковий рахунок. Є опція міжнародної доставки (Worldwide Shipping).',
    },
    {
      q: 'Як замовити річ, якої немає в каталозі сайту?',
      a: 'Скористайтеся нашим сервісом «Sourcing Concierge»: надішліть фото або назву потрібної моделі в Telegram (@clawsiestore). Протягом 45 хвилин ми знайдемо фабрику, прорахуємо вартість та зорієнтуємо по термінах поставки.',
    },
    {
      q: 'Чи є обмін та гарантія якості?',
      a: 'Так. Ви маєте повне право оглянути посилку у відділенні Нової Пошти. Якщо розмір не підійшов, ми швидко обміняємо річ на інший розмір або повернемо кошти за умови збереження товарного вигляду та фірмових бірок.',
    },
  ];

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? -1 : idx);
  };

  return (
    <section
      id="faq"
      style={{
        padding: 'clamp(60px, 8vw, 100px) 0',
        background: '#050505',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div className="container" style={{ maxWidth: 840 }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
            }}
          >
            ЧАСТІ ПИТАННЯ // FAQ
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 4vw, 42px)',
              fontWeight: 800,
              color: '#FFFFFF',
              marginTop: 8,
              letterSpacing: '-0.01em',
            }}
          >
            ВСЕ, ЩО ВАРТО ЗНАТИ
          </h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                style={{
                  background: isOpen ? '#09090C' : '#060608',
                  border: isOpen
                    ? '1.5px solid rgba(255, 255, 255, 0.35)'
                    : '1px solid rgba(255, 255, 255, 0.12)',
                  borderRadius: '16px',
                  boxShadow: isOpen ? '0 8px 24px rgba(0,0,0,0.6)' : 'none',
                  transition: 'all 0.25s ease',
                  overflow: 'hidden',
                }}
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  style={{
                    width: '100%',
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    background: 'transparent',
                    border: 'none',
                    color: '#FFFFFF',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: 'clamp(14px, 1.8vw, 16px)',
                    fontWeight: 700,
                    letterSpacing: '0.01em',
                  }}
                  aria-expanded={isOpen}
                >
                  <span>{faq.q}</span>
                  <span
                    style={{
                      fontFamily: 'monospace',
                      fontSize: 18,
                      width: 24,
                      height: 24,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '50%',
                      background: isOpen ? '#FFFFFF' : 'rgba(255, 255, 255, 0.08)',
                      color: isOpen ? '#000000' : '#FFFFFF',
                      flexShrink: 0,
                      transition: 'transform 0.2s ease',
                      transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                    }}
                  >
                    +
                  </span>
                </button>

                {isOpen && (
                  <div
                    style={{
                      padding: '0 24px 22px',
                      color: 'var(--text-2)',
                      fontSize: 14,
                      lineHeight: 1.7,
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                      paddingTop: 16,
                    }}
                  >
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
