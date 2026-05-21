import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Warp + Oz + Vercel Demo',
  description:
    'Launch and monitor Warp Oz cloud agent runs from a Vercel-hosted Next.js app.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
