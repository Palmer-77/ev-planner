import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

import { LanguageProvider } from '@/contexts/LanguageContext';

export const metadata: Metadata = {
  title: "EV Range & Trip Planner",
  description: "Calculate EV battery consumption and range for Thailand trips",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
