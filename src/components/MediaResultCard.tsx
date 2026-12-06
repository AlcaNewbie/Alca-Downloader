import {
  Check,
  Download,
  Film,
  Headphones,
  Image as ImageIcon,
  Loader2,
  Music,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { MediaFormat, MediaSlide, ResolvedMedia } from '../types/media.ts';
import { SlideGrid } from './SlideGrid.tsx';

type FormatTab = 'all' | 'video' | 'audio' | 'slides';

interface MediaResultCardProps {
  data: ResolvedMedia;
  downloadingId: string | null;
  completedIds: Record<string, boolean>;
  onDownloadFormat: (format: MediaFormat) => void;
  onDownloadSlide: (slide: MediaSlide) => void;
  onDownloadAllSlides: () => void;
}

function formatCompactNumber(val: string | number | undefined): string | null {
  if (val === undefined || val === null || val === '') return null;
  if (typeof val === 'string') return val;
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(val);
}

export function MediaResultCard({
  data,
  downloadingId,
  completedIds,
  onDownloadFormat,
  onDownloadSlide,
  onDownloadAllSlides,
}: MediaResultCardProps) {
  const [thumbFailed, setThumbFailed] = useState(false);

  const videoFormats = useMemo(
    () => data.formats.filter((f) => f.type === 'video'),
    [data.formats]
  );
  const audioFormats = useMemo(
    () => data.formats.filter((f) => f.type === 'audio'),
    [data.formats]
  );
  const imageFormats = useMemo(
    () => data.formats.filter((f) => f.type === 'image'),
    [data.formats]
  );

  const availableTabs = useMemo(() => {
    const tabs: { id: FormatTab; label: string; count: number }[] = [];
    const totalCount = data.formats.length + data.slides.length;
    tabs.push({ id: 'all', label: 'All', count: totalCount });

    if (videoFormats.length > 0) {
      tabs.push({ id: 'video', label: 'Video', count: videoFormats.length });
    }
    if (audioFormats.length > 0) {
      tabs.push({ id: 'audio', label: 'Audio', count: audioFormats.length });
    }
    if (data.slides.length > 0 || imageFormats.length > 0) {
      tabs.push({
        id: 'slides',
        label: 'Slides / Images',
        count: data.slides.length + imageFormats.length,
      });
    }
    return tabs;
  }, [data.formats.length, data.slides.length, videoFormats.length, audioFormats.length, imageFormats.length]);

  const [activeTab, setActiveTab] = useState<FormatTab>('all');

  const visibleFormats = useMemo(() => {
    if (activeTab === 'video') return videoFormats;
    if (activeTab === 'audio') return audioFormats;
    if (activeTab === 'slides') return imageFormats;
    return data.formats;
  }, [activeTab, data.formats, videoFormats, audioFormats, imageFormats]);

  const showSlides =
    data.slides.length > 0 && (activeTab === 'all' || activeTab === 'slides');

  const statsItems = useMemo(() => {
    const items: string[] = [];
    const views = formatCompactNumber(data.stats?.views);
    const likes = formatCompactNumber(data.stats?.likes);
    const comments = formatCompactNumber(data.stats?.comments);
    if (views) items.push(`${views} views`);
    if (likes) items.push(`${likes} likes`);
    if (comments) items.push(`${comments} comments`);
    return items;
  }, [data.stats]);

  const isSquareThumbnail =
    data.platformCategory === 'Audio' || data.platformCategory === 'Image';

  return (
    <section
      aria-label="Resolved media"
      className="bg-[#111114] border border-[#27272A] rounded-2xl p-4 sm:p-5 space-y-6"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left: Thumbnail + Metadata */}
        <div className="lg:col-span-5 space-y-3.5">
          <div
            className={`relative w-full overflow-hidden rounded-xl bg-[#18181B] border border-[#27272A] ${
              isSquareThumbnail ? 'aspect-square max-h-[300px] lg:max-h-none' : 'aspect-video'
            }`}
          >
            {data.thumbnail && !thumbFailed ? (
              <img
                src={data.thumbnail}
                alt={data.title}
                referrerPolicy="no-referrer"
                onError={() => setThumbFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[#71717A] p-4">
                {data.platformCategory === 'Audio' ? (
                  <Headphones className="w-8 h-8" strokeWidth={1.5} />
                ) : data.platformCategory === 'Image' ? (
                  <ImageIcon className="w-8 h-8" strokeWidth={1.5} />
                ) : (
                  <Film className="w-8 h-8" strokeWidth={1.5} />
                )}
                <span className="text-xs font-medium text-[#A1A1AA]">
                  {data.platform}
                </span>
              </div>
            )}

            {data.duration && (
              <div className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#09090B]/85 border border-[#27272A] font-mono text-xs text-[#F5F5F7] tabular-nums">
                {data.duration}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
              <span className="font-medium text-[#F5F5F7]">{data.platform}</span>
              {data.platformCategory && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{data.platformCategory}</span>
                </>
              )}
            </div>

            <h2 className="text-base sm:text-lg font-semibold text-[#F5F5F7] leading-snug line-clamp-2 text-balance">
              {data.title}
            </h2>

            {(data.author || data.authorHandle || statsItems.length > 0) && (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#A1A1AA]">
                {(data.author || data.authorHandle) && (
                  <span className="text-[#D4D4D8] truncate max-w-[200px]">
                    {data.author || data.authorHandle}
                  </span>
                )}
                {statsItems.map((item) => (
                  <span key={item} className="inline-flex items-center gap-2 font-mono tabular-nums">
                    {(data.author || data.authorHandle || statsItems[0] !== item) && (
                      <span aria-hidden="true" className="text-[#52525B]">
                        ·
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            )}

            {data.music?.title && (
              <div className="pt-1 flex items-center gap-2 text-xs text-[#A1A1AA] min-w-0">
                <Music className="w-3.5 h-3.5 shrink-0 text-[#71717A]" strokeWidth={1.5} />
                <span className="truncate">
                  {data.music.title}
                  {data.music.author ? ` — ${data.music.author}` : ''}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Format Tabs & Download Rows */}
        <div className="lg:col-span-7 space-y-3 min-w-0">
          <div
            role="tablist"
            aria-label="Media format filters"
            className="flex items-center gap-1 p-1 bg-[#09090B] border border-[#27272A] rounded-xl overflow-x-auto no-scrollbar"
          >
            {availableTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-[#18181B] text-[#F5F5F7] border border-[#27272A]'
                      : 'text-[#A1A1AA] hover:text-[#F5F5F7]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {visibleFormats.length > 0 && (
            <div className="space-y-2">
              {visibleFormats.map((format) => {
                const isBusy = downloadingId === format.id;
                const isDone = Boolean(completedIds[format.id]);
                const FormatIcon =
                  format.type === 'audio'
                    ? Headphones
                    : format.type === 'image'
                      ? ImageIcon
                      : Film;

                return (
                  <div
                    key={format.id}
                    className="min-h-[52px] flex items-center justify-between gap-3 px-3.5 py-2 rounded-xl bg-[#09090B] border border-[#27272A] hover:bg-[#18181B] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <FormatIcon
                        className="w-4 h-4 text-[#A1A1AA] shrink-0"
                        strokeWidth={1.5}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-medium text-[#F5F5F7] truncate">
                          {format.quality}
                        </span>
                        <span className="text-[#52525B]" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-mono text-xs text-[#A1A1AA] uppercase tabular-nums">
                          {format.ext}
                        </span>
                        {format.size && (
                          <>
                            <span className="text-[#52525B]" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-mono text-xs text-[#71717A] tabular-nums">
                              {format.size}
                            </span>
                          </>
                        )}
                        {format.hasAudio === false && format.type === 'video' && (
                          <>
                            <span className="text-[#52525B]" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs text-[#71717A]">
                              Video only
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDownloadFormat(format)}
                      disabled={isBusy}
                      className="min-h-[38px] px-3.5 rounded-lg bg-[#F5F5F7] hover:bg-[#E4E4E7] disabled:opacity-60 text-[#09090B] text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F5F7]"
                    >
                      {isBusy ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" strokeWidth={1.75} />
                          <span>Saving</span>
                        </>
                      ) : isDone ? (
                        <>
                          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>Download</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {visibleFormats.length === 0 && !showSlides && (
            <div className="py-8 px-4 rounded-xl bg-[#09090B] border border-[#27272A] text-center text-sm text-[#A1A1AA]">
              No streams available in this format category.
            </div>
          )}
        </div>
      </div>

      {showSlides && (
        <div className="pt-5 border-t border-[#27272A]">
          <SlideGrid
            slides={data.slides}
            title={data.title}
            downloadingId={downloadingId}
            completedIds={completedIds}
            onDownloadSlide={onDownloadSlide}
            onDownloadAll={onDownloadAllSlides}
          />
        </div>
      )}
    </section>
  );
}
