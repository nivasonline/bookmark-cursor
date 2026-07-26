'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/navbar';
import { SearchBar } from '@/components/search-bar';
import { BookmarkCard, BookmarkData } from '@/components/bookmark-card';
import { BookmarkForm } from '@/components/bookmark-form';
import { TagChip } from '@/components/tag-chip';
import { Bookmark, Star, Archive, Tag, Sparkles, Plus, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function DashboardPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | undefined>();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<BookmarkData | null>(null);

  const fetchBookmarks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (selectedTag) params.set('tag', selectedTag);

      const res = await fetch(`/api/bookmarks?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setBookmarks(json.data);
      }
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedTag]);

  useEffect(() => {
    fetchBookmarks();
  }, [fetchBookmarks]);

  const handleToggleFavorite = async (id: string) => {
    await fetch(`/api/bookmarks/${id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'favorite' }),
    });
    fetchBookmarks();
  };

  const handleToggleArchive = async (id: string) => {
    await fetch(`/api/bookmarks/${id}/toggle`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'archive' }),
    });
    fetchBookmarks();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/bookmarks/${id}`, {
      method: 'DELETE',
    });
    fetchBookmarks();
  };

  // Compute Statistics
  const totalCount = bookmarks.length;
  const favoriteCount = bookmarks.filter((b) => b.favorite).length;
  const archivedCount = bookmarks.filter((b) => b.archived).length;

  // Extract unique tag list
  const allTags = Array.from(
    new Set(
      bookmarks
        .flatMap((b) => (b.tags ? b.tags.split(',') : []))
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean)
    )
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#090d16] text-gray-100">
      <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Banner / Hero */}
        <div className="relative overflow-hidden p-8 rounded-3xl bg-gradient-to-r from-indigo-950/60 via-purple-950/40 to-gray-900/80 border border-indigo-500/20 shadow-2xl">
          <div className="absolute right-0 top-0 translate-x-8 -translate-y-8 w-64 h-64 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Bookmark Vault MVP</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Save links, tag them, find them instantly.
              </h1>
              <p className="text-sm text-gray-400">
                Your personal web vault built for ultimate speed, clean organization, and frictionless link retrieval.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-500 rounded-2xl shadow-lg shadow-indigo-600/30 hover:scale-102 transition-all shrink-0"
            >
              <Plus className="w-5 h-5" />
              <span>Quick Add Link</span>
            </button>
          </div>
        </div>

        {/* Stats Bar Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Total Vault</span>
              <span className="text-2xl font-black text-white mt-1 block">{totalCount}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Bookmark className="w-5 h-5" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Favorites</span>
              <span className="text-2xl font-black text-amber-400 mt-1 block">{favoriteCount}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Star className="w-5 h-5 fill-amber-400/30" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Archived</span>
              <span className="text-2xl font-black text-gray-400 mt-1 block">{archivedCount}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400">
              <Archive className="w-5 h-5" />
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-gray-900/80 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">Unique Tags</span>
              <span className="text-2xl font-black text-indigo-300 mt-1 block">{allTags.length}</span>
            </div>
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Tag className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Live Search & Filter Bar */}
        <div className="space-y-4">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            selectedTag={selectedTag}
            onClearTag={() => setSelectedTag(undefined)}
          />

          {/* Popular Tag Cloud */}
          {allTags.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <span className="text-xs font-semibold text-gray-400 shrink-0">Tags:</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {allTags.slice(0, 10).map((tag) => (
                  <TagChip
                    key={tag}
                    name={tag}
                    active={selectedTag === tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? undefined : tag)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Main Bookmarks Grid */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Vault Bookmarks</span>
              <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full font-mono">
                {bookmarks.length}
              </span>
            </h2>

            <Link
              href="/bookmarks"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-400 hover:text-indigo-300 hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center text-gray-400 space-y-3">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
              <p className="text-sm">Loading your vault...</p>
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="py-16 px-6 text-center border-2 border-dashed border-gray-800/80 rounded-3xl bg-gray-900/30 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
                <Bookmark className="w-6 h-6" />
              </div>
              <div className="max-w-md mx-auto space-y-1">
                <h3 className="text-base font-bold text-white">No Bookmarks Found</h3>
                <p className="text-xs text-gray-400">
                  {searchQuery || selectedTag
                    ? 'No bookmarks match your search or filter query. Try clearing filters.'
                    : 'Your vault is currently empty. Click below to add your first web link!'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Bookmark</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {bookmarks.map((bookmark) => (
                <BookmarkCard
                  key={bookmark.id}
                  bookmark={bookmark}
                  onToggleFavorite={handleToggleFavorite}
                  onToggleArchive={handleToggleArchive}
                  onEdit={(bm) => setEditingBookmark(bm)}
                  onDelete={handleDelete}
                  onTagClick={(tag) => setSelectedTag(tag)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Add / Edit Form Modal */}
      <BookmarkForm
        isOpen={isAddModalOpen || Boolean(editingBookmark)}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingBookmark(null);
        }}
        onSuccess={() => {
          fetchBookmarks();
        }}
        initialData={editingBookmark}
      />
    </div>
  );
}
