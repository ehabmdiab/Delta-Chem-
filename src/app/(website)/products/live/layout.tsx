import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Live Product View | DELTACHEM',
  description: 'Dynamic catalog view for DELTACHEM raw materials.',
  robots: { index: false, follow: false },
};

export default function LiveProductLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
