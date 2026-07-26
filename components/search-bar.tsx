'use client';

import React from 'react';
import { Search, X, Tag } from 'lucide-react';
import { TagChip } from './tag-chip';

interface SearchBarProps {
  value: string;
  onChange: (val: string) => void;
  selectedTag?: string;
  onClearTag?: () => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  selectedTag,
  onClearTag,
  placeholder = 'Search by title, URL, notes, or tags...',
}: SearchBarProps) {
  return (
    <div className="w-full space-y-3">
      <div className="relative flex items-center w-full">
        <div className="absolute left-4 text-gray-400 pointer-events-none">
          <Search className="w-5 h-5" />
        </div>

        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-11 pr-10 py-3 bg-gray-900/80 backdrop-blur-md border border-gray-800 rounded-xl text-gray-100 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-sm shadow-inner"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute right-3.5 text-gray-400 hover:text-gray-200 p-1 rounded-lg hover:bg-gray-800 transition-colors"
            title="Clear search"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {selectedTag && (
        <div className="flex items-center gap-2 text-xs text-gray-400 pl-1">
          <span>Filtering by tag:</span>
          <TagChip name={selectedTag} active onRemove={onClearTag} size="sm" />
        </div>
      )}
    </div>
  );
}
