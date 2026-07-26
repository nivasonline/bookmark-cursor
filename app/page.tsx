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
    <div className="min-h-full flex flex-col bg-[#090d16] text-gray-100">
      <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="flex-1 w-full px-4 py-4 space-y-5">
        {/* Welcome Banner / Hero */}
        <div className="relative overflow-hidden p-5 rounded-2xl bg-gradient-to-br from-indigo-950/80 via-purple-950/40 to-gray-900/90 border border-indigo-500/20 shadow-xl">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" />
              <span>Mobile Vault</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-tight">
              Save links, tag & find instantly.
            </h1>
            <p className="text-xs text-gray-400 leading-relaxed">
              Your personal web vault built for touch & fast retrieval.
            </p>
          </div>
        </div>

        {/* Stats Bar Grid (2x2 Mobile Grid) */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Vault</span>
              <span className="text-lg font-black text-white mt-0.5 block">{totalCount}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Bookmark className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Favorites</span>
              <span className="text-lg font-black text-amber-400 mt-0.5 block">{favoriteCount}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Star className="w-4 h-4 fill-amber-400/30" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Archived</span>
              <span className="text-lg font-black text-gray-400 mt-0.5 block">{archivedCount}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center text-gray-400">
              <Archive className="w-4 h-4" />
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-900/90 border border-gray-800/80 flex items-center justify-between">
            <div>
              <span className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Tags</span>
              <span className="text-lg font-black text-indigo-300 mt-0.5 block">{allTags.length}</span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <Tag className="w-4 h-4" />
            </div>
          </div>
        </div>

        {/* Live Search & Filter Bar */}
        <div className="space-y-3">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            selectedTag={selectedTag}
            onClearTag={() => setSelectedTag(undefined)}
          />

          {/* Popular Tag Cloud */}
          {allTags.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] font-semibold text-gray-400 shrink-0">Tags:</span>
              <div className="flex items-center gap-1 flex-nowrap">
                {allTags.map((tag) => (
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

        {/* Main Bookmarks Grid (1-Column Mobile Layout) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <span>Saved Bookmarks</span>
              <span className="text-[10px] bg-gray-800 text-gray-400 px-2 py-0.5 rounded-full font-mono">
                {bookmarks.length}
              </span>
            </h2>

            <Link
              href="/bookmarks"
              className="inline-flex items-center gap-1 text-xs font-bold text-indigo-400 hover:text-indigo-300"
            >
              <span>See All</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 flex flex-col items-center justify-center text-gray-400 space-y-2">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
              <p className="text-xs">Loading vault...</p>
            </div>
          ) : bookmarks.length === 0 ? (
            <div className="py-12 px-4 text-center border border-dashed border-gray-800/80 rounded-2xl bg-gray-900/30 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto">
                <Bookmark className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">No Bookmarks Found</h3>
                <p className="text-xs text-gray-400">
                  {searchQuery || selectedTag ? 'No bookmarks match your search.' : 'Tap + to add your first bookmark!'}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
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
