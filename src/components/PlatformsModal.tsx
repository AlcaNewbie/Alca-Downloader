import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { PLATFORMS, PLATFORM_CATEGORIES } from '../lib/platforms.ts';
import type { PlatformCategory } from '../types/media.ts';

interface PlatformsModalProps {
  isOpen: boolean;
  initialCategory?: 'All' | PlatformCategory;
  onClose: () => void;
}

export function PlatformsModal({
  isOpen,
  initialCategory = 'All',
  onClose,
}: PlatformsModalProps) {
  const [category, setCategory] = useState<'All' | PlatformCategory>(initialCategory);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredPlatforms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PLATFORMS.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.domains.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="platforms-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-2xl max-h-[85vh] bg-[#111114] border border-[#27272A] rounded-t-2xl sm:rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#27272A]">
          <div>
            <h2
              id="platforms-modal-title"
              className="text-base font-semibold text-[#F5F5F7]"
            >
              Supported Platforms
            </h2>
            <p className="text-xs text-[#A1A1AA] mt-0.5">
              27 supported video, social, audio, and image sources
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close supported platforms"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#A1A1AA] hover:text-[#F5F5F7] hover:bg-[#18181B] transition-colors"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="px-5 py-3.5 border-b border-[#27272A] space-y-3 bg-[#09090B]/50">
          <div className="flex items-center gap-2.5 px-3 bg-[#09090B] border border-[#27272A] focus-within:border-[#52525B] rounded-xl">
            <Search className="w-4 h-4 text-[#71717A] shrink-0" strokeWidth={1.5} />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by platform or domain..."
              aria-label="Filter supported platforms"
              className="w-full min-h-[40px] bg-transparent text-sm text-[#F5F5F7] placeholder:text-[#71717A] focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear filter"
                className="text-xs text-[#71717A] hover:text-[#F5F5F7]"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {PLATFORM_CATEGORIES.map((cat) => {
              const isActive = category === cat;
              const count =
                cat === 'All'
                  ? PLATFORMS.length
                  : PLATFORMS.filter((p) => p.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#F5F5F7] text-[#09090B]'
                      : 'bg-[#18181B] text-[#A1A1AA] hover:text-[#F5F5F7] border border-[#27272A]'
                  }`}
                >
                  <span>{cat}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-[#09090B]/70' : 'text-[#71717A]'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Platform Directory */}
        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filteredPlatforms.map((platform) => (
            <div
              key={platform.id}
              className="px-3.5 py-3 rounded-xl bg-[#09090B] border border-[#27272A] flex items-start justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#F5F5F7]">
                  {platform.name}
                </div>
                <div className="mt-0.5 font-mono text-xs text-[#71717A] truncate">
                  {platform.domains.join(' · ')}
                </div>
              </div>
              <span className="text-xs text-[#A1A1AA] shrink-0">
                {platform.category}
              </span>
            </div>
          ))}

          {filteredPlatforms.length === 0 && (
            <div className="sm:col-span-2 py-8 text-center text-sm text-[#A1A1AA]">
              No platforms matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
