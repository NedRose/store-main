import Link from 'next/link';
import Image from 'next/image';
import { getProducts } from '@/lib/products-store';
import { getCategories } from '@/lib/categories-store';
import CatalogExplorer from '@/components/CatalogExplorer';
import SourcingStudio from '@/components/SourcingStudio';
import CyberFAQ from '@/components/CyberFAQ';
import StarIcon from '@/components/StarIcon';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const categories = getCategories();
  const allProducts = getProducts();

  // Category cover mapping with authentic product photos
  const categoryCovers = {
    'outerwear': '/categories/cat-outerwear.jpg',
    'knitwear': '/categories/cat-knitwear.jpg',
    'shorts': '/categories/cat-shorts.jpg',
    't-shirts': '/categories/cat-t-shirts.jpg',
    'accessories': '/categories/cat-accessories.jpg',
  };

  const marqueeBrands = [
    'BURBERRY SAMUEL',
    'MONCLER X ALYX',
    'VETEMENTS',
    'MAISON MARGIELA',
    'CHROME HEARTS',
    'BALENCIAGA',
    'RICK OWENS',
    'SAINT LAURENT',
    'VALENTINO',
    'ENFANTS RICHES DÉPRIMÉS',
    'GIVENCHY',
    'ADIDAS ARCHIVE',
  ];

  return (
    <main style={{ overflow: 'hidden', background: '#050505' }}>
      {/* ═══════════════ HERO SECTION 2026 ═══════════════ */}
      <section
        style={{
          position: 'relative',
          minHeight: '94vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'clamp(120px, 15vh, 165px) 0 clamp(60px, 8vh, 85px)',
          background: '#050505',
          overflow: 'hidden',
        }}
      >
        {/* Darkened Abandoned Warehouse Streetwear Model Background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            backgroundImage: `linear-gradient(180deg, rgba(5,5,5,0.72) 0%, rgba(5,5,5,0.46) 32%, rgba(5,5,5,0.85) 75%, #050505 100%), radial-gradient(circle at 50% 36%, rgba(5,5,5,0.08) 0%, rgba(5,5,5,0.82) 78%, #050505 100%), url('/brand/hero-abandoned-streetwear.jpg')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 26%',
            backgroundRepeat: 'no-repeat',
            opacity: 0.95,
            filter: 'contrast(1.12) brightness(0.72)',
          }}
        />

        {/* Ambient Dark Marble Texture Veins */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            backgroundImage: "url('/brand/marble-veins.svg')",
            backgroundRepeat: 'repeat',
            backgroundSize: '420px',
            opacity: 0.08,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />

        {/* Smooth Floor Fade to Black */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '140px',
            zIndex: 2,
            background: 'linear-gradient(to top, #050505 0%, rgba(5,5,5,0.6) 50%, transparent 100%)',
          }}
        />

        {/* Hero Content Container */}
        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 3,
            textAlign: 'center',
            maxWidth: 1060,
            margin: '0 auto',
          }}
        >
          {/* 3D Liquid Chrome Balloon Single-Line Transparent Centerpiece (Enlarged) */}
          <div
            className="hero-chrome-brand-wrap"
            style={{
              position: 'relative',
              display: 'inline-flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px',
              maxWidth: '100%',
            }}
          >
            <div
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '8px 0',
              }}
            >
              {/* Soft radial chrome halo glow behind the metallic text */}
              <div
                style={{
                  position: 'absolute',
                  inset: '-15% -10%',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse at center, rgba(255,255,255,0.25) 0%, rgba(200,200,220,0.06) 50%, transparent 75%)',
                  filter: 'blur(35px)',
                  pointerEvents: 'none',
                  zIndex: 1,
                }}
              />
              <img
                src="/brand/clawsie-chrome-single-line.png"
                alt="CLAWSIE STORE Liquid Chrome Metallic Typography"
                style={{
                  width: 'clamp(340px, 58vw, 760px)',
                  height: 'auto',
                  display: 'block',
                  position: 'relative',
                  zIndex: 2,
                  filter:
                    'drop-shadow(0 0 22px rgba(255,255,255,0.48)) drop-shadow(0 10px 30px rgba(0,0,0,0.92))',
                  animation: 'chromeFloat 6s ease-in-out infinite',
                }}
              />
            </div>
          </div>

          {/* Main Editorial Title (in Ukrainian) */}
          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 4.6vw, 54px)',
              fontWeight: 800,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
              color: '#FFFFFF',
              textTransform: 'uppercase',
              marginBottom: 16,
              textShadow: '0 4px 30px rgba(0,0,0,0.9)',
            }}
          >
            ЕКСКЛЮЗИВНИЙ АРХІВ <br />
            <span
              style={{
                background: 'linear-gradient(180deg, #FFFFFF 0%, #C4C4CC 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                fontWeight: 800,
                letterSpacing: '0.02em',
                filter: 'drop-shadow(0 0 18px rgba(255,255,255,0.25))',
              }}
            >
              & СТРІТВІР КУЛЬТУРА
            </span>
          </h1>

          {/* Shortened punchy subtitle */}
          <p
            style={{
              fontSize: 'clamp(14px, 1.4vw, 16px)',
              lineHeight: 1.6,
              color: 'var(--text-2)',
              marginBottom: 32,
              maxWidth: 620,
              margin: '0 auto 32px',
            }}
          >
            Архівні речі та стрітвір 1:1 в Україні. Швидка відправка або персональний пошук за фото.
          </p>

          {/* CTAs */}
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <a
              href="#catalog-explorer"
              className="btn btn--primary"
              style={{ padding: '16px 36px', fontSize: 13, letterSpacing: '0.04em' }}
            >
              <span>ВЕСЬ КАТАЛОГ ДРОПУ ↓</span>
            </a>
            <a
              href="#sourcing-studio"
              className="btn btn--ghost"
              style={{ padding: '16px 28px', fontSize: 13, letterSpacing: '0.04em' }}
            >
              <span>ПОШУК ЗА ФОТО ✦</span>
            </a>
            <a
              href="https://t.me/clawsiestore"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost"
              style={{ padding: '16px 24px', fontSize: 13, letterSpacing: '0.04em' }}
            >
              <span>TELEGRAM МЕНЕДЖЕР</span>
            </a>
          </div>

          {/* Elegant Luxury Minimalist Assurance Strip (Replaces clunky cards) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'clamp(16px, 3.5vw, 36px)',
              flexWrap: 'wrap',
              marginTop: 48,
              paddingTop: 24,
              borderTop: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
              <span style={{ color: '#FFFFFF', fontSize: 13, textShadow: '0 0 8px rgba(255,255,255,0.7)' }}>✦</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.9)',
                }}
              >
                100% 1:1 Автентичні лекала
              </span>
            </div>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>•</span>
            <Link
              href="/shop?type=on_hand"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                textDecoration: 'none',
                color: 'rgba(255,255,255,0.9)',
                transition: 'opacity 0.2s ease',
              }}
            >
              <span style={{ color: '#FFFFFF', fontSize: 13, textShadow: '0 0 8px rgba(255,255,255,0.7)' }}>✦</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'inherit',
                }}
              >
                На руках в Україні (1–3 дні)
              </span>
            </Link>
            <span style={{ color: 'rgba(255,255,255,0.25)' }}>•</span>
            <Link
              href="/shop?type=pre_order"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                textDecoration: 'none',
                color: 'rgba(255,255,255,0.9)',
                transition: 'opacity 0.2s ease',
              }}
            >
              <span style={{ color: '#FFFFFF', fontSize: 13, textShadow: '0 0 8px rgba(255,255,255,0.7)' }}>✦</span>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'inherit',
                }}
              >
                Передзамовлення (14 днів)
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════ ANGLED LUXURY RUNWAY MARQUEE (CRISS-CROSS) ═══════════════ */}
      <section className="angled-marquee-section">
        <div className="angled-marquee-cross-wrap">
          {/* Ambient subtle marble light reflection */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.06) 0%, transparent 80%)',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          />

          {/* Ribbon 1: Slanted -2.2deg scrolling left */}
          <div className="angled-marquee-strip-1">
            <div className="cyber-marquee-wrap">
              <div className="cyber-marquee-track">
                {[...marqueeBrands, ...marqueeBrands].map((brand, idx) => (
                  <span
                    key={`m1-${idx}`}
                    className="marquee-brand-item"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 32,
                      marginRight: 32,
                      fontSize: 'clamp(12px, 1.25vw, 15px)',
                      fontWeight: 700,
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: '#FFFFFF',
                    }}
                  >
                    <span className="brand-gradient-text">{brand}</span>
                    <span
                      style={{
                        color: '#FFFFFF',
                        fontSize: 14,
                        textShadow: '0 0 10px #FFFFFF, 0 0 20px rgba(255,255,255,0.7)',
                        display: 'inline-block',
                      }}
                    >
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Ribbon 2: Slanted +2.2deg crossing over scrolling reverse right */}
          <div className="angled-marquee-strip-2">
            <div className="cyber-marquee-wrap">
              <div className="cyber-marquee-track cyber-marquee-track--reverse">
                {[...marqueeBrands, ...marqueeBrands].map((brand, idx) => (
                  <span
                    key={`m2-${idx}`}
                    className="marquee-brand-item"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 32,
                      marginRight: 32,
                      fontSize: 'clamp(12px, 1.25vw, 15px)',
                      fontWeight: 700,
                      letterSpacing: '0.22em',
                      textTransform: 'uppercase',
                      color: '#FFFFFF',
                    }}
                  >
                    <span className="brand-gradient-text">{brand}</span>
                    <span
                      style={{
                        color: '#FFFFFF',
                        fontSize: 14,
                        textShadow: '0 0 10px #FFFFFF, 0 0 20px rgba(255,255,255,0.7)',
                        display: 'inline-block',
                      }}
                    >
                      ✦
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ CATEGORIES TILES ═══════════════ */}
      <section
        id="categories"
        style={{
          padding: 'clamp(60px, 8vw, 90px) 0',
          background: '#050505',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              marginBottom: 36,
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                РОЗДІЛИ МАГАЗИНУ
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(26px, 4vw, 42px)',
                  fontWeight: 800,
                  marginTop: 6,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                }}
              >
                КАТЕГОРІЇ ОДЯГУ
              </h2>
            </div>
            <Link href="/shop" className="btn btn--ghost" style={{ padding: '12px 24px', fontSize: 13, borderRadius: 100 }}>
              <span>ВЕСЬ АСОРТИМЕНТ →</span>
            </Link>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 18,
            }}
          >
            {categories.map((cat) => {
              const coverImg = categoryCovers[cat.slug] || '/products/moncler-alyx-1.jpg';
              return (
                <Link
                  key={cat.id || cat.slug}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  style={{
                    position: 'relative',
                    aspectRatio: '3/4',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '22px 18px',
                    textDecoration: 'none',
                    border: '1.5px solid rgba(255,255,255,0.18)',
                    background: '#050505',
                    boxShadow: '0 8px 30px rgba(0,0,0,0.6)',
                    transition: 'all 0.35s ease',
                  }}
                  className="category-card"
                >
                  <Image
                    src={coverImg}
                    alt={cat.name}
                    fill
                    loading="eager"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    style={{ objectFit: 'cover', transition: 'transform 0.6s ease' }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to top, rgba(5,5,5,0.95) 0%, rgba(5,5,5,0.4) 50%, rgba(5,5,5,0.1) 100%)',
                    }}
                  />
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        color: '#FFFFFF',
                        textShadow: '0 0 8px rgba(255,255,255,0.6)',
                        textTransform: 'uppercase',
                        background: 'rgba(5, 5, 5, 0.75)',
                        padding: '4px 10px',
                        borderRadius: 100,
                        border: '1px solid rgba(255, 255, 255, 0.25)',
                        display: 'inline-block',
                        marginBottom: 4,
                      }}
                    >
                      CLAWSIE DROP
                    </span>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 19,
                        fontWeight: 800,
                        color: '#FFFFFF',
                        marginTop: 4,
                        marginBottom: 4,
                      }}
                    >
                      {cat.name}
                    </h3>
                    <span style={{ fontSize: 12, color: 'var(--text-2)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      Переглянути товари →
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════ INTERACTIVE CATALOG EXPLORER 2026 ═══════════════ */}
      <CatalogExplorer products={allProducts} categories={categories} />

      {/* ═══════════════ INTERACTIVE SOURCING STUDIO ═══════════════ */}
      <SourcingStudio />

      {/* ═══════════════ EDITORIAL BRAND STORY ═══════════════ */}
      <section
        id="about"
        style={{
          padding: 'clamp(70px, 9vw, 110px) 0',
          background: '#050505',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
              gap: 'clamp(36px, 6vw, 80px)',
              alignItems: 'center',
            }}
          >
            {/* Visual Editorial Image */}
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  position: 'relative',
                  aspectRatio: '4/5',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  border: '1.5px solid rgba(255,255,255,0.85)',
                  boxShadow: '0 0 25px rgba(255,255,255,0.25)',
                }}
              >
                <Image
                  src="/brand/about-editorial.jpg"
                  alt="CLAWSIE Philosophy"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                  style={{ objectFit: 'cover' }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(to top, rgba(5,5,5,0.85) 0%, transparent 60%)',
                  }}
                />
              </div>

              {/* Floating Badge */}
              <div
                style={{
                  position: 'absolute',
                  bottom: 24,
                  left: 24,
                  right: 24,
                  padding: '18px 24px',
                  borderRadius: '16px',
                  background: 'rgba(5, 5, 5, 0.94)',
                  backdropFilter: 'blur(16px)',
                  border: '1.5px solid rgba(255,255,255,0.5)',
                  boxShadow: '0 0 16px rgba(255,255,255,0.2)',
                }}
              >
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: '0.04em',
                    color: '#FFFFFF',
                    textShadow: '0 0 6px #FFFFFF',
                    textTransform: 'uppercase',
                  }}
                >
                  CLAWSIE IDENTITY
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 18,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    marginTop: 4,
                  }}
                >
                  ARCHIVE & STREETWEAR CULTURE
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 4 }}>
                  Кожна річ перевіряється на відповідність оригінальним лекалам, матеріалам та фурнітурі.
                </div>
              </div>
            </div>

            {/* Philosophy Text */}
            <div>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  color: 'var(--text-muted)',
                }}
              >
                ФІЛОСОФІЯ ТА СТИЛЬ
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(28px, 4vw, 44px)',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.01em',
                  color: '#FFFFFF',
                  margin: '12px 0 24px',
                }}
              >
                CLAWSIE — БІЛЬШЕ, НІЖ ПРОСТО ОДЯГ
              </h2>

              <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--text-2)', marginBottom: 20 }}>
                Ми створили CLAWSIE для поціновувачів естетики сучасного стрітвіру, андеграунду та архівних силуетів. Ми відбираємо культові релізи, відомі колаборації та культові предмети гардеробу найвищого ґатунку 1:1.
              </p>

              <div
                style={{
                  padding: '22px 24px',
                  borderRadius: '16px',
                  background: 'rgba(5,5,5,0.85)',
                  border: '1.5px solid rgba(255,255,255,0.2)',
                  marginBottom: 32,
                }}
              >
                <h3
                  style={{
                    fontSize: 14,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    letterSpacing: '0.04em',
                    marginBottom: 8,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <span>🔍</span>
                  <span>ПЕРСОНАЛЬНИЙ БАЙЇНГ «ЗНАЙДЕМ ВСЕ»:</span>
                </h3>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6, margin: 0 }}>
                  Шукаєш конкретну пару кросівок, рідкісний світер чи куртку, якої немає в каталозі? Напиши нам в Direct або Telegram — знайдемо потрібну модель та розмір за 45 хвилин.
                </p>
              </div>

              <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                <a
                  href="https://t.me/clawsiestore"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--primary"
                  style={{ padding: '16px 32px' }}
                >
                  <span>НАПИСАТИ В TELEGRAM →</span>
                </a>
                <a
                  href="https://www.instagram.com/clawsie.store/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--ghost"
                  style={{ padding: '16px 28px' }}
                >
                  <span>INSTAGRAM ПРОФІЛЬ</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ COMMUNITY FITS & REVIEWS ═══════════════ */}
      <section
        id="reviews"
        style={{
          padding: 'clamp(60px, 8vw, 100px) 0',
          background: '#050505',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: 700, margin: '0 auto 48px' }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                color: 'var(--text-muted)',
              }}
            >
              РЕАЛЬНІ ПОКУПЦІ
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(28px, 4vw, 42px)',
                fontWeight: 800,
                color: '#FFFFFF',
                marginTop: 8,
                marginBottom: 16,
              }}
            >
              COMMUNITY FITS & ВІДГУКИ
            </h2>
            <p style={{ fontSize: 15, color: 'var(--text-2)', lineHeight: 1.6 }}>
              Живі посадки, фотозвіти та відгуки наших клієнтів з офіційного Instagram{' '}
              <a
                href="https://www.instagram.com/clawsie.store/"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#FFFFFF', textDecoration: 'underline' }}
              >
                @clawsie.store
              </a>
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 22,
            }}
          >
            {/* Review 1 */}
            <div
              style={{
                background: '#060608',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1.5px solid rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/5', background: '#050505' }}>
                <Image
                  src="/reviews/fit-review-1.jpg"
                  alt="CLAWSIE Fit Review"
                  fill
                  loading="eager"
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5, margin: '0 0 12px' }}>
                  «Кофта просто космос! Матеріал дуже щільний, бірки один в один. Дякую команді CLAWSIE за швидку доставку!»
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>@vova_street</span>
                  <span style={{ color: '#FFFFFF', textShadow: '0 0 8px rgba(255,255,255,0.9)', fontSize: 14 }}>★★★★★</span>
                </div>
              </div>
            </div>

            {/* Review 2 */}
            <div
              style={{
                background: '#060608',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1.5px solid rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/5', background: '#050505' }}>
                <Image
                  src="/reviews/fit-review-2.jpg"
                  alt="CLAWSIE Delivery Review"
                  fill
                  loading="eager"
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5, margin: '0 0 12px' }}>
                  «Забрав на Новій Пошті за 1 день. Посадка ідеальна оверсайз, фурнітура важка металева. Замовляю вже вдруге!»
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>@max_archive</span>
                  <span style={{ color: '#FFFFFF', textShadow: '0 0 8px rgba(255,255,255,0.9)', fontSize: 14 }}>★★★★★</span>
                </div>
              </div>
            </div>

            {/* Review 3 */}
            <div
              style={{
                background: '#060608',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1.5px solid rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/5', background: '#050505' }}>
                <Image
                  src="/reviews/chat-review-1.jpg"
                  alt="CLAWSIE Chrome Hearts Review"
                  fill
                  loading="eager"
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5, margin: '0 0 12px' }}>
                  «Шорти та худі топ, гравіювання та принти бездоганні. Менеджер підібрав розмір ідеально під мій зріст.»
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>@artem_k</span>
                  <span style={{ color: '#FFFFFF', textShadow: '0 0 8px rgba(255,255,255,0.9)', fontSize: 14 }}>★★★★★</span>
                </div>
              </div>
            </div>

            {/* Review 4 */}
            <div
              style={{
                background: '#060608',
                borderRadius: '18px',
                overflow: 'hidden',
                border: '1.5px solid rgba(255,255,255,0.14)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div style={{ position: 'relative', aspectRatio: '4/5', background: '#050505' }}>
                <Image
                  src="/reviews/chat-review-2.jpg"
                  alt="CLAWSIE Sourcing Review"
                  fill
                  loading="eager"
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 25vw"
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <p style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.5, margin: '0 0 12px' }}>
                  «Знайшли мені рідкісну модель куртки за 2 дні через Telegram. Рівень сервісу та якість просто на висоті!»
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)' }}>@daria_m</span>
                  <span style={{ color: '#FFFFFF', textShadow: '0 0 8px rgba(255,255,255,0.9)', fontSize: 14 }}>★★★★★</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ INTERACTIVE CYBER FAQ ACCORDION ═══════════════ */}
      <CyberFAQ />

      {/* ═══════════════ EDITORIAL BRAND PILLARS ═══════════════ */}
      <section
        style={{
          padding: 'clamp(60px, 8vw, 100px) 0',
          background: 'linear-gradient(180deg, #050505 0%, #08080a 50%, #050505 100%)',
          borderTop: '1px solid rgba(255,255,255,0.08)',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          position: 'relative',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: 44,
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div>
              <span
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  textTransform: 'uppercase',
                  color: 'rgba(255,255,255,0.5)',
                  display: 'block',
                  marginBottom: 8,
                }}
              >
                // STANDARD OF SERVICE
              </span>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(24px, 3.5vw, 38px)',
                  fontWeight: 800,
                  color: '#FFFFFF',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.01em',
                  margin: 0,
                }}
              >
                STANDARDS & ARCHIVE ASSURANCE
              </h2>
            </div>
            <span
              style={{
                fontSize: 12,
                color: 'var(--text-muted)',
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              KYIV ARCHIVE DROP 2026.01
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 'clamp(24px, 3.5vw, 40px)',
            }}
          >
            <div style={{ position: 'relative' }}>
              <div
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  color: 'rgba(255,255,255,0.4)',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>01</span>
                <span style={{ color: '#FFFFFF', textShadow: '0 0 6px #FFFFFF' }}>✦</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 10,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                ТОП ЯКІСТЬ 1:1
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                Повна відповідність оригінальним лекалам, матеріалам, фурнітурі та бірочним номерам.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <div
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  color: 'rgba(255,255,255,0.4)',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>02</span>
                <span style={{ color: '#FFFFFF', textShadow: '0 0 6px #FFFFFF' }}>✦</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 10,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                НАЯВНІСТЬ В УКРАЇНІ
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                Швидка відправка за 1–3 дні Новою Поштою по всій Україні або курʼєром. Є міжнародна доставка.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <div
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  color: 'rgba(255,255,255,0.4)',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>03</span>
                <span style={{ color: '#FFFFFF', textShadow: '0 0 6px #FFFFFF' }}>✦</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 10,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                ЗНАЙДЕМ БУДЬ-ЯКУ РІЧ
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                Персональний байїнг: надішліть нам фото потрібної пари або одягу в Telegram чи Direct.
              </p>
            </div>

            <div style={{ position: 'relative' }}>
              <div
                style={{
                  fontFamily: "'Syncopate', sans-serif",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: '0.15em',
                  color: 'rgba(255,255,255,0.4)',
                  marginBottom: 16,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <span>04</span>
                <span style={{ color: '#FFFFFF', textShadow: '0 0 6px #FFFFFF' }}>✦</span>
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 16,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  marginBottom: 10,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                КОНСУЛЬТАЦІЯ ТА ВИМІРИ
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.65, margin: 0 }}>
                Індивідуальний підбір розміру за параметрами зросту та ваги перед кожною відправкою.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════ FINAL CALL TO ACTION ═══════════════ */}
      <section
        style={{
          position: 'relative',
          padding: 'clamp(70px, 9vw, 110px) 0',
          background: '#040404',
          textAlign: 'center',
          borderTop: '1px solid rgba(255,255,255,0.12)',
        }}
      >
        <div className="container" style={{ maxWidth: 720 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 56,
              height: 56,
              borderRadius: '50%',
              margin: '0 auto 20px',
              border: '1.5px solid rgba(255,255,255,0.85)',
              boxShadow: '0 0 20px rgba(255,255,255,0.5)',
              background: '#050505',
            }}
          >
            <StarIcon size={32} />
          </div>

          <h2
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(28px, 4.5vw, 48px)',
              fontWeight: 800,
              lineHeight: 1.15,
              marginBottom: 16,
              color: '#FFFFFF',
              letterSpacing: '-0.01em',
            }}
          >
            ГОТОВИЙ ОНОВИТИ СВІЙ ГАРДЕРОБ?
          </h2>

          <p
            style={{
              fontSize: 'clamp(15px, 1.8vw, 18px)',
              color: 'var(--text-2)',
              lineHeight: 1.6,
              marginBottom: 36,
              maxWidth: 580,
              margin: '0 auto 36px',
            }}
          >
            Обирай ексклюзивні речі з актуального каталогу або замовляй пошук потрібної моделі через Direct.
          </p>

          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              href="/shop"
              prefetch={true}
              className="btn btn--primary"
              style={{ padding: '18px 36px', fontSize: 13, letterSpacing: '0.02em' }}
            >
              <span>ПЕРЕЙТИ В КАТАЛОГ ТОВАРІВ →</span>
            </Link>
            <a
              href="https://t.me/clawsiestore"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost"
              style={{ padding: '18px 32px', fontSize: 13, letterSpacing: '0.02em' }}
            >
              <span>TELEGRAM МЕНЕДЖЕР</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
