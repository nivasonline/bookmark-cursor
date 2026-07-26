'use client';

import React from 'react';
import { Tag } from 'lucide-react';

interface TagChipProps {
  name: string;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  size?: 'sm' | 'md';
}

export function TagChip({ name, active = false, onClick, onRemove, size = 'sm' }: TagChipProps) {
  const isSm = size === 'sm';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-all duration-200 border select-none ${
        isSm ? 'px-2.5 py-0.5 text-xs' : 'px-3.5 py-1 text-sm'
      } ${
        active
          ? 'bg-indigo-600/30 text-indigo-300 border-indigo-500/50 shadow-sm shadow-indigo-500/20'
          : 'bg-gray-800/60 text-gray-300 border-gray-700/60 hover:bg-gray-700/60 hover:text-white hover:border-gray-600'
      }`}
    >
      <Tag className={isSm ? 'w-3 h-3 text-indigo-400' : 'w-3.5 h-3.5 text-indigo-400'} />
      <span>#{name}</span>
      {onRemove && (
        <span
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="ml-0.5 hover:text-red-400 rounded-full p-0.5"
        >
          ×
        </span>
      )}
    </button>
  );
}
