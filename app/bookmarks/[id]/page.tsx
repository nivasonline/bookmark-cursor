'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { BookmarkForm } from '@/components/bookmark-form';
import { BookmarkData } from '@/components/bookmark-card';
import { TagChip } from '@/components/tag-chip';
import { getDomain, getFaviconUrl, parseTags } from '@/lib/metadata';
import {
  ArrowLeft,
  ExternalLink,
  Star,
  Archive,
  Edit3,
  Trash2,
  Globe,
  FileText,
  Calendar,
  Loader2,
} from 'lucide-react';
import Link from 'next/link';

export default function BookmarkDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [bookmark, setBookmark] = useState<BookmarkData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/bookmarks/${id}`);
      const json = await res.json();
      if (json.success) {
        setBookmark(json.data);
      } else {
        setError(json.error || 'Bookmark not found');
      }
    } catch {
      setError('Failed to load bookmark');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleToggleFavorite = async () => {
    if (!bookmark) return;
    await fetch(`/api/bookmarks/${bookmark.id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'favorite' }),
    });
    fetchDetail();
  };

  const handleToggleArchive = async () => {
    if (!bookmark) return;
    await fetch(`/api/bookmarks/${bookmark.id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'archive' }),
    });
    fetchDetail();
  };

  const handleDelete = async () => {
    if (!bookmark) return;
    if (!confirm('Are you sure you want to delete this bookmark?')) return;
    await fetch(`/api/bookmarks/${bookmark.id}`, { method: 'DELETE' });
    router.push('/bookmarks');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#090d16] text-gray-100">
        <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
        </div>
      </div>
    );
  }

  if (error || !bookmark) {
    return (
      <div className="min-h-screen flex flex-col bg-[#090d16] text-gray-100">
        <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />
        <div className="flex-1 max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="text-xl font-bold text-white">Bookmark Not Found</h2>
          <p className="text-sm text-gray-400">{error || 'The requested bookmark does not exist.'}</p>
          <Link
            href="/bookmarks"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 rounded-xl"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Vault</span>
          </Link>
        </div>
      </div>
    );
  }

  const domain = getDomain(bookmark.url);
  const faviconUrl = getFaviconUrl(bookmark.url);
  const tagList = parseTags(bookmark.tags);
  const formattedDate = new Date(bookmark.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-gray-100">
      <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Back Link */}
        <Link
          href="/bookmarks"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Bookmarks</span>
        </Link>

        {/* Main Details Panel */}
        <div className="p-8 rounded-3xl bg-gray-900/90 border border-gray-800 shadow-2xl space-y-6">
          {/* Top Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                {faviconUrl ? (
                  <img src={faviconUrl} alt={domain} className="w-6 h-6 object-contain" />
                ) : (
                  <Globe className="w-6 h-6 text-indigo-400" />
                )}
              </div>
              <div>
                <span className="text-xs font-medium text-gray-400">{domain}</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-xs text-gray-500">Saved on {formattedDate}</span>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`p-2.5 rounded-xl border transition-all ${
                  bookmark.favorite
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-amber-400'
                }`}
              >
                <Star className={`w-4 h-4 ${bookmark.favorite ? 'fill-amber-400' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleToggleArchive}
                className={`p-2.5 rounded-xl border transition-all ${
                  bookmark.archived
                    ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                    : 'bg-gray-800 text-gray-400 border-gray-700 hover:text-indigo-400'
                }`}
              >
                <Archive className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="p-2.5 bg-gray-800 text-gray-300 hover:text-white border border-gray-700 rounded-xl transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="p-2.5 bg-red-950/40 text-red-400 hover:bg-red-900/60 border border-red-800/60 rounded-xl transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Title & URL */}
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
              {bookmark.title}
            </h1>

            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600/20 border border-indigo-500/30 rounded-xl text-xs font-bold text-indigo-300 hover:bg-indigo-600/30 transition-all group"
            >
              <span className="truncate max-w-md">{bookmark.url}</span>
              <ExternalLink className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </a>
          </div>

          {/* Notes */}
          {bookmark.notes && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
                Personal Notes
              </span>
              <div className="p-4 bg-gray-950 rounded-2xl border border-gray-800/80 text-sm text-gray-200 leading-relaxed flex items-start gap-3">
                <FileText className="w-4 h-4 text-indigo-400 mt-1 shrink-0" />
                <p className="whitespace-pre-wrap">{bookmark.notes}</p>
              </div>
            </div>
          )}

          {/* Tags */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block">
              Tags
            </span>
            <div className="flex flex-wrap gap-2">
              {tagList.length > 0 ? (
                tagList.map((tag) => <TagChip key={tag} name={tag} size="md" />)
              ) : (
                <span className="text-xs text-gray-600 italic">No tags assigned</span>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Edit Form Modal */}
      <BookmarkForm
        isOpen={isEditModalOpen || isAddModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setIsAddModalOpen(false);
        }}
        onSuccess={() => {
          fetchDetail();
        }}
        initialData={isEditModalOpen ? bookmark : null}
      />
    </div>
  );
}
