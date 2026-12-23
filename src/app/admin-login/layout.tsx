import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Login | DELTACHEM',
  description: 'Restricted administration sign-in portal for DELTACHEM.',
  robots: { index: false, follow: false },
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
