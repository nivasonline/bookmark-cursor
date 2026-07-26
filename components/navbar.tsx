'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Bookmark, LayoutDashboard, Star, Archive, Plus, Search, Smartphone } from 'lucide-react';

interface NavbarProps {
  onOpenAddModal: () => void;
}

export function Navbar({ onOpenAddModal }: NavbarProps) {
  const pathname = usePathname();

  const navLinks = [
    { name: 'Home', href: '/', icon: LayoutDashboard },
    { name: 'Vault', href: '/bookmarks', icon: Bookmark },
  ];

  return (
    <>
      {/* Mobile App Top Header Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-gray-800/80 bg-gray-950/90 backdrop-blur-xl">
        <div className="px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Bookmark className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="font-bold text-sm text-white tracking-tight">Bookmark Vault</span>
              <span className="block text-[9px] text-indigo-400 font-semibold uppercase tracking-wider">Mobile App</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-md shadow-indigo-600/30 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Link</span>
          </button>
        </div>
      </header>

      {/* Mobile App Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 max-w-md mx-auto bg-gray-950/95 border-t border-gray-800/90 backdrop-blur-2xl px-6 py-2">
        <div className="flex items-center justify-around relative">
          <Link
            href="/"
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              pathname === '/' ? 'text-indigo-400 font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[10px]">Home</span>
          </Link>

          {/* Center Elevated Floating Add Button */}
          <button
            type="button"
            onClick={onOpenAddModal}
            className="-mt-5 w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-violet-500 text-white flex items-center justify-center shadow-xl shadow-indigo-600/40 hover:scale-105 active:scale-95 transition-transform border-4 border-[#090d16]"
            title="Add New Bookmark"
          >
            <Plus className="w-6 h-6 stroke-[3]" />
          </button>

          <Link
            href="/bookmarks"
            className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
              pathname === '/bookmarks' ? 'text-indigo-400 font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <Bookmark className="w-5 h-5" />
            <span className="text-[10px]">Vault</span>
          </Link>
        </div>
      </nav>
    </>
  );
}

