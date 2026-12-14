import './globals.css';
import { headers } from 'next/headers';
import { CartProvider } from '@/components/CartProvider';
import { ToastProvider } from '@/components/Toast';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import MobileBottomDock from '@/components/MobileBottomDock';
import { getBaseUrl } from '@/lib/site-url';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { GoogleAnalytics } from '@next/third-parties/google';

const siteUrl = getBaseUrl();

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#050505',
};

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'CLAWSIE — Exclusive Archive & Streetwear Store',
    template: '%s | CLAWSIE',
  },
  description:
    'CLAWSIE STORE — ексклюзивний стрітвір, архівний та дизайнерський одяг. Vetements, Maison Margiela, Moncler Alyx, Chrome Hearts. Доставка по Україні та Worldwide.',
  keywords: [
    'clawsie',
    'clawsie store',
    'streetwear ukraine',
    'архівний одяг',
    'купити vetements',
    'купити chrome hearts',
    'moncler alyx',
    'брендовий одяг україна',
    'designer archive',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'CLAWSIE — Exclusive Archive & Streetwear Store',
    description:
      'CLAWSIE STORE — ексклюзивний стрітвір, архівний та дизайнерський одяг. Доставка по Україні та Worldwide.',
    url: '/',
    siteName: 'CLAWSIE STORE',
    locale: 'uk_UA',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const nonce = headersList.get('x-nonce') || undefined;

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    url: siteUrl,
    name: 'CLAWSIE STORE',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <html lang="uk">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body>
        <CartProvider>
          <ToastProvider>
            <Header />
            {children}
            <Footer />
            <MobileBottomDock />
          </ToastProvider>
        </CartProvider>
        <Analytics />
        <SpeedInsights />
        {process.env.NEXT_PUBLIC_GA_ID && <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_ID} />}
      </body>
    </html>
  );
}
