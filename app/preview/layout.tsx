import type { Metadata } from 'next';
import type { ReactNode } from 'react';

export const metadata: Metadata = { title: 'Design previews', robots: { index: false, follow: false } };

export default function PreviewLayout({ children }: { children: ReactNode }) {
  return <div data-preview data-theme="light">{children}</div>;
}
