import AdminLayoutClient from '@/components/AdminLayoutClient';

export const metadata = {
  title: 'Адмін-панель — Магазин',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({ children }) {
  return <AdminLayoutClient>{children}</AdminLayoutClient>;
}
