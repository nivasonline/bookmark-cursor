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
    <div className="min-h-full flex flex-col bg-[#090d16] text-gray-100">
      <Navbar onOpenAddModal={() => setIsAddModalOpen(true)} />

      <main className="flex-1 w-full px-4 py-4 space-y-4">
        {/* Top Title & View Filter Tabs */}
        <div className="space-y-3 pb-3 border-b border-gray-800/80">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-indigo-400" />
              <span>Vault Library</span>
            </h1>
            <p className="text-[11px] text-gray-400">Filter and manage saved links.</p>
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center justify-between p-1 bg-gray-900/90 rounded-xl border border-gray-800">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'all'
                  ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>All</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('favorites')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'favorites'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400/30" />
              <span>Favorites</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('archived')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'archived'
                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Archive className="w-3.5 h-3.5" />
              <span>Archived</span>
            </button>
          </div>
        </div>

        {/* Search Bar & Tag Bar */}
        <div className="space-y-2.5">
          <SearchBar
            value={searchQuery}
            onChange={setSearchQuery}
            selectedTag={selectedTag}
            onClearTag={() => setSelectedTag(undefined)}
          />

          {allTags.length > 0 && (
            <div className="flex items-center gap-1 overflow-x-auto pb-1 scrollbar-none">
              <span className="text-[11px] text-gray-500 font-medium shrink-0">Tags:</span>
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

        {/* Cards Grid */}
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-gray-400 space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
            <p className="text-xs">Loading...</p>
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="py-16 px-4 text-center border border-dashed border-gray-800/80 rounded-2xl bg-gray-900/30 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-gray-800 border border-gray-700 text-gray-400 flex items-center justify-center mx-auto">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">No items found</h3>
              <p className="text-xs text-gray-400">
                {activeTab === 'favorites'
                  ? 'No favorite bookmarks yet.'
                  : activeTab === 'archived'
                  ? 'No archived items.'
                  : 'No bookmarks match your search.'}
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
