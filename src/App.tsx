import { AlertCircle, Layers, RotateCcw, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MediaResultCard } from './components/MediaResultCard.tsx';
import { PlatformsModal } from './components/PlatformsModal.tsx';
import { ResultSkeleton } from './components/ResultSkeleton.tsx';
import { UrlInput } from './components/UrlInput.tsx';
import {
  PLATFORMS,
  PLATFORM_CATEGORIES,
  detectPlatform,
  normalizeUrlInput,
} from './lib/platforms.ts';
import type {
  MediaFormat,
  MediaSlide,
  PlatformCategory,
  ResolvedMedia,
} from './types/media.ts';

interface AppError {
  message: string;
  code?: string;
  retryable?: boolean;
}

function buildSafeFilename(
  baseTitle: string,
  suffix: string,
  ext: string
): string {
  const cleanTitle = baseTitle
    .replace(/[^a-zA-Z0-9\s_-]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 60)
    .replace(/^_+|_+$/g, '');
  const cleanSuffix = suffix
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 24);
  const cleanExt = ext.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() || 'mp4';

  const parts = [cleanTitle || 'omdown_media'];
  if (cleanSuffix) parts.push(cleanSuffix);
  return `${parts.join('_')}.${cleanExt}`;
}

export default function App() {
  const [urlInput, setUrlInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const [result, setResult] = useState<ResolvedMedia | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [platformsModalOpen, setPlatformsModalOpen] = useState(false);
  const [modalCategory, setModalCategory] = useState<'All' | PlatformCategory>('All');

  const inputRef = useRef<HTMLInputElement | null>(null);
  const activeRequestRef = useRef<AbortController | null>(null);

  const detectedPlatform = useMemo(() => detectPlatform(urlInput), [urlInput]);

  const handleResolve = useCallback(
    async (overrideUrl?: string) => {
      const candidate = normalizeUrlInput(overrideUrl ?? urlInput);
      if (!candidate) {
        setError({
          message: 'Enter or paste a media URL to resolve.',
          retryable: false,
        });
        return;
      }

      let parsed: URL;
      try {
        parsed = new URL(candidate);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Invalid protocol');
        }
      } catch {
        setError({
          message: 'Invalid URL format. Include https:// and a valid domain.',
          code: 'INVALID_URL',
          retryable: false,
        });
        return;
      }

      const matched = detectPlatform(parsed.toString());
      if (!matched) {
        setError({
          message: `The domain "${parsed.hostname}" is not currently supported.`,
          code: 'UNSUPPORTED_PLATFORM',
          retryable: false,
        });
        return;
      }

      if (activeRequestRef.current) {
        activeRequestRef.current.abort();
      }
      const controller = new AbortController();
      activeRequestRef.current = controller;

      setError(null);
      setIsLoading(true);
      setCompletedIds({});

      try {
        const response = await fetch('/api/resolve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            url: parsed.toString(),
            locale: navigator.language?.slice(0, 2) || 'en',
          }),
          signal: controller.signal,
        });

        const payload = await response.json().catch(() => ({}));
        if (!response.ok) {
          setResult(null);
          setError({
            message:
              typeof payload?.error === 'string'
                ? payload.error
                : `Failed to resolve media (HTTP ${response.status}).`,
            code: typeof payload?.code === 'string' ? payload.code : undefined,
            retryable: response.status >= 500,
          });
          return;
        }

        setResult(payload as ResolvedMedia);
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        setResult(null);
        setError({
          message: 'Network timeout while resolving media. Please try again.',
          retryable: true,
        });
      } finally {
        if (activeRequestRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [urlInput]
  );

  // Global Cmd/Ctrl + V auto-focus & auto-resolve when pasting outside inputs
  useEffect(() => {
    const handleWindowPaste = (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditingField =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);

      if (isEditingField) return;

      const pasted = e.clipboardData?.getData('text')?.trim();
      if (!pasted) return;

      e.preventDefault();
      inputRef.current?.focus();
      setUrlInput(pasted);
      if (/^https?:\/\//i.test(pasted) || detectPlatform(pasted)) {
        void handleResolve(pasted);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    window.addEventListener('paste', handleWindowPaste);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('paste', handleWindowPaste);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleResolve]);

  const triggerDownload = useCallback(
    async (
      itemId: string,
      downloadUrl: string,
      filename: string,
      sig?: string
    ) => {
      setDownloadingId(itemId);
      setError(null);

      try {
        const params = new URLSearchParams({
          url: downloadUrl,
          filename,
        });
        if (sig) {
          params.set('sig', sig);
        }

        const res = await fetch(`/api/download?${params.toString()}`);
        if (!res.ok) {
          const payload = await res.json().catch(() => ({}));
          throw new Error(
            typeof payload?.error === 'string'
              ? payload.error
              : `Download failed (HTTP ${res.status}).`
          );
        }

        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = objectUrl;
        anchor.download = filename;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);

        setCompletedIds((prev) => ({ ...prev, [itemId]: true }));
      } catch (err) {
        setError({
          message:
            err instanceof Error
              ? err.message
              : 'Unable to proxy download stream.',
          retryable: false,
        });
      } finally {
        setDownloadingId(null);
      }
    },
    []
  );

  const handleDownloadFormat = useCallback(
    (format: MediaFormat) => {
      const filename =
        format.filename ||
        buildSafeFilename(
          result?.title || 'media',
          format.quality,
          format.ext
        );
      void triggerDownload(format.id, format.downloadUrl, filename, format.sig);
    },
    [result?.title, triggerDownload]
  );

  const handleDownloadSlide = useCallback(
    (slide: MediaSlide) => {
      const filename =
        slide.filename ||
        buildSafeFilename(
          result?.title || 'slide',
          `slide_${String(slide.index).padStart(2, '0')}`,
          slide.ext
        );
      void triggerDownload(slide.id, slide.url, filename, slide.sig);
    },
    [result?.title, triggerDownload]
  );

  const handleDownloadAllSlides = useCallback(async () => {
    if (!result?.slides.length) return;
    for (const slide of result.slides) {
      const filename =
        slide.filename ||
        buildSafeFilename(
          result.title || 'slide',
          `slide_${String(slide.index).padStart(2, '0')}`,
          slide.ext
        );
      await triggerDownload(slide.id, slide.url, filename, slide.sig);
    }
  }, [result, triggerDownload]);

  const openModalWithCategory = (cat: 'All' | PlatformCategory) => {
    setModalCategory(cat);
    setPlatformsModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F5F5F7] flex flex-col">
      {/* Minimal Header */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#27272A] bg-[#09090B]/95 backdrop-blur-xs">
        <div className="max-w-4xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
          <a
            href="/"
            className="text-base font-semibold tracking-tight text-[#F5F5F7] whitespace-nowrap shrink-0"
          >
            Omdown
          </a>

          <button
            type="button"
            onClick={() => openModalWithCategory('All')}
            className="min-h-[36px] px-3 rounded-lg border border-[#27272A] bg-[#111114] hover:bg-[#18181B] text-xs font-medium text-[#D4D4D8] hover:text-[#F5F5F7] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Layers className="w-3.5 h-3.5 text-[#A1A1AA]" strokeWidth={1.5} />
            <span>27 Platforms Supported</span>
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-12 pb-16 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F7] text-balance">
            Download media from any supported link
          </h1>
          <p className="text-sm text-[#A1A1AA] max-w-2xl">
            Paste a link to inspect available video resolutions, audio streams, or
            high-resolution slide galleries.
          </p>
        </div>

        {/* Sticky/Top-Aligned Input Bar */}
        <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-[#09090B]/95 backdrop-blur-xs sm:static sm:mx-0 sm:p-0 sm:bg-transparent">
          <UrlInput
            value={urlInput}
            onChange={(val) => {
              setUrlInput(val);
              if (error) setError(null);
            }}
            onSubmit={handleResolve}
            detectedPlatform={detectedPlatform}
            isLoading={isLoading}
            inputRef={inputRef}
          />
        </div>

        {/* Horizontal Scrollable Platform Category Strip */}
        {!isLoading && !result && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {PLATFORM_CATEGORIES.map((cat) => {
              const count =
                cat === 'All'
                  ? PLATFORMS.length
                  : PLATFORMS.filter((p) => p.category === cat).length;

              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => openModalWithCategory(cat)}
                  className="min-h-[38px] px-3 rounded-lg border border-[#27272A] bg-[#111114] hover:bg-[#18181B] text-xs font-medium text-[#A1A1AA] hover:text-[#F5F5F7] flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{cat === 'All' ? 'All Sources' : cat}</span>
                  <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Inline Dismissible Error Banner */}
        {error && (
          <div
            role="alert"
            className="bg-[#111114] border border-[#3F3F46] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-start gap-3 min-w-0">
              <AlertCircle
                className="w-4 h-4 text-[#EF4444] shrink-0 mt-0.5"
                strokeWidth={1.5}
              />
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-medium text-[#F5F5F7]">
                  {error.message}
                </p>
                {error.code === 'UNSUPPORTED_PLATFORM' && (
                  <p className="text-xs text-[#A1A1AA]">
                    Check the 27 supported domains or verify the URL is copied in full.
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {error.retryable && (
                <button
                  type="button"
                  onClick={() => void handleResolve()}
                  className="min-h-[36px] px-3 rounded-lg bg-[#18181B] hover:bg-[#222226] border border-[#27272A] text-xs font-medium text-[#F5F5F7] flex items-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span>Try Again</span>
                </button>
              )}

              {error.code === 'UNSUPPORTED_PLATFORM' && (
                <button
                  type="button"
                  onClick={() => openModalWithCategory('All')}
                  className="min-h-[36px] px-3 rounded-lg bg-[#18181B] hover:bg-[#222226] border border-[#27272A] text-xs font-medium text-[#F5F5F7] transition-colors whitespace-nowrap"
                >
                  View Platforms
                </button>
              )}

              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Dismiss error"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#71717A] hover:text-[#F5F5F7] hover:bg-[#18181B] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}

        {/* Loading Skeleton */}
        {isLoading && <ResultSkeleton />}

        {/* Resolved Media Card */}
        {!isLoading && result && (
          <MediaResultCard
            data={result}
            downloadingId={downloadingId}
            completedIds={completedIds}
            onDownloadFormat={handleDownloadFormat}
            onDownloadSlide={handleDownloadSlide}
            onDownloadAllSlides={handleDownloadAllSlides}
          />
        )}
      </main>

      <PlatformsModal
        key={modalCategory + String(platformsModalOpen)}
        isOpen={platformsModalOpen}
        initialCategory={modalCategory}
        onClose={() => setPlatformsModalOpen(false)}
      />
    </div>
  );
}
