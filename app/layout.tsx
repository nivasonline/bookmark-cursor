import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bookmark Vault - Personal Link Manager',
  description: 'Save links, tag them, find them later, and open them quickly.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#090d16] text-gray-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
