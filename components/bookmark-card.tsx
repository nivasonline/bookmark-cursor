'use client';

import React, { useState } from 'react';
import { Star, Archive, ExternalLink, Edit3, Trash2, Globe, FileText, Check, AlertCircle } from 'lucide-react';
import { getDomain, getFaviconUrl, parseTags } from '@/lib/metadata';
import { TagChip } from './tag-chip';

export interface BookmarkData {
  id: string;
  url: string;
  title: string;
  description?: string | null;
  notes?: string | null;
  tags: string;
  favorite: boolean;
  archived: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
}

interface BookmarkCardProps {
  bookmark: BookmarkData;
  onToggleFavorite: (id: string) => Promise<void>;
  onToggleArchive: (id: string) => Promise<void>;
  onEdit: (bookmark: BookmarkData) => void;
  onDelete: (id: string) => Promise<void>;
  onTagClick?: (tag: string) => void;
}

export function BookmarkCard({
  bookmark,
  onToggleFavorite,
  onToggleArchive,
  onEdit,
  onDelete,
  onTagClick,
}: BookmarkCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isFavLoading, setIsFavLoading] = useState(false);
  const [isArchiveLoading, setIsArchiveLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const domain = getDomain(bookmark.url);
  const faviconUrl = getFaviconUrl(bookmark.url);
  const tagList = parseTags(bookmark.tags);

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsFavLoading(true);
      await onToggleFavorite(bookmark.id);
    } finally {
      setIsFavLoading(false);
    }
  };

  const handleArchiveClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      setIsArchiveLoading(true);
      await onToggleArchive(bookmark.id);
    } finally {
      setIsArchiveLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      setIsDeleting(true);
      await onDelete(bookmark.id);
    } catch {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between p-5 bg-gradient-to-b from-gray-900/90 to-gray-900/40 backdrop-blur-xl border border-gray-800/80 hover:border-indigo-500/50 rounded-2xl transition-all duration-300 shadow-lg hover:shadow-indigo-500/10 ${
        bookmark.archived ? 'opacity-65 grayscale-[30%]' : ''
      }`}
    >
      <div>
        {/* Header with Domain, Favicon & Action Icons */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-gray-800/90 border border-gray-700/60 flex items-center justify-center shrink-0 overflow-hidden shadow-inner">
              {!imgError && faviconUrl ? (
                <img
                  src={faviconUrl}
                  alt={domain}
                  onError={() => setImgError(true)}
                  className="w-4 h-4 object-contain"
                />
              ) : (
                <Globe className="w-4 h-4 text-indigo-400" />
              )}
            </div>
            <div className="truncate">
              <span className="text-xs font-medium text-gray-400 truncate block">{domain}</span>
              {bookmark.archived && (
                <span className="inline-block bg-amber-500/20 text-amber-300 text-[10px] px-1.5 py-0.2 rounded font-semibold uppercase tracking-wider">
                  Archived
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Favorite Toggle */}
            <button
              type="button"
              onClick={handleFavoriteClick}
              disabled={isFavLoading}
              title={bookmark.favorite ? 'Unfavorite' : 'Mark as favorite'}
              className={`p-1.5 rounded-lg transition-all ${
                bookmark.favorite
                  ? 'text-amber-400 bg-amber-400/10 border border-amber-500/30 shadow-sm shadow-amber-500/20'
                  : 'text-gray-500 hover:text-amber-400 hover:bg-gray-800/80'
              }`}
            >
              <Star className={`w-4 h-4 ${bookmark.favorite ? 'fill-amber-400' : ''}`} />
            </button>

            {/* Archive Toggle */}
            <button
              type="button"
              onClick={handleArchiveClick}
              disabled={isArchiveLoading}
              title={bookmark.archived ? 'Unarchive' : 'Archive bookmark'}
              className={`p-1.5 rounded-lg transition-all ${
                bookmark.archived
                  ? 'text-indigo-400 bg-indigo-500/20 border border-indigo-500/30'
                  : 'text-gray-500 hover:text-indigo-400 hover:bg-gray-800/80'
              }`}
            >
              <Archive className="w-4 h-4" />
            </button>

            {/* Edit Action */}
            <button
              type="button"
              onClick={() => onEdit(bookmark)}
              title="Edit bookmark"
              className="p-1.5 text-gray-500 hover:text-indigo-300 hover:bg-gray-800/80 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>

            {/* Delete Action */}
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              title={confirmDelete ? 'Click again to confirm delete' : 'Delete bookmark'}
              className={`p-1.5 rounded-lg transition-all ${
                confirmDelete
                  ? 'text-white bg-red-600 hover:bg-red-700 animate-pulse'
                  : 'text-gray-500 hover:text-red-400 hover:bg-gray-800/80'
              }`}
            >
              {confirmDelete ? <AlertCircle className="w-4 h-4 text-white" /> : <Trash2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Bookmark Title */}
        <h3 className="text-base font-semibold text-gray-100 group-hover:text-indigo-300 transition-colors line-clamp-2 leading-snug mb-1.5">
          <a
            href={bookmark.url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline flex items-center gap-1.5"
          >
            <span>{bookmark.title}</span>
            <ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400 shrink-0" />
          </a>
        </h3>

        {/* Notes Preview */}
        {bookmark.notes && (
          <div className="mt-2 mb-3 p-2.5 bg-gray-950/50 rounded-xl border border-gray-800/50 text-xs text-gray-300 flex items-start gap-2">
            <FileText className="w-3.5 h-3.5 text-gray-500 mt-0.5 shrink-0" />
            <p className="line-clamp-2 leading-relaxed italic">{bookmark.notes}</p>
          </div>
        )}
      </div>

      {/* Footer Tags & Link Action */}
      <div className="mt-4 pt-3 border-t border-gray-800/60 flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5 max-w-[80%]">
          {tagList.length > 0 ? (
            tagList.map((tag) => (
              <TagChip key={tag} name={tag} onClick={() => onTagClick?.(tag)} />
            ))
          ) : (
            <span className="text-[11px] text-gray-600 italic">No tags</span>
          )}
        </div>

        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 hover:underline shrink-0"
        >
          <span>Open</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}
