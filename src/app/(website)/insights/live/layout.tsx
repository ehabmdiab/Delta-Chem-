import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Live Article View | DELTACHEM',
  description: 'Dynamic insights article view for DELTACHEM.',
  robots: { index: false, follow: false },
};

export default function LiveInsightLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
