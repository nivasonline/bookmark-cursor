'use client';

import React, { useState, useEffect } from 'react';
import { X, Link2, Type, FileText, Tag, Loader2, Sparkles } from 'lucide-react';

interface BookmarkFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: {
    id?: string;
    url?: string;
    title?: string;
    notes?: string | null;
    tags?: string;
  } | null;
}

export function BookmarkForm({ isOpen, onClose, onSuccess, initialData }: BookmarkFormProps) {
  const isEditing = Boolean(initialData?.id);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [globalError, setGlobalError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setUrl(initialData.url || '');
      setTitle(initialData.title || '');
      setNotes(initialData.notes || '');
      setTags(initialData.tags || '');
    } else {
      setUrl('');
      setTitle('');
      setNotes('');
      setTags('');
    }
    setFieldErrors({});
    setGlobalError(null);
  }, [initialData, isOpen]);

  // Client-side instant Zod / URL title helper suggestion
  const handleUrlBlur = () => {
    if (!title && url) {
      try {
        let clean = url.trim();
        if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
          clean = `https://${clean}`;
          setUrl(clean);
        }
        const parsed = new URL(clean);
        const hostParts = parsed.hostname.replace(/^www\./, '').split('.');
        const domainName = hostParts[0];
        if (domainName) {
          const autoTitle = domainName.charAt(0).toUpperCase() + domainName.slice(1);
          setTitle(autoTitle);
        }
      } catch {
        // Leave title validation to submit
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFieldErrors({});
    setGlobalError(null);

    const payload = {
      url: url.trim(),
      title: title.trim(),
      notes: notes.trim() || undefined,
      tags: tags.trim() || undefined,
    };

    try {
      const endpoint = isEditing ? `/api/bookmarks/${initialData?.id}` : '/api/bookmarks';
      const method = isEditing ? 'PATCH' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        if (json.errors) {
          setFieldErrors(json.errors);
        } else {
          setGlobalError(json.error || 'Failed to save bookmark');
        }
        return;
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setGlobalError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl shadow-2xl overflow-hidden text-gray-100 transition-all">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800/80 bg-gray-950/40">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold tracking-tight text-white">
              {isEditing ? 'Edit Bookmark' : 'Add New Bookmark'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className="mx-6 mt-4 p-3 bg-red-950/80 border border-red-800/80 rounded-xl text-red-200 text-xs">
            {globalError}
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* URL Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              URL <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Link2 className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onBlur={handleUrlBlur}
                placeholder="https://example.com/article"
                className={`w-full pl-10 pr-4 py-2.5 bg-gray-950 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.url
                    ? 'border-red-500/80 focus:ring-red-500/40 text-red-200'
                    : 'border-gray-800 focus:border-indigo-500 focus:ring-indigo-500/30 text-white'
                }`}
              />
            </div>
            {fieldErrors.url && (
              <p className="mt-1 text-xs text-red-400 font-medium">{fieldErrors.url}</p>
            )}
          </div>

          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Title <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <Type className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="My Awesome Article"
                className={`w-full pl-10 pr-4 py-2.5 bg-gray-950 border rounded-xl text-sm focus:outline-none focus:ring-2 transition-all ${
                  fieldErrors.title
                    ? 'border-red-500/80 focus:ring-red-500/40 text-red-200'
                    : 'border-gray-800 focus:border-indigo-500 focus:ring-indigo-500/30 text-white'
                }`}
              />
            </div>
            {fieldErrors.title && (
              <p className="mt-1 text-xs text-red-400 font-medium">{fieldErrors.title}</p>
            )}
          </div>

          {/* Notes Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Notes (Optional)
            </label>
            <div className="relative">
              <FileText className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="Key takeaways, thoughts, or highlights..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-white transition-all resize-none"
              />
            </div>
          </div>

          {/* Tags Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-1.5">
              Tags (Comma separated)
            </label>
            <div className="relative">
              <Tag className="absolute left-3.5 top-3 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="react, tailwind, tutorial"
                className="w-full pl-10 pr-4 py-2.5 bg-gray-950 border border-gray-800 rounded-xl text-sm focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 text-white transition-all"
              />
            </div>
            <p className="mt-1 text-[11px] text-gray-500">Separate multiple tags with commas</p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-800/80">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-gray-400 hover:text-white rounded-xl hover:bg-gray-800 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl shadow-lg shadow-indigo-600/30 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all disabled:opacity-50"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{isEditing ? 'Save Changes' : 'Add Bookmark'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
