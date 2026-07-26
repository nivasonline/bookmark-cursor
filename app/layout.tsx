import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bookmark Vault - Mobile App',
  description: 'Save links, tag them, find them later, and open them quickly.',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};


export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#030712] text-gray-100 antialiased selection:bg-indigo-500/30 selection:text-indigo-200 min-h-screen flex justify-center items-start sm:py-6">
        {/* Mobile Device Frame Container */}
        <div className="w-full max-w-md min-h-screen sm:min-h-[844px] sm:h-[844px] bg-[#090d16] border border-gray-800/80 sm:rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.8)] relative flex flex-col overflow-hidden">
          
          {/* Subtle Mobile Top Notch / Island Indicator */}
          <div className="hidden sm:flex items-center justify-between px-6 pt-3 pb-1 bg-gray-950 text-gray-400 text-[10px] font-mono border-b border-gray-900 select-none">
            <span>9:41</span>
            <div className="w-20 h-4 bg-black rounded-full border border-gray-800/80 flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-gray-900 rounded-full border border-gray-700" />
            </div>
            <div className="flex items-center gap-1">
              <span>5G</span>
              <div className="w-3.5 h-2 border border-gray-400 rounded-sm p-0.5 flex items-center">
                <div className="w-full h-full bg-gray-400" />
              </div>
            </div>
          </div>

          {/* Main App Content Viewport */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden scrollbar-none pb-20">
            {children}
          </div>
        </div>
      </body>
    </html>
  );
}

