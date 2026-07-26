'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from '@/components/navbar';
import { SearchBar } from '@/components/search-bar';
import { BookmarkCard, BookmarkData } from '@/components/bookmark-card';
import { BookmarkForm } from '@/components/bookmark-form';
import { TagChip } from '@/components/tag-chip';
import { Bookmark, Star, Archive, Loader2, Plus, SlidersHorizontal } from 'lucide-react';

type FilterTab = 'all' | 'favorites' | 'archived';

export default function BookmarksVaultPage() {
  const [bookmarks, setBookmarks] = useState<BookmarkData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | undefined>();
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<BookmarkData | null>(null);

  const fetchBookmarks = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.set('q', searchQuery);
      if (selectedTag) params.set('tag', selectedTag);

      if (activeTab === 'favorites') {
        params.set('favorite', 'true');
      } else if (activeTab === 'archived') {
        params.set('archived', 'true');
      } else {
        params.set('archived', 'false');
      }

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
  }, [searchQuery, selectedTag, activeTab]);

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

  // Collect tag options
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

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Title & View Filter Tabs */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-gray-800/80">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <Bookmark className="w-6 h-6 text-indigo-400" />
              <span>Bookmark Vault</span>
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Browse, filter, and organize your saved links.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-gray-900/90 rounded-xl border border-gray-800 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'all'
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>All Bookmarks</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'favorites'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400/30" />
              <span>Favorites</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('archived')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'archived'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow-sm'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archived</span>
            </button>
          </div>
        </div>

        {/* Search Bar & Tag Bar */}
        <div className="space-y-3">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            selectedTag={selectedTag}
            onClearTag={() => setSelectedTag(undefined)}
          />

          {allTags.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-500 font-medium">Filter by tag:</span>
              {allTags.map((tag) => (
                <TagChip
                  key={tag}
                  name={tag}
                  active={selectedTag === tag}
                  onClick={() => setSelectedTag(selectedTag === tag ? undefined : tag)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Cards Grid */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center text-gray-400 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            <p className="text-sm">Fetching bookmarks...</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="py-20 px-6 text-center border-2 border-dashed border-gray-800/80 rounded-3xl bg-gray-900/30 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-gray-800 border border-gray-700 text-gray-400 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-base font-bold text-white">No items found</h3>
              <p className="text-xs text-gray-400">
                {activeTab === 'favorites'
                  ? 'No favorite bookmarks yet. Click the star icon on any card to add it to favorites!'
                  : activeTab === 'archived'
                  ? 'No archived bookmarks found.'
                  : 'No bookmarks match your search filters.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Bookmark</span>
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
