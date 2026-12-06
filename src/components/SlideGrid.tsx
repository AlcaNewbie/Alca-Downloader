import { Check, Download, Film, Image as ImageIcon, Loader2 } from 'lucide-react';
import { useState } from 'react';
import type { MediaSlide } from '../types/media.ts';

interface SlideGridProps {
  slides: MediaSlide[];
  title: string;
  downloadingId: string | null;
  completedIds: Record<string, boolean>;
  onDownloadSlide: (slide: MediaSlide) => void;
  onDownloadAll?: () => void;
}

export function SlideGrid({
  slides,
  title,
  downloadingId,
  completedIds,
  onDownloadSlide,
  onDownloadAll,
}: SlideGridProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (slides.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-medium text-[#F5F5F7]">
          <span>Slides &amp; Gallery</span>
          <span className="text-[#71717A]" aria-hidden="true">
            ·
          </span>
          <span className="font-mono text-xs text-[#A1A1AA] tabular-nums">
            {slides.length} {slides.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {onDownloadAll && slides.length > 1 && (
          <button
            type="button"
            onClick={onDownloadAll}
            disabled={downloadingId !== null}
            className="min-h-[36px] px-3 rounded-lg border border-[#27272A] bg-[#18181B] hover:bg-[#222226] disabled:opacity-50 text-xs font-medium text-[#F5F5F7] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Download All</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {slides.map((slide) => {
          const previewSrc = slide.thumbnail || (slide.type === 'image' ? slide.url : undefined);
          const hasFailed = !previewSrc || failedImages[slide.id];
          const isBusy = downloadingId === slide.id;
          const isDone = Boolean(completedIds[slide.id]);

          return (
            <div
              key={slide.id}
              className="bg-[#09090B] border border-[#27272A] rounded-xl overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[4/5] sm:aspect-square bg-[#18181B] overflow-hidden">
                {!hasFailed ? (
                  <img
                    src={previewSrc}
                    alt={`${title} item ${slide.index}`}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    onError={() =>
                      setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#71717A] p-3">
                    {slide.type === 'video' ? (
                      <Film className="w-6 h-6" strokeWidth={1.5} />
                    ) : (
                      <ImageIcon className="w-6 h-6" strokeWidth={1.5} />
                    )}
                    <span className="font-mono text-[11px] uppercase">
                      {slide.ext}
                    </span>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />

                <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono text-[#F5F5F7] tabular-nums">
                  <span>{String(slide.index).padStart(2, '0')}</span>
                  <span>{slide.ext}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onDownloadSlide(slide)}
                disabled={isBusy}
                className="min-h-[44px] w-full px-3 flex items-center justify-center gap-1.5 text-xs font-medium text-[#F5F5F7] hover:bg-[#18181B] disabled:opacity-60 border-t border-[#27272A] transition-colors whitespace-nowrap"
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.5} />
                    <span>Saving</span>
                  </>
                ) : isDone ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#10B981]" strokeWidth={1.75} />
                    <span>Saved</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>Download</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
