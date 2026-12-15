import type { Metadata } from 'next';
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import '@/index.css';
import { QuikBiteProvider } from '@/store/QuikBiteContext';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-jetbrains-mono',
});

export const metadata: Metadata = {
  title: 'QuikBite OS — Fast counter to kitchen. Zero chaos.',
  description:
    'Modern Cafe & Restaurant Management OS with Counter POS, Live KDS, GPS QR Ordering, Auto-Inventory, and AI Cafe Copilot BREWIE.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-sans bg-[#F7F4EF] text-[#1C1613] antialiased selection:bg-[#C86D3B]/20 selection:text-[#1C1613]">
        <QuikBiteProvider>
          {children}
        </QuikBiteProvider>
      </body>
    </html>
  );
}
