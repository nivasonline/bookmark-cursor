import Link from 'next/link';
import { Bookmark, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-full flex flex-col items-center justify-center p-6 text-center space-y-4 bg-[#090d16] text-gray-100">
      <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 text-indigo-400 flex items-center justify-center">
        <Bookmark className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <h2 className="text-base font-bold text-white">404 - Page Not Found</h2>
        <p className="text-xs text-gray-400 max-w-xs mx-auto">
          The requested bookmark page or route could not be found.
        </p>
      </div>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all shadow-md"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Return to Home</span>
      </Link>
    </div>
  );
}
